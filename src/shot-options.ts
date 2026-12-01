// 表情與鏡頭選項（2026-12-01）：搭配台「表情與鏡頭」點開後挑選，選好的自動寫進參考圖卡提示詞。
// 選項名稱與提示詞片段三語都在這一個檔，畫面與提示詞共用，不另抄一份。
// 每一排單選（質感可複選），第一個是預設值；什麼都沒動＝全部用預設值，提示詞照樣會有表情、鏡頭、色調三行。
// 寫法守則（tests/shot-options.test.mjs 會掃）：
//   - 表情只寫臉（眼神、眉、嘴），不寫手勢：姿勢由姿勢圖決定，寫手會打架
//   - 不寫淺景深、背景虛化、電影感、8K：實測會把臉一起糊掉
//   - 不寫臉頰顏色（腮紅）、雀斑、細紋、皺紋：寫了就會畫出來，或把人畫老
//   - 拍攝高度與取景預設「跟著姿勢圖」：姿勢圖本身有平視／高角度／低角度等五個視角
import type { Lang, Localized } from './types';
import type { Style } from './reference-picker';

export type ShotGroup = 'expression' | 'height' | 'framing' | 'lens' | 'light' | 'color';
export interface ShotOption {
  id: string;
  label: Localized;
  /** 提示詞片段（英、繁、簡）；預設值沒有額外描述時留空字串 */
  prompt: Localized;
}
export interface ShotSettings {
  expression: string;
  height: string;
  framing: string;
  lens: string;
  light: string;
  color: string;
  /** 質感（可複選） */
  texture: string[];
}

const o = (id: string, label: [string, string, string], prompt: [string, string, string]): ShotOption => ({
  id,
  label: { tw: label[0], zh: label[1], en: label[2] },
  prompt: { en: prompt[0], tw: prompt[1], zh: prompt[2] },
});

