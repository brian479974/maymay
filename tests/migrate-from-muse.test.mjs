// 改名 MayMay（2026-12-05）：舊網址 muse.toai.tw 的轉址頁把收藏等資料放在 #mm-import= 帶過來，
// 新網址啟動前補進 localStorage。這裡用「轉址頁實際的編碼函式」產生網址，驗證：
// 正常帶得過來、不覆蓋新網址已有的資料、壞資料不會讓網站掛掉、名單外的項目不收、讀完把 # 清乾淨並保留原本的 #。
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = fileURLToPath(new URL('../', import.meta.url));
const vite = await createServer({
  root,
  server: { middlewareMode: true, hmr: false, ws: false },
  optimizeDeps: { noDiscovery: true, include: [] },
  appType: 'custom',
  logLevel: 'error',
});
after(() => vite.close());
const { importFromOldSite, MIGRATE_KEYS } = await vite.ssrLoadModule('/src/migrate-from-muse.ts');

// 轉址頁的打包函式：從 redirect/encode.js 讀出來執行，確保測的就是會上線的那一份
const encodeSrc = readFileSync(join(root, 'redirect/encode.js'), 'utf8');
const encodePayload = new Function(`${encodeSrc}; return encodePayload;`)();

function fakeWindow(hash, stored = {}) {
  const store = new Map(Object.entries(stored));
  const win = {
    location: { pathname: '/', search: '?pose=P021', hash },
    localStorage: {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
    },
    history: {
      state: null,
      replaceState(_s, _t, url) {
        const u = new URL(url, 'https://maymay.toai.tw');
        win.location.pathname = u.pathname;
        win.location.search = u.search;
        win.location.hash = u.hash;
      },
    },
  };
  return { win, store };
}

const oldData = {
  'opc-saved': JSON.stringify(['muse-port-SPR-0083', 'muse-hair-fh031']),
  'opc-board': JSON.stringify({ pose: 'P021', costume: 'muse-port-SPR-0083' }),
  'muse-hair-colors': JSON.stringify({ 'muse-hair-fh031': 'rose-pink' }),
  'opc-language-choice': JSON.stringify('tw'),
};

test('四項資料都帶得過來，# 清掉後保留網址參數', () => {
  const { win, store } = fakeWindow(encodePayload(oldData, ''));
  const got = importFromOldSite(win);
  assert.deepEqual(got.sort(), [...MIGRATE_KEYS].sort());
  for (const [k, v] of Object.entries(oldData)) assert.equal(store.get(k), v);
  assert.equal(win.location.hash, '');
  assert.equal(win.location.search, '?pose=P021');
});

test('中文內容（髮色名稱等）來回不變', () => {
  const data = { 'muse-hair-colors': JSON.stringify({ x: '玫瑰粉' }) };
  const { win, store } = fakeWindow(encodePayload(data, ''));
  importFromOldSite(win);
  assert.equal(store.get('muse-hair-colors'), data['muse-hair-colors']);
});

test('新網址已經有的項目不覆蓋', () => {
  const mine = JSON.stringify(['new-only']);
  const { win, store } = fakeWindow(encodePayload(oldData, ''), { 'opc-saved': mine });
  const got = importFromOldSite(win);
  assert.equal(store.get('opc-saved'), mine);
  assert.ok(!got.includes('opc-saved'));
  assert.ok(got.includes('opc-board'));
});

test('原本網址的 # 會保留下來', () => {
  const { win } = fakeWindow(encodePayload(oldData, '#about'));
  importFromOldSite(win);
  assert.equal(win.location.hash, '#about');
});

test('名單外的項目（例如生圖金鑰）不收', () => {
  const data = { ...oldData, 'opc-image-session-key': JSON.stringify('sk-should-not-move'), 'evil': JSON.stringify(1) };
  const { win, store } = fakeWindow(encodePayload(data, ''));
  importFromOldSite(win);
  assert.equal(store.get('opc-image-session-key'), undefined);
  assert.equal(store.get('evil'), undefined);
});

test('壞掉的資料：網站照常開、什麼都不寫、# 一樣清掉', () => {
  for (const hash of ['#mm-import=%%%', '#mm-import=e30', '#mm-import=WyJhIl0']) {
    const { win, store } = fakeWindow(hash);
    assert.doesNotThrow(() => importFromOldSite(win));
    assert.equal(store.size, 0, hash);
    assert.equal(win.location.hash, '', hash);
  }
});

test('值不是合法 JSON 的項目跳過，其他照收', () => {
  const data = { ...oldData, 'opc-board': '{壞掉' };
  const { win, store } = fakeWindow(encodePayload(data, ''));
  importFromOldSite(win);
  assert.equal(store.get('opc-board'), undefined);
  assert.equal(store.get('opc-saved'), oldData['opc-saved']);
});

test('沒有 #mm-import 時完全不動（一般訪客）', () => {
  const { win, store } = fakeWindow('#about');
  assert.deepEqual(importFromOldSite(win), []);
  assert.equal(win.location.hash, '#about');
  assert.equal(store.size, 0);
});

test('沒有任何舊資料時，轉址頁不加 #mm-import（只轉網址）', () => {
  assert.equal(encodePayload({}, '#about'), '#about');
  assert.equal(encodePayload({}, ''), '');
});
