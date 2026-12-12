import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { USAGE, certCheckArgs, certFailureMessage, needsBuild, nodeVersionOk, parseMode, siteStartArgs, spawnPlan } from './run-demo.mjs';

const temps = [];
after(() => {
  for (const dir of temps) fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
});

function setup() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'run-demo-'));
  temps.push(root);
  const bundleDir = path.join(root, 'bundle');
  const srcDir = path.join(root, 'src');
  fs.mkdirSync(srcDir);
  return { root, bundleDir, srcDir, inputs: [srcDir, path.join(root, 'package.json')] };
}

function write(file, secondsAgo) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, 'x');
  const when = new Date(Date.now() - secondsAgo * 1000);
  fs.utimesSync(file, when, when);
}

test('bundle folder missing needs a build', () => {
  const { bundleDir, srcDir, inputs } = setup();
  write(path.join(srcDir, 'a.ts'), 100);
  assert.equal(needsBuild({ bundleDir, inputs }), true);
});

test('bundle folder empty needs a build', () => {
  const { bundleDir, srcDir, inputs } = setup();
  fs.mkdirSync(bundleDir);
  write(path.join(srcDir, 'a.ts'), 100);
  assert.equal(needsBuild({ bundleDir, inputs }), true);
});

test('source newer than the bundle needs a build', () => {
  const { bundleDir, srcDir, inputs } = setup();
  write(path.join(bundleDir, 'out.js'), 100);
  write(path.join(srcDir, 'a.ts'), 10);
  assert.equal(needsBuild({ bundleDir, inputs }), true);
});

test('bundle newer than the source needs no build', () => {
  const { bundleDir, srcDir, inputs } = setup();
  write(path.join(srcDir, 'a.ts'), 100);
  write(path.join(bundleDir, 'out.js'), 10);
  assert.equal(needsBuild({ bundleDir, inputs }), false);
});

test('nested source file newer than the bundle needs a build', () => {
  const { bundleDir, srcDir, inputs } = setup();
  write(path.join(srcDir, 'a.ts'), 200);
  write(path.join(bundleDir, 'out.js'), 100);
  write(path.join(srcDir, 'deep', 'er', 'b.ts'), 10);
  assert.equal(needsBuild({ bundleDir, inputs }), true);
});

test('a newer build input file (package.json) needs a build', () => {
  const { root, bundleDir, srcDir, inputs } = setup();
  write(path.join(srcDir, 'a.ts'), 200);
  write(path.join(bundleDir, 'out.js'), 100);
  write(path.join(root, 'package.json'), 10);
  assert.equal(needsBuild({ bundleDir, inputs }), true);
});

test('node version check', () => {
  assert.equal(nodeVersionOk('24.13.0'), true);
  assert.equal(nodeVersionOk('24.22.2'), true);
  assert.equal(nodeVersionOk('25.0.0'), true);
  assert.equal(nodeVersionOk('24.12.9'), false);
  assert.equal(nodeVersionOk('22.20.0'), false);
});

test('npm on Windows starts through cmd.exe with no shell option', () => {
  const plan = spawnPlan('npm', ['run', 'build'], 'win32', 'C:\\Windows\\System32\\cmd.exe');
  assert.equal(plan.command, 'C:\\Windows\\System32\\cmd.exe');
  assert.deepEqual(plan.args, ['/d', '/s', '/c', 'npm run build']);
  assert.equal(plan.options.shell, undefined);
  assert.equal(spawnPlan('npm', ['ci'], 'win32', undefined).command, 'cmd.exe');
});

test('npm on macOS and Linux, and dotnet anywhere, run unchanged', () => {
  for (const platform of ['darwin', 'linux']) {
    assert.deepEqual(spawnPlan('npm', ['ci'], platform), { command: 'npm', args: ['ci'], options: {} });
  }
  assert.deepEqual(spawnPlan('dotnet', ['run'], 'win32'), { command: 'dotnet', args: ['run'], options: {} });
});

test('the site starts with the https launch profile', () => {
  assert.deepEqual(siteStartArgs('/site'), ['run', '--project', '/site', '--launch-profile', 'https']);
});

test('the certificate check asks dotnet to check and trust', () => {
  assert.deepEqual(certCheckArgs(), ['dev-certs', 'https', '--check', '--trust']);
});

test('certificate check passing prints nothing', () => {
  assert.equal(certFailureMessage(0), null);
});

test('certificate check failing prints the trust command and the README section', () => {
  const message = certFailureMessage(1);
  assert.match(message, /dotnet dev-certs https --trust/);
  assert.match(message, /Trust the development certificate/);
  assert.match(message, /Starting the site anyway/);
});

test('no argument starts the site', () => {
  assert.deepEqual(parseMode([]), { mode: 'start' });
});

test('--prepare prepares without starting the site', () => {
  assert.deepEqual(parseMode(['--prepare']), { mode: 'prepare' });
});

test('an unknown argument, or more than one, is refused with the usage line', () => {
  assert.deepEqual(parseMode(['--bogus']), { error: USAGE });
  assert.deepEqual(parseMode(['--prepare', '--prepare']), { error: USAGE });
  assert.match(USAGE, /^Usage: .*--prepare/);
  assert.equal(USAGE.includes('\n'), false);
});
