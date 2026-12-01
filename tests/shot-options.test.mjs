// 表情與鏡頭（2026-12-01）：選項三語齊全、禁用詞、預設值、組合寫進提示詞、跟姿勢圖與畫風句不打架
import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = fileURLToPath(new URL('../', import.meta.url));
const beforePrompts = JSON.parse(
  readFileSync(join(root, 'tests/fixtures/prompts-before-hairstyle.json'), 'utf8'),
);
const vite = await createServer({
  root,
  server: { middlewareMode: true, hmr: false, ws: false },
  optimizeDeps: { noDiscovery: true, include: [] },
  appType: 'custom',
  logLevel: 'error',
});
const card = await vite.ssrLoadModule('/src/reference-card.ts');
const shots = await vite.ssrLoadModule('/src/shot-options.ts');
after(() => vite.close());

const L = (v) => ({ zh: v, tw: v, en: v });
const variant = (id, original, extra = {}) => ({
  id,
  angle: 'front',
  label: L('front'),
  thumbnail: original,
  image: original,
  original,
  ...extra,
});
const pose = { kind: 'pose', title: L('p'), keywords: L('p'), variant: variant('p', 'x/p.png') };
const depthPose = {
  kind: 'pose',
  title: L('p'),
  keywords: L('p'),
  variant: variant('p', 'x/p-depth.png', { depthMap: true }),
};
const costume = { kind: 'costume', title: L('c'), keywords: L('c'), variant: variant('c', 'x/c.png') };
const character = { kind: 'character', title: L('h'), keywords: L('h'), variant: variant('h', 'x/h.png') };
const d = shots.defaultShot;
const prompt = (refs, shot, extra = {}) =>
  card.buildCardPrompt(refs, { style: 'follow', aspect: 'portrait', notes: '', lang: 'en', shot, ...extra });
const allOptions = [...shots.shotGroups.flatMap((g) => g.options), ...shots.textureOptions];

test('每個選項都有三語名稱；非預設選項三語提示詞都有內容；預設值是每排第一個', () => {
  for (const group of shots.shotGroups) {
    assert.equal(d[group.id], group.options[0].id, group.id);
    for (const lang of ['en', 'tw', 'zh']) assert.ok(group.label[lang], `${group.id} ${lang}`);
    const ids = group.options.map((o) => o.id);
    assert.equal(new Set(ids).size, ids.length, `${group.id} 編號重複`);
  }
  for (const option of allOptions)
    for (const lang of ['en', 'tw', 'zh']) assert.ok(option.label[lang], `${option.id} ${lang} 名稱`);
  const blankDefaults = new Set(['height:pose', 'framing:pose', 'light:style']);
  for (const group of shots.shotGroups)
    for (const option of group.options) {
      const blank = blankDefaults.has(`${group.id}:${option.id}`);
      for (const lang of ['en', 'tw', 'zh'])
        assert.equal(!option.prompt[lang], blank, `${group.id}:${option.id} ${lang} 提示詞`);
    }
});

test('禁用詞：不寫手勢、淺景深、背景虛化、電影感、腮紅、雀斑、細紋皺紋（寫了會畫出來或把臉糊掉）', () => {
  const banned =
    /\b(hands?|fingers?|chin|shallow|depth of field|bokeh|blur|cinematic|8k|blush|flush|freckles?|moles?|wrinkles?|fine lines|aged?)\b|景深|虛化|虚化|模糊|電影感|电影感|腮紅|腮红|臉紅|脸红|雀斑|細紋|细纹|皺紋|皱纹|手勢|手势|托腮|下巴/i;
  // 反向對照：已知的壞寫法（貼文原句、舊配方）一定要抓得到，不然這道檢查是假綠
  for (const bad of [
    'thinking with hand near chin',
    'shallow depth of field',
    'soft bokeh background',
    'cinematic 8K portrait',
    'soft pink blush',
    'visible pores, fine lines',
    '淺景深',
    '兩頰腮紅',
    '手托下巴',
  ])
    assert.match(bad, banned, bad);
  for (const option of allOptions)
    for (const lang of ['en', 'tw', 'zh'])
      assert.doesNotMatch(option.prompt[lang], banned, `${option.id} ${lang}: ${option.prompt[lang]}`);
});

test('沒傳表情與鏡頭（舊呼叫方式）＝英文提示詞跟改版前一字不差', () => {
  assert.equal(
    card.buildCardPrompt([character, costume, pose], { style: 'follow', aspect: 'portrait', notes: '' }),
    beforePrompts.full,
  );
});

