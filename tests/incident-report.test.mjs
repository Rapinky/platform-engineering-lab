
import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';

async function runScenario(status) {
  const server = createServer((req, res) => {
    res.writeHead(status);
    res.end();
  });

  await new Promise(resolve => {
    server.listen(0, '127.0.0.1', resolve);
  });

  const port = server.address().port;

  try {
    const result = await new Promise((resolve, reject) => {
      const child = spawn(
        process.execPath,
        ['scripts/incident-report.mjs'],
        {
          env: {
            ...process.env,
            HEALTH_URL: `http://127.0.0.1:${port}/health`
          }
        }
      );

      let stdout = '';

      child.stdout.on('data', data => {
        stdout += data.toString();
      });

      child.on('error', reject);
      child.on('close', code => {
        resolve({ code, stdout });
      });
    });

    return {
      code: result.code,
      report: JSON.parse(result.stdout)
    };
  } finally {
    await new Promise((resolve, reject) => {
      server.close(error => error ? reject(error) : resolve());
    });
  }
}

test('healthy service produces a healthy incident report', async () => {
  const result = await runScenario(200);

  assert.equal(result.code, 0);
  assert.equal(result.report.outcome, 'healthy');
  assert.equal(result.report.httpStatus, 200);
  assert.equal(result.report.exitCode, 0);
  assert.equal(result.report.error, null);
  assert.match(result.report.incidentId, /^incident-\d+$/);
  assert.match(result.report.evidence, /HTTP status: 200/);
});

test('unhealthy service produces an incident report and exits with failure', async () => {
  const result = await runScenario(503);

  assert.equal(result.code, 1);
  assert.equal(result.report.outcome, 'unhealthy');
  assert.equal(result.report.httpStatus, 503);
  assert.equal(result.report.exitCode, 1);
  assert.equal(result.report.error, null);
  assert.equal(
    result.report.diagnosticHint,
    'Service returned HTTP 503. Inspect service logs and dependencies.'
  );
  assert.match(result.report.evidence, /HTTP status: 503/);
});
