
import { spawnSync } from 'node:child_process';

const service = 'platform-engineering-lab';

const result = spawnSync(
  'bash',
  ['scripts/health-check.sh'],
  {
    encoding: 'utf8',
    env: process.env,
    timeout: 10000
  }
);

const output = [
  result.stdout,
  result.stderr
].filter(Boolean).join('\n').trim();

const statusMatch = output.match(/HTTP status: (\d{3})/);
const healthy = !result.error && result.status === 0;

let diagnosticHint;

if (healthy) {
  diagnosticHint = 'Service responded successfully.';
} else if (statusMatch) {
  diagnosticHint = `Service returned HTTP ${statusMatch[1]}. Inspect service logs and dependencies.`;
} else {
  diagnosticHint = 'No valid HTTP response. Check service availability and network connectivity.';
}

const report = {
  incidentId: `incident-${Date.now()}`,
  timestamp: new Date().toISOString(),
  service,
  outcome: healthy ? 'healthy' : 'unhealthy',
  httpStatus: statusMatch
    ? Number(statusMatch[1])
    : null,
  exitCode: result.status ?? null,
  signal: result.signal ?? null,
  error: result.error?.message ?? null,
  diagnosticHint,
  evidence: output || 'No health-check output was produced.'
};

console.log(JSON.stringify(report, null, 2));

if (!healthy) {
  process.exitCode = 1;
}
