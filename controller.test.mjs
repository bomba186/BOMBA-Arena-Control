// Run with node --test controller.test.mjs. No show server or third-party packages.
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const script = html.split('<script>')[1].split('</script>')[0];

// A narrow DOM stand-in for controller tests. Layout needs a real browser.
class Element extends EventTarget {
  value = '';
  children = [];
  dataset = {};
  style = {};
  classList = { toggle() {}, add() {}, remove() {}, contains() { return false; } };
  setAttribute(name, value) { this[name] = value; }
  removeAttribute(name) { delete this[name]; }
  append(...items) { this.children.push(...items); }
  replaceChildren(...items) { this.children = items; }
  scrollTo() {}
  querySelector() { return null; }
  querySelectorAll() { return []; }
  getContext() { return new Proxy({}, { get: () => () => ({ addColorStop() {} }) }); }
  toDataURL() { return 'data:image/jpeg;base64,'; }
}
class Socket extends EventTarget {
  static OPEN = 1;
  readyState = 1;
  send() {}
  close() { this.readyState = 3; this.dispatchEvent(new Event('close')); }
}

function setup() {
  const elements = new Map(Array.from(html.matchAll(/ id="([^"]+)"/g), m => [m[1], new Element()]));
  const document = Object.assign(new Element(), {
    getElementById: id => elements.get(id), createElement: () => new Element()
  });
  const calls = [];
  const timers = new Set();
  const context = {
    URL, AbortController, Blob, document, WebSocket: Socket, Option: Element,
    location: { protocol: 'file:' },
    setTimeout(fn) { timers.add(fn); return fn; },
    clearTimeout(fn) { timers.delete(fn); },
    async fetch(url, {method, body}) {
      const path = new URL(url).pathname;
      calls.push({path, method, body});
      if (context.offline || path.endsWith('snapshot.jpg')) throw Error('unavailable');
      const data = path.endsWith('/composition') ? context.buildDemo() : [];
      return Response.json(data);
    }
  };
  const api = runInNewContext(script + '\n;({session, fireClip, stopLayer, setParameter, choose, loadLive, pullFrame, serverFrom, startLive, clipCell})', context);
  return { ...api, calls, context, elements, timers };
}

test('demo is offline, selection and launch are independent, empty pads are inert', async () => {
  const app = setup();
  const {session} = app;
  assert.equal(session.mode, 'demo');
  const layer = session.mix.layers[0];
  const clip = layer.clips[0];
  await app.choose('clip', layer.id, clip.id);
  assert.equal(clip.connected.index, 1);
  await app.fireClip(clip.id);
  assert.equal(clip.connected.index, 3);
  await app.stopLayer(layer.id);
  assert.equal(clip.connected.index, 1);
  assert.equal(app.clipCell(layer, layer.clips[5], 5).children.length, 0);
  assert.equal(app.calls.length, 0);
  assert.throws(() => app.serverFrom('file:///tmp/'));
  assert.throws(() => app.serverFrom('https://user@example.invalid'));
});

test('three recoveries discard pending writes and stale events, one launch sends one command', async () => {
  const app = setup();
  const {session, calls, context} = app;
  app.startLive('http://arena.invalid');
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(session.online, true);
  for (let n = 0; n < 3; n++) {
    const layer = session.mix.layers[0];
    const old = session.socket;
    app.setParameter(layer.master, .32, true);
    const queued = session.writes.get(String(layer.master.id)).timer;
    context.offline = true;
    await app.loadLive(session.epoch);
    assert.equal(session.online, false);
    await app.fireClip(layer.clips[0].id);
    assert.equal(session.writes.size, 0);
    assert.equal(app.timers.has(queued), false);
    context.offline = false;
    await app.loadLive(session.epoch);
    await queued();
    old.dispatchEvent(Object.assign(new Event('message'), {data:'{"layers":[],"columns":[]}'}));
    assert.equal(session.mix.layers.length, 4);
  }
  session.monitorId = 1;
  await app.pullFrame();
  assert.equal(session.online, true);
  const clip = session.mix.layers[0].clips[0];
  await app.fireClip(clip.id);
  const writes = calls.filter(c => c.method !== 'GET');
  assert.equal(writes.length, 1);
  assert.equal(writes[0].method, 'POST');
  assert.equal(writes[0].path, '/api/v1/composition/clips/by-id/' + clip.id + '/connect');
});

test('continuous transition writes coalesce and send the final value', async () => {
  const app = setup();
  app.startLive('http://arena.invalid');
  await new Promise(resolve => setImmediate(resolve));
  const duration = app.session.mix.layers[0].transition.duration;
  for (const value of [.25, .75, 1.5]) app.setParameter(duration, value, true);
  assert.equal(app.session.writes.size, 1);
  await app.session.writes.get(String(duration.id)).timer();
  const writes = app.calls.filter(c => c.method === 'PUT');
  assert.equal(writes.length, 1);
  assert.equal(writes[0].path, '/api/v1/parameter/by-id/' + duration.id);
  assert.equal(JSON.parse(writes[0].body).value, 1.5);
});
