// AC-24b post-redeploy marker check (SYS-01 §3.2.1, issue #150).
//
//   node scripts/post-deploy-marker.mjs write    before the deployment
//   node scripts/post-deploy-marker.mjs read     after the deployment
//   node scripts/post-deploy-marker.mjs remove   after the evidence is saved
//
// Environment: MARKER_BASE_URL, MARKER_EMAIL, MARKER_PASSWORD (a synthetic Participant);
// optional MARKER_FILE (default post-deploy-marker.json). The password and the token are never
// printed or stored. Uses only Node built-ins, so it runs without `pnpm install`.
import { randomBytes } from 'node:crypto';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

const COMPARED = ['label', 'timeOfDay', 'repeatDays', 'enabled', 'createdAt'];
const TIMEOUT_MS = 30_000;

class Failure extends Error {}

function setting(name) {
  const value = process.env[name];
  if (!value) throw new Failure(`set the environment variable ${name}`);
  return value;
}

const recordFile = () => process.env.MARKER_FILE || 'post-deploy-marker.json';
const log = (message) => console.log(`${new Date().toISOString()} ${message}`);

function loadRecord(baseUrl) {
  const file = recordFile();
  if (!existsSync(file)) throw new Failure(`no record file ${file}: run "write" first`);
  const record = JSON.parse(readFileSync(file, 'utf8'));
  if (record.baseUrl !== baseUrl) throw new Failure(`${file} was written for ${record.baseUrl}, not ${baseUrl}`);
  return record;
}

async function request(baseUrl, method, path, expected, { token, body } = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers: {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  // Only the status is reported: a response body could echo input.
  const allowed = [expected].flat();
  if (!allowed.includes(response.status)) {
    throw new Failure(`${method} ${path}: HTTP ${response.status}, expected ${allowed.join(' or ')}`);
  }
  // A DELETE has no body to parse; the caller gets the status.
  return method === 'DELETE' ? response.status : response.json();
}

async function session() {
  const baseUrl = setting('MARKER_BASE_URL').replace(/\/+$/, '');
  const email = setting('MARKER_EMAIL');
  const password = setting('MARKER_PASSWORD');
  const health = await request(baseUrl, 'GET', '/api/health', 200);
  log(`base URL ${baseUrl}; health ${health.status}`);
  const { token } = await request(baseUrl, 'POST', '/api/auth/login', 200, { body: { email, password } });
  if (!token) throw new Failure('login returned no token');
  return { baseUrl, token };
}

async function write() {
  const file = recordFile();
  if (existsSync(file)) throw new Failure(`${file} already exists: run "read" and "remove" first`);
  const { baseUrl, token } = await session();
  const stamp = new Date().toISOString().replace(/\D/g, '').slice(0, 14);
  const marker = await request(baseUrl, 'POST', '/api/reminders', 201, {
    token,
    body: {
      label: `AC-24b marker ${stamp} ${randomBytes(2).toString('hex')}`,
      timeOfDay: '03:24',
      repeatDays: [3],
      enabled: false,
    },
  });
  const saved = Object.fromEntries(['id', ...COMPARED].map((key) => [key, marker[key]]));
  // Printed first: if saving fails, the id is still known and the reminder can be deleted by hand.
  log(`created marker id ${saved.id}, label "${saved.label}"`);
  writeFileSync(file, `${JSON.stringify({ baseUrl, writtenAt: new Date().toISOString(), marker: saved }, null, 2)}\n`);
  log(`WRITTEN marker id ${saved.id}, label "${saved.label}"; record file ${file}`);
}

async function read() {
  const record = loadRecord(setting('MARKER_BASE_URL').replace(/\/+$/, ''));
  const { baseUrl, token } = await session();
  const reminders = await request(baseUrl, 'GET', '/api/reminders', 200, { token });
  const found = reminders.find((reminder) => reminder.id === record.marker.id);
  if (!found) throw new Failure(`marker id ${record.marker.id} written at ${record.writtenAt} is not returned`);
  const changed = COMPARED.filter((key) => JSON.stringify(found[key]) !== JSON.stringify(record.marker[key]));
  if (changed.length > 0) throw new Failure(`marker id ${found.id} changed: ${changed.join(', ')}`);
  log(`PASS marker id ${found.id}, label "${found.label}", written at ${record.writtenAt}, is returned unchanged`);
}

async function remove() {
  const record = loadRecord(setting('MARKER_BASE_URL').replace(/\/+$/, ''));
  const { baseUrl, token } = await session();
  const status = await request(baseUrl, 'DELETE', `/api/reminders/${record.marker.id}`, [204, 404], { token });
  rmSync(recordFile());
  log(
    status === 404
      ? `REMOVED the record file; marker id ${record.marker.id} was already gone (HTTP 404)`
      : `REMOVED marker id ${record.marker.id} and the record file`,
  );
}

const commands = { write, read, remove };
const command = commands[process.argv[2]];
if (!command) {
  console.error('usage: node scripts/post-deploy-marker.mjs write|read|remove');
  process.exitCode = 2;
} else {
  try {
    await command();
  } catch (error) {
    const reason = error instanceof Failure ? error.message : `${error.name}: ${error.message}`;
    console.error(`${new Date().toISOString()} FAIL ${reason}`);
    process.exitCode = 1;
  }
}
