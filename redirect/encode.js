// MayMay 美美改名轉址頁（muse.toai.tw → maymay.toai.tw）的打包函式。
// 把訪客在舊網址存的收藏、合成台、自訂髮色、語言打包放進網址 # 後面（不會送到伺服器），
// 新網址由 src/migrate-from-muse.ts 讀回去。測試：tests/migrate-from-muse.test.mjs（直接載入這個檔案測）
function encodePayload(data, hash) {
  var keys = Object.keys(data);
  if (!keys.length) return hash || '';
  var bytes = new TextEncoder().encode(JSON.stringify(data));
  var bin = '';
  for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  var b64 = btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  var out = '#mm-import=' + b64;
  if (hash && hash.length > 1) out += '&mm-hash=' + encodeURIComponent(hash.slice(1));
  return out;
}
