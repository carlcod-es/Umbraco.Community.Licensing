using System.ComponentModel;
using System.Diagnostics;

var builder = DistributedApplication.CreateBuilder(args);

// Prepare the site first (restore, client bundle, certificate check) by reusing run-demo.mjs.
// Its output goes straight to this terminal; any failure stops the host before the site starts.
var runDemo = Path.GetFullPath(Path.Combine(builder.AppHostDirectory, "..", "run-demo.mjs"));
try
{
    using var prepare = Process.Start(new ProcessStartInfo("node")
    {
        ArgumentList = { runDemo, "--prepare" },
        UseShellExecute = false,
    })!;
    prepare.WaitForExit();
    if (prepare.ExitCode != 0)
    {
        Console.Error.WriteLine($"Preparing the site (node run-demo.mjs --prepare) failed with exit code {prepare.ExitCode}; the site was not started.");
        return 1;
    }
}
catch (Win32Exception ex)
{
    Console.Error.WriteLine($"Preparing the site failed: node was not found ({ex.Message}). Install Node 24.13 or newer; the site was not started.");
    return 1;
}

// The site uses the same "https" launch profile as run-demo.mjs. Both endpoints are not proxied,
// so the site itself listens on 44365 and 15329, the addresses the README uses.
builder.AddDotnetProject("site", "../Acme.ContactForm.Site/Acme.ContactForm.Site.csproj", o => o.LaunchProfileName = "https")
    .WithEndpoint("https", e => e.IsProxied = false)
    .WithEndpoint("http", e => e.IsProxied = false);

builder.Build().Run();
return 0;