export const shotGroups: { id: ShotGroup; label: Localized; options: ShotOption[] }[] = [
  {
    id: 'expression',
    label: { tw: '表情', zh: '表情', en: 'Expression' },
    options: [
      o('natural', ['自然', '自然', 'Natural'], [
        'relaxed, natural expression, calm eyes, lips gently closed',
        '放鬆自然的神情，眼神平靜，雙唇輕閉',
        '放松自然的神情，眼神平静，双唇轻闭',
      ]),
      o('soft-smile', ['淺淺微笑', '浅浅微笑', 'Soft smile'], [
        'soft closed-mouth smile, warm eyes',
        '抿嘴淺笑，眼神溫暖',
        '抿嘴浅笑，眼神温暖',
      ]),
      o('laugh', ['開懷大笑', '开怀大笑', 'Big laugh'], [
        'genuine big laugh, mouth open, eyes crinkled with joy',
        '開懷大笑，嘴巴張開，笑得瞇起眼',
        '开怀大笑，嘴巴张开，笑得眯起眼',
      ]),
      o('surprised', ['驚訝', '惊讶', 'Surprised'], [
        'surprised, eyebrows raised, eyes wide, lips slightly parted',
        '驚訝，眉毛上揚，眼睛睜大，雙唇微張',
        '惊讶，眉毛上扬，眼睛睁大，双唇微张',
      ]),
      o('thoughtful', ['沉思', '沉思', 'Thoughtful'], [
        'thoughtful, gaze slightly off-camera, brows gently drawn together',
        '若有所思，視線略偏離鏡頭，眉頭微蹙',
        '若有所思，视线略偏离镜头，眉头微蹙',
      ]),
      o('pout', ['俏皮嘟嘴', '俏皮嘟嘴', 'Playful pout'], [
        'playful pout, one eyebrow slightly raised',
        '俏皮嘟嘴，一側眉毛微揚',
        '俏皮嘟嘴，一侧眉毛微扬',
      ]),
      o('confident', ['自信直視', '自信直视', 'Confident'], [
        'confident, steady direct gaze into the lens, slight smile',
        '自信，直視鏡頭，嘴角微揚',
        '自信，直视镜头，嘴角微扬',
      ]),
      o('cool', ['冷酷時尚', '冷酷时尚', 'Cool editorial'], [
        'cool high-fashion look, neutral mouth, intense gaze into the lens',
        '冷酷時尚感，嘴角平直，眼神銳利直視鏡頭',
        '冷酷时尚感，嘴角平直，眼神锐利直视镜头',
      ]),
      o('gentle', ['溫柔', '温柔', 'Gentle'], [
        'gentle, tender look, soft eyes, faint smile',
        '溫柔，眼神柔和，淡淡微笑',
        '温柔，眼神柔和，淡淡微笑',
      ]),
      o('determined', ['堅定', '坚定', 'Determined'], [
        'determined, focused eyes, jaw set, lips pressed together',
        '堅定，目光專注，下顎收緊，雙唇緊閉',
        '坚定，目光专注，下颌收紧，双唇紧闭',
      ]),
    ],
  },
  {
    id: 'height',
    label: { tw: '拍攝高度', zh: '拍摄高度', en: 'Camera height' },
    options: [
      o('pose', ['跟著姿勢圖', '跟随姿势图', 'Follow pose'], ['', '', '']),
      o('eye', ['平視', '平视', 'Eye level'], ['eye-level camera', '平視機位', '平视机位']),
      o('low', ['低角度仰拍', '低角度仰拍', 'Low angle'], [
        'low angle, camera slightly below chest height looking up',
        '低角度，鏡頭略低於胸口往上拍',
        '低角度，镜头略低于胸口往上拍',
      ]),
      o('high', ['高角度俯拍', '高角度俯拍', 'High angle'], [
        'high angle, camera slightly above head height looking down',
        '高角度，鏡頭略高於頭頂往下拍',
        '高角度，镜头略高于头顶往下拍',
      ]),
    ],
  },
  {
    id: 'framing',
    label: { tw: '取景', zh: '取景', en: 'Framing' },
    options: [
      o('pose', ['跟著姿勢圖', '跟随姿势图', 'Follow pose'], ['', '', '']),
      o('full', ['全身', '全身', 'Full body'], [
        'full body from head to toe, with space around the feet',
        '全身入鏡，從頭到腳，腳下留白',
        '全身入镜，从头到脚，脚下留白',
      ]),
      o('knee', ['膝上', '膝上', 'Knees up'], ['framed from the knees up', '膝蓋以上取景', '膝盖以上取景']),
      o('waist', ['腰上半身', '腰上半身', 'Waist up'], ['framed from the waist up', '腰部以上取景', '腰部以上取景']),
      o('chest', ['胸上特寫', '胸上特写', 'Chest up'], [
        'close-up from the chest up',
        '胸口以上的特寫',
        '胸口以上的特写',
      ]),
      o('face', ['臉部特寫', '脸部特写', 'Face close-up'], [
        'tight close-up of the face and shoulders',
        '臉與肩膀的近距離特寫',
        '脸与肩膀的近距离特写',
      ]),
    ],
  },
  {
    id: 'lens',
    label: { tw: '焦段', zh: '焦段', en: 'Lens' },
    options: [
      o('50', ['50mm 標準', '50mm 标准', '50mm standard'], [
        'natural 50mm perspective',
        '50mm 標準鏡頭的自然透視',
        '50mm 标准镜头的自然透视',
      ]),
      o('35', ['35mm 廣一點', '35mm 广一点', '35mm wider'], [
        '35mm lens, slightly wider view',
        '35mm 鏡頭，視角稍廣',
        '35mm 镜头，视角稍广',
      ]),
      o('85', ['85mm 人像', '85mm 人像', '85mm portrait'], [
        '85mm portrait lens, gently compressed perspective',
        '85mm 人像鏡頭，透視略為壓縮',
        '85mm 人像镜头，透视略为压缩',
      ]),
      o('135', ['135mm 長焦', '135mm 长焦', '135mm telephoto'], [
        '135mm telephoto lens, strongly compressed perspective',
        '135mm 長焦鏡頭，透視明顯壓縮',
        '135mm 长焦镜头，透视明显压缩',
      ]),
    ],
  },
  {
    id: 'light',
    label: { tw: '光線', zh: '光线', en: 'Light' },
    options: [
      o('style', ['跟著畫面風格', '跟随画面风格', 'Follow style'], ['', '', '']),
      o('window', ['柔和窗光', '柔和窗光', 'Window light'], [
        'soft window daylight from one side',
        '單側柔和的窗邊自然光',
        '单侧柔和的窗边自然光',
      ]),
      o('softbox', ['影棚柔光箱', '影棚柔光箱', 'Softbox'], [
        'large softbox key light, even and flattering',
        '大型柔光箱主光，均勻討喜',
        '大型柔光箱主光，均匀讨喜',
      ]),
      o('rembrandt', ['林布蘭光', '伦勃朗光', 'Rembrandt'], [
        'Rembrandt lighting from one side, with a small triangle of light under the eye on the shadow side of the face',
        '林布蘭光：單側打光，暗側眼下有一塊小三角形亮區',
        '伦勃朗光：单侧打光，暗侧眼下有一块小三角形亮区',
      ]),
      o('rim', ['側逆光輪廓', '侧逆光轮廓', 'Rim light'], [
        'back-side light outlining the hair and shoulders, soft fill light on the face',
        '側逆光勾出頭髮與肩膀輪廓，臉部有柔和補光',
        '侧逆光勾出头发与肩膀轮廓，脸部有柔和补光',
      ]),
    ],
  },
  {
    id: 'color',
    label: { tw: '色調', zh: '色调', en: 'Color' },
    options: [
      o('natural', ['自然真實', '自然真实', 'True to life'], [
        'colors true to the references, neutral white balance',
        '色彩忠於參考圖，白平衡中性',
        '色彩忠于参考图，白平衡中性',
      ]),
      o('warm-film', ['暖調底片', '暖调胶片', 'Warm film'], [
        'warm film tones, soft contrast, fine film grain',
        '暖色底片色調，對比柔和，細緻底片顆粒',
        '暖色胶片色调，对比柔和，细致胶片颗粒',
      ]),
      o('cool', ['冷調', '冷调', 'Cool tones'], [
        'cool blue-teal tones, clean deep shadows',
        '偏藍綠的冷色調，暗部乾淨深沉',
        '偏蓝绿的冷色调，暗部干净深沉',
      ]),
      o('muted', ['低飽和霧面', '低饱和雾面', 'Muted matte'], [
        'muted, low-saturation matte tones, lifted blacks',
        '低飽和霧面色調，黑色略微提亮',
        '低饱和雾面色调，黑色略微提亮',
      ]),
      o('airy', ['明亮清透', '明亮清透', 'Bright and airy'], [
        'bright, airy high-key tones, clean whites',
        '明亮清透的高調色彩，白色乾淨',
        '明亮清透的高调色彩，白色干净',
      ]),
      o('vivid', ['商業高彩度', '商业高饱和', 'Vivid commercial'], [
        'vivid, clean commercial color, crisp contrast',
        '鮮明乾淨的商業色彩，對比清楚',
        '鲜明干净的商业色彩，对比清楚',
      ]),
    ],
  },
];

