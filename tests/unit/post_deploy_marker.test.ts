import { spawn } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import type { AddressInfo } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';

// SYS-01 §3.2.1 (issue #150): the AC-24b marker script against a stub of the three reminder
// routes and login. The real redeploy check (TEST-24b-2) is a post-deployment run, not this file.

const PASSWORD = 'stub-password-not-a-secret';
const TOKEN = 'stub-token';

interface Reminder {
  id: string;
  label: string;
  timeOfDay: string;
  repeatDays: number[];
  enabled: boolean;
  createdAt: string;
  updatedAt: string;
}

let reminders: Reminder[] = [];
let server: Server;
let baseUrl: string;
let dir: string;
let recordFile: string;

async function body(req: IncomingMessage): Promise<Record<string, unknown>> {
  let raw = '';
  for await (const chunk of req) raw += chunk;
  return raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
}

function send(res: ServerResponse, status: number, value?: unknown): void {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(value === undefined ? undefined : JSON.stringify(value));
}

async function handle(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const route = `${req.method} ${req.url}`;
  if (route === 'GET /api/health') return send(res, 200, { status: 'ok' });
  if (route === 'POST /api/auth/login') {
    const input = await body(req);
    return input['password'] === PASSWORD ? send(res, 200, { token: TOKEN }) : send(res, 401, { code: 'UNAUTHENTICATED' });
  }
  if (req.headers.authorization !== `Bearer ${TOKEN}`) return send(res, 401, { code: 'UNAUTHENTICATED' });
  if (route === 'GET /api/reminders') return send(res, 200, reminders);
  if (route === 'POST /api/reminders') {
    const now = new Date().toISOString();
    const created = { ...(await body(req)), id: `id-${reminders.length + 1}`, createdAt: now, updatedAt: now } as Reminder;
    reminders.push(created);
    return send(res, 201, created);
  }
  if (req.method === 'DELETE' && req.url?.startsWith('/api/reminders/')) {
    const before = reminders.length;
    reminders = reminders.filter((r) => `/api/reminders/${r.id}` !== req.url);
    return reminders.length < before ? send(res, 204) : send(res, 404, { code: 'NOT_FOUND' });
  }
  return send(res, 404, { code: 'NOT_FOUND' });
}

/** Runs the script; asynchronous, because the stub server lives in this process. */
function run(command: string, env: Record<string, string> = {}): Promise<{ status: number | null; out: string }> {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, ['scripts/post-deploy-marker.mjs', command], {
      env: {
        ...process.env,
        MARKER_BASE_URL: baseUrl,
        MARKER_EMAIL: 'bob@exercise.test',
        MARKER_PASSWORD: PASSWORD,
        MARKER_FILE: recordFile,
        ...env,
      },
    });
    let out = '';
    child.stdout.on('data', (chunk) => (out += chunk));
    child.stderr.on('data', (chunk) => (out += chunk));
    child.on('error', reject);
    child.on('close', (status) => resolve({ status, out }));
  });
}

beforeAll(async () => {
  server = createServer((req, res) => void handle(req, res));
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  dir = mkdtempSync(join(tmpdir(), 'marker-'));
});

afterAll(async () => {
  await new Promise<void>((resolve) => server.close(() => resolve()));
  rmSync(dir, { recursive: true, force: true });
});

beforeEach(() => {
  reminders = [];
  recordFile = join(dir, `${Math.random().toString(36).slice(2)}.json`);
});

describe('post-deploy marker script (SYS-01 §3.2.1)', () => {
  it('SUP-24b-1: write creates one disabled marker reminder and read finds it again', async () => {
    const written = await run('write');
    expect(written.status, written.out).toBe(0);
    expect(reminders).toHaveLength(1);
    expect(reminders[0]).toMatchObject({ timeOfDay: '03:24', repeatDays: [3], enabled: false });
    expect(reminders[0]!.label).toMatch(/^AC-24b marker \d{14} [0-9a-f]{4}$/);
    expect(reminders[0]!.label.length).toBeLessThanOrEqual(40);

    const read = await run('read');
    expect(read.status, read.out).toBe(0);
    expect(read.out).toContain('PASS');
    expect(read.out).toContain(reminders[0]!.id);
    expect(reminders).toHaveLength(1);
  });

  it('SUP-24b-2: read fails when the marker is gone', async () => {
    await run('write');
    reminders = [];
    const read = await run('read');
    expect(read.status).toBe(1);
    expect(read.out).toContain('FAIL');
  });

  it('SUP-24b-3: read fails and names the field when the marker changed', async () => {
    await run('write');
    reminders[0]!.timeOfDay = '04:00';
    const read = await run('read');
    expect(read.status).toBe(1);
    expect(read.out).toContain('timeOfDay');
  });

  it('SUP-24b-4: a second write is refused while a record file exists', async () => {
    await run('write');
    const again = await run('write');
    expect(again.status).toBe(1);
    expect(reminders).toHaveLength(1);
  });

  it('SUP-24b-5: remove deletes the marker and the record file', async () => {
    await run('write');
    const removed = await run('remove');
    expect(removed.status, removed.out).toBe(0);
    expect(reminders).toHaveLength(0);
    expect(existsSync(recordFile)).toBe(false);
  });

  it('SUP-24b-6: neither the password nor the token is printed or stored', async () => {
    const written = await run('write');
    const stored = readFileSync(recordFile, 'utf8');
    const read = await run('read');
    for (const text of [written.out, read.out, stored]) {
      expect(text).not.toContain(PASSWORD);
      expect(text).not.toContain(TOKEN);
    }
    const refused = await run('read', { MARKER_PASSWORD: 'wrong-password' });
    expect(refused.status).toBe(1);
    expect(refused.out).not.toContain('wrong-password');
  });

  it('SUP-24b-7: a missing setting is named and nothing is written', async () => {
    const result = await run('write', { MARKER_PASSWORD: '' });
    expect(result.status).toBe(1);
    expect(result.out).toContain('MARKER_PASSWORD');
    expect(reminders).toHaveLength(0);
  });

  it('SUP-24b-8: remove clears the record file when the marker is already gone', async () => {
    await run('write');
    reminders = [];
    const removed = await run('remove');
    expect(removed.status, removed.out).toBe(0);
    expect(removed.out).toContain('already gone');
    expect(existsSync(recordFile)).toBe(false);
  });

  it('SUP-24b-9: the marker id is printed when the record file cannot be saved', async () => {
    const result = await run('write', { MARKER_FILE: join(dir, 'missing', 'record.json') });
    expect(result.status).toBe(1);
    expect(reminders).toHaveLength(1);
    expect(result.out).toContain(reminders[0]!.id);
  });
});
