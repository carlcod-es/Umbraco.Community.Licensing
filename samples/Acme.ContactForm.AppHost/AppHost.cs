using System.Diagnostics;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;

// Pre-checks run before the app model is built. Each starts a process directly (no shell).
// The Node check comes first and stops the host; the certificate check below only warns.
const int MinMajor = 24, MinMinor = 13;

var nodeVersion = Run("node", "--version", out var nodeOutput) == 0 ? nodeOutput.Trim().TrimStart('v') : null;
if (!NodeIsNewEnough(nodeVersion))
{
    Console.Error.WriteLine($"Node {MinMajor}.{MinMinor} or newer is required (this is {nodeVersion ?? "not found"}).");
    return 1;
}

string? certificateWarning = Run("dotnet", "dev-certs https --check --trust", out _) == 0
    ? null
    : """
      The .NET development certificate is not trusted, so the browser may warn about https://localhost:44365.
      Trust it once with: dotnet dev-certs https --trust
      See "Trust the development certificate" in samples/README.md. Starting the site anyway.
      """;

var builder = DistributedApplication.CreateBuilder(args);

// npm ci, then npm run build once; the site starts only after the build has completed.
var client = builder.AddJavaScriptApp("client", Path.Combine(builder.AppHostDirectory, "..", "Acme.ContactForm", "Client"), "build")
    .WithNpm(install: true, installCommand: "ci");

// The site's own "https" launch profile supplies the environment and URLs. The endpoints are not proxied,
// so the site listens itself on 44365 and 15329, the addresses the README uses.
var site = builder.AddDotnetProject("site", "../Acme.ContactForm.Site/Acme.ContactForm.Site.csproj", o => o.LaunchProfileName = "https")
    .WithEndpoint("https", e => e.IsProxied = false)
    .WithEndpoint("http", e => e.IsProxied = false)
    .WaitForCompletion(client);

// The Aspire CLI hides the host's own output on a successful start, so the warning goes to the site's
// console log in the dashboard, written just before the site starts.
if (certificateWarning is not null)
{
    site.OnBeforeResourceStarted((resource, e, _) =>
    {
        e.Services.GetRequiredService<ResourceLoggerService>().GetLogger(resource).LogWarning("{Warning}", certificateWarning);
        return Task.CompletedTask;
    });
}

builder.Build().Run();
return 0;

static bool NodeIsNewEnough(string? version)
{
    var parts = version?.Split('.');
    return parts is { Length: >= 2 }
        && int.TryParse(parts[0], out var major) && int.TryParse(parts[1], out var minor)
        && (major > MinMajor || (major == MinMajor && minor >= MinMinor));
}

static int Run(string fileName, string arguments, out string output)
{
    output = "";
    try
    {
        using var process = Process.Start(new ProcessStartInfo(fileName, arguments)
        {
            RedirectStandardOutput = true,
            RedirectStandardError = true,
            UseShellExecute = false,
        })!;
        // Read stderr asynchronously so a full stderr pipe cannot block while stdout is read.
        var error = process.StandardError.ReadToEndAsync();
        output = process.StandardOutput.ReadToEnd();
        error.GetAwaiter().GetResult();
        process.WaitForExit();
        return process.ExitCode;
    }
    catch (System.ComponentModel.Win32Exception)
    {
        return -1;
    }
}
