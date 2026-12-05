// 2026-12-05 網站由 Muse 繆思（muse.toai.tw）改名為 MayMay 美美（maymay.toai.tw）。
// 訪客的收藏、合成台、自訂髮色、語言選擇存在瀏覽器 localStorage，綁網域；換網域後新網址讀不到。
// 舊網址 muse.toai.tw 的轉址頁會把這幾項打包放在網址 # 後面（#mm-import=…，# 後面的內容不會送到伺服器），
// 這裡在網站啟動前讀進來：只補新網址「還沒有」的項目，不覆蓋訪客在新網址已經存的東西；讀完就把 # 清掉。
// 值的格式由 App 讀取時的驗證函式（isIds、isBoard…）再把關一次，格式不對就當作沒有。

export const MIGRATE_KEYS = ['opc-saved', 'opc-board', 'muse-hair-colors', 'opc-language-choice'] as const;
const MAX_VALUE_LENGTH = 100_000;

function decodeBase64Url(value: string): string {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/');
  const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
  const bytes = Uint8Array.from(atob(padded), (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

/** 回傳實際補進來的項目名稱（給測試用） */
export function importFromOldSite(win: Window = window): string[] {
  const hash = win.location.hash;
  if (!hash.startsWith('#mm-import=')) return [];
  const params = new URLSearchParams(hash.slice(1));
  const imported: string[] = [];
  try {
    const data: unknown = JSON.parse(decodeBase64Url(params.get('mm-import') || ''));
    if (data && typeof data === 'object' && !Array.isArray(data)) {
      for (const key of MIGRATE_KEYS) {
        const value = (data as Record<string, unknown>)[key];
        if (typeof value !== 'string' || value.length > MAX_VALUE_LENGTH) continue;
        try {
          JSON.parse(value);
        } catch {
          continue;
        }
        if (win.localStorage.getItem(key) !== null) continue;
        win.localStorage.setItem(key, value);
        imported.push(key);
      }
    }
  } catch {
    /* 內容壞掉或瀏覽器不給存：當作沒有，照常開網站 */
  }
  const rest = params.get('mm-hash');
  const { pathname, search } = win.location;
  win.history.replaceState(win.history.state, '', `${pathname}${search}${rest ? `#${rest}` : ''}`);
  return imported;
}
