import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { on, once } from 'node:events';
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { delimiter, join, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';
import { buildDossier as encodeSubmission, GAME_PATH_MAX_BYTES } from './vendor/makefun-game.ts';

type Scene = { name: string; query: string };
type BrowserReply = { id?: number; result?: unknown; error?: { message: string } };
class CaptureUnavailable extends Error {}
const cloudChromium = '/opt/meta-chromium/chrome';
const limits = {
  text_max_bytes: 160 * 1024,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: GAME_PATH_MAX_BYTES,
};

function locateChromium(): string {
  if (process.env.CHROME_BIN) return process.env.CHROME_BIN;
  const candidates = ['chromium', 'chromium-browser', 'google-chrome', 'google-chrome-stable'];
  for (const folder of (process.env.PATH ?? '').split(delimiter)) {
    for (const executable of candidates) {
      const candidate = resolve(folder, executable);
      if (existsSync(candidate)) return candidate;
    }
  }
  if (existsSync(cloudChromium)) return cloudChromium;
  throw new CaptureUnavailable('Chromium was not found. Set CHROME_BIN to its executable.');
}

async function devToolsUrl(profile: string, signal: AbortSignal) {
  const activePort = join(profile, 'DevToolsActivePort');
  for (;;) {
    signal.throwIfAborted();
    try {
      const [port, endpoint] = (await readFile(activePort, 'utf8')).trim().split('\n');
      if (port && endpoint) return `ws://127.0.0.1:${port}${endpoint}`;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    }
    await delay(30, undefined, { signal });
  }
}

function devTools(socket: WebSocket, signal: AbortSignal) {
  let serial = 0;
  return async function request<T = unknown>(method: string, params: object = {}, sessionId?: string): Promise<T> {
    const id = ++serial;
    const replies = on(socket, 'message', { signal });
    try {
      socket.send(JSON.stringify({ id, method, params, sessionId }));
      for await (const [event] of replies) {
        const reply: BrowserReply = JSON.parse(event.data);
        if (reply.id !== id) continue;
        if (reply.error) throw new Error(`${method}: ${reply.error.message}`);
        return reply.result as T;
      }
    } finally {
      await replies.return();
    }
    throw new Error(`Chromium exited while handling ${method}`);
  };
}

async function captureJpeg(page: ReturnType<typeof devTools>, sceneName: string) {
  // Keep the native viewport and lower JPEG quality only when the kit's cap requires it.
  for (const quality of [85, 72, 60, 45, 30]) {
    const frame = await page<{ data: string }>('Page.captureScreenshot', { format: 'jpeg', quality });
    const bytes = Buffer.from(frame.data, 'base64');
    if (bytes.length <= limits.screenshots.max_bytes) return bytes;
  }
  throw new Error(`${sceneName} could not fit within the screenshot byte limit`);
}

async function chromiumPolicy(executable: string, profile: string) {
  if (resolve(executable) !== cloudChromium) return [];
  // The cloud build requires a policy file. This Canvas 2D capture grants no WebGL domains.
  const policy = 'hatch-webgl-allowed-domains-v1\n';
  const policyFile = join(profile, 'webgl-domains');
  await writeFile(policyFile, policy);
  const digest = createHash('sha256').update(policy).digest('hex');
  return [`--hatch-webgl-allowed-domains-file=${policyFile}`, `--hatch-webgl-allowed-domains-sha256=${digest}`];
}

async function renderScenes(pageFile: string, imageFolder: string, scenes: Scene[]) {
  let diagnostics = '';
  try {
    const executable = locateChromium();
    const profile = await mkdtemp(join(tmpdir(), 'gobble-chromium-'));
    try {
      await captureScenes(executable, profile, pageFile, imageFolder, scenes, (chunk) => {
        diagnostics = (diagnostics + chunk).slice(-4_096);
      });
    } finally {
      await rm(profile, { recursive: true, force: true, maxRetries: 3 });
    }
  } catch (error) {
    const reason = diagnostics.trim() || (error instanceof Error ? error.message : String(error));
    throw new CaptureUnavailable(`Chromium capture failed:\n${reason}`, { cause: error });
  }
}

async function captureScenes(
  executable: string, profile: string, pageFile: string, imageFolder: string,
  scenes: Scene[], log: (chunk: string) => void,
) {
  const policy = await chromiumPolicy(executable, profile);
  const timeout = AbortSignal.timeout(45_000);
  const disconnected = new AbortController();
  const signal = AbortSignal.any([timeout, disconnected.signal]);
  const browser = spawn(executable, [
    '--headless', '--no-sandbox', '--disable-gpu', '--disable-webgl', '--disable-dev-shm-usage',
    '--no-first-run', '--no-default-browser-check', '--disable-background-networking',
    '--disable-breakpad', '--disable-crash-reporter', '--disable-crashpad-for-testing',
    '--allow-file-access-from-files', '--force-color-profile=srgb', '--hide-scrollbars',
    '--remote-debugging-address=127.0.0.1', '--remote-debugging-port=0', `--user-data-dir=${profile}`,
    ...policy, 'about:blank',
  ], {
    stdio: ['ignore', 'ignore', 'pipe'],
    signal: timeout,
  });
  const closed = new Promise<void>((done) => {
    browser.once('close', () => {
      disconnected.abort(new Error('Chromium exited'));
      done();
    });
  });
  browser.on('error', (error) => disconnected.abort(error));
  browser.stderr?.setEncoding('utf8').on('data', log);
  let socket: WebSocket | undefined;
  try {
    await once(browser, 'spawn', { signal });
    socket = new WebSocket(await devToolsUrl(profile, signal));
    socket.addEventListener('error', () => disconnected.abort(new Error('DevTools WebSocket failed')));
    socket.addEventListener('close', () => disconnected.abort(new Error('DevTools WebSocket closed')));
    await once(socket, 'open', { signal });
    const send = devTools(socket, signal);
    const { targetId } = await send<{ targetId: string }>('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await send<{ sessionId: string }>('Target.attachToTarget', { targetId, flatten: true });
    const page = <T = unknown>(method: string, params?: object) => send<T>(method, params, sessionId);

    for (const scene of scenes) {
      const phone = scene.name.endsWith('-phone.jpg');
      await page('Emulation.setDeviceMetricsOverride', {
        width: phone ? 390 : 1280,
        height: phone ? 844 : 800,
        deviceScaleFactor: 1,
        mobile: phone,
      });
      const location = pathToFileURL(pageFile);
      location.search = scene.query;
      const navigation = await page<{ errorText?: string }>('Page.navigate', { url: location.href });
      if (navigation.errorText) throw new Error(`${scene.name}: ${navigation.errorText}`);

      const deadline = Date.now() + 8_000;
      let ready = false;
      while (!ready && Date.now() < deadline) {
        try {
          const evaluation = await page<{ result: { value?: boolean } }>('Runtime.evaluate', {
            expression: `location.href === ${JSON.stringify(location.href)} && window.__shotReady === true && document.fonts.status === 'loaded'`,
            returnByValue: true,
          });
          ready = evaluation.result.value === true;
        } catch (error) {
          // Navigation can replace the JavaScript context between the request and evaluation.
          if (!(error instanceof Error) || !/execution context was destroyed|Cannot find (?:default context|context)/i.test(error.message)) throw error;
        }
        if (ready) break;
        await delay(30, undefined, { signal });
      }
      if (!ready) throw new Error(`Scene never became ready: ${scene.name}`);

      const image = await captureJpeg(page, scene.name);
      await writeFile(join(imageFolder, scene.name), image);
    }
  } finally {
    socket?.close();
    browser.kill();
    await closed;
  }
}

async function assembleGobbleEscape(destination: string) {
  const manifest = new URL('./shots.json', import.meta.url);
  const scenes: Scene[] = JSON.parse(await readFile(manifest, 'utf8'));
  const stagedGame = join(destination, 'game');
  const captures = join(destination, 'screenshots');
  await mkdir(captures, { recursive: true });
  await cp(new URL('./game/', import.meta.url), stagedGame, { recursive: true });
  try {
    await renderScenes(join(stagedGame, 'index.html'), captures, scenes);
  } catch (error) {
    if (!(error instanceof CaptureUnavailable)) throw error;
    console.warn(`${error.message} Using the checked-in captures for these four scenes.`);
    for (const scene of scenes) {
      await cp(new URL(`./screenshots/${scene.name}`, import.meta.url), join(captures, scene.name));
    }
  }
  const dossierBytes = encodeSubmission(destination, limits);
  await writeFile(join(destination, 'dossier.json'), dossierBytes);
}

await assembleGobbleEscape(resolve(process.env.MAKEFUN_OUTPUT_DIR ?? 'out'));
