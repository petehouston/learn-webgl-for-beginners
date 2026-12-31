// Every slider: its name, and the lowest and highest value
export const SLIDERS = [
  { title: 'Light', items: [
    { key: 'exposure', name: 'Exposure' },
    { key: 'contrast', name: 'Contrast' },
    { key: 'highlights', name: 'Highlights' },
    { key: 'shadows', name: 'Shadows' }
  ] },
  { title: 'Color', items: [
    { key: 'warmth', name: 'Warmth' },
    { key: 'tint', name: 'Tint' },
    { key: 'color', name: 'Color' }
  ] },
  { title: 'Detail', items: [
    { key: 'clarity', name: 'Clarity' },
    { key: 'sharpness', name: 'Sharpness', low: 0 },
    { key: 'fade', name: 'Fade', low: 0 },
    { key: 'vignette', name: 'Vignette', low: 0 },
    { key: 'grain', name: 'Grain', low: 0 }
  ] }
];

export const KEYS = SLIDERS.flatMap(({ items }) => items.map(({ key }) => key));

// A look: some sliders, a color for the shadows, one for the highlights, and black and white
const look = (name, sliders, shadows = '#808080', lights = '#808080', gray = 0) =>
  ({ name, sliders, shadows, lights, gray });
export const LOOKS = {
  none: look('Original', {}),
  sunny: look('Sunny', { exposure: 0.12, warmth: 0.35, color: 0.25, shadows: 0.2 },
    '#7d8290', '#98855f'),
  teal: look('Cinema', { contrast: 0.3, color: 0.1, vignette: 0.25 }, '#547f8c', '#a5835a'),
  film: look('Old film', { fade: 0.5, warmth: 0.15, color: -0.15, grain: 0.3 },
    '#75857a', '#92836c'),
  arctic: look('Arctic', { warmth: -0.35, exposure: 0.1, clarity: 0.25 },
    '#6f80a0', '#7e8a92'),
  velvet: look('Velvet', { contrast: 0.15, color: 0.2, clarity: -0.3 },
    '#866b9b', '#a0787c'),
  silver: look('Silver', { contrast: 0.25, clarity: 0.3 }, '#808080', '#808080', 1),
  noir: look('Noir', { contrast: 0.7, vignette: 0.5, grain: 0.35, exposure: -0.1 },
    '#808080', '#808080', 1),
  sepia: look('Sepia', { fade: 0.3, contrast: 0.1 }, '#8c7a62', '#96866a', 1)
};

export const BRUSHES = {
  lighten: { name: 'Lighten', channel: 0, value: 1 },
  darken: { name: 'Darken', channel: 0, value: 0 },
  vivid: { name: 'More color', channel: 1, value: 1 },
  gray: { name: 'Take color away', channel: 1, value: 0 },
  blur: { name: 'Blur', channel: 2, value: 1 },
  erase: { name: 'Erase', channel: -1, value: 0 }
};

export const RATIOS = { Free: 0, '1:1': 1, '4:5': 4 / 5, '3:2': 3 / 2, '16:9': 16 / 9 };

export const SAMPLES = [
  { file: 'lake.webp', name: 'Mountain lake' },
  { file: 'coast.webp', name: 'Coast road' },
  { file: 'fruit.webp', name: 'Still life' }
];

// Everything that describes an edited photo. The photo itself is never changed
export const createEdit = () => ({
  sliders: Object.fromEntries(KEYS.map((key) => [key, 0])),
  look: 'none',
  strength: 1,
  curve: [[0, 0], [1, 1]],
  crop: [0, 0, 1, 1],              // left, top, width, height
  turns: 0,                        // quarter turns to the right
  flip: false,
  angle: 0,                        // degrees
  strokes: []
});