/** 質感（可複選）；動漫插畫不適用，「手機原片感」跟「影棚質感」互相衝突也不適用 */
export const textureOptions: (ShotOption & { line: Localized; off: Style[] })[] = [
  {
    ...o('skin', ['真實肌膚', '真实肌肤', 'Real skin'], [
      'natural skin texture with visible pores and a natural sheen, no airbrushing, no beauty filter',
      '自然膚質，看得到毛孔與自然光澤，不磨皮、不美顏',
      '自然肤质，看得到毛孔与自然光泽，不磨皮、不美颜',
    ]),
    line: { en: 'SKIN', tw: '肌膚', zh: '肌肤' },
    off: ['anime'],
  },
  {
    ...o('raw', ['手機原片感', '手机原片感', 'Raw phone photo'], [
      'looks like a raw, unedited smartphone photo, subtle sensor grain, no HDR glow',
      '像沒修過的手機原始照片，有細微感光顆粒，沒有 HDR 光暈',
      '像没修过的手机原始照片，有细微感光颗粒，没有 HDR 光晕',
    ]),
    line: { en: 'REALISM', tw: '寫實', zh: '写实' },
    off: ['anime', 'studio'],
  },
];

/** 動漫插畫不寫焦段 */
export const lensOffStyles: Style[] = ['anime'];

export const defaultShot: ShotSettings = {
  expression: 'natural',
  height: 'pose',
  framing: 'pose',
  lens: '50',
  light: 'style',
  color: 'natural',
  texture: [],
};

export function shotOption(group: ShotGroup, id: string): ShotOption {
  const options = shotGroups.find((g) => g.id === group)!.options;
  return options.find((option) => option.id === id) || options[0];
}

/** 跟預設值不同的選項（摘要列與測試用）；質感照勾選順序 */
export function changedShotLabels(shot: ShotSettings, lang: Lang, style: Style): string[] {
  const labels = shotGroups
    .filter((g) => shot[g.id] !== defaultShot[g.id] && !(g.id === 'lens' && lensOffStyles.includes(style)))
    .map((g) => shotOption(g.id, shot[g.id]).label[lang]);
  for (const t of textureOptions)
    if (shot.texture.includes(t.id) && !t.off.includes(style)) labels.push(t.label[lang]);
  return labels;
}

/** 拍攝高度或取景有指定＝姿勢圖只管姿勢，鏡頭照「鏡頭」那行 */
export const shotOverridesPoseCamera = (shot?: ShotSettings) =>
  !!shot && (shot.height !== defaultShot.height || shot.framing !== defaultShot.framing);
