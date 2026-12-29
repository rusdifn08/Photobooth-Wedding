export interface StickerPreset {
  id: string;
  kind: 'badge' | 'typographic' | 'crest' | 'sparkle';
  label: string;
  textColor: string;
  bgColor: string;
  borderColor: string;
}

export const WEDDING_STICKER_CATALOG: readonly StickerPreset[] = [
  {
    id: 'team-rusdi',
    kind: 'badge',
    label: 'Team Rusdi',
    textColor: '#FDFBF7',
    bgColor: '#1B1815',
    borderColor: '#D4B47A',
  },
  {
    id: 'team-risa',
    kind: 'badge',
    label: 'Team Risa',
    textColor: '#1B1815',
    bgColor: '#FAF7F2',
    borderColor: '#8C6D3F',
  },
  {
    id: 'sah',
    kind: 'typographic',
    label: 'SAH!',
    textColor: '#FDFBF7',
    bgColor: '#7A5C30',
    borderColor: '#DFC38D',
  },
  {
    id: 'just-married',
    kind: 'badge',
    label: 'Just Married',
    textColor: '#1B1815',
    bgColor: '#F2ECE1',
    borderColor: '#7A5C30',
  },
  {
    id: 'rr-2026',
    kind: 'crest',
    label: 'R&R 2026',
    textColor: '#E4CCA0',
    bgColor: '#1A1816',
    borderColor: '#D4B47A',
  },
  {
    id: 'with-love',
    kind: 'typographic',
    label: 'With Love',
    textColor: '#FDFBF7',
    bgColor: '#9E3830',
    borderColor: '#E5B5AE',
  },
  {
    id: 'botanical',
    kind: 'badge',
    label: 'Forever & Always',
    textColor: '#FDFBF7',
    bgColor: '#3D543E',
    borderColor: '#A7B8A5',
  },
  {
    id: 'star-moment',
    kind: 'sparkle',
    label: '✦ Best Night',
    textColor: '#141311',
    bgColor: '#DFC38D',
    borderColor: '#8C6D3F',
  },
];
