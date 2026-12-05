/** Keep reference names recognizable while making every download unique. */
export function downloadFilename(name: string, extension: string): string {
  const timestamp = new Date().toISOString().replace(/[-:]/g, '').replace('T', '-').replace('Z', '');
  // 2026-12-05 改名 MayMay：素材編號仍是 muse- 開頭（收藏與使用次數靠它對應，不能改），下載檔名換成 maymay-
  return `${name.replace(/^muse-/, 'maymay-')}-${timestamp}-${crypto.randomUUID().slice(0, 8)}.${extension}`;
}