test('都沒選＝預設值：表情、鏡頭、色調三行；沒有光線與質感行；姿勢句不變', () => {
  const text = prompt([character, costume, pose], d);
  assert.ok(text.startsWith(beforePrompts.full.split('\nAvoid:')[0]), '前段應與舊版相同');
  assert.match(
    text,
    /\nEXPRESSION: relaxed, natural expression, calm eyes, lips gently closed\. Change only the expression; the face design stays the same\.\n/,
  );
  assert.match(
    text,
    /\nCAMERA: camera height and framing follow the pose panel; natural 50mm perspective; shot by another person, not a selfie; face in sharp focus\.\n/,
  );
  assert.match(text, /\nCOLOR: colors true to the references, neutral white balance\.\nAvoid:/);
  assert.doesNotMatch(text, /LIGHT:|SKIN:|REALISM:/);
  assert.ok(text.includes('and keep the same framing'));
  // 沒有人物參考：不寫「人物設計保持不變」
  assert.doesNotMatch(prompt([costume, pose], d), /face design stays the same/);
});

test('全部指定：各行照選項寫入；姿勢句改成鏡頭照「鏡頭」那行；影棚畫風拿掉柔和均勻光', () => {
  const shot = {
    expression: 'laugh',
    height: 'low',
    framing: 'waist',
    lens: '85',
    light: 'rembrandt',
    color: 'warm-film',
    texture: ['skin', 'raw'],
  };
  const text = prompt([character, costume, pose], shot, { style: 'studio' });
  for (const [group, id] of Object.entries(shot).filter(([g]) => g !== 'texture'))
    assert.ok(text.includes(shots.shotOption(group, id).prompt.en), `${group}:${id}`);
  assert.match(text, /\nLIGHT: Rembrandt lighting/);
  assert.match(text, /\nSKIN: natural skin texture/);
  assert.doesNotMatch(text, /REALISM:/, '手機原片感跟影棚質感衝突，不加');
  assert.ok(!text.includes('keep the same framing'));
  assert.ok(text.includes('camera height and framing follow the CAMERA line below'));
  assert.ok(text.includes('Style: polished studio fashion photography.'));
  assert.ok(!text.includes('soft, even lighting'));
  // 沒選光線時，影棚畫風句照舊
  assert.ok(prompt([costume, pose], d, { style: 'studio' }).includes('with soft, even lighting'));
  // 深度圖也改
  const depth = prompt([costume, depthPose], { ...d, height: 'high' });
  assert.ok(depth.includes('Use only the pose and overlapping limbs; camera height and framing follow'));
  assert.ok(depth.includes('framing as in the pose panel'), '只指定高度：取景同姿勢圖');
});

test('動漫插畫：不寫焦段與質感（選了也不寫）；摘要也不列', () => {
  const shot = { ...d, lens: '135', texture: ['skin', 'raw'], expression: 'cool' };
  const text = prompt([costume, pose], shot, { style: 'anime' });
  assert.doesNotMatch(text, /mm|SKIN:|REALISM:/);
  assert.ok(text.includes('cool high-fashion look'));
  assert.deepEqual(shots.changedShotLabels(shot, 'tw', 'anime'), ['冷酷時尚']);
  assert.deepEqual(shots.changedShotLabels(shot, 'tw', 'photo'), [
    '冷酷時尚',
    '135mm 長焦',
    '真實肌膚',
    '手機原片感',
  ]);
  assert.deepEqual(shots.changedShotLabels(d, 'tw', 'photo'), []);
});

test('繁中、簡中：預設三行與指定光線都用該語言的標籤', () => {
  const tw = prompt([character, costume, pose], { ...d, light: 'window' }, { lang: 'tw' });
  assert.match(tw, /\n表情：放鬆自然的神情.*只改變表情，人物設計保持不變。\n鏡頭：拍攝高度與取景跟隨姿勢圖；/);
  assert.match(tw, /\n光線：單側柔和的窗邊自然光。\n色調：色彩忠於參考圖，白平衡中性。\n避免：/);
  const zh = prompt([costume, pose], { ...d, framing: 'face' }, { lang: 'zh' });
  assert.match(zh, /\n镜头：拍摄高度同姿势图；脸与肩膀的近距离特写；/);
  assert.ok(zh.includes('拍摄高度与取景依下方「镜头」那行'));
});
