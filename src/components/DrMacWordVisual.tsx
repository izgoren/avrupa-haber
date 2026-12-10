import type { DrMacWordEntry } from '../utils/drMacVectorStore';

function withBaseUrl(relativePath: string): string {
  const base =
    typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL
      ? import.meta.env.BASE_URL
      : '/';
  const cleanBase = base.endsWith('/') ? base : `${base}/`;
  const cleanPath = relativePath.replace(/^\/+/, '');
  return `${cleanBase}${cleanPath}`;
}

/**
 * 6x4 WebP Sprite Sheet (public/images/drmac-cards-sprite.webp, ~212 KB total)
 * Covers all 22 words of 1. Ders + bonus core icons with custom gouache illustrations.
 */
const SPRITE_TILES: Record<string, [number, number]> = {
  // Row 0
  'dm-155': [0, 0], // flower
  'dm-171': [1, 0], // garden
  'dm-077': [2, 0], // child
  'dm-059': [3, 0], // brother
  'dm-379': [4, 0], // sister
  'dm-199': [5, 0], // home / house
  // Row 1
  'dm-358': [0, 1], // school
  'dm-079': [1, 1], // city
  'dm-464': [2, 1], // village
  'dm-093': [3, 1], // country
  'dm-017': [4, 1], // and
  'dm-275': [5, 1], // near
  // Row 2
  'dm-142': [0, 2], // far
  'dm-187': [1, 2], // happy
  'dm-018': [2, 2], // angry
  'dm-081': [3, 2], // clean
  'dm-109': [4, 2], // dirty
  'dm-294': [5, 2], // old
  // Row 3
  'dm-502': [0, 3], // young
  'dm-503': [1, 3], // You are young
  'dm-350': [2, 3], // rich
  'dm-323': [3, 3], // poor
  'dm-021': [4, 3], // apple
  'dm-052': [5, 3], // book
  // Natural exact cognates sharing the same illustrated subject
  'dm-179': [5, 2], // grandfather -> elderly grandfather illustration
};

type PaletteKey =
  | 'cream'
  | 'sky'
  | 'mint'
  | 'peach'
  | 'amber'
  | 'rose'
  | 'indigo'
  | 'slate';

const PALETTES: Record<PaletteKey, { bg: string; accent: string; soft: string; stroke: string }> = {
  cream: { bg: '#FFF7E8', accent: '#D97706', soft: '#FDE68A', stroke: '#92400E' },
  sky: { bg: '#EFF8FF', accent: '#0284C7', soft: '#BAE6FD', stroke: '#075985' },
  mint: { bg: '#ECFDF5', accent: '#0D9488', soft: '#99F6E4', stroke: '#115E59' },
  peach: { bg: '#FFF1EB', accent: '#EA580C', soft: '#FED7AA', stroke: '#9A3412' },
  amber: { bg: '#FEFCE8', accent: '#CA8A04', soft: '#FEF08A', stroke: '#854D0E' },
  rose: { bg: '#FFF1F2', accent: '#E11D48', soft: '#FECDD3', stroke: '#9F1239' },
  indigo: { bg: '#EEF2FF', accent: '#4F46E5', soft: '#C7D2FE', stroke: '#3730A3' },
  slate: { bg: '#F1F5F9', accent: '#475569', soft: '#CBD5E1', stroke: '#1E293B' },
};

type VisualSpec =
  | { type: 'number'; label: string; dots: number; palette: PaletteKey }
  | { type: 'day'; abbr: string; idx: number; palette: PaletteKey }
  | { type: 'spatial'; mode: string; palette: PaletteKey }
  | { type: 'compare'; mode: string; palette: PaletteKey }
  | { type: 'time'; mode: string; palette: PaletteKey }
  | { type: 'face'; mood: string; palette: PaletteKey }
  | { type: 'scene'; icon: string; palette: PaletteKey };

const WORD_VISUAL_BY_ID: Record<string, VisualSpec> = {
  // Numbers & Quantities
  'dm-296': { type: 'number', label: '1', dots: 1, palette: 'mint' },
  'dm-449': { type: 'number', label: '2', dots: 2, palette: 'sky' },
  'dm-428': { type: 'number', label: '3', dots: 3, palette: 'peach' },
  'dm-162': { type: 'number', label: '4', dots: 4, palette: 'indigo' },
  'dm-154': { type: 'number', label: '5', dots: 5, palette: 'amber' },
  'dm-381': { type: 'number', label: '6', dots: 6, palette: 'rose' },
  'dm-370': { type: 'number', label: '7', dots: 7, palette: 'mint' },
  'dm-127': { type: 'number', label: '8', dots: 8, palette: 'sky' },
  'dm-283': { type: 'number', label: '9', dots: 9, palette: 'peach' },
  'dm-413': { type: 'number', label: '10', dots: 10, palette: 'indigo' },
  'dm-num-30': { type: 'number', label: '30', dots: 12, palette: 'peach' },
  'dm-num-40': { type: 'number', label: '40', dots: 12, palette: 'indigo' },
  'dm-num-50': { type: 'number', label: '50', dots: 12, palette: 'amber' },
  'dm-num-60': { type: 'number', label: '60', dots: 12, palette: 'rose' },
  'dm-num-70': { type: 'number', label: '70', dots: 12, palette: 'mint' },
  'dm-num-80': { type: 'number', label: '80', dots: 12, palette: 'sky' },
  'dm-num-90': { type: 'number', label: '90', dots: 12, palette: 'peach' },
  'dm-num-half': { type: 'number', label: '½', dots: 12, palette: 'sky' },
  'dm-210': { type: 'number', label: '100', dots: 12, palette: 'amber' },
  'dm-427': { type: 'number', label: '1K', dots: 12, palette: 'mint' },
  'dm-263': { type: 'number', label: '1M', dots: 12, palette: 'rose' },
  'dm-152': { type: 'number', label: '1.', dots: 1, palette: 'amber' },
  'dm-230': { type: 'compare', mode: 'last', palette: 'slate' },
  'dm-001': { type: 'compare', mode: 'few', palette: 'mint' },
  'dm-002': { type: 'compare', mode: 'many', palette: 'peach' },
  'dm-254': { type: 'compare', mode: 'many', palette: 'indigo' },
  'dm-388': { type: 'compare', mode: 'some', palette: 'sky' },
  'dm-014': { type: 'compare', mode: 'all', palette: 'mint' },
  'dm-015': { type: 'compare', mode: 'all', palette: 'amber' },
  'dm-132': { type: 'compare', mode: 'all', palette: 'indigo' },
  'dm-224': { type: 'compare', mode: 'only', palette: 'peach' },
  'dm-297': { type: 'compare', mode: 'only', palette: 'sky' },
  'dm-269': { type: 'compare', mode: 'more', palette: 'mint' },
  'dm-285': { type: 'compare', mode: 'none', palette: 'slate' },
  'dm-288': { type: 'compare', mode: 'none', palette: 'slate' },
  'dm-110': { type: 'compare', mode: 'divide', palette: 'peach' },
  'dm-133': { type: 'compare', mode: 'except', palette: 'rose' },

  // Days of Week
  'dm-266': { type: 'day', abbr: 'MON', idx: 1, palette: 'sky' },
  'dm-446': { type: 'day', abbr: 'TUE', idx: 2, palette: 'mint' },
  'dm-478': { type: 'day', abbr: 'WED', idx: 3, palette: 'indigo' },
  'dm-431': { type: 'day', abbr: 'THU', idx: 4, palette: 'amber' },
  'dm-164': { type: 'day', abbr: 'FRI', idx: 5, palette: 'peach' },
  'dm-355': { type: 'day', abbr: 'SAT', idx: 6, palette: 'rose' },
  'dm-407': { type: 'day', abbr: 'SUN', idx: 7, palette: 'amber' },

  // Time, Seasons & Frequency
  'dm-270': { type: 'time', mode: 'morning', palette: 'amber' },
  'dm-010': { type: 'time', mode: 'afternoon', palette: 'cream' },
  'dm-131': { type: 'time', mode: 'evening', palette: 'peach' },
  'dm-282': { type: 'time', mode: 'night', palette: 'indigo' },
  'dm-261': { type: 'time', mode: 'midnight', palette: 'indigo' },
  'dm-435': { type: 'time', mode: 'today', palette: 'mint' },
  'dm-437': { type: 'time', mode: 'tomorrow', palette: 'sky' },
  'dm-500': { type: 'time', mode: 'yesterday', palette: 'slate' },
  'dm-290': { type: 'time', mode: 'now', palette: 'rose' },
  'dm-042': { type: 'time', mode: 'before', palette: 'slate' },
  'dm-009': { type: 'time', mode: 'after', palette: 'sky' },
  'dm-231': { type: 'time', mode: 'after', palette: 'peach' },
  'dm-016': { type: 'time', mode: 'always', palette: 'mint' },
  'dm-461': { type: 'time', mode: 'usually', palette: 'sky' },
  'dm-172': { type: 'time', mode: 'usually', palette: 'indigo' },
  'dm-293': { type: 'time', mode: 'often', palette: 'amber' },
  'dm-390': { type: 'time', mode: 'sometimes', palette: 'peach' },
  'dm-335': { type: 'time', mode: 'rarely', palette: 'slate' },
  'dm-189': { type: 'time', mode: 'rarely', palette: 'rose' },
  'dm-278': { type: 'time', mode: 'never', palette: 'rose' },
  'dm-011': { type: 'time', mode: 'again', palette: 'mint' },
  'dm-099': { type: 'time', mode: 'day', palette: 'amber' },
  'dm-479': { type: 'time', mode: 'week', palette: 'sky' },
  'dm-268': { type: 'time', mode: 'month', palette: 'indigo' },
  'dm-498': { type: 'time', mode: 'year', palette: 'mint' },
  'dm-432': { type: 'time', mode: 'clock', palette: 'cream' },
  'dm-395': { type: 'scene', icon: 'spring', palette: 'mint' },
  'dm-406': { type: 'scene', icon: 'sun', palette: 'amber' },
  'dm-139': { type: 'scene', icon: 'autumn', palette: 'peach' },
  'dm-488': { type: 'scene', icon: 'winter', palette: 'sky' },
  'dm-361': { type: 'scene', icon: 'seasons', palette: 'cream' },
  'dm-477': { type: 'scene', icon: 'weather', palette: 'sky' },

  // Spatial, Prepositions & Directions
  'dm-215': { type: 'spatial', mode: 'in', palette: 'mint' },
  'dm-220': { type: 'spatial', mode: 'in', palette: 'sky' },
  'dm-304': { type: 'spatial', mode: 'out', palette: 'peach' },
  'dm-305': { type: 'spatial', mode: 'out', palette: 'amber' },
  'dm-295': { type: 'spatial', mode: 'on', palette: 'sky' },
  'dm-306': { type: 'spatial', mode: 'over', palette: 'indigo' },
  'dm-452': { type: 'spatial', mode: 'under', palette: 'peach' },
  'dm-045': { type: 'spatial', mode: 'behind', palette: 'slate' },
  'dm-048': { type: 'spatial', mode: 'between', palette: 'mint' },
  'dm-281': { type: 'spatial', mode: 'nextto', palette: 'amber' },
  'dm-024': { type: 'spatial', mode: 'around', palette: 'indigo' },
  'dm-429': { type: 'spatial', mode: 'through', palette: 'mint' },
  'dm-458': { type: 'spatial', mode: 'up', palette: 'mint' },
  'dm-116': { type: 'spatial', mode: 'down', palette: 'peach' },
  'dm-236': { type: 'spatial', mode: 'left', palette: 'sky' },
  'dm-351': { type: 'spatial', mode: 'right', palette: 'indigo' },
  'dm-160': { type: 'spatial', mode: 'forward', palette: 'mint' },
  'dm-161': { type: 'spatial', mode: 'forward', palette: 'sky' },
  'dm-033': { type: 'spatial', mode: 'back', palette: 'peach' },
  'dm-034': { type: 'spatial', mode: 'back', palette: 'rose' },
  'dm-166': { type: 'spatial', mode: 'from', palette: 'amber' },
  'dm-434': { type: 'spatial', mode: 'to', palette: 'mint' },
  'dm-027': { type: 'spatial', mode: 'at', palette: 'rose' },
  'dm-457': { type: 'spatial', mode: 'until', palette: 'indigo' },
  'dm-490': { type: 'spatial', mode: 'with', palette: 'mint' },
  'dm-491': { type: 'spatial', mode: 'without', palette: 'rose' },

  // Comparisons, Sizes, States & Opposites
  'dm-049': { type: 'compare', mode: 'big', palette: 'peach' },
  'dm-180': { type: 'compare', mode: 'big', palette: 'amber' },
  'dm-386': { type: 'compare', mode: 'small', palette: 'sky' },
  'dm-410': { type: 'compare', mode: 'tall', palette: 'indigo' },
  'dm-196': { type: 'compare', mode: 'tall', palette: 'sky' },
  'dm-372': { type: 'compare', mode: 'short', palette: 'peach' },
  'dm-251': { type: 'compare', mode: 'low', palette: 'slate' },
  'dm-245': { type: 'compare', mode: 'long', palette: 'mint' },
  'dm-420': { type: 'compare', mode: 'thick', palette: 'amber' },
  'dm-422': { type: 'compare', mode: 'thin', palette: 'sky' },
  'dm-193': { type: 'compare', mode: 'heavy', palette: 'slate' },
  'dm-240': { type: 'compare', mode: 'light', palette: 'sky' },
  'dm-167': { type: 'compare', mode: 'full', palette: 'sky' },
  'dm-128': { type: 'compare', mode: 'empty', palette: 'slate' },
  'dm-143': { type: 'compare', mode: 'fast', palette: 'amber' },
  'dm-385': { type: 'compare', mode: 'slow', palette: 'mint' },
  'dm-204': { type: 'compare', mode: 'hot', palette: 'rose' },
  'dm-472': { type: 'compare', mode: 'warm', palette: 'peach' },
  'dm-087': { type: 'compare', mode: 'cold', palette: 'sky' },
  'dm-480': { type: 'compare', mode: 'wet', palette: 'sky' },
  'dm-121': { type: 'compare', mode: 'dry', palette: 'amber' },
  'dm-057': { type: 'compare', mode: 'bright', palette: 'amber' },
  'dm-098': { type: 'compare', mode: 'dark', palette: 'indigo' },
  'dm-102': { type: 'compare', mode: 'deep', palette: 'sky' },
  'dm-279': { type: 'compare', mode: 'new', palette: 'mint' },
  'dm-416': { type: 'compare', mode: 'same', palette: 'sky' },
  'dm-106': { type: 'compare', mode: 'different', palette: 'peach' },
  'dm-303': { type: 'compare', mode: 'different', palette: 'indigo' },
  'dm-188': { type: 'compare', mode: 'hard', palette: 'slate' },
  'dm-107': { type: 'compare', mode: 'hard', palette: 'rose' },
  'dm-123': { type: 'compare', mode: 'easy', palette: 'mint' },
  'dm-047': { type: 'compare', mode: 'better', palette: 'mint' },
  'dm-462': { type: 'compare', mode: 'more', palette: 'amber' },
  'dm-298': { type: 'compare', mode: 'open', palette: 'mint' },
  'dm-084': { type: 'compare', mode: 'close', palette: 'slate' },
  'dm-332': { type: 'compare', mode: 'push', palette: 'peach' },
  'dm-331': { type: 'compare', mode: 'pull', palette: 'sky' },

  // Faces, Moods & Personality
  'dm-354': { type: 'face', mood: 'sad', palette: 'sky' },
  'dm-387': { type: 'face', mood: 'smile', palette: 'amber' },
  'dm-232': { type: 'face', mood: 'laugh', palette: 'peach' },
  'dm-068': { type: 'face', mood: 'calm', palette: 'mint' },
  'dm-069': { type: 'face', mood: 'calm', palette: 'sky' },
  'dm-375': { type: 'face', mood: 'shy', palette: 'rose' },
  'dm-433': { type: 'face', mood: 'tired', palette: 'slate' },
  'dm-369': { type: 'face', mood: 'serious', palette: 'slate' },
  'dm-168': { type: 'face', mood: 'laugh', palette: 'amber' },
  'dm-212': { type: 'face', mood: 'ill', palette: 'rose' },
  'dm-170': { type: 'face', mood: 'ill', palette: 'sky' },
  'dm-496': { type: 'face', mood: 'worry', palette: 'indigo' },
  'dm-083': { type: 'face', mood: 'clever', palette: 'amber' },
  'dm-221': { type: 'face', mood: 'clever', palette: 'indigo' },
  'dm-095': { type: 'face', mood: 'creative', palette: 'peach' },
  'dm-055': { type: 'face', mood: 'brave', palette: 'amber' },
  'dm-219': { type: 'face', mood: 'calm', palette: 'cream' },
  'dm-233': { type: 'face', mood: 'tired', palette: 'peach' },
  'dm-365': { type: 'face', mood: 'serious', palette: 'rose' },
  'dm-173': { type: 'scene', icon: 'gift', palette: 'mint' },
  'dm-038': { type: 'scene', icon: 'sparkle', palette: 'rose' },
  'dm-329': { type: 'scene', icon: 'sparkle', palette: 'peach' },
  'dm-185': { type: 'scene', icon: 'star', palette: 'sky' },
  'dm-450': { type: 'face', mood: 'worry', palette: 'slate' },
  'dm-178': { type: 'scene', icon: 'thumbsup', palette: 'mint' },
  'dm-035': { type: 'scene', icon: 'thumbsdown', palette: 'rose' },

  // Animals & Nature & Food
  'dm-073': { type: 'scene', icon: 'cat', palette: 'peach' },
  'dm-114': { type: 'scene', icon: 'dog', palette: 'amber' },
  'dm-050': { type: 'scene', icon: 'bird', palette: 'sky' },
  'dm-153': { type: 'scene', icon: 'fish', palette: 'sky' },
  'dm-202': { type: 'scene', icon: 'horse', palette: 'cream' },
  'dm-156': { type: 'scene', icon: 'fly', palette: 'slate' },
  'dm-443': { type: 'scene', icon: 'tree', palette: 'mint' },
  'dm-301': { type: 'scene', icon: 'orange', palette: 'peach' },
  'dm-126': { type: 'scene', icon: 'egg', palette: 'cream' },
  'dm-262': { type: 'scene', icon: 'milk', palette: 'sky' },
  'dm-086': { type: 'scene', icon: 'coffee', palette: 'cream' },
  'dm-091': { type: 'scene', icon: 'cookie', palette: 'amber' },
  'dm-404': { type: 'scene', icon: 'sugar', palette: 'cream' },
  'dm-475': { type: 'scene', icon: 'water', palette: 'sky' },
  'dm-124': { type: 'scene', icon: 'eat', palette: 'peach' },
  'dm-118': { type: 'scene', icon: 'drink', palette: 'sky' },

  // Transport, Buildings & Places
  'dm-070': { type: 'scene', icon: 'car', palette: 'rose' },
  'dm-119': { type: 'scene', icon: 'car', palette: 'sky' },
  'dm-063': { type: 'scene', icon: 'bus', palette: 'amber' },
  'dm-032': { type: 'scene', icon: 'warning', palette: 'rose' },
  'dm-072': { type: 'scene', icon: 'castle', palette: 'indigo' },
  'dm-036': { type: 'scene', icon: 'bank', palette: 'mint' },
  'dm-203': { type: 'scene', icon: 'hospital', palette: 'rose' },
  'dm-456': { type: 'scene', icon: 'university', palette: 'indigo' },
  'dm-440': { type: 'scene', icon: 'town', palette: 'cream' },
  'dm-401': { type: 'scene', icon: 'road', palette: 'slate' },
  'dm-476': { type: 'scene', icon: 'road', palette: 'mint' },
  'dm-319': { type: 'scene', icon: 'pin', palette: 'rose' },
  'dm-463': { type: 'scene', icon: 'mountain', palette: 'mint' },
  'dm-495': { type: 'scene', icon: 'globe', palette: 'sky' },
  'dm-274': { type: 'scene', icon: 'flag', palette: 'rose' },
  'dm-005': { type: 'scene', icon: 'plane', palette: 'sky' },
  'dm-442': { type: 'scene', icon: 'plane', palette: 'mint' },

  // Home Objects & Tools
  'dm-041': { type: 'scene', icon: 'bed', palette: 'indigo' },
  'dm-383': { type: 'scene', icon: 'sleep', palette: 'indigo' },
  'dm-075': { type: 'scene', icon: 'chair', palette: 'cream' },
  'dm-380': { type: 'scene', icon: 'chair', palette: 'amber' },
  'dm-169': { type: 'scene', icon: 'sofa', palette: 'peach' },
  'dm-115': { type: 'scene', icon: 'door', palette: 'cream' },
  'dm-470': { type: 'scene', icon: 'wall', palette: 'peach' },
  'dm-054': { type: 'scene', icon: 'box', palette: 'amber' },
  'dm-060': { type: 'scene', icon: 'brush', palette: 'sky' },
  'dm-065': { type: 'scene', icon: 'button', palette: 'rose' },
  'dm-085': { type: 'scene', icon: 'cloth', palette: 'sky' },
  'dm-308': { type: 'scene', icon: 'paper', palette: 'cream' },
  'dm-312': { type: 'scene', icon: 'pen', palette: 'amber' },
  'dm-497': { type: 'scene', icon: 'pen', palette: 'indigo' },
  'dm-315': { type: 'scene', icon: 'phone', palette: 'mint' },
  'dm-067': { type: 'scene', icon: 'phone', palette: 'sky' },
  'dm-359': { type: 'scene', icon: 'screen', palette: 'indigo' },
  'dm-318': { type: 'scene', icon: 'picture', palette: 'peach' },
  'dm-364': { type: 'scene', icon: 'camera', palette: 'rose' },
  'dm-439': { type: 'scene', icon: 'tool', palette: 'slate' },
  'dm-113': { type: 'scene', icon: 'document', palette: 'sky' },
  'dm-147': { type: 'scene', icon: 'folder', palette: 'amber' },
  'dm-280': { type: 'scene', icon: 'news', palette: 'slate' },
  'dm-088': { type: 'scene', icon: 'palette', palette: 'cream' },
  'dm-307': { type: 'scene', icon: 'palette', palette: 'rose' },

  // Music & Sound
  'dm-120': { type: 'scene', icon: 'drum', palette: 'peach' },
  'dm-316': { type: 'scene', icon: 'piano', palette: 'slate' },
  'dm-465': { type: 'scene', icon: 'violin', palette: 'amber' },
  'dm-391': { type: 'scene', icon: 'music', palette: 'rose' },
  'dm-377': { type: 'scene', icon: 'music', palette: 'indigo' },
  'dm-029': { type: 'scene', icon: 'audio', palette: 'sky' },
  'dm-286': { type: 'scene', icon: 'audio', palette: 'rose' },
  'dm-376': { type: 'scene', icon: 'mute', palette: 'slate' },
  'dm-097': { type: 'scene', icon: 'dance', palette: 'rose' },
  'dm-342': { type: 'scene', icon: 'record', palette: 'rose' },

  // Body Parts & Senses
  'dm-136': { type: 'scene', icon: 'eye', palette: 'sky' },
  'dm-362': { type: 'scene', icon: 'eye', palette: 'mint' },
  'dm-246': { type: 'scene', icon: 'eye', palette: 'indigo' },
  'dm-247': { type: 'scene', icon: 'eye', palette: 'amber' },
  'dm-122': { type: 'scene', icon: 'ear', palette: 'peach' },
  'dm-192': { type: 'scene', icon: 'ear', palette: 'sky' },
  'dm-242': { type: 'scene', icon: 'ear', palette: 'mint' },
  'dm-287': { type: 'scene', icon: 'nose', palette: 'peach' },
  'dm-137': { type: 'face', mood: 'smile', palette: 'cream' },
  'dm-191': { type: 'scene', icon: 'head', palette: 'amber' },
  'dm-183': { type: 'scene', icon: 'hair', palette: 'peach' },
  'dm-184': { type: 'scene', icon: 'hand', palette: 'cream' },
  'dm-150': { type: 'scene', icon: 'finger', palette: 'peach' },
  'dm-273': { type: 'scene', icon: 'finger', palette: 'rose' },
  'dm-276': { type: 'scene', icon: 'head', palette: 'sky' },
  'dm-373': { type: 'scene', icon: 'head', palette: 'mint' },

  // Family, People & Professions
  'dm-271': { type: 'scene', icon: 'woman', palette: 'rose' },
  'dm-144': { type: 'scene', icon: 'man', palette: 'sky' },
  'dm-030': { type: 'scene', icon: 'woman', palette: 'peach' },
  'dm-451': { type: 'scene', icon: 'man', palette: 'mint' },
  'dm-141': { type: 'scene', icon: 'family', palette: 'amber' },
  'dm-165': { type: 'scene', icon: 'friends', palette: 'mint' },
  'dm-253': { type: 'scene', icon: 'man', palette: 'indigo' },
  'dm-492': { type: 'scene', icon: 'woman', palette: 'rose' },
  'dm-008': { type: 'scene', icon: 'man', palette: 'slate' },
  'dm-314': { type: 'scene', icon: 'person', palette: 'sky' },
  'dm-313': { type: 'scene', icon: 'family', palette: 'indigo' },
  'dm-181': { type: 'scene', icon: 'family', palette: 'mint' },
  'dm-258': { type: 'scene', icon: 'person', palette: 'mint' },
  'dm-378': { type: 'scene', icon: 'person', palette: 'amber' },
  'dm-112': { type: 'scene', icon: 'doctor', palette: 'sky' },
  'dm-291': { type: 'scene', icon: 'doctor', palette: 'rose' },
  'dm-103': { type: 'scene', icon: 'tooth', palette: 'sky' },
  'dm-412': { type: 'scene', icon: 'teacher', palette: 'mint' },
  'dm-411': { type: 'scene', icon: 'teacher', palette: 'indigo' },
  'dm-402': { type: 'scene', icon: 'student', palette: 'sky' },
  'dm-403': { type: 'scene', icon: 'student', palette: 'mint' },
  'dm-080': { type: 'scene', icon: 'teacher', palette: 'amber' },
  'dm-094': { type: 'scene', icon: 'student', palette: 'peach' },
  'dm-125': { type: 'scene', icon: 'university', palette: 'mint' },
  'dm-200': { type: 'scene', icon: 'document', palette: 'peach' },
  'dm-129': { type: 'scene', icon: 'tool', palette: 'amber' },
  'dm-151': { type: 'scene', icon: 'fire', palette: 'rose' },
  'dm-227': { type: 'scene', icon: 'crown', palette: 'amber' },
  'dm-327': { type: 'scene', icon: 'flag', palette: 'indigo' },
  'dm-264': { type: 'scene', icon: 'briefcase', palette: 'slate' },
  'dm-108': { type: 'scene', icon: 'briefcase', palette: 'indigo' },
  'dm-205': { type: 'scene', icon: 'woman', palette: 'amber' },
  'dm-494': { type: 'scene', icon: 'tool', palette: 'peach' },
  'dm-493': { type: 'scene', icon: 'briefcase', palette: 'mint' },
  'dm-321': { type: 'scene', icon: 'play', palette: 'mint' },
  'dm-421': { type: 'scene', icon: 'mask', palette: 'slate' },
  'dm-399': { type: 'scene', icon: 'mask', palette: 'rose' },
  'dm-012': { type: 'scene', icon: 'briefcase', palette: 'sky' },

  // Money, Commerce & Sharing
  'dm-267': { type: 'scene', icon: 'money', palette: 'mint' },
  'dm-066': { type: 'scene', icon: 'cart', palette: 'mint' },
  'dm-366': { type: 'scene', icon: 'tag', palette: 'amber' },
  'dm-310': { type: 'scene', icon: 'money', palette: 'sky' },
  'dm-394': { type: 'scene', icon: 'money', palette: 'peach' },
  'dm-134': { type: 'scene', icon: 'diamond', palette: 'rose' },
  'dm-076': { type: 'scene', icon: 'tag', palette: 'mint' },
  'dm-163': { type: 'scene', icon: 'gift', palette: 'mint' },
  'dm-175': { type: 'scene', icon: 'gift', palette: 'rose' },
  'dm-053': { type: 'scene', icon: 'exchange', palette: 'sky' },
  'dm-371': { type: 'scene', icon: 'exchange', palette: 'mint' },
  'dm-176': { type: 'scene', icon: 'gift', palette: 'amber' },
  'dm-408': { type: 'scene', icon: 'hand', palette: 'mint' },
  'dm-190': { type: 'scene', icon: 'box', palette: 'mint' },
  'dm-356': { type: 'scene', icon: 'save', palette: 'mint' },

  // Logic, Answers, Truth & Questions
  'dm-499': { type: 'scene', icon: 'check', palette: 'mint' },
  'dm-092': { type: 'scene', icon: 'check', palette: 'mint' },
  'dm-444': { type: 'scene', icon: 'check', palette: 'sky' },
  'dm-006': { type: 'scene', icon: 'check', palette: 'mint' },
  'dm-013': { type: 'scene', icon: 'handshake', palette: 'mint' },
  'dm-284': { type: 'scene', icon: 'cross', palette: 'rose' },
  'dm-140': { type: 'scene', icon: 'cross', palette: 'rose' },
  'dm-217': { type: 'scene', icon: 'cross', palette: 'peach' },
  'dm-104': { type: 'scene', icon: 'cross', palette: 'slate' },
  'dm-214': { type: 'scene', icon: 'cross', palette: 'indigo' },
  'dm-324': { type: 'scene', icon: 'check', palette: 'amber' },
  'dm-334': { type: 'scene', icon: 'question', palette: 'indigo' },
  'dm-026': { type: 'scene', icon: 'question', palette: 'sky' },
  'dm-019': { type: 'scene', icon: 'chat', palette: 'mint' },
  'dm-206': { type: 'scene', icon: 'question', palette: 'amber' },
  'dm-207': { type: 'scene', icon: 'question', palette: 'mint' },
  'dm-208': { type: 'scene', icon: 'question', palette: 'sky' },
  'dm-209': { type: 'scene', icon: 'question', palette: 'peach' },
  'dm-481': { type: 'scene', icon: 'question', palette: 'indigo' },
  'dm-482': { type: 'time', mode: 'clock', palette: 'indigo' },
  'dm-483': { type: 'scene', icon: 'pin', palette: 'sky' },
  'dm-484': { type: 'scene', icon: 'question', palette: 'peach' },
  'dm-485': { type: 'scene', icon: 'question', palette: 'mint' },
  'dm-486': { type: 'scene', icon: 'person', palette: 'indigo' },
  'dm-487': { type: 'scene', icon: 'idea', palette: 'amber' },

  // Communication, Mind & Emotions
  'dm-392': { type: 'scene', icon: 'chat', palette: 'sky' },
  'dm-409': { type: 'scene', icon: 'chat', palette: 'mint' },
  'dm-357': { type: 'scene', icon: 'chat', palette: 'peach' },
  'dm-135': { type: 'scene', icon: 'idea', palette: 'sky' },
  'dm-259': { type: 'scene', icon: 'chat', palette: 'indigo' },
  'dm-405': { type: 'scene', icon: 'idea', palette: 'mint' },
  'dm-229': { type: 'scene', icon: 'globe', palette: 'indigo' },
  'dm-159': { type: 'scene', icon: 'globe', palette: 'peach' },
  'dm-218': { type: 'scene', icon: 'info', palette: 'sky' },
  'dm-299': { type: 'scene', icon: 'idea', palette: 'amber' },
  'dm-424': { type: 'scene', icon: 'idea', palette: 'indigo' },
  'dm-228': { type: 'scene', icon: 'idea', palette: 'mint' },
  'dm-453': { type: 'scene', icon: 'idea', palette: 'amber' },
  'dm-344': { type: 'scene', icon: 'star', palette: 'indigo' },
  'dm-340': { type: 'scene', icon: 'idea', palette: 'peach' },
  'dm-289': { type: 'scene', icon: 'eye', palette: 'amber' },
  'dm-182': { type: 'scene', icon: 'question', palette: 'cream' },
  'dm-117': { type: 'scene', icon: 'cloud', palette: 'indigo' },
  'dm-201': { type: 'scene', icon: 'star', palette: 'amber' },
  'dm-489': { type: 'scene', icon: 'sparkle', palette: 'amber' },
  'dm-046': { type: 'scene', icon: 'heart', palette: 'indigo' },
  'dm-250': { type: 'scene', icon: 'heart', palette: 'rose' },
  'dm-241': { type: 'scene', icon: 'heart', palette: 'peach' },
  'dm-265': { type: 'scene', icon: 'heart', palette: 'sky' },
  'dm-260': { type: 'scene', icon: 'heart', palette: 'mint' },
  'dm-145': { type: 'scene', icon: 'heart', palette: 'amber' },
  'dm-471': { type: 'scene', icon: 'star', palette: 'rose' },
  'dm-277': { type: 'scene', icon: 'star', palette: 'peach' },
  'dm-311': { type: 'scene', icon: 'peace', palette: 'mint' },
  'dm-239': { type: 'scene', icon: 'spring', palette: 'rose' },
  'dm-322': { type: 'scene', icon: 'handshake', palette: 'amber' },

  // Actions, Movement & Physical Verbs
  'dm-353': { type: 'scene', icon: 'run', palette: 'peach' },
  'dm-469': { type: 'scene', icon: 'walk', palette: 'mint' },
  'dm-177': { type: 'spatial', mode: 'forward', palette: 'mint' },
  'dm-089': { type: 'spatial', mode: 'back', palette: 'sky' },
  'dm-025': { type: 'scene', icon: 'flag', palette: 'mint' },
  'dm-336': { type: 'scene', icon: 'target', palette: 'amber' },
  'dm-349': { type: 'scene', icon: 'return', palette: 'sky' },
  'dm-235': { type: 'scene', icon: 'door', palette: 'slate' },
  'dm-398': { type: 'scene', icon: 'pin', palette: 'mint' },
  'dm-396': { type: 'scene', icon: 'person', palette: 'indigo' },
  'dm-400': { type: 'scene', icon: 'stop', palette: 'rose' },
  'dm-397': { type: 'scene', icon: 'play', palette: 'mint' },
  'dm-043': { type: 'scene', icon: 'play', palette: 'amber' },
  'dm-272': { type: 'scene', icon: 'run', palette: 'sky' },
  'dm-384': { type: 'scene', icon: 'slide', palette: 'sky' },
  'dm-309': { type: 'spatial', mode: 'through', palette: 'sky' },
  'dm-157': { type: 'spatial', mode: 'forward', palette: 'indigo' },
  'dm-447': { type: 'scene', icon: 'return', palette: 'peach' },
  'dm-448': { type: 'scene', icon: 'return', palette: 'amber' },
  'dm-352': { type: 'time', mode: 'morning', palette: 'peach' },
  'dm-337': { type: 'scene', icon: 'read', palette: 'indigo' },
  'dm-096': { type: 'scene', icon: 'cut', palette: 'rose' },
  'dm-056': { type: 'scene', icon: 'break', palette: 'rose' },
  'dm-061': { type: 'scene', icon: 'build', palette: 'amber' },
  'dm-062': { type: 'scene', icon: 'fire', palette: 'peach' },
  'dm-474': { type: 'scene', icon: 'water', palette: 'mint' },
  'dm-082': { type: 'scene', icon: 'sparkle', palette: 'sky' },
  'dm-430': { type: 'scene', icon: 'throw', palette: 'peach' },
  'dm-074': { type: 'scene', icon: 'target', palette: 'mint' },
  'dm-198': { type: 'scene', icon: 'hand', palette: 'amber' },
  'dm-058': { type: 'scene', icon: 'box', palette: 'sky' },
  'dm-333': { type: 'spatial', mode: 'on', palette: 'peach' },
  'dm-317': { type: 'scene', icon: 'spring', palette: 'amber' },
  'dm-148': { type: 'compare', mode: 'full', palette: 'mint' },
  'dm-244': { type: 'scene', icon: 'box', palette: 'indigo' },
  'dm-328': { type: 'scene', icon: 'button', palette: 'sky' },
  'dm-367': { type: 'scene', icon: 'send', palette: 'sky' },
  'dm-248': { type: 'scene', icon: 'search', palette: 'indigo' },
  'dm-360': { type: 'scene', icon: 'search', palette: 'sky' },
  'dm-149': { type: 'scene', icon: 'search', palette: 'mint' },
  'dm-195': { type: 'scene', icon: 'mask', palette: 'indigo' },
  'dm-249': { type: 'scene', icon: 'cross', palette: 'amber' },
  'dm-374': { type: 'scene', icon: 'eye', palette: 'peach' },
  'dm-468': { type: 'time', mode: 'clock', palette: 'amber' },
  'dm-466': { type: 'scene', icon: 'door', palette: 'mint' },
  'dm-257': { type: 'scene', icon: 'handshake', palette: 'sky' },
  'dm-223': { type: 'scene', icon: 'friends', palette: 'indigo' },
  'dm-436': { type: 'scene', icon: 'friends', palette: 'amber' },
  'dm-368': { type: 'compare', mode: 'divide', palette: 'rose' },
  'dm-194': { type: 'scene', icon: 'handshake', palette: 'rose' },
  'dm-071': { type: 'scene', icon: 'shield', palette: 'mint' },
  'dm-225': { type: 'scene', icon: 'shield', palette: 'sky' },
  'dm-090': { type: 'scene', icon: 'shield', palette: 'indigo' },
  'dm-031': { type: 'scene', icon: 'shield', palette: 'amber' },
  'dm-473': { type: 'scene', icon: 'warning', palette: 'amber' },
  'dm-023': { type: 'scene', icon: 'chat', palette: 'rose' },
  'dm-146': { type: 'scene', icon: 'lightning', palette: 'rose' },
  'dm-028': { type: 'scene', icon: 'lightning', palette: 'peach' },
  'dm-037': { type: 'scene', icon: 'lightning', palette: 'rose' },
  'dm-382': { type: 'scene', icon: 'hand', palette: 'rose' },
  'dm-051': { type: 'scene', icon: 'warning', palette: 'peach' },
  'dm-226': { type: 'scene', icon: 'cross', palette: 'slate' },
  'dm-105': { type: 'scene', icon: 'cloud', palette: 'slate' },
  'dm-238': { type: 'scene', icon: 'mask', palette: 'amber' },

  // Work, Decisions, Abstract & Grammar Words
  'dm-078': { type: 'scene', icon: 'target', palette: 'indigo' },
  'dm-100': { type: 'scene', icon: 'scale', palette: 'mint' },
  'dm-101': { type: 'scene', icon: 'scale', palette: 'indigo' },
  'dm-138': { type: 'scene', icon: 'scale', palette: 'mint' },
  'dm-454': { type: 'scene', icon: 'scale', palette: 'rose' },
  'dm-467': { type: 'scene', icon: 'check', palette: 'indigo' },
  'dm-326': { type: 'scene', icon: 'build', palette: 'mint' },
  'dm-338': { type: 'scene', icon: 'check', palette: 'amber' },
  'dm-252': { type: 'scene', icon: 'tool', palette: 'mint' },
  'dm-111': { type: 'scene', icon: 'play', palette: 'sky' },
  'dm-460': { type: 'scene', icon: 'tool', palette: 'indigo' },
  'dm-445': { type: 'scene', icon: 'target', palette: 'peach' },
  'dm-441': { type: 'scene', icon: 'teacher', palette: 'amber' },
  'dm-320': { type: 'scene', icon: 'play', palette: 'peach' },
  'dm-234': { type: 'scene', icon: 'flag', palette: 'amber' },
  'dm-345': { type: 'scene', icon: 'flag', palette: 'sky' },
  'dm-302': { type: 'scene', icon: 'document', palette: 'amber' },
  'dm-022': { type: 'scene', icon: 'document', palette: 'mint' },
  'dm-325': { type: 'scene', icon: 'lightning', palette: 'amber' },
  'dm-003': { type: 'scene', icon: 'star', palette: 'mint' },
  'dm-213': { type: 'scene', icon: 'star', palette: 'rose' },
  'dm-455': { type: 'scene', icon: 'cloud', palette: 'slate' },
  'dm-222': { type: 'scene', icon: 'sparkle', palette: 'indigo' },
  'dm-393': { type: 'scene', icon: 'diamond', palette: 'amber' },
  'dm-339': { type: 'scene', icon: 'diamond', palette: 'sky' },
  'dm-330': { type: 'scene', icon: 'warning', palette: 'rose' },
  'dm-341': { type: 'scene', icon: 'idea', palette: 'peach' },
  'dm-348': { type: 'scene', icon: 'flag', palette: 'mint' },
  'dm-343': { type: 'scene', icon: 'handshake', palette: 'peach' },
  'dm-346': { type: 'scene', icon: 'check', palette: 'peach' },
  'dm-347': { type: 'scene', icon: 'check', palette: 'amber' },
  'dm-216': { type: 'spatial', mode: 'in', palette: 'indigo' },
  'dm-243': { type: 'scene', icon: 'spring', palette: 'mint' },
  'dm-186': { type: 'scene', icon: 'sparkle', palette: 'sky' },
  'dm-040': { type: 'scene', icon: 'sparkle', palette: 'mint' },
  'dm-174': { type: 'scene', icon: 'sparkle', palette: 'amber' },
  'dm-007': { type: 'scene', icon: 'play', palette: 'indigo' },
  'dm-044': { type: 'scene', icon: 'person', palette: 'mint' },
  'dm-363': { type: 'scene', icon: 'eye', palette: 'sky' },
  'dm-256': { type: 'scene', icon: 'chat', palette: 'amber' },
  'dm-237': { type: 'scene', icon: 'door', palette: 'mint' },

  // Pronouns, Connectors & Function Words
  'dm-255': { type: 'scene', icon: 'pronoun_me', palette: 'mint' },
  'dm-501': { type: 'scene', icon: 'pronoun_you', palette: 'sky' },
  'dm-197': { type: 'scene', icon: 'pronoun_them', palette: 'peach' },
  'dm-459': { type: 'scene', icon: 'friends', palette: 'mint' },
  'dm-417': { type: 'scene', icon: 'family', palette: 'peach' },
  'dm-425': { type: 'scene', icon: 'pronoun_this', palette: 'mint' },
  'dm-415': { type: 'scene', icon: 'pronoun_that', palette: 'sky' },
  'dm-419': { type: 'scene', icon: 'pronoun_this', palette: 'amber' },
  'dm-426': { type: 'scene', icon: 'pronoun_that', palette: 'indigo' },
  'dm-423': { type: 'scene', icon: 'box', palette: 'cream' },
  'dm-389': { type: 'scene', icon: 'box', palette: 'sky' },
  'dm-020': { type: 'scene', icon: 'box', palette: 'mint' },
  'dm-004': { type: 'scene', icon: 'info', palette: 'amber' },
  'dm-039': { type: 'scene', icon: 'idea', palette: 'mint' },
  'dm-064': { type: 'scene', icon: 'exchange', palette: 'rose' },
  'dm-300': { type: 'scene', icon: 'exchange', palette: 'indigo' },
  'dm-211': { type: 'scene', icon: 'question', palette: 'amber' },
  'dm-418': { type: 'spatial', mode: 'forward', palette: 'amber' },
  'dm-158': { type: 'scene', icon: 'gift', palette: 'sky' },
  'dm-292': { type: 'scene', icon: 'link', palette: 'slate' },
  'dm-414': { type: 'scene', icon: 'scale', palette: 'sky' },
  'dm-438': { type: 'scene', icon: 'link', palette: 'mint' },
  'dm-130': { type: 'scene', icon: 'star', palette: 'amber' },

  // Dedicated Dr.Mac2 Turkish-matched illustrations
  'ar-white': { type: 'scene', icon: 'ar_white', palette: 'sky' },
  'ar-red': { type: 'scene', icon: 'ar_red', palette: 'rose' },
  'ar-bread': { type: 'scene', icon: 'ar_bread', palette: 'cream' },
  'ar-soup': { type: 'scene', icon: 'ar_soup', palette: 'peach' },
  'ar-sea': { type: 'scene', icon: 'ar_sea', palette: 'sky' },
  'ar-barakah': { type: 'scene', icon: 'ar_barakah', palette: 'amber' },
  'ar-lion': { type: 'scene', icon: 'ar_lion', palette: 'amber' },
  'ar-foot': { type: 'scene', icon: 'ar_foot', palette: 'mint' },
  'ar-bicycle': { type: 'scene', icon: 'ar_bicycle', palette: 'mint' },
  'ar-motorcycle': { type: 'scene', icon: 'ar_motorcycle', palette: 'rose' },
  'ar-ship': { type: 'scene', icon: 'ar_ship', palette: 'sky' },
  'ar-meat': { type: 'scene', icon: 'ar_meat', palette: 'rose' },
  'ar-juice': { type: 'scene', icon: 'ar_juice', palette: 'peach' },
  'ar-rain': { type: 'scene', icon: 'ar_rain', palette: 'sky' },
  'ar-salt': { type: 'scene', icon: 'ar_salt', palette: 'slate' },
  'ar-north': { type: 'scene', icon: 'ar_north', palette: 'sky' },
  'ar-south': { type: 'scene', icon: 'ar_south', palette: 'peach' },
  'ar-east': { type: 'scene', icon: 'ar_east', palette: 'amber' },
  'ar-west': { type: 'scene', icon: 'ar_west', palette: 'indigo' },
  'ar-stadium': { type: 'scene', icon: 'ar_stadium', palette: 'mint' },
  'ar-goal': { type: 'scene', icon: 'ar_goal', palette: 'mint' },
  'ar-ticket': { type: 'scene', icon: 'ar_ticket', palette: 'amber' },
  'ar-letter': { type: 'scene', icon: 'ar_letter', palette: 'cream' },
  'ar-library': { type: 'scene', icon: 'ar_library', palette: 'cream' },
  'ar-factory': { type: 'scene', icon: 'ar_factory', palette: 'slate' },
  'ar-trophy': { type: 'scene', icon: 'ar_trophy', palette: 'amber' },
  'ar-cook': { type: 'scene', icon: 'ar_cook', palette: 'peach' },
  'ar-mosque': { type: 'scene', icon: 'ar_mosque', palette: 'mint' },
  'ar-dua': { type: 'scene', icon: 'ar_dua', palette: 'cream' },
  'ar-fasting': { type: 'scene', icon: 'ar_fasting', palette: 'indigo' },
  'ar-wash': { type: 'scene', icon: 'ar_wash', palette: 'sky' },
  'ar-sprout': { type: 'scene', icon: 'ar_sprout', palette: 'mint' },
  'ar-jump': { type: 'scene', icon: 'ar_jump', palette: 'peach' },
  'ar-narrow': { type: 'scene', icon: 'ar_narrow', palette: 'slate' },
  'ar-wide': { type: 'scene', icon: 'ar_wide', palette: 'mint' },
  'ar-snail': { type: 'scene', icon: 'ar_snail', palette: 'mint' },
};

function renderSpatialSvg(mode: string, p: (typeof PALETTES)[PaletteKey]) {
  return (
    <svg viewBox="0 0 120 120" className="w-full h-full" aria-hidden="true">
      <rect width="120" height="120" fill={p.bg} />
      {mode === 'in' && (
        <>
          <rect x="24" y="42" width="72" height="54" rx="10" fill={p.soft} stroke={p.stroke} strokeWidth="4" />
          <circle cx="60" cy="68" r="15" fill="#F97316" stroke="#9A3412" strokeWidth="3.5" />
          <path d="M60 18 v16 m-8 -7 l8 8 l8 -8" fill="none" stroke={p.accent} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {mode === 'out' && (
        <>
          <rect x="20" y="54" width="52" height="44" rx="8" fill={p.soft} stroke={p.stroke} strokeWidth="4" />
          <circle cx="94" cy="36" r="14" fill="#F97316" stroke="#9A3412" strokeWidth="3.5" />
          <path d="M52 56 Q64 26 80 34" fill="none" stroke={p.accent} strokeWidth="4" strokeDasharray="5 5" strokeLinecap="round" />
        </>
      )}
      {mode === 'on' && (
        <>
          <rect x="22" y="66" width="76" height="32" rx="8" fill={p.soft} stroke={p.stroke} strokeWidth="4" />
          <circle cx="60" cy="48" r="16" fill="#F97316" stroke="#9A3412" strokeWidth="3.5" />
        </>
      )}
      {mode === 'over' && (
        <>
          <rect x="28" y="68" width="64" height="30" rx="8" fill={p.soft} stroke={p.stroke} strokeWidth="4" />
          <path d="M24 58 Q60 12 96 58" fill="none" stroke={p.accent} strokeWidth="4.5" strokeDasharray="6 5" strokeLinecap="round" />
          <circle cx="60" cy="32" r="12" fill="#F97316" stroke="#9A3412" strokeWidth="3.5" />
        </>
      )}
      {mode === 'under' && (
        <>
          <rect x="20" y="34" width="80" height="14" rx="6" fill={p.soft} stroke={p.stroke} strokeWidth="4" />
          <line x1="30" y1="48" x2="30" y2="96" stroke={p.stroke} strokeWidth="4.5" strokeLinecap="round" />
          <line x1="90" y1="48" x2="90" y2="96" stroke={p.stroke} strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="60" cy="76" r="15" fill="#F97316" stroke="#9A3412" strokeWidth="3.5" />
        </>
      )}
      {mode === 'behind' && (
        <>
          <circle cx="78" cy="52" r="18" fill="#F97316" stroke="#9A3412" strokeWidth="3.5" />
          <rect x="26" y="36" width="52" height="58" rx="10" fill={p.soft} stroke={p.stroke} strokeWidth="4" />
        </>
      )}
      {mode === 'between' && (
        <>
          <rect x="16" y="36" width="24" height="56" rx="7" fill={p.soft} stroke={p.stroke} strokeWidth="4" />
          <rect x="80" y="36" width="24" height="56" rx="7" fill={p.soft} stroke={p.stroke} strokeWidth="4" />
          <circle cx="60" cy="64" r="14" fill="#F97316" stroke="#9A3412" strokeWidth="3.5" />
        </>
      )}
      {mode === 'nextto' && (
        <>
          <rect x="20" y="42" width="40" height="48" rx="8" fill={p.soft} stroke={p.stroke} strokeWidth="4" />
          <circle cx="84" cy="66" r="17" fill="#F97316" stroke="#9A3412" strokeWidth="3.5" />
        </>
      )}
      {mode === 'around' && (
        <>
          <circle cx="60" cy="60" r="16" fill={p.soft} stroke={p.stroke} strokeWidth="4" />
          <circle cx="60" cy="60" r="36" fill="none" stroke={p.accent} strokeWidth="4.5" strokeDasharray="10 7" />
          <circle cx="96" cy="60" r="7" fill="#F97316" />
        </>
      )}
      {mode === 'through' && (
        <>
          <ellipse cx="60" cy="60" rx="14" ry="34" fill={p.soft} stroke={p.stroke} strokeWidth="4" />
          <path d="M16 60 H100 m-12 -12 l12 12 l-12 12" fill="none" stroke="#F97316" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {mode === 'up' && (
        <path d="M60 94 V26 m-20 20 l20 -20 l20 20" fill="none" stroke={p.accent} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      )}
      {mode === 'down' && (
        <path d="M60 26 V94 m-20 -20 l20 20 l20 -20" fill="none" stroke={p.accent} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      )}
      {mode === 'left' && (
        <path d="M94 60 H26 m20 -20 l-20 20 l20 20" fill="none" stroke={p.accent} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      )}
      {mode === 'right' && (
        <path d="M26 60 H94 m-20 -20 l20 20 l-20 20" fill="none" stroke={p.accent} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      )}
      {mode === 'forward' && (
        <>
          <circle cx="28" cy="60" r="10" fill={p.soft} stroke={p.stroke} strokeWidth="3.5" />
          <path d="M44 60 H94 m-16 -16 l16 16 l-16 16" fill="none" stroke={p.accent} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {mode === 'back' && (
        <>
          <circle cx="92" cy="60" r="10" fill={p.soft} stroke={p.stroke} strokeWidth="3.5" />
          <path d="M76 60 H26 m16 -16 l-16 16 l16 16" fill="none" stroke={p.accent} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {mode === 'from' && (
        <>
          <rect x="18" y="42" width="22" height="36" rx="6" fill="#F97316" stroke="#9A3412" strokeWidth="3.5" />
          <path d="M46 60 H98 m-14 -14 l14 14 l-14 14" fill="none" stroke={p.accent} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {mode === 'to' && (
        <>
          <path d="M20 60 H72 m-14 -14 l14 14 l-14 14" fill="none" stroke={p.accent} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="80" y="42" width="22" height="36" rx="6" fill="#F97316" stroke="#9A3412" strokeWidth="3.5" />
        </>
      )}
      {mode === 'at' && (
        <>
          <circle cx="60" cy="60" r="34" fill="none" stroke={p.soft} strokeWidth="5" />
          <circle cx="60" cy="60" r="20" fill="none" stroke={p.accent} strokeWidth="4.5" />
          <circle cx="60" cy="60" r="9" fill="#E11D48" />
        </>
      )}
      {mode === 'until' && (
        <>
          <path d="M22 60 H82 m-12 -12 l12 12 l-12 12" fill="none" stroke={p.accent} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="92" y1="28" x2="92" y2="92" stroke="#E11D48" strokeWidth="7" strokeLinecap="round" />
        </>
      )}
      {mode === 'with' && (
        <>
          <circle cx="46" cy="60" r="22" fill={p.soft} stroke={p.stroke} strokeWidth="4" />
          <circle cx="74" cy="60" r="22" fill="#FDE68A" fillOpacity="0.85" stroke="#B45309" strokeWidth="4" />
        </>
      )}
      {mode === 'without' && (
        <>
          <circle cx="60" cy="60" r="30" fill={p.soft} stroke={p.stroke} strokeWidth="4" />
          <line x1="34" y1="34" x2="86" y2="86" stroke="#E11D48" strokeWidth="7" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}

function renderCompareSvg(mode: string, p: (typeof PALETTES)[PaletteKey]) {
  return (
    <svg viewBox="0 0 120 120" className="w-full h-full" aria-hidden="true">
      <rect width="120" height="120" fill={p.bg} />
      {mode === 'big' && (
        <>
          <circle cx="52" cy="62" r="32" fill={p.accent} />
          <circle cx="96" cy="84" r="9" fill={p.soft} stroke={p.stroke} strokeWidth="3" />
        </>
      )}
      {mode === 'small' && (
        <>
          <circle cx="48" cy="62" r="30" fill={p.soft} stroke={p.stroke} strokeWidth="3" strokeDasharray="5 4" />
          <circle cx="92" cy="82" r="10" fill={p.accent} />
        </>
      )}
      {mode === 'tall' && (
        <>
          <rect x="28" y="22" width="28" height="76" rx="7" fill={p.accent} />
          <rect x="68" y="66" width="24" height="32" rx="7" fill={p.soft} stroke={p.stroke} strokeWidth="3" />
        </>
      )}
      {mode === 'short' && (
        <>
          <rect x="28" y="24" width="24" height="74" rx="7" fill={p.soft} stroke={p.stroke} strokeWidth="3" />
          <rect x="66" y="66" width="28" height="32" rx="7" fill={p.accent} />
        </>
      )}
      {mode === 'low' && (
        <>
          <line x1="20" y1="36" x2="100" y2="36" stroke={p.soft} strokeWidth="4" strokeDasharray="6 5" />
          <rect x="30" y="76" width="60" height="20" rx="8" fill={p.accent} />
          <path d="M60 44 v22 m-8 -8 l8 8 l8 -8" fill="none" stroke={p.stroke} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {mode === 'long' && (
        <>
          <rect x="16" y="42" width="88" height="16" rx="8" fill={p.accent} />
          <rect x="16" y="70" width="30" height="14" rx="7" fill={p.soft} stroke={p.stroke} strokeWidth="3" />
        </>
      )}
      {mode === 'thick' && (
        <>
          <rect x="20" y="32" width="80" height="32" rx="10" fill={p.accent} />
          <rect x="20" y="78" width="80" height="7" rx="3.5" fill={p.soft} stroke={p.stroke} strokeWidth="2" />
        </>
      )}
      {mode === 'thin' && (
        <>
          <rect x="20" y="34" width="80" height="28" rx="10" fill={p.soft} stroke={p.stroke} strokeWidth="3" />
          <rect x="20" y="78" width="80" height="8" rx="4" fill={p.accent} />
        </>
      )}
      {mode === 'heavy' && (
        <>
          <path d="M44 46 C44 34 76 34 76 46" fill="none" stroke={p.stroke} strokeWidth="6" strokeLinecap="round" />
          <path d="M32 48 H88 L96 94 H24 Z" fill={p.accent} stroke={p.stroke} strokeWidth="4" strokeLinejoin="round" />
          <text x="60" y="79" textAnchor="middle" fill="#fff" fontSize="20" fontWeight="800">KG</text>
        </>
      )}
      {mode === 'light' && (
        <>
          <path d="M88 26 C54 30 34 52 28 92 C58 84 82 64 88 26 Z" fill={p.soft} stroke={p.accent} strokeWidth="4" strokeLinejoin="round" />
          <path d="M30 90 L82 34" stroke={p.stroke} strokeWidth="3.5" strokeLinecap="round" />
        </>
      )}
      {mode === 'full' && (
        <>
          <path d="M34 26 H86 L78 96 H42 Z" fill="#fff" stroke={p.stroke} strokeWidth="4" strokeLinejoin="round" />
          <path d="M37 42 H83 L77 93 H43 Z" fill="#38BDF8" />
        </>
      )}
      {mode === 'empty' && (
        <path d="M34 26 H86 L78 96 H42 Z" fill="none" stroke={p.stroke} strokeWidth="4" strokeDasharray="6 4" strokeLinejoin="round" />
      )}
      {mode === 'fast' && (
        <>
          <line x1="18" y1="42" x2="46" y2="42" stroke={p.accent} strokeWidth="5" strokeLinecap="round" />
          <line x1="14" y1="60" x2="42" y2="60" stroke={p.accent} strokeWidth="5" strokeLinecap="round" />
          <line x1="22" y1="78" x2="48" y2="78" stroke={p.accent} strokeWidth="5" strokeLinecap="round" />
          <polygon points="74,20 50,64 68,64 56,100 94,52 74,52" fill="#F59E0B" stroke="#92400E" strokeWidth="3.5" strokeLinejoin="round" />
        </>
      )}
      {mode === 'slow' && (
        <>
          <circle cx="64" cy="64" r="24" fill={p.soft} stroke={p.stroke} strokeWidth="4" />
          <path d="M64 64 m-12 0 a12 12 0 1 1 24 0 a16 16 0 1 1 -32 0" fill="none" stroke={p.accent} strokeWidth="4" strokeLinecap="round" />
          <path d="M24 88 H96" stroke={p.stroke} strokeWidth="5" strokeLinecap="round" />
          <circle cx="28" cy="76" r="8" fill={p.accent} />
        </>
      )}
      {mode === 'hot' && (
        <>
          <rect x="52" y="24" width="16" height="52" rx="8" fill="#FEE2E2" stroke="#991B1B" strokeWidth="4" />
          <circle cx="60" cy="82" r="15" fill="#EF4444" stroke="#991B1B" strokeWidth="4" />
          <rect x="56" y="42" width="8" height="36" fill="#EF4444" />
          <path d="M84 34 Q90 42 84 50 M94 40 Q100 48 94 56" fill="none" stroke="#F97316" strokeWidth="3.5" strokeLinecap="round" />
        </>
      )}
      {mode === 'warm' && (
        <>
          <circle cx="60" cy="60" r="22" fill="#FB923C" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line key={deg} x1="60" y1="24" x2="60" y2="32" stroke="#EA580C" strokeWidth="5" strokeLinecap="round" transform={`rotate(${deg} 60 60)`} />
          ))}
        </>
      )}
      {mode === 'cold' && (
        <g stroke="#0284C7" strokeWidth="5" strokeLinecap="round">
          <line x1="60" y1="22" x2="60" y2="98" />
          <line x1="22" y1="60" x2="98" y2="60" />
          <line x1="33" y1="33" x2="87" y2="87" />
          <line x1="87" y1="33" x2="33" y2="87" />
          <circle cx="60" cy="60" r="9" fill="#BAE6FD" />
        </g>
      )}
      {mode === 'wet' && (
        <>
          <path d="M60 22 C44 46 36 58 36 72 a24 24 0 0 0 48 0 C84 58 76 46 60 22 Z" fill="#38BDF8" stroke="#0369A1" strokeWidth="4" />
          <path d="M48 72 a12 12 0 0 0 8 11" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
        </>
      )}
      {mode === 'dry' && (
        <>
          <circle cx="78" cy="36" r="14" fill="#FBBF24" />
          <path d="M22 66 Q44 54 66 66 T98 66" fill="none" stroke={p.accent} strokeWidth="5" strokeLinecap="round" />
          <path d="M26 84 Q48 74 70 84 T94 84" fill="none" stroke={p.stroke} strokeWidth="4" strokeLinecap="round" />
        </>
      )}
      {mode === 'bright' && (
        <>
          <circle cx="60" cy="54" r="22" fill="#FDE047" stroke="#CA8A04" strokeWidth="4" />
          <rect x="50" y="78" width="20" height="12" rx="4" fill="#94A3B8" stroke="#334155" strokeWidth="3" />
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <line key={deg} x1="60" y1="18" x2="60" y2="25" stroke="#EAB308" strokeWidth="4.5" strokeLinecap="round" transform={`rotate(${deg} 60 54)`} />
          ))}
        </>
      )}
      {mode === 'dark' && (
        <>
          <rect x="16" y="16" width="88" height="88" rx="18" fill="#1E293B" />
          <path d="M72 34 a24 24 0 1 0 16 42 a19 19 0 1 1 -16 -42 Z" fill="#FDE68A" />
          <circle cx="42" cy="40" r="3" fill="#fff" />
          <circle cx="84" cy="44" r="2.5" fill="#fff" />
        </>
      )}
      {mode === 'deep' && (
        <>
          <path d="M18 36 Q38 28 60 36 T102 36 V98 H18 Z" fill="#0284C7" />
          <path d="M60 44 V88 m-12 -12 l12 12 l12 -12" fill="none" stroke="#E0F2FE" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {mode === 'new' && (
        <>
          <polygon points="60,18 71,44 99,46 77,64 84,92 60,77 36,92 43,64 21,46 49,44" fill="#10B981" stroke="#065F46" strokeWidth="3.5" strokeLinejoin="round" />
          <circle cx="60" cy="58" r="10" fill="#FEF08A" />
        </>
      )}
      {mode === 'same' && (
        <>
          <rect x="24" y="42" width="72" height="12" rx="6" fill={p.accent} />
          <rect x="24" y="66" width="72" height="12" rx="6" fill={p.accent} />
        </>
      )}
      {mode === 'different' && (
        <>
          <circle cx="38" cy="60" r="19" fill="#0EA5E9" stroke="#0369A1" strokeWidth="3.5" />
          <polygon points="84,38 104,80 64,80" fill="#F97316" stroke="#9A3412" strokeWidth="3.5" strokeLinejoin="round" />
        </>
      )}
      {mode === 'hard' && (
        <polygon points="60,24 94,48 82,90 38,90 26,48" fill={p.soft} stroke={p.stroke} strokeWidth="4.5" strokeLinejoin="round" />
      )}
      {mode === 'easy' && (
        <>
          <circle cx="60" cy="60" r="32" fill={p.soft} stroke={p.accent} strokeWidth="4" />
          <path d="M44 60 l11 11 l22 -24" fill="none" stroke={p.stroke} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {mode === 'better' && (
        <>
          <rect x="24" y="64" width="24" height="32" rx="6" fill={p.soft} stroke={p.stroke} strokeWidth="3" />
          <rect x="64" y="34" width="28" height="62" rx="6" fill={p.accent} />
          <path d="M78 20 l8 8 h-16 z" fill="#F59E0B" />
        </>
      )}
      {mode === 'open' && (
        <>
          <rect x="30" y="24" width="52" height="72" rx="4" fill={p.soft} stroke={p.stroke} strokeWidth="4" />
          <polygon points="30,24 64,34 64,88 30,96" fill={p.accent} stroke={p.stroke} strokeWidth="3.5" />
          <circle cx="56" cy="62" r="3.5" fill="#FEF08A" />
        </>
      )}
      {mode === 'close' && (
        <>
          <rect x="34" y="24" width="52" height="72" rx="5" fill={p.soft} stroke={p.stroke} strokeWidth="4" />
          <circle cx="76" cy="60" r="4.5" fill={p.stroke} />
          <line x1="22" y1="96" x2="98" y2="96" stroke={p.stroke} strokeWidth="4" strokeLinecap="round" />
        </>
      )}
      {mode === 'push' && (
        <>
          <path d="M20 60 H54 m-10 -10 l10 10 l-10 10" fill="none" stroke="#EA580C" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="64" y="36" width="36" height="48" rx="8" fill={p.soft} stroke={p.stroke} strokeWidth="4" />
        </>
      )}
      {mode === 'pull' && (
        <>
          <path d="M56 60 H22 m10 -10 l-10 10 l10 10" fill="none" stroke="#0284C7" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="64" y="36" width="36" height="48" rx="8" fill={p.soft} stroke={p.stroke} strokeWidth="4" />
        </>
      )}
      {mode === 'few' && (
        <>
          <circle cx="38" cy="62" r="11" fill={p.accent} />
          <circle cx="64" cy="48" r="11" fill={p.accent} />
          <circle cx="82" cy="72" r="11" fill={p.accent} />
        </>
      )}
      {mode === 'many' && (
        <>
          {[
            [30, 34], [52, 30], [74, 34], [92, 42],
            [28, 58], [48, 56], [68, 58], [88, 64],
            [34, 82], [56, 84], [78, 84],
          ].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="8" fill={i % 2 === 0 ? p.accent : '#F59E0B'} />
          ))}
        </>
      )}
      {mode === 'some' && (
        <>
          {[32, 60, 88].map((cx, i) => (
            <circle key={i} cx={cx} cy="46" r="10" fill={i < 2 ? p.accent : p.soft} stroke={p.stroke} strokeWidth="3" />
          ))}
          {[32, 60, 88].map((cx, i) => (
            <circle key={i} cx={cx} cy="76" r="10" fill={i === 1 ? p.accent : p.soft} stroke={p.stroke} strokeWidth="3" />
          ))}
        </>
      )}
      {mode === 'all' && (
        <>
          <circle cx="60" cy="60" r="36" fill={p.soft} stroke={p.accent} strokeWidth="5" />
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <circle key={deg} cx="60" cy="36" r="6" fill={p.accent} transform={`rotate(${deg} 60 60)`} />
          ))}
          <circle cx="60" cy="60" r="7" fill={p.stroke} />
        </>
      )}
      {mode === 'only' && (
        <>
          <circle cx="60" cy="60" r="32" fill="none" stroke={p.soft} strokeWidth="4" strokeDasharray="5 5" />
          <circle cx="60" cy="60" r="14" fill={p.accent} />
        </>
      )}
      {mode === 'more' && (
        <>
          <rect x="22" y="72" width="16" height="24" rx="4" fill={p.soft} />
          <rect x="48" y="54" width="16" height="42" rx="4" fill={p.soft} />
          <rect x="74" y="28" width="20" height="68" rx="5" fill={p.accent} />
        </>
      )}
      {mode === 'none' && (
        <>
          <circle cx="60" cy="60" r="28" fill="none" stroke={p.stroke} strokeWidth="5" strokeDasharray="7 5" />
          <line x1="36" y1="84" x2="84" y2="36" stroke="#E11D48" strokeWidth="5.5" strokeLinecap="round" />
        </>
      )}
      {mode === 'divide' && (
        <>
          <rect x="20" y="42" width="32" height="36" rx="8" fill={p.accent} />
          <rect x="68" y="42" width="32" height="36" rx="8" fill={p.soft} stroke={p.stroke} strokeWidth="3.5" />
          <line x1="60" y1="24" x2="60" y2="96" stroke="#E11D48" strokeWidth="4" strokeDasharray="6 4" />
        </>
      )}
      {mode === 'except' && (
        <>
          <circle cx="32" cy="60" r="10" fill={p.soft} stroke={p.stroke} strokeWidth="3" />
          <circle cx="60" cy="60" r="10" fill={p.soft} stroke={p.stroke} strokeWidth="3" />
          <circle cx="90" cy="60" r="12" fill="#E11D48" />
        </>
      )}
      {mode === 'last' && (
        <>
          <circle cx="28" cy="60" r="9" fill={p.soft} />
          <circle cx="56" cy="60" r="9" fill={p.soft} />
          <circle cx="88" cy="60" r="13" fill={p.accent} />
        </>
      )}
    </svg>
  );
}

function renderTimeSvg(mode: string, p: (typeof PALETTES)[PaletteKey]) {
  const freqMap: Record<string, number> = {
    always: 5,
    usually: 4,
    often: 3,
    sometimes: 2,
    rarely: 1,
    never: 0,
  };
  if (mode in freqMap) {
    const filled = freqMap[mode];
    return (
      <svg viewBox="0 0 120 120" className="w-full h-full" aria-hidden="true">
        <rect width="120" height="120" fill={p.bg} />
        {[0, 1, 2, 3, 4].map((i) => (
          <rect
            key={i}
            x={18 + i * 18}
            y={76 - i * 9}
            width="12"
            height={22 + i * 9}
            rx="5"
            fill={i < filled ? p.accent : p.soft}
          />
        ))}
        {filled === 0 && (
          <line x1="26" y1="30" x2="94" y2="90" stroke="#E11D48" strokeWidth="6" strokeLinecap="round" />
        )}
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 120 120" className="w-full h-full" aria-hidden="true">
      <rect width="120" height="120" fill={p.bg} />
      {mode === 'morning' && (
        <>
          <path d="M14 78 Q60 60 106 78 V106 H14 Z" fill="#86EFAC" />
          <circle cx="60" cy="66" r="20" fill="#FBBF24" stroke="#D97706" strokeWidth="3.5" />
          <path d="M60 24 v10 M32 42 l8 6 M88 42 l-8 6" stroke="#F59E0B" strokeWidth="5" strokeLinecap="round" />
        </>
      )}
      {mode === 'afternoon' && (
        <>
          <circle cx="60" cy="46" r="20" fill="#F59E0B" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((d) => (
            <line key={d} x1="60" y1="16" x2="60" y2="22" stroke="#D97706" strokeWidth="4" strokeLinecap="round" transform={`rotate(${d} 60 46)`} />
          ))}
          <path d="M16 92 Q60 80 104 92" fill="none" stroke="#10B981" strokeWidth="8" strokeLinecap="round" />
        </>
      )}
      {mode === 'evening' && (
        <>
          <rect x="14" y="14" width="92" height="92" rx="18" fill="#FED7AA" />
          <circle cx="60" cy="66" r="22" fill="#F97316" />
          <rect x="14" y="72" width="92" height="34" rx="12" fill="#4338CA" />
        </>
      )}
      {(mode === 'night' || mode === 'midnight') && (
        <>
          <rect x="14" y="14" width="92" height="92" rx="18" fill="#1E1B4B" />
          <path d="M68 30 a22 22 0 1 0 16 38 a17 17 0 1 1 -16 -38 Z" fill="#FDE68A" />
          <circle cx="38" cy="36" r="3" fill="#fff" />
          <circle cx="84" cy="40" r="2.5" fill="#fff" />
          {mode === 'midnight' && (
            <text x="60" y="92" textAnchor="middle" fill="#C7D2FE" fontSize="16" fontWeight="800">00:00</text>
          )}
        </>
      )}
      {(mode === 'today' || mode === 'tomorrow' || mode === 'yesterday') && (
        <>
          <line x1="20" y1="60" x2="100" y2="60" stroke={p.soft} strokeWidth="6" strokeLinecap="round" />
          <circle cx="30" cy="60" r={mode === 'yesterday' ? 14 : 9} fill={mode === 'yesterday' ? p.accent : p.soft} />
          <circle cx="60" cy="60" r={mode === 'today' ? 14 : 9} fill={mode === 'today' ? p.accent : p.soft} />
          <circle cx="90" cy="60" r={mode === 'tomorrow' ? 14 : 9} fill={mode === 'tomorrow' ? p.accent : p.soft} />
        </>
      )}
      {(mode === 'clock' || mode === 'now' || mode === 'day') && (
        <>
          <circle cx="60" cy="60" r="34" fill="#fff" stroke={p.stroke} strokeWidth="4.5" />
          <line x1="60" y1="60" x2="60" y2="38" stroke={p.stroke} strokeWidth="5" strokeLinecap="round" />
          <line x1="60" y1="60" x2="78" y2="68" stroke={p.accent} strokeWidth="5" strokeLinecap="round" />
          <circle cx="60" cy="60" r="4.5" fill={p.accent} />
        </>
      )}
      {(mode === 'before' || mode === 'after') && (
        <>
          <line x1="60" y1="24" x2="60" y2="96" stroke={p.stroke} strokeWidth="4" strokeDasharray="5 4" />
          {mode === 'before' ? (
            <path d="M52 60 H22 m12 -12 l-12 12 l12 12" fill="none" stroke={p.accent} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          ) : (
            <path d="M68 60 H98 m-12 -12 l12 12 l-12 12" fill="none" stroke={p.accent} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          )}
        </>
      )}
      {mode === 'again' && (
        <path d="M84 44 A28 28 0 1 0 88 68 M84 28 V46 H66" fill="none" stroke={p.accent} strokeWidth="6.5" strokeLinecap="round" strokeLinejoin="round" />
      )}
      {(mode === 'week' || mode === 'month' || mode === 'year') && (
        <>
          <rect x="22" y="26" width="76" height="70" rx="10" fill="#fff" stroke={p.stroke} strokeWidth="4" />
          <rect x="22" y="26" width="76" height="20" rx="8" fill={p.accent} />
          <text x="60" y="79" textAnchor="middle" fill={p.stroke} fontSize="22" fontWeight="800">
            {mode === 'week' ? '7' : mode === 'month' ? '30' : '365'}
          </text>
        </>
      )}
    </svg>
  );
}

function renderFaceSvg(mood: string, p: (typeof PALETTES)[PaletteKey]) {
  return (
    <svg viewBox="0 0 120 120" className="w-full h-full" aria-hidden="true">
      <rect width="120" height="120" fill={p.bg} />
      <circle cx="60" cy="60" r="36" fill="#FDE68A" stroke="#B45309" strokeWidth="4" />
      {mood === 'sad' && (
        <>
          <circle cx="47" cy="52" r="4" fill="#334155" />
          <circle cx="73" cy="52" r="4" fill="#334155" />
          <path d="M46 78 Q60 66 74 78" fill="none" stroke="#334155" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M77 62 C74 68 74 72 78 72 C82 72 82 68 77 62 Z" fill="#38BDF8" />
        </>
      )}
      {mood === 'smile' && (
        <>
          <circle cx="47" cy="52" r="4.5" fill="#334155" />
          <circle cx="73" cy="52" r="4.5" fill="#334155" />
          <circle cx="38" cy="64" r="5" fill="#FDA4AF" opacity="0.7" />
          <circle cx="82" cy="64" r="5" fill="#FDA4AF" opacity="0.7" />
          <path d="M45 68 Q60 82 75 68" fill="none" stroke="#334155" strokeWidth="4.5" strokeLinecap="round" />
        </>
      )}
      {mood === 'laugh' && (
        <>
          <path d="M41 52 Q47 45 53 52 M67 52 Q73 45 79 52" fill="none" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
          <path d="M43 64 Q60 88 77 64 Z" fill="#F43F5E" stroke="#334155" strokeWidth="3.5" strokeLinejoin="round" />
        </>
      )}
      {mood === 'calm' && (
        <>
          <path d="M42 54 Q47 59 52 54 M68 54 Q73 59 78 54" fill="none" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
          <path d="M50 72 Q60 78 70 72" fill="none" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
        </>
      )}
      {mood === 'shy' && (
        <>
          <circle cx="47" cy="54" r="4" fill="#334155" />
          <circle cx="73" cy="54" r="4" fill="#334155" />
          <circle cx="37" cy="65" r="7" fill="#FB7185" opacity="0.75" />
          <circle cx="83" cy="65" r="7" fill="#FB7185" opacity="0.75" />
          <path d="M53 73 Q60 77 67 73" fill="none" stroke="#334155" strokeWidth="3.5" strokeLinecap="round" />
        </>
      )}
      {mood === 'tired' && (
        <>
          <line x1="41" y1="53" x2="53" y2="53" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
          <line x1="67" y1="53" x2="79" y2="53" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
          <ellipse cx="60" cy="74" rx="8" ry="6" fill="#334155" />
          <text x="92" y="34" fill="#475569" fontSize="16" fontWeight="800">zZ</text>
        </>
      )}
      {mood === 'serious' && (
        <>
          <line x1="40" y1="45" x2="53" y2="47" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
          <line x1="80" y1="45" x2="67" y2="47" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
          <circle cx="47" cy="54" r="4" fill="#334155" />
          <circle cx="73" cy="54" r="4" fill="#334155" />
          <line x1="48" y1="74" x2="72" y2="74" stroke="#334155" strokeWidth="4.5" strokeLinecap="round" />
        </>
      )}
      {mood === 'ill' && (
        <>
          <circle cx="47" cy="52" r="4" fill="#334155" />
          <circle cx="73" cy="52" r="4" fill="#334155" />
          <rect x="44" y="65" width="32" height="16" rx="5" fill="#fff" stroke="#0EA5E9" strokeWidth="3" />
          <line x1="30" y1="70" x2="44" y2="70" stroke="#0EA5E9" strokeWidth="2.5" />
          <line x1="76" y1="70" x2="90" y2="70" stroke="#0EA5E9" strokeWidth="2.5" />
        </>
      )}
      {mood === 'worry' && (
        <>
          <path d="M40 48 Q47 43 53 46 M80 48 Q73 43 67 46" fill="none" stroke="#334155" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="47" cy="55" r="4" fill="#334155" />
          <circle cx="73" cy="55" r="4" fill="#334155" />
          <path d="M47 76 Q53 71 60 76 T73 76" fill="none" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
        </>
      )}
      {(mood === 'clever' || mood === 'creative') && (
        <>
          <circle cx="47" cy="56" r="8" fill="#fff" stroke="#334155" strokeWidth="3.5" />
          <circle cx="73" cy="56" r="8" fill="#fff" stroke="#334155" strokeWidth="3.5" />
          <line x1="55" y1="56" x2="65" y2="56" stroke="#334155" strokeWidth="3.5" />
          <circle cx="47" cy="56" r="3" fill="#334155" />
          <circle cx="73" cy="56" r="3" fill="#334155" />
          <path d="M50 75 Q60 82 70 75" fill="none" stroke="#334155" strokeWidth="4" strokeLinecap="round" />
          <circle cx="94" cy="28" r="8" fill="#FACC15" />
        </>
      )}
      {mood === 'brave' && (
        <>
          <circle cx="47" cy="54" r="4.5" fill="#334155" />
          <circle cx="73" cy="54" r="4.5" fill="#334155" />
          <path d="M48 72 Q60 80 72 72" fill="none" stroke="#334155" strokeWidth="4.5" strokeLinecap="round" />
          <polygon points="60,12 66,24 78,24 68,31 72,42 60,35 48,42 52,31 42,24 54,24" fill="#F59E0B" />
        </>
      )}
    </svg>
  );
}

function renderSceneSvg(icon: string, p: (typeof PALETTES)[PaletteKey]) {
  return (
    <svg viewBox="0 0 120 120" className="w-full h-full" aria-hidden="true">
      <rect width="120" height="120" fill={p.bg} />
      {icon === 'cat' && (
        <>
          <polygon points="32,46 36,22 52,38" fill="#FB923C" stroke="#9A3412" strokeWidth="3.5" strokeLinejoin="round" />
          <polygon points="88,46 84,22 68,38" fill="#FB923C" stroke="#9A3412" strokeWidth="3.5" strokeLinejoin="round" />
          <circle cx="60" cy="64" r="28" fill="#FDBA74" stroke="#9A3412" strokeWidth="3.5" />
          <circle cx="49" cy="60" r="4" fill="#1E293B" />
          <circle cx="71" cy="60" r="4" fill="#1E293B" />
          <polygon points="56,68 64,68 60,73" fill="#F43F5E" />
          <path d="M22 66 H38 M24 74 H38 M82 66 H98 M82 74 H96" stroke="#9A3412" strokeWidth="2.8" strokeLinecap="round" />
        </>
      )}
      {icon === 'dog' && (
        <>
          <ellipse cx="32" cy="58" rx="11" ry="22" fill="#B45309" stroke="#78350F" strokeWidth="3.5" />
          <ellipse cx="88" cy="58" rx="11" ry="22" fill="#B45309" stroke="#78350F" strokeWidth="3.5" />
          <circle cx="60" cy="60" r="27" fill="#FCD34D" stroke="#78350F" strokeWidth="3.5" />
          <circle cx="50" cy="54" r="4" fill="#1E293B" />
          <circle cx="70" cy="54" r="4" fill="#1E293B" />
          <ellipse cx="60" cy="66" rx="7" ry="5" fill="#1E293B" />
          <path d="M56 76 Q60 85 64 76" fill="#FB7185" stroke="#9F1239" strokeWidth="2.5" />
        </>
      )}
      {icon === 'bird' && (
        <>
          <ellipse cx="58" cy="66" rx="24" ry="18" fill="#38BDF8" stroke="#0369A1" strokeWidth="3.5" />
          <circle cx="76" cy="48" r="13" fill="#38BDF8" stroke="#0369A1" strokeWidth="3.5" />
          <polygon points="88,46 100,50 88,54" fill="#F59E0B" stroke="#B45309" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="79" cy="46" r="2.8" fill="#1E293B" />
          <path d="M40 62 Q54 48 68 62" fill="#0EA5E9" stroke="#0369A1" strokeWidth="3" />
          <polygon points="34,64 20,54 24,74" fill="#0284C7" />
        </>
      )}
      {icon === 'fish' && (
        <>
          <polygon points="28,60 12,42 12,78" fill="#0284C7" />
          <ellipse cx="64" cy="60" rx="34" ry="22" fill="#38BDF8" stroke="#0369A1" strokeWidth="3.5" />
          <circle cx="82" cy="54" r="4" fill="#1E293B" />
          <path d="M56 44 Q64 60 56 76" fill="none" stroke="#E0F2FE" strokeWidth="4" strokeLinecap="round" />
        </>
      )}
      {icon === 'horse' && (
        <>
          <path d="M36 92 V56 Q36 32 62 30 L88 44 L82 58 L64 56 V92 Z" fill="#B45309" stroke="#78350F" strokeWidth="3.5" strokeLinejoin="round" />
          <circle cx="72" cy="42" r="3" fill="#fff" />
          <path d="M48 30 L52 18 L60 28" fill="#78350F" />
        </>
      )}
      {icon === 'fly' && (
        <>
          <ellipse cx="44" cy="48" rx="16" ry="10" fill="#E0F2FE" stroke="#64748B" strokeWidth="3" transform="rotate(-25 44 48)" />
          <ellipse cx="76" cy="48" rx="16" ry="10" fill="#E0F2FE" stroke="#64748B" strokeWidth="3" transform="rotate(25 76 48)" />
          <ellipse cx="60" cy="66" rx="12" ry="18" fill="#334155" />
          <circle cx="60" cy="46" r="8" fill="#1E293B" />
        </>
      )}
      {icon === 'tree' && (
        <>
          <rect x="52" y="68" width="16" height="30" rx="4" fill="#92400E" />
          <circle cx="60" cy="46" r="24" fill="#22C55E" stroke="#15803D" strokeWidth="3.5" />
          <circle cx="42" cy="56" r="16" fill="#16A34A" />
          <circle cx="78" cy="56" r="16" fill="#16A34A" />
        </>
      )}
      {icon === 'orange' && (
        <>
          <circle cx="60" cy="64" r="30" fill="#FB923C" stroke="#C2410C" strokeWidth="4" />
          <ellipse cx="72" cy="30" rx="12" ry="6" fill="#22C55E" stroke="#15803D" strokeWidth="3" transform="rotate(-20 72 30)" />
          <line x1="60" y1="26" x2="60" y2="36" stroke="#78350F" strokeWidth="4" strokeLinecap="round" />
        </>
      )}
      {icon === 'egg' && (
        <path d="M60 22 C40 22 30 56 30 72 C30 88 44 98 60 98 C76 98 90 88 90 72 C90 56 80 22 60 22 Z" fill="#FEF3C7" stroke="#D97706" strokeWidth="4" />
      )}
      {icon === 'milk' && (
        <>
          <path d="M40 38 L50 22 H70 L80 38 V94 H40 Z" fill="#fff" stroke="#0284C7" strokeWidth="4" strokeLinejoin="round" />
          <rect x="40" y="54" width="40" height="22" fill="#BAE6FD" />
        </>
      )}
      {icon === 'coffee' && (
        <>
          <path d="M28 48 H78 V76 a18 18 0 0 1 -18 18 H46 a18 18 0 0 1 -18 -18 Z" fill="#fff" stroke="#78350F" strokeWidth="4" />
          <path d="M78 54 H88 a9 9 0 0 1 0 18 H78" fill="none" stroke="#78350F" strokeWidth="4" />
          <path d="M44 26 Q48 34 44 40 M60 24 Q64 32 60 38" fill="none" stroke="#B45309" strokeWidth="3.5" strokeLinecap="round" />
        </>
      )}
      {icon === 'cookie' && (
        <>
          <circle cx="60" cy="60" r="32" fill="#F59E0B" stroke="#92400E" strokeWidth="4" />
          {[[46, 48], [72, 46], [58, 66], [44, 72], [74, 70]].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="4.5" fill="#78350F" />
          ))}
        </>
      )}
      {icon === 'sugar' && (
        <>
          <rect x="30" y="52" width="28" height="28" rx="5" fill="#fff" stroke="#94A3B8" strokeWidth="3.5" />
          <rect x="62" y="56" width="28" height="28" rx="5" fill="#fff" stroke="#94A3B8" strokeWidth="3.5" />
          <rect x="46" y="28" width="28" height="28" rx="5" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="3.5" />
        </>
      )}
      {icon === 'water' && (
        <path d="M60 20 C42 46 34 60 34 74 a26 26 0 0 0 52 0 C86 60 78 46 60 20 Z" fill="#38BDF8" stroke="#0369A1" strokeWidth="4" />
      )}
      {icon === 'eat' && (
        <>
          <circle cx="60" cy="64" r="28" fill="#fff" stroke={p.stroke} strokeWidth="4" />
          <circle cx="60" cy="64" r="18" fill={p.soft} />
          <line x1="22" y1="36" x2="22" y2="90" stroke={p.stroke} strokeWidth="4.5" strokeLinecap="round" />
          <line x1="98" y1="36" x2="98" y2="90" stroke={p.stroke} strokeWidth="4.5" strokeLinecap="round" />
        </>
      )}
      {icon === 'drink' && (
        <>
          <path d="M38 34 H82 L75 94 H45 Z" fill="#E0F2FE" stroke="#0369A1" strokeWidth="4" strokeLinejoin="round" />
          <path d="M41 52 H79 L75 91 H45 Z" fill="#38BDF8" />
          <path d="M66 48 L74 20 L86 20" fill="none" stroke="#F43F5E" strokeWidth="4" strokeLinecap="round" />
        </>
      )}
      {icon === 'car' && (
        <>
          <path d="M22 66 L32 42 H82 L98 66 V82 H22 Z" fill={p.accent} stroke={p.stroke} strokeWidth="3.5" strokeLinejoin="round" />
          <rect x="38" y="47" width="38" height="16" rx="4" fill="#E0F2FE" />
          <circle cx="38" cy="82" r="10" fill="#1E293B" stroke="#fff" strokeWidth="3" />
          <circle cx="82" cy="82" r="10" fill="#1E293B" stroke="#fff" strokeWidth="3" />
        </>
      )}
      {icon === 'bus' && (
        <>
          <rect x="20" y="34" width="80" height="48" rx="9" fill="#FBBF24" stroke="#92400E" strokeWidth="3.5" />
          <rect x="28" y="42" width="18" height="18" rx="3" fill="#E0F2FE" />
          <rect x="52" y="42" width="18" height="18" rx="3" fill="#E0F2FE" />
          <rect x="76" y="42" width="16" height="18" rx="3" fill="#E0F2FE" />
          <circle cx="38" cy="84" r="9" fill="#1E293B" stroke="#fff" strokeWidth="3" />
          <circle cx="82" cy="84" r="9" fill="#1E293B" stroke="#fff" strokeWidth="3" />
        </>
      )}
      {icon === 'castle' && (
        <>
          <rect x="28" y="44" width="64" height="52" fill={p.soft} stroke={p.stroke} strokeWidth="4" />
          <path d="M28 44 V28 H40 V38 H54 V28 H66 V38 H80 V28 H92 V44" fill={p.soft} stroke={p.stroke} strokeWidth="3.5" />
          <path d="M50 96 V70 a10 10 0 0 1 20 0 V96" fill={p.accent} />
        </>
      )}
      {icon === 'bank' && (
        <>
          <polygon points="60,20 18,44 102,44" fill={p.accent} stroke={p.stroke} strokeWidth="3.5" strokeLinejoin="round" />
          <rect x="24" y="84" width="72" height="12" rx="3" fill={p.accent} />
          <rect x="30" y="46" width="10" height="36" fill={p.soft} stroke={p.stroke} strokeWidth="3" />
          <rect x="55" y="46" width="10" height="36" fill={p.soft} stroke={p.stroke} strokeWidth="3" />
          <rect x="80" y="46" width="10" height="36" fill={p.soft} stroke={p.stroke} strokeWidth="3" />
        </>
      )}
      {icon === 'hospital' && (
        <>
          <rect x="24" y="28" width="72" height="68" rx="10" fill="#fff" stroke="#E11D48" strokeWidth="4" />
          <rect x="52" y="42" width="16" height="40" rx="3" fill="#E11D48" />
          <rect x="40" y="54" width="40" height="16" rx="3" fill="#E11D48" />
        </>
      )}
      {icon === 'university' && (
        <>
          <polygon points="60,24 18,44 60,64 102,44" fill={p.accent} stroke={p.stroke} strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M36 54 V78 Q60 92 84 78 V54" fill={p.soft} stroke={p.stroke} strokeWidth="3.5" />
          <line x1="96" y1="48" x2="96" y2="76" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round" />
        </>
      )}
      {icon === 'town' && (
        <>
          <rect x="20" y="54" width="32" height="40" fill="#FDE68A" stroke="#92400E" strokeWidth="3.5" />
          <polygon points="16,56 36,36 56,56" fill="#EA580C" />
          <rect x="58" y="42" width="40" height="52" fill="#BAE6FD" stroke="#075985" strokeWidth="3.5" />
          <polygon points="54,44 78,24 102,44" fill="#0284C7" />
        </>
      )}
      {icon === 'road' && (
        <>
          <polygon points="48,20 72,20 98,100 22,100" fill="#475569" />
          <line x1="60" y1="28" x2="60" y2="94" stroke="#FDE047" strokeWidth="5" strokeDasharray="10 8" strokeLinecap="round" />
        </>
      )}
      {icon === 'pin' && (
        <>
          <path d="M60 98 C60 98 32 68 32 48 a28 28 0 1 1 56 0 C88 68 60 98 60 98 Z" fill={p.accent} stroke={p.stroke} strokeWidth="3.5" />
          <circle cx="60" cy="48" r="10" fill="#fff" />
        </>
      )}
      {icon === 'mountain' && (
        <>
          <polygon points="16,94 52,32 88,94" fill="#10B981" stroke="#065F46" strokeWidth="3.5" strokeLinejoin="round" />
          <polygon points="56,94 82,46 106,94" fill="#0D9488" stroke="#115E59" strokeWidth="3.5" strokeLinejoin="round" />
          <circle cx="86" cy="28" r="10" fill="#FBBF24" />
        </>
      )}
      {icon === 'globe' && (
        <>
          <circle cx="60" cy="60" r="34" fill="#38BDF8" stroke="#0369A1" strokeWidth="4" />
          <ellipse cx="60" cy="60" rx="16" ry="34" fill="none" stroke="#E0F2FE" strokeWidth="3" />
          <line x1="26" y1="60" x2="94" y2="60" stroke="#E0F2FE" strokeWidth="3" />
          <circle cx="48" cy="48" r="8" fill="#22C55E" opacity="0.85" />
          <circle cx="72" cy="70" r="9" fill="#22C55E" opacity="0.85" />
        </>
      )}
      {icon === 'flag' && (
        <>
          <line x1="34" y1="22" x2="34" y2="98" stroke={p.stroke} strokeWidth="5" strokeLinecap="round" />
          <path d="M36 26 H88 L76 44 L88 62 H36 Z" fill={p.accent} stroke={p.stroke} strokeWidth="3.5" strokeLinejoin="round" />
        </>
      )}
      {icon === 'plane' && (
        <path d="M22 64 L96 34 L72 92 L58 68 L36 74 Z" fill={p.accent} stroke={p.stroke} strokeWidth="3.5" strokeLinejoin="round" />
      )}
      {icon === 'bed' && (
        <>
          <rect x="20" y="56" width="80" height="24" rx="6" fill={p.accent} stroke={p.stroke} strokeWidth="3.5" />
          <rect x="24" y="42" width="24" height="14" rx="5" fill="#fff" stroke={p.stroke} strokeWidth="3" />
          <line x1="20" y1="36" x2="20" y2="92" stroke={p.stroke} strokeWidth="5" strokeLinecap="round" />
          <line x1="100" y1="60" x2="100" y2="92" stroke={p.stroke} strokeWidth="5" strokeLinecap="round" />
        </>
      )}
      {icon === 'sleep' && (
        <>
          <path d="M68 28 a26 26 0 1 0 18 46 a20 20 0 1 1 -18 -46 Z" fill="#6366F1" />
          <text x="68" y="50" fill="#4338CA" fontSize="20" fontWeight="800">Z</text>
          <text x="82" y="34" fill="#818CF8" fontSize="14" fontWeight="800">z</text>
        </>
      )}
      {icon === 'chair' && (
        <>
          <path d="M36 24 V64 H84 M36 64 V96 M84 64 V96" fill="none" stroke={p.stroke} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="34" y="56" width="52" height="12" rx="5" fill={p.accent} />
        </>
      )}
      {icon === 'sofa' && (
        <>
          <rect x="24" y="42" width="72" height="36" rx="10" fill={p.accent} stroke={p.stroke} strokeWidth="3.5" />
          <rect x="16" y="54" width="16" height="28" rx="6" fill={p.soft} stroke={p.stroke} strokeWidth="3.5" />
          <rect x="88" y="54" width="16" height="28" rx="6" fill={p.soft} stroke={p.stroke} strokeWidth="3.5" />
        </>
      )}
      {icon === 'door' && (
        <>
          <rect x="34" y="22" width="52" height="76" rx="6" fill="#D97706" stroke="#78350F" strokeWidth="4" />
          <circle cx="74" cy="60" r="4.5" fill="#FEF08A" />
        </>
      )}
      {icon === 'wall' && (
        <g fill="#EA580C" stroke="#FFF7ED" strokeWidth="3">
          <rect x="20" y="30" width="38" height="18" rx="2" />
          <rect x="62" y="30" width="38" height="18" rx="2" />
          <rect x="20" y="51" width="24" height="18" rx="2" />
          <rect x="48" y="51" width="34" height="18" rx="2" />
          <rect x="86" y="51" width="14" height="18" rx="2" />
          <rect x="20" y="72" width="38" height="18" rx="2" />
          <rect x="62" y="72" width="38" height="18" rx="2" />
        </g>
      )}
      {icon === 'box' && (
        <>
          <rect x="24" y="34" width="72" height="60" rx="8" fill="#F59E0B" stroke="#92400E" strokeWidth="4" />
          <line x1="24" y1="54" x2="96" y2="54" stroke="#92400E" strokeWidth="3.5" />
          <rect x="52" y="34" width="16" height="24" fill="#FEF08A" />
        </>
      )}
      {icon === 'brush' && (
        <>
          <rect x="52" y="20" width="16" height="44" rx="6" fill="#0284C7" stroke="#075985" strokeWidth="3.5" />
          <path d="M36 64 H84 L88 94 H32 Z" fill="#FDE68A" stroke="#92400E" strokeWidth="3.5" strokeLinejoin="round" />
        </>
      )}
      {icon === 'button' && (
        <>
          <circle cx="60" cy="60" r="32" fill={p.accent} stroke={p.stroke} strokeWidth="4" />
          <circle cx="50" cy="50" r="4.5" fill="#fff" />
          <circle cx="70" cy="50" r="4.5" fill="#fff" />
          <circle cx="50" cy="70" r="4.5" fill="#fff" />
          <circle cx="70" cy="70" r="4.5" fill="#fff" />
        </>
      )}
      {icon === 'cloth' && (
        <path d="M40 26 L20 42 L32 56 L40 50 V94 H80 V50 L88 56 L100 42 L80 26 Q60 36 40 26 Z" fill={p.accent} stroke={p.stroke} strokeWidth="3.5" strokeLinejoin="round" />
      )}
      {icon === 'paper' && (
        <>
          <path d="M30 22 H72 L90 40 V98 H30 Z" fill="#fff" stroke={p.stroke} strokeWidth="4" strokeLinejoin="round" />
          <line x1="42" y1="54" x2="78" y2="54" stroke={p.soft} strokeWidth="5" strokeLinecap="round" />
          <line x1="42" y1="70" x2="72" y2="70" stroke={p.soft} strokeWidth="5" strokeLinecap="round" />
        </>
      )}
      {icon === 'pen' && (
        <path d="M84 22 L98 36 L44 90 L24 96 L30 76 Z" fill={p.accent} stroke={p.stroke} strokeWidth="3.5" strokeLinejoin="round" />
      )}
      {icon === 'phone' && (
        <>
          <rect x="36" y="18" width="48" height="84" rx="10" fill="#1E293B" stroke={p.stroke} strokeWidth="3.5" />
          <rect x="42" y="28" width="36" height="58" rx="4" fill="#38BDF8" />
          <circle cx="60" cy="93" r="3.5" fill="#fff" />
        </>
      )}
      {icon === 'screen' && (
        <>
          <rect x="18" y="24" width="84" height="56" rx="8" fill="#1E293B" stroke={p.stroke} strokeWidth="3.5" />
          <rect x="25" y="31" width="70" height="42" rx="4" fill="#818CF8" />
          <path d="M44 94 H76 M60 80 V94" stroke={p.stroke} strokeWidth="5" strokeLinecap="round" />
        </>
      )}
      {icon === 'picture' && (
        <>
          <rect x="20" y="26" width="80" height="68" rx="8" fill="#fff" stroke={p.stroke} strokeWidth="4" />
          <polygon points="26,86 52,52 72,76 84,62 94,86" fill="#10B981" />
          <circle cx="44" cy="44" r="7" fill="#FBBF24" />
        </>
      )}
      {icon === 'camera' && (
        <>
          <rect x="20" y="38" width="80" height="54" rx="10" fill={p.accent} stroke={p.stroke} strokeWidth="3.5" />
          <path d="M44 38 L50 26 H70 L76 38" fill={p.accent} stroke={p.stroke} strokeWidth="3.5" />
          <circle cx="60" cy="65" r="15" fill="#fff" stroke={p.stroke} strokeWidth="4" />
          <circle cx="60" cy="65" r="7" fill="#0EA5E9" />
        </>
      )}
      {icon === 'tool' && (
        <path d="M78 24 a18 18 0 0 0 -22 22 L28 74 a8 8 0 0 0 12 12 L68 58 a18 18 0 0 0 22 -22 l-12 10 l-8 -8 z" fill={p.accent} stroke={p.stroke} strokeWidth="3.5" strokeLinejoin="round" />
      )}
      {icon === 'document' && (
        <>
          <rect x="28" y="20" width="64" height="80" rx="8" fill="#fff" stroke={p.stroke} strokeWidth="4" />
          <line x1="42" y1="42" x2="78" y2="42" stroke={p.accent} strokeWidth="5" strokeLinecap="round" />
          <line x1="42" y1="58" x2="78" y2="58" stroke={p.soft} strokeWidth="5" strokeLinecap="round" />
          <line x1="42" y1="74" x2="66" y2="74" stroke={p.soft} strokeWidth="5" strokeLinecap="round" />
        </>
      )}
      {icon === 'folder' && (
        <path d="M20 34 H48 L56 44 H100 V88 H20 Z" fill="#FBBF24" stroke="#92400E" strokeWidth="4" strokeLinejoin="round" />
      )}
      {icon === 'news' && (
        <>
          <rect x="20" y="24" width="80" height="72" rx="8" fill="#fff" stroke="#334155" strokeWidth="4" />
          <rect x="30" y="36" width="26" height="22" rx="3" fill="#0EA5E9" />
          <line x1="64" y1="40" x2="88" y2="40" stroke="#334155" strokeWidth="5" strokeLinecap="round" />
          <line x1="64" y1="54" x2="86" y2="54" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round" />
          <line x1="30" y1="72" x2="88" y2="72" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round" />
        </>
      )}
      {icon === 'palette' && (
        <>
          <path d="M60 22 C34 22 20 40 20 60 C20 82 38 96 58 96 C68 96 72 88 68 80 C65 74 70 68 78 68 H86 C96 68 102 60 100 50 C96 32 80 22 60 22 Z" fill="#FDE68A" stroke="#92400E" strokeWidth="3.5" />
          <circle cx="42" cy="48" r="6" fill="#EF4444" />
          <circle cx="60" cy="38" r="6" fill="#3B82F6" />
          <circle cx="78" cy="46" r="6" fill="#10B981" />
          <circle cx="42" cy="70" r="6" fill="#A855F7" />
        </>
      )}
      {icon === 'drum' && (
        <>
          <rect x="24" y="46" width="72" height="44" rx="8" fill="#F97316" stroke="#9A3412" strokeWidth="4" />
          <ellipse cx="60" cy="46" rx="36" ry="12" fill="#FEF3C7" stroke="#9A3412" strokeWidth="4" />
          <line x1="30" y1="24" x2="54" y2="42" stroke="#78350F" strokeWidth="4.5" strokeLinecap="round" />
          <line x1="90" y1="24" x2="66" y2="42" stroke="#78350F" strokeWidth="4.5" strokeLinecap="round" />
        </>
      )}
      {icon === 'piano' && (
        <>
          <rect x="20" y="30" width="80" height="60" rx="6" fill="#fff" stroke="#1E293B" strokeWidth="4" />
          <line x1="40" y1="30" x2="40" y2="90" stroke="#CBD5E1" strokeWidth="2.5" />
          <line x1="60" y1="30" x2="60" y2="90" stroke="#CBD5E1" strokeWidth="2.5" />
          <line x1="80" y1="30" x2="80" y2="90" stroke="#CBD5E1" strokeWidth="2.5" />
          <rect x="33" y="30" width="13" height="36" rx="2" fill="#1E293B" />
          <rect x="53" y="30" width="13" height="36" rx="2" fill="#1E293B" />
          <rect x="73" y="30" width="13" height="36" rx="2" fill="#1E293B" />
        </>
      )}
      {icon === 'violin' && (
        <>
          <ellipse cx="52" cy="72" rx="22" ry="18" fill="#D97706" stroke="#78350F" strokeWidth="3.5" transform="rotate(-35 52 72)" />
          <line x1="56" y1="64" x2="90" y2="26" stroke="#78350F" strokeWidth="7" strokeLinecap="round" />
          <line x1="32" y1="42" x2="84" y2="86" stroke="#92400E" strokeWidth="3.5" strokeLinecap="round" />
        </>
      )}
      {icon === 'music' && (
        <>
          <path d="M46 80 V34 L86 24 V70" fill="none" stroke={p.accent} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="38" cy="82" r="11" fill={p.accent} />
          <circle cx="78" cy="72" r="11" fill={p.accent} />
        </>
      )}
      {icon === 'audio' && (
        <>
          <polygon points="24,48 44,48 64,30 64,90 44,72 24,72" fill={p.accent} stroke={p.stroke} strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M76 46 Q86 60 76 74 M86 36 Q102 60 86 84" fill="none" stroke={p.accent} strokeWidth="5" strokeLinecap="round" />
        </>
      )}
      {icon === 'mute' && (
        <>
          <polygon points="24,48 44,48 64,30 64,90 44,72 24,72" fill={p.soft} stroke={p.stroke} strokeWidth="3.5" strokeLinejoin="round" />
          <line x1="76" y1="48" x2="96" y2="72" stroke="#E11D48" strokeWidth="5.5" strokeLinecap="round" />
          <line x1="96" y1="48" x2="76" y2="72" stroke="#E11D48" strokeWidth="5.5" strokeLinecap="round" />
        </>
      )}
      {icon === 'dance' && (
        <>
          <circle cx="60" cy="28" r="10" fill="#F43F5E" />
          <path d="M60 40 L56 68 M34 52 L60 46 L86 38 M56 68 L38 94 M56 68 L80 90" fill="none" stroke="#9F1239" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {icon === 'record' && (
        <>
          <circle cx="60" cy="60" r="34" fill="#fff" stroke="#E11D48" strokeWidth="5" />
          <circle cx="60" cy="60" r="18" fill="#E11D48" />
        </>
      )}
      {icon === 'eye' && (
        <>
          <path d="M16 60 Q60 22 104 60 Q60 98 16 60 Z" fill="#fff" stroke={p.stroke} strokeWidth="4" />
          <circle cx="60" cy="60" r="16" fill={p.accent} />
          <circle cx="60" cy="60" r="7" fill="#0F172A" />
          <circle cx="65" cy="55" r="3" fill="#fff" />
        </>
      )}
      {icon === 'ear' && (
        <path d="M44 82 C36 66 38 30 62 28 C82 26 90 46 80 62 C72 74 72 90 56 90" fill="none" stroke={p.accent} strokeWidth="7" strokeLinecap="round" />
      )}
      {icon === 'nose' && (
        <path d="M60 26 V68 C60 80 44 86 44 74 M60 68 C60 80 76 86 76 74" fill="none" stroke={p.accent} strokeWidth="6.5" strokeLinecap="round" />
      )}
      {icon === 'head' && (
        <>
          <circle cx="60" cy="48" r="24" fill="#FDE68A" stroke="#B45309" strokeWidth="4" />
          <path d="M32 96 C32 76 88 76 88 96" fill={p.accent} stroke={p.stroke} strokeWidth="3.5" />
        </>
      )}
      {icon === 'hair' && (
        <>
          <path d="M28 66 C26 30 94 30 92 66 C82 54 70 46 60 46 C50 46 38 54 28 66 Z" fill="#78350F" />
          <circle cx="60" cy="68" r="22" fill="#FDE68A" stroke="#B45309" strokeWidth="3.5" />
        </>
      )}
      {icon === 'hand' && (
        <path d="M40 94 V50 a5 5 0 0 1 10 0 V32 a5 5 0 0 1 10 0 V28 a5 5 0 0 1 10 0 V36 a5 5 0 0 1 10 0 V74 C80 88 68 96 54 96 H40 Z" fill="#FDE68A" stroke="#B45309" strokeWidth="3.5" strokeLinejoin="round" />
      )}
      {icon === 'finger' && (
        <>
          <rect x="48" y="24" width="24" height="68" rx="12" fill="#FDE68A" stroke="#B45309" strokeWidth="4" />
          <rect x="53" y="30" width="14" height="14" rx="5" fill="#FECDD3" />
        </>
      )}
      {icon === 'man' && (
        <>
          <circle cx="60" cy="40" r="18" fill="#FDE68A" stroke="#92400E" strokeWidth="3.5" />
          <path d="M28 96 C28 70 92 70 92 96 Z" fill={p.accent} stroke={p.stroke} strokeWidth="3.5" />
        </>
      )}
      {icon === 'woman' && (
        <>
          <circle cx="60" cy="42" r="22" fill="#92400E" />
          <circle cx="60" cy="42" r="16" fill="#FDE68A" />
          <path d="M32 96 L46 64 H74 L88 96 Z" fill={p.accent} stroke={p.stroke} strokeWidth="3.5" strokeLinejoin="round" />
        </>
      )}
      {icon === 'person' && (
        <>
          <circle cx="60" cy="38" r="16" fill={p.accent} />
          <path d="M30 94 C30 68 90 68 90 94" fill={p.soft} stroke={p.accent} strokeWidth="4.5" strokeLinecap="round" />
        </>
      )}
      {icon === 'family' && (
        <>
          <circle cx="38" cy="44" r="13" fill="#0284C7" />
          <circle cx="82" cy="44" r="13" fill="#E11D48" />
          <circle cx="60" cy="56" r="10" fill="#F59E0B" />
          <path d="M20 90 C20 70 56 70 56 90 M64 90 C64 70 100 70 100 90 M46 92 C46 78 74 78 74 92" fill="none" stroke={p.stroke} strokeWidth="5.5" strokeLinecap="round" />
        </>
      )}
      {icon === 'friends' && (
        <>
          <circle cx="44" cy="42" r="14" fill="#0D9488" />
          <circle cx="76" cy="42" r="14" fill="#F97316" />
          <path d="M22 90 C22 68 64 68 64 90 M56 90 C56 68 98 68 98 90" fill="none" stroke={p.stroke} strokeWidth="5.5" strokeLinecap="round" />
        </>
      )}
      {icon === 'doctor' && (
        <>
          <circle cx="60" cy="36" r="15" fill="#FDE68A" stroke="#92400E" strokeWidth="3" />
          <path d="M30 94 C30 68 90 68 90 94 Z" fill="#fff" stroke="#0284C7" strokeWidth="3.5" />
          <rect x="56" y="68" width="8" height="20" fill="#E11D48" />
          <rect x="50" y="74" width="20" height="8" fill="#E11D48" />
        </>
      )}
      {icon === 'tooth' && (
        <path d="M36 32 C26 32 26 62 34 86 C38 96 48 94 52 76 C56 68 64 68 68 76 C72 94 82 96 86 86 C94 62 94 32 84 32 C74 32 68 38 60 38 C52 38 46 32 36 32 Z" fill="#fff" stroke="#0284C7" strokeWidth="4" />
      )}
      {icon === 'teacher' && (
        <>
          <rect x="20" y="26" width="80" height="52" rx="6" fill="#065F46" stroke="#78350F" strokeWidth="4" />
          <line x1="32" y1="44" x2="72" y2="44" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
          <line x1="32" y1="58" x2="60" y2="58" stroke="#A7F3D0" strokeWidth="4" strokeLinecap="round" />
          <line x1="36" y1="78" x2="28" y2="96" stroke="#78350F" strokeWidth="4.5" strokeLinecap="round" />
          <line x1="84" y1="78" x2="92" y2="96" stroke="#78350F" strokeWidth="4.5" strokeLinecap="round" />
        </>
      )}
      {icon === 'student' && (
        <>
          <rect x="30" y="34" width="60" height="62" rx="14" fill={p.accent} stroke={p.stroke} strokeWidth="4" />
          <rect x="42" y="54" width="36" height="24" rx="6" fill={p.soft} stroke={p.stroke} strokeWidth="3" />
          <path d="M46 34 V26 a14 14 0 0 1 28 0 V34" fill="none" stroke={p.stroke} strokeWidth="4.5" />
        </>
      )}
      {icon === 'crown' && (
        <path d="M22 82 L18 42 L44 58 L60 28 L76 58 L102 42 L98 82 Z" fill="#FBBF24" stroke="#92400E" strokeWidth="4" strokeLinejoin="round" />
      )}
      {icon === 'briefcase' && (
        <>
          <rect x="20" y="38" width="80" height="54" rx="9" fill={p.accent} stroke={p.stroke} strokeWidth="4" />
          <path d="M44 38 V28 a6 6 0 0 1 6 -6 H70 a6 6 0 0 1 6 6 V38" fill="none" stroke={p.stroke} strokeWidth="4" />
          <line x1="20" y1="60" x2="100" y2="60" stroke={p.soft} strokeWidth="3.5" />
        </>
      )}
      {icon === 'mask' && (
        <>
          <path d="M20 52 Q60 32 100 52 Q96 76 74 72 Q60 66 46 72 Q24 76 20 52 Z" fill="#1E293B" />
          <ellipse cx="44" cy="56" rx="9" ry="5" fill="#fff" />
          <ellipse cx="76" cy="56" rx="9" ry="5" fill="#fff" />
        </>
      )}
      {icon === 'money' && (
        <>
          <rect x="18" y="36" width="84" height="48" rx="8" fill="#10B981" stroke="#065F46" strokeWidth="4" />
          <circle cx="60" cy="60" r="14" fill="#D1FAE5" stroke="#065F46" strokeWidth="3" />
          <text x="60" y="66" textAnchor="middle" fill="#065F46" fontSize="18" fontWeight="800">$</text>
        </>
      )}
      {icon === 'cart' && (
        <>
          <path d="M18 30 H32 L42 74 H88 L96 42 H36" fill="none" stroke={p.stroke} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="48" cy="88" r="7" fill={p.accent} />
          <circle cx="82" cy="88" r="7" fill={p.accent} />
        </>
      )}
      {icon === 'tag' && (
        <>
          <path d="M26 26 H60 L96 62 L62 96 L26 60 Z" fill={p.accent} stroke={p.stroke} strokeWidth="4" strokeLinejoin="round" />
          <circle cx="44" cy="44" r="6" fill="#fff" />
        </>
      )}
      {icon === 'diamond' && (
        <polygon points="36,28 84,28 100,52 60,94 20,52" fill="#38BDF8" stroke="#0369A1" strokeWidth="4" strokeLinejoin="round" />
      )}
      {icon === 'gift' && (
        <>
          <rect x="26" y="46" width="68" height="48" rx="6" fill={p.accent} stroke={p.stroke} strokeWidth="4" />
          <rect x="54" y="46" width="12" height="48" fill="#FEF08A" />
          <rect x="22" y="34" width="76" height="16" rx="4" fill={p.soft} stroke={p.stroke} strokeWidth="3.5" />
          <circle cx="50" cy="28" r="8" fill="none" stroke="#F59E0B" strokeWidth="4" />
          <circle cx="70" cy="28" r="8" fill="none" stroke="#F59E0B" strokeWidth="4" />
        </>
      )}
      {icon === 'exchange' && (
        <>
          <path d="M24 46 H92 m-14 -12 l14 12 l-14 12" fill="none" stroke={p.accent} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M96 76 H28 m14 -12 l-14 12 l14 12" fill="none" stroke={p.stroke} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {icon === 'save' && (
        <>
          <rect x="24" y="22" width="72" height="76" rx="8" fill={p.accent} stroke={p.stroke} strokeWidth="4" />
          <rect x="38" y="22" width="38" height="24" fill="#fff" />
          <rect x="38" y="60" width="44" height="30" rx="4" fill="#D1FAE5" />
        </>
      )}
      {icon === 'check' && (
        <>
          <circle cx="60" cy="60" r="36" fill="#10B981" />
          <path d="M40 60 l14 14 l26 -28" fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {icon === 'cross' && (
        <>
          <circle cx="60" cy="60" r="36" fill="#E11D48" />
          <path d="M44 44 L76 76 M76 44 L44 76" fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round" />
        </>
      )}
      {icon === 'question' && (
        <>
          <circle cx="60" cy="60" r="36" fill={p.soft} stroke={p.accent} strokeWidth="4" />
          <text x="60" y="77" textAnchor="middle" fill={p.stroke} fontSize="52" fontWeight="800">?</text>
        </>
      )}
      {icon === 'chat' && (
        <>
          <path d="M22 30 H98 V74 H54 L34 92 V74 H22 Z" fill={p.soft} stroke={p.accent} strokeWidth="4" strokeLinejoin="round" />
          <circle cx="46" cy="52" r="4.5" fill={p.stroke} />
          <circle cx="60" cy="52" r="4.5" fill={p.stroke} />
          <circle cx="74" cy="52" r="4.5" fill={p.stroke} />
        </>
      )}
      {icon === 'idea' && (
        <>
          <path d="M42 66 C34 56 36 30 60 30 C84 30 86 56 78 66 L72 78 H48 Z" fill="#FDE047" stroke="#CA8A04" strokeWidth="4" strokeLinejoin="round" />
          <rect x="48" y="82" width="24" height="10" rx="4" fill="#64748B" />
        </>
      )}
      {icon === 'info' && (
        <>
          <circle cx="60" cy="60" r="36" fill={p.accent} />
          <circle cx="60" cy="40" r="5" fill="#fff" />
          <line x1="60" y1="54" x2="60" y2="82" stroke="#fff" strokeWidth="8" strokeLinecap="round" />
        </>
      )}
      {icon === 'heart' && (
        <path d="M60 94 C60 94 20 68 20 44 C20 30 32 22 44 26 C52 28 57 34 60 40 C63 34 68 28 76 26 C88 22 100 30 100 44 C100 68 60 94 60 94 Z" fill="#F43F5E" stroke="#9F1239" strokeWidth="3.5" />
      )}
      {icon === 'peace' && (
        <>
          <circle cx="60" cy="60" r="34" fill={p.soft} stroke={p.accent} strokeWidth="5" />
          <line x1="60" y1="26" x2="60" y2="94" stroke={p.accent} strokeWidth="5" />
          <line x1="60" y1="60" x2="36" y2="84" stroke={p.accent} strokeWidth="5" />
          <line x1="60" y1="60" x2="84" y2="84" stroke={p.accent} strokeWidth="5" />
        </>
      )}
      {icon === 'handshake' && (
        <>
          <circle cx="44" cy="60" r="20" fill={p.soft} stroke={p.stroke} strokeWidth="4" />
          <circle cx="76" cy="60" r="20" fill={p.accent} fillOpacity="0.85" stroke={p.stroke} strokeWidth="4" />
          <path d="M52 60 l6 6 l12 -12" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {icon === 'star' && (
        <polygon points="60,18 72,44 100,48 79,67 84,96 60,82 36,96 41,67 20,48 48,44" fill="#FBBF24" stroke="#B45309" strokeWidth="3.5" strokeLinejoin="round" />
      )}
      {icon === 'sparkle' && (
        <>
          <path d="M60 18 Q64 56 102 60 Q64 64 60 102 Q56 64 18 60 Q56 56 60 18 Z" fill={p.accent} />
          <circle cx="88" cy="30" r="5" fill="#FBBF24" />
        </>
      )}
      {icon === 'thumbsup' && (
        <>
          <rect x="24" y="54" width="18" height="36" rx="4" fill={p.stroke} />
          <path d="M44 54 L56 28 C64 28 66 38 62 50 H86 C94 50 96 60 92 68 L86 84 C84 88 78 90 72 90 H44 Z" fill={p.accent} stroke={p.stroke} strokeWidth="3.5" strokeLinejoin="round" />
        </>
      )}
      {icon === 'thumbsdown' && (
        <>
          <rect x="24" y="30" width="18" height="36" rx="4" fill={p.stroke} />
          <path d="M44 66 L56 92 C64 92 66 82 62 70 H86 C94 70 96 60 92 52 L86 36 C84 32 78 30 72 30 H44 Z" fill={p.accent} stroke={p.stroke} strokeWidth="3.5" strokeLinejoin="round" />
        </>
      )}
      {icon === 'spring' && (
        <>
          <circle cx="60" cy="48" r="10" fill="#FBBF24" />
          {[0, 72, 144, 216, 288].map((d) => (
            <circle key={d} cx="60" cy="30" r="10" fill="#FB7185" transform={`rotate(${d} 60 48)`} />
          ))}
          <line x1="60" y1="62" x2="60" y2="96" stroke="#16A34A" strokeWidth="5" strokeLinecap="round" />
        </>
      )}
      {icon === 'sun' && (
        <>
          <circle cx="60" cy="60" r="22" fill="#FBBF24" stroke="#D97706" strokeWidth="4" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((d) => (
            <line key={d} x1="60" y1="20" x2="60" y2="30" stroke="#F59E0B" strokeWidth="5" strokeLinecap="round" transform={`rotate(${d} 60 60)`} />
          ))}
        </>
      )}
      {icon === 'autumn' && (
        <>
          <path d="M60 22 C44 40 28 52 34 72 C42 84 54 84 60 78 C66 84 78 84 86 72 C92 52 76 40 60 22 Z" fill="#EA580C" stroke="#9A3412" strokeWidth="3.5" />
          <line x1="60" y1="44" x2="60" y2="96" stroke="#78350F" strokeWidth="4" strokeLinecap="round" />
        </>
      )}
      {icon === 'winter' && (
        <g stroke="#0284C7" strokeWidth="5" strokeLinecap="round">
          <line x1="60" y1="20" x2="60" y2="100" />
          <line x1="20" y1="60" x2="100" y2="60" />
          <line x1="32" y1="32" x2="88" y2="88" />
          <line x1="88" y1="32" x2="32" y2="88" />
        </g>
      )}
      {icon === 'seasons' && (
        <>
          <path d="M60 60 L60 24 A36 36 0 0 1 96 60 Z" fill="#22C55E" />
          <path d="M60 60 L96 60 A36 36 0 0 1 60 96 Z" fill="#FBBF24" />
          <path d="M60 60 L60 96 A36 36 0 0 1 24 60 Z" fill="#EA580C" />
          <path d="M60 60 L24 60 A36 36 0 0 1 60 24 Z" fill="#38BDF8" />
        </>
      )}
      {icon === 'weather' && (
        <>
          <circle cx="76" cy="40" r="14" fill="#FBBF24" />
          <path d="M32 76 H82 a14 14 0 0 0 0 -28 a18 18 0 0 0 -34 -4 a14 14 0 0 0 -16 32 Z" fill="#fff" stroke="#0284C7" strokeWidth="3.5" />
          <line x1="42" y1="84" x2="38" y2="94" stroke="#0284C7" strokeWidth="4" strokeLinecap="round" />
          <line x1="62" y1="84" x2="58" y2="94" stroke="#0284C7" strokeWidth="4" strokeLinecap="round" />
        </>
      )}
      {icon === 'cloud' && (
        <path d="M30 78 H86 a16 16 0 0 0 0 -32 a20 20 0 0 0 -38 -6 a16 16 0 0 0 -18 38 Z" fill="#fff" stroke={p.accent} strokeWidth="4" />
      )}
      {icon === 'run' && (
        <>
          <circle cx="72" cy="28" r="10" fill={p.accent} />
          <path d="M66 40 L54 64 L78 72 L72 94 M54 64 L32 82 M42 46 L66 42 L86 52" fill="none" stroke={p.stroke} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {icon === 'walk' && (
        <>
          <circle cx="60" cy="26" r="10" fill={p.accent} />
          <path d="M60 38 V66 L44 94 M60 66 L76 94 M42 54 L60 44 L78 58" fill="none" stroke={p.stroke} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {icon === 'slide' && (
        <>
          <path d="M24 30 C44 30 56 82 96 86" fill="none" stroke={p.accent} strokeWidth="7" strokeLinecap="round" />
          <circle cx="52" cy="46" r="9" fill="#F97316" />
        </>
      )}
      {icon === 'stop' && (
        <>
          <polygon points="42,22 78,22 98,42 98,78 78,98 42,98 22,78 22,42" fill="#E11D48" stroke="#9F1239" strokeWidth="4" />
          <rect x="44" y="44" width="32" height="32" rx="4" fill="#fff" />
        </>
      )}
      {icon === 'play' && (
        <>
          <circle cx="60" cy="60" r="36" fill={p.soft} stroke={p.accent} strokeWidth="4" />
          <polygon points="50,40 82,60 50,80" fill={p.accent} />
        </>
      )}
      {icon === 'return' && (
        <path d="M84 74 C84 52 72 44 36 44 M48 30 L32 44 L48 58" fill="none" stroke={p.accent} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      )}
      {icon === 'read' && (
        <>
          <path d="M20 34 Q40 26 60 36 Q80 26 100 34 V86 Q80 78 60 88 Q40 78 20 86 Z" fill="#fff" stroke={p.stroke} strokeWidth="4" strokeLinejoin="round" />
          <line x1="60" y1="36" x2="60" y2="88" stroke={p.accent} strokeWidth="3.5" />
        </>
      )}
      {icon === 'cut' && (
        <>
          <circle cx="38" cy="80" r="12" fill="none" stroke={p.accent} strokeWidth="5" />
          <circle cx="82" cy="80" r="12" fill="none" stroke={p.accent} strokeWidth="5" />
          <line x1="46" y1="70" x2="78" y2="26" stroke={p.stroke} strokeWidth="5" strokeLinecap="round" />
          <line x1="74" y1="70" x2="42" y2="26" stroke={p.stroke} strokeWidth="5" strokeLinecap="round" />
        </>
      )}
      {icon === 'break' && (
        <>
          <rect x="22" y="34" width="32" height="52" rx="6" fill={p.soft} stroke={p.stroke} strokeWidth="4" transform="rotate(-8 38 60)" />
          <rect x="66" y="34" width="32" height="52" rx="6" fill={p.soft} stroke={p.stroke} strokeWidth="4" transform="rotate(8 82 60)" />
          <path d="M60 24 L54 46 L66 58 L56 92" fill="none" stroke="#E11D48" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {icon === 'build' && (
        <>
          <rect x="22" y="66" width="34" height="26" rx="4" fill="#F59E0B" stroke="#92400E" strokeWidth="3.5" />
          <rect x="64" y="66" width="34" height="26" rx="4" fill="#0EA5E9" stroke="#075985" strokeWidth="3.5" />
          <rect x="42" y="34" width="36" height="26" rx="4" fill="#10B981" stroke="#065F46" strokeWidth="3.5" />
        </>
      )}
      {icon === 'fire' && (
        <>
          <path d="M60 18 C82 42 88 58 84 74 C80 90 68 96 60 96 C44 96 32 82 36 62 C38 48 48 36 60 18 Z" fill="#F97316" stroke="#C2410C" strokeWidth="3.5" />
          <path d="M60 50 C70 62 72 72 68 82 C64 88 54 88 52 80 C48 70 54 60 60 50 Z" fill="#FDE047" />
        </>
      )}
      {icon === 'throw' && (
        <>
          <path d="M24 84 Q56 22 92 44" fill="none" stroke={p.accent} strokeWidth="5" strokeDasharray="7 5" strokeLinecap="round" />
          <circle cx="92" cy="44" r="11" fill="#F97316" stroke="#9A3412" strokeWidth="3.5" />
        </>
      )}
      {icon === 'target' && (
        <>
          <circle cx="60" cy="60" r="34" fill="#fff" stroke="#E11D48" strokeWidth="5" />
          <circle cx="60" cy="60" r="20" fill="#FECDD3" stroke="#E11D48" strokeWidth="4" />
          <circle cx="60" cy="60" r="8" fill="#E11D48" />
        </>
      )}
      {icon === 'send' && (
        <polygon points="20,56 96,24 72,94 56,66" fill={p.accent} stroke={p.stroke} strokeWidth="3.5" strokeLinejoin="round" />
      )}
      {icon === 'search' && (
        <>
          <circle cx="52" cy="52" r="24" fill="#fff" stroke={p.accent} strokeWidth="6" />
          <line x1="70" y1="70" x2="94" y2="94" stroke={p.stroke} strokeWidth="8" strokeLinecap="round" />
        </>
      )}
      {icon === 'shield' && (
        <path d="M60 20 L92 34 V60 C92 80 76 92 60 98 C44 92 28 80 28 60 V34 Z" fill={p.accent} stroke={p.stroke} strokeWidth="4" strokeLinejoin="round" />
      )}
      {icon === 'warning' && (
        <>
          <polygon points="60,20 100,92 20,92" fill="#FBBF24" stroke="#B45309" strokeWidth="4" strokeLinejoin="round" />
          <line x1="60" y1="46" x2="60" y2="68" stroke="#78350F" strokeWidth="7" strokeLinecap="round" />
          <circle cx="60" cy="80" r="4.5" fill="#78350F" />
        </>
      )}
      {icon === 'lightning' && (
        <polygon points="68,18 34,64 58,64 48,102 88,52 64,52" fill="#F59E0B" stroke="#92400E" strokeWidth="3.5" strokeLinejoin="round" />
      )}
      {icon === 'scale' && (
        <>
          <line x1="60" y1="24" x2="60" y2="92" stroke={p.stroke} strokeWidth="5" strokeLinecap="round" />
          <line x1="24" y1="40" x2="96" y2="40" stroke={p.stroke} strokeWidth="5" strokeLinecap="round" />
          <path d="M22 68 Q34 80 46 68 Z" fill={p.accent} />
          <path d="M74 68 Q86 80 98 68 Z" fill={p.accent} />
          <line x1="34" y1="40" x2="34" y2="68" stroke={p.stroke} strokeWidth="3" />
          <line x1="86" y1="40" x2="86" y2="68" stroke={p.stroke} strokeWidth="3" />
        </>
      )}
      {icon === 'link' && (
        <>
          <rect x="20" y="46" width="44" height="28" rx="14" fill="none" stroke={p.accent} strokeWidth="7" />
          <rect x="56" y="46" width="44" height="28" rx="14" fill="none" stroke={p.stroke} strokeWidth="7" />
        </>
      )}
      {icon === 'pronoun_me' && (
        <>
          <circle cx="60" cy="42" r="16" fill={p.accent} />
          <path d="M34 90 C34 68 86 68 86 90" fill={p.soft} stroke={p.accent} strokeWidth="4" />
          <path d="M20 58 H36 m-6 -6 l6 6 l-6 6" fill="none" stroke="#F97316" strokeWidth="4.5" strokeLinecap="round" />
        </>
      )}
      {icon === 'pronoun_you' && (
        <>
          <circle cx="72" cy="42" r="16" fill={p.accent} />
          <path d="M46 90 C46 68 98 68 98 90" fill={p.soft} stroke={p.accent} strokeWidth="4" />
          <path d="M18 58 H44 m-8 -8 l8 8 l-8 8" fill="none" stroke="#F97316" strokeWidth="5" strokeLinecap="round" />
        </>
      )}
      {icon === 'pronoun_them' && (
        <>
          <circle cx="48" cy="44" r="13" fill={p.accent} />
          <circle cx="78" cy="44" r="13" fill="#F59E0B" />
          <path d="M26 88 C26 70 70 70 70 88 M58 88 C58 70 100 70 100 88" fill="none" stroke={p.stroke} strokeWidth="5" strokeLinecap="round" />
        </>
      )}
      {icon === 'pronoun_this' && (
        <>
          <circle cx="38" cy="60" r="18" fill={p.accent} />
          <path d="M68 60 H92" stroke={p.soft} strokeWidth="5" strokeLinecap="round" />
          <circle cx="96" cy="60" r="7" fill={p.soft} />
        </>
      )}
      {icon === 'pronoun_that' && (
        <>
          <circle cx="26" cy="60" r="8" fill={p.soft} />
          <path d="M38 60 H68 m-8 -8 l8 8 l-8 8" fill="none" stroke={p.stroke} strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="88" cy="60" r="16" fill={p.accent} />
        </>
      )}
      {icon === 'ar_white' && (
        <>
          <rect x="14" y="14" width="92" height="92" rx="18" fill="#DBEAFE" />
          <path d="M32 76 H88 a14 14 0 0 0 2 -28 a22 22 0 0 0 -42 -6 a16 16 0 0 0 -16 34 Z" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="3.5" strokeLinejoin="round" />
          <circle cx="48" cy="54" r="5" fill="#F8FAFC" />
          <path d="M84 28 l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 l7 -3 Z" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.5" />
        </>
      )}
      {icon === 'ar_red' && (
        <>
          <path d="M60 18 C42 44 30 58 30 74 a30 30 0 0 0 60 0 C90 58 78 44 60 18 Z" fill="#DC2626" stroke="#7F1D1D" strokeWidth="4" />
          <path d="M44 74 a16 16 0 0 0 11 15" fill="none" stroke="#FCA5A5" strokeWidth="5" strokeLinecap="round" />
          <circle cx="48" cy="56" r="4" fill="#FCA5A5" />
        </>
      )}
      {icon === 'ar_bread' && (
        <>
          <ellipse cx="60" cy="66" rx="44" ry="25" fill="#D97706" stroke="#78350F" strokeWidth="4" />
          <path d="M22 64 C24 44 96 44 98 64 C94 74 26 74 22 64 Z" fill="#F59E0B" />
          <path d="M40 46 Q46 56 38 64 M60 44 Q66 56 58 65 M80 46 Q86 56 78 64" fill="none" stroke="#92400E" strokeWidth="4" strokeLinecap="round" />
          <ellipse cx="60" cy="92" rx="34" ry="4" fill="#FDE68A" />
        </>
      )}
      {icon === 'ar_soup' && (
        <>
          <path d="M42 36 Q38 28 42 20 M60 34 Q56 26 60 18 M78 36 Q74 28 78 20" fill="none" stroke="#F97316" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="76" y1="54" x2="98" y2="30" stroke="#92400E" strokeWidth="5" strokeLinecap="round" />
          <ellipse cx="60" cy="56" rx="38" ry="11" fill="#F59E0B" stroke="#9A3412" strokeWidth="3.5" />
          <path d="M22 56 C22 86 42 94 60 94 C78 94 98 86 98 56 Z" fill="#EA580C" stroke="#9A3412" strokeWidth="4" />
          <rect x="44" y="92" width="32" height="7" rx="3.5" fill="#9A3412" />
          <circle cx="46" cy="55" r="3" fill="#16A34A" />
          <circle cx="62" cy="58" r="3" fill="#FEF08A" />
          <circle cx="74" cy="54" r="2.5" fill="#16A34A" />
        </>
      )}
      {icon === 'ar_sea' && (
        <>
          <rect x="10" y="10" width="100" height="52" rx="12" fill="#BAE6FD" />
          <circle cx="84" cy="34" r="12" fill="#FBBF24" />
          <path d="M10 56 Q28 46 46 56 T82 56 T110 56 V108 H10 Z" fill="#0284C7" />
          <path d="M12 72 Q30 62 48 72 T84 72 T110 72" fill="none" stroke="#7DD3FC" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M12 88 Q30 78 48 88 T84 88 T110 88" fill="none" stroke="#E0F2FE" strokeWidth="4" strokeLinecap="round" />
        </>
      )}
      {icon === 'ar_barakah' && (
        <>
          <circle cx="60" cy="36" r="14" fill="#FBBF24" stroke="#B45309" strokeWidth="3" />
          <path d="M22 76 Q46 52 76 58 M66 48 L80 59 L66 68" fill="none" stroke="#0D9488" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M40 94 Q60 76 88 80" fill="none" stroke="#D97706" strokeWidth="4.5" strokeLinecap="round" />
          <circle cx="88" cy="40" r="4" fill="#F59E0B" />
          <circle cx="34" cy="42" r="3.5" fill="#10B981" />
          <circle cx="94" cy="72" r="4" fill="#F59E0B" />
        </>
      )}
      {icon === 'ar_lion' && (
        <>
          <circle cx="60" cy="60" r="38" fill="#B45309" stroke="#78350F" strokeWidth="4" strokeDasharray="10 4" />
          <circle cx="36" cy="34" r="9" fill="#F59E0B" stroke="#78350F" strokeWidth="3" />
          <circle cx="84" cy="34" r="9" fill="#F59E0B" stroke="#78350F" strokeWidth="3" />
          <circle cx="60" cy="62" r="26" fill="#FBBF24" stroke="#78350F" strokeWidth="3.5" />
          <circle cx="50" cy="56" r="3.5" fill="#451A03" />
          <circle cx="70" cy="56" r="3.5" fill="#451A03" />
          <polygon points="54,64 66,64 60,72" fill="#92400E" />
          <path d="M52 77 Q60 83 68 77" fill="none" stroke="#78350F" strokeWidth="3" strokeLinecap="round" />
        </>
      )}
      {icon === 'ar_foot' && (
        <>
          <path d="M26 78 C24 64 34 52 44 36 L58 38 L56 58 C66 62 84 64 94 72 C98 76 96 86 88 86 H32 C28 86 26 82 26 78 Z" fill="#0D9488" stroke="#115E59" strokeWidth="4" strokeLinejoin="round" />
          <line x1="28" y1="86" x2="94" y2="86" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" />
          <line x1="56" y1="54" x2="66" y2="50" stroke="#FEF08A" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="60" y1="62" x2="70" y2="58" stroke="#FEF08A" strokeWidth="3.5" strokeLinecap="round" />
        </>
      )}
      {icon === 'ar_bicycle' && (
        <>
          <circle cx="32" cy="78" r="17" fill="#fff" stroke="#0F766E" strokeWidth="5" />
          <circle cx="88" cy="78" r="17" fill="#fff" stroke="#0F766E" strokeWidth="5" />
          <path d="M32 78 L54 78 L72 48 L46 48 Z M54 78 L46 42 M72 48 L88 78 M68 38 H80" fill="none" stroke="#E11D48" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="38" y1="42" x2="52" y2="42" stroke="#1E293B" strokeWidth="5" strokeLinecap="round" />
        </>
      )}
      {icon === 'ar_motorcycle' && (
        <>
          <circle cx="30" cy="80" r="16" fill="#334155" stroke="#0F172A" strokeWidth="4" />
          <circle cx="30" cy="80" r="6" fill="#CBD5E1" />
          <circle cx="90" cy="80" r="16" fill="#334155" stroke="#0F172A" strokeWidth="4" />
          <circle cx="90" cy="80" r="6" fill="#CBD5E1" />
          <path d="M28 74 L48 56 H72 L86 74 M68 56 L78 38 H90" fill="none" stroke="#DC2626" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M36 56 H58 L64 66 H42 Z" fill="#EF4444" stroke="#7F1D1D" strokeWidth="3" />
          <circle cx="92" cy="48" r="5" fill="#FDE047" />
        </>
      )}
      {icon === 'ar_ship' && (
        <>
          <rect x="48" y="24" width="14" height="22" rx="3" fill="#EF4444" stroke="#7F1D1D" strokeWidth="3" />
          <rect x="34" y="42" width="48" height="20" rx="5" fill="#FFFFFF" stroke="#0369A1" strokeWidth="3.5" />
          <circle cx="46" cy="52" r="3.5" fill="#38BDF8" />
          <circle cx="60" cy="52" r="3.5" fill="#38BDF8" />
          <circle cx="72" cy="52" r="3.5" fill="#38BDF8" />
          <polygon points="18,62 102,62 90,86 30,86" fill="#1E3A8A" stroke="#0F172A" strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M14 92 Q32 84 50 92 T86 92 T106 92" fill="none" stroke="#0284C7" strokeWidth="5" strokeLinecap="round" />
        </>
      )}
      {icon === 'ar_meat' && (
        <>
          <ellipse cx="60" cy="64" rx="42" ry="30" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="3.5" />
          <path d="M30 62 C30 42 62 36 82 48 C96 56 92 78 72 82 C52 86 30 78 30 62 Z" fill="#DC2626" stroke="#7F1D1D" strokeWidth="4" />
          <circle cx="52" cy="58" r="8" fill="#FEF2F2" stroke="#FCA5A5" strokeWidth="3" />
          <path d="M68 54 Q76 62 66 72" fill="none" stroke="#FECACA" strokeWidth="3.5" strokeLinecap="round" />
        </>
      )}
      {icon === 'ar_juice' && (
        <>
          <circle cx="80" cy="36" r="14" fill="#FB923C" stroke="#EA580C" strokeWidth="3" />
          <circle cx="80" cy="36" r="9" fill="#FDE68A" />
          <line x1="66" y1="18" x2="54" y2="54" stroke="#E11D48" strokeWidth="4.5" strokeLinecap="round" />
          <polygon points="36,38 82,38 74,96 44,96" fill="#F97316" stroke="#9A3412" strokeWidth="4" strokeLinejoin="round" />
          <line x1="40" y1="48" x2="78" y2="48" stroke="#FDE68A" strokeWidth="4" />
        </>
      )}
      {icon === 'ar_rain' && (
        <>
          <path d="M30 62 H88 a13 13 0 0 0 2 -26 a20 20 0 0 0 -38 -6 a15 15 0 0 0 -22 32 Z" fill="#94A3B8" stroke="#475569" strokeWidth="3.5" strokeLinejoin="round" />
          <line x1="40" y1="72" x2="34" y2="88" stroke="#0284C7" strokeWidth="5" strokeLinecap="round" />
          <line x1="60" y1="72" x2="54" y2="92" stroke="#0284C7" strokeWidth="5" strokeLinecap="round" />
          <line x1="80" y1="72" x2="74" y2="88" stroke="#0284C7" strokeWidth="5" strokeLinecap="round" />
        </>
      )}
      {icon === 'ar_salt' && (
        <>
          <path d="M44 42 H76 L82 94 H38 Z" fill="#FFFFFF" stroke="#475569" strokeWidth="4" strokeLinejoin="round" />
          <path d="M41 66 H79 L81 92 H39 Z" fill="#E2E8F0" />
          <path d="M46 42 C46 28 74 28 74 42 Z" fill="#94A3B8" stroke="#334155" strokeWidth="3.5" />
          <circle cx="55" cy="34" r="1.8" fill="#1E293B" />
          <circle cx="60" cy="32" r="1.8" fill="#1E293B" />
          <circle cx="65" cy="34" r="1.8" fill="#1E293B" />
          <circle cx="52" cy="20" r="2.2" fill="#0284C7" />
          <circle cx="62" cy="17" r="2.2" fill="#0284C7" />
          <circle cx="70" cy="21" r="2.2" fill="#0284C7" />
        </>
      )}
      {(icon === 'ar_north' || icon === 'ar_south' || icon === 'ar_east' || icon === 'ar_west') && (
        <>
          <circle cx="60" cy="60" r="38" fill="#FFFFFF" stroke={p.stroke} strokeWidth="4.5" />
          <polygon
            points={
              icon === 'ar_north'
                ? '60,26 70,60 50,60'
                : icon === 'ar_south'
                  ? '60,94 70,60 50,60'
                  : icon === 'ar_east'
                    ? '94,60 60,50 60,70'
                    : '26,60 60,50 60,70'
            }
            fill="#DC2626"
          />
          <polygon
            points={
              icon === 'ar_north'
                ? '60,94 70,60 50,60'
                : icon === 'ar_south'
                  ? '60,26 70,60 50,60'
                  : icon === 'ar_east'
                    ? '26,60 60,50 60,70'
                    : '94,60 60,50 60,70'
            }
            fill="#CBD5E1"
          />
          <circle cx="60" cy="60" r="6" fill="#1E293B" />
          <text
            x="60"
            y="18"
            textAnchor="middle"
            fontSize="13"
            fontWeight="800"
            fill={icon === 'ar_north' ? '#DC2626' : '#64748B'}
          >
            K
          </text>
          <text
            x="60"
            y="112"
            textAnchor="middle"
            fontSize="13"
            fontWeight="800"
            fill={icon === 'ar_south' ? '#DC2626' : '#64748B'}
          >
            G
          </text>
          <text
            x="109"
            y="65"
            textAnchor="middle"
            fontSize="13"
            fontWeight="800"
            fill={icon === 'ar_east' ? '#DC2626' : '#64748B'}
          >
            D
          </text>
          <text
            x="11"
            y="65"
            textAnchor="middle"
            fontSize="13"
            fontWeight="800"
            fill={icon === 'ar_west' ? '#DC2626' : '#64748B'}
          >
            B
          </text>
        </>
      )}
      {icon === 'ar_stadium' && (
        <>
          <ellipse cx="60" cy="64" rx="46" ry="30" fill="#CBD5E1" stroke="#334155" strokeWidth="4" />
          <ellipse cx="60" cy="64" rx="34" ry="20" fill="#16A34A" stroke="#166534" strokeWidth="3" />
          <line x1="60" y1="44" x2="60" y2="84" stroke="#FFFFFF" strokeWidth="2.5" />
          <circle cx="60" cy="64" r="6" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
          <line x1="26" y1="24" x2="26" y2="42" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
          <line x1="94" y1="24" x2="94" y2="42" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
          <circle cx="26" cy="24" r="4.5" fill="#FDE047" />
          <circle cx="94" cy="24" r="4.5" fill="#FDE047" />
        </>
      )}
      {icon === 'ar_goal' && (
        <>
          <path d="M20 88 V32 H100 V88" fill="none" stroke="#1E293B" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M36 32 V88 M52 32 V88 M68 32 V88 M84 32 V88 M20 50 H100 M20 68 H100" stroke="#CBD5E1" strokeWidth="2" />
          <circle cx="62" cy="64" r="15" fill="#FFFFFF" stroke="#0F172A" strokeWidth="3.5" />
          <polygon points="62,56 68,61 66,68 58,68 56,61" fill="#0F172A" />
          <path d="M26 78 Q42 74 48 68" fill="none" stroke="#16A34A" strokeWidth="4" strokeDasharray="4 4" strokeLinecap="round" />
        </>
      )}
      {icon === 'ar_ticket' && (
        <>
          <path d="M18 38 H102 V52 A8 8 0 0 0 102 68 V82 H18 V68 A8 8 0 0 0 18 52 Z" fill="#FBBF24" stroke="#92400E" strokeWidth="4" strokeLinejoin="round" />
          <line x1="74" y1="40" x2="74" y2="80" stroke="#92400E" strokeWidth="3" strokeDasharray="5 4" />
          <polygon points="46,48 49,56 58,56 51,61 53,69 46,64 39,69 41,61 34,56 43,56" fill="#FFFFFF" />
        </>
      )}
      {icon === 'ar_letter' && (
        <>
          <rect x="18" y="32" width="84" height="56" rx="8" fill="#FFFBEB" stroke="#92400E" strokeWidth="4" />
          <polyline points="20,35 60,64 100,35" fill="none" stroke="#B45309" strokeWidth="4" strokeLinejoin="round" />
          <circle cx="60" cy="62" r="8" fill="#DC2626" stroke="#7F1D1D" strokeWidth="2.5" />
        </>
      )}
      {icon === 'ar_library' && (
        <>
          <rect x="18" y="22" width="84" height="76" rx="6" fill="#FEF3C7" stroke="#92400E" strokeWidth="4" />
          <line x1="18" y1="60" x2="102" y2="60" stroke="#92400E" strokeWidth="4" />
          <rect x="26" y="30" width="12" height="28" rx="2" fill="#DC2626" />
          <rect x="40" y="34" width="12" height="24" rx="2" fill="#0284C7" />
          <rect x="54" y="28" width="12" height="30" rx="2" fill="#16A34A" />
          <rect x="70" y="33" width="12" height="25" rx="2" fill="#D97706" transform="rotate(-10 76 46)" />
          <rect x="26" y="66" width="14" height="28" rx="2" fill="#4F46E5" />
          <rect x="42" y="70" width="12" height="24" rx="2" fill="#EA580C" />
          <rect x="56" y="66" width="14" height="28" rx="2" fill="#0D9488" />
          <rect x="74" y="70" width="14" height="24" rx="2" fill="#E11D48" />
        </>
      )}
      {icon === 'ar_factory' && (
        <>
          <rect x="76" y="26" width="14" height="34" fill="#64748B" stroke="#1E293B" strokeWidth="3.5" />
          <circle cx="84" cy="18" r="6" fill="#CBD5E1" />
          <circle cx="94" cy="14" r="4.5" fill="#E2E8F0" />
          <polygon points="20,94 20,54 44,42 44,54 68,42 68,54 96,54 96,94" fill="#94A3B8" stroke="#1E293B" strokeWidth="4" strokeLinejoin="round" />
          <rect x="30" y="68" width="12" height="12" fill="#FDE047" stroke="#1E293B" strokeWidth="2.5" />
          <rect x="52" y="68" width="12" height="12" fill="#FDE047" stroke="#1E293B" strokeWidth="2.5" />
          <rect x="74" y="68" width="12" height="26" fill="#475569" stroke="#1E293B" strokeWidth="2.5" />
        </>
      )}
      {icon === 'ar_trophy' && (
        <>
          <path d="M36 28 H84 V48 C84 66 72 74 60 74 C48 74 36 66 36 48 Z" fill="#FBBF24" stroke="#92400E" strokeWidth="4" />
          <path d="M36 34 H24 C24 50 30 56 38 56 M84 34 H96 C96 50 90 56 82 56" fill="none" stroke="#B45309" strokeWidth="4.5" strokeLinecap="round" />
          <rect x="54" y="74" width="12" height="14" fill="#D97706" />
          <rect x="38" y="88" width="44" height="10" rx="4" fill="#92400E" />
          <polygon points="60,37 63,45 71,45 65,50 67,58 60,53 53,58 55,50 49,45 57,45" fill="#FEF9C3" />
        </>
      )}
      {icon === 'ar_cook' && (
        <>
          <path d="M46 32 Q42 24 46 18 M60 30 Q56 22 60 16 M74 32 Q70 24 74 18" fill="none" stroke="#FB923C" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M32 46 H88 V80 A10 10 0 0 1 78 90 H42 A10 10 0 0 1 32 80 Z" fill="#475569" stroke="#1E293B" strokeWidth="4" />
          <line x1="22" y1="54" x2="32" y2="54" stroke="#1E293B" strokeWidth="5" strokeLinecap="round" />
          <line x1="88" y1="54" x2="98" y2="54" stroke="#1E293B" strokeWidth="5" strokeLinecap="round" />
          <path d="M30 46 Q60 34 90 46 Z" fill="#94A3B8" stroke="#1E293B" strokeWidth="3.5" />
          <path d="M44 98 Q52 90 60 98 Q68 90 76 98" fill="none" stroke="#EA580C" strokeWidth="4" strokeLinecap="round" />
        </>
      )}
      {icon === 'ar_mosque' && (
        <>
          <path d="M60 18 A8 8 0 1 0 68 28 A6 6 0 1 1 60 18 Z" fill="#F59E0B" />
          <path d="M34 62 C34 40 86 40 86 62 Z" fill="#0D9488" stroke="#115E59" strokeWidth="3.5" />
          <rect x="24" y="62" width="72" height="32" rx="4" fill="#CCFBF1" stroke="#115E59" strokeWidth="3.5" />
          <path d="M50 94 V76 A10 10 0 0 1 70 76 V94 Z" fill="#0F766E" />
          <rect x="92" y="34" width="10" height="60" rx="3" fill="#0D9488" stroke="#115E59" strokeWidth="3" />
          <polygon points="97,22 92,34 102,34" fill="#F59E0B" />
        </>
      )}
      {icon === 'ar_dua' && (
        <>
          <path d="M60 18 V30 M38 24 L44 34 M82 24 L76 34" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round" />
          <path d="M24 72 C24 54 38 46 54 52 V82 C40 88 24 84 24 72 Z" fill="#FDE68A" stroke="#92400E" strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M96 72 C96 54 82 46 66 52 V82 C80 88 96 84 96 72 Z" fill="#FDE68A" stroke="#92400E" strokeWidth="3.5" strokeLinejoin="round" />
          <line x1="60" y1="54" x2="60" y2="86" stroke="#92400E" strokeWidth="3.5" strokeLinecap="round" />
        </>
      )}
      {icon === 'ar_fasting' && (
        <>
          <rect x="14" y="14" width="92" height="92" rx="18" fill="#1E1B4B" />
          <path d="M46 28 A20 20 0 1 0 64 62 A16 16 0 1 1 46 28 Z" fill="#FBBF24" />
          <line x1="80" y1="14" x2="80" y2="34" stroke="#FDE68A" strokeWidth="3" />
          <path d="M70 42 H90 L86 76 H74 Z" fill="#F59E0B" stroke="#FEF3C7" strokeWidth="3" strokeLinejoin="round" />
          <circle cx="80" cy="58" r="5" fill="#FEF9C3" />
          <circle cx="34" cy="82" r="2.5" fill="#FEF08A" />
        </>
      )}
      {icon === 'ar_wash' && (
        <>
          <circle cx="44" cy="44" r="16" fill="#E0F2FE" stroke="#0284C7" strokeWidth="3.5" />
          <circle cx="76" cy="36" r="11" fill="#E0F2FE" stroke="#0284C7" strokeWidth="3.5" />
          <circle cx="74" cy="64" r="13" fill="#BAE6FD" stroke="#0284C7" strokeWidth="3.5" />
          <path d="M18 86 Q36 76 54 86 T90 86 T104 86" fill="none" stroke="#0284C7" strokeWidth="5" strokeLinecap="round" />
          <circle cx="39" cy="39" r="3.5" fill="#FFFFFF" />
        </>
      )}
      {icon === 'ar_sprout' && (
        <>
          <path d="M22 92 Q60 72 98 92 Z" fill="#92400E" />
          <line x1="60" y1="82" x2="60" y2="44" stroke="#15803D" strokeWidth="5.5" strokeLinecap="round" />
          <path d="M60 56 C38 56 30 40 36 28 C50 28 60 40 60 56 Z" fill="#22C55E" stroke="#166534" strokeWidth="3.5" />
          <path d="M60 52 C82 52 90 36 84 24 C70 24 60 36 60 52 Z" fill="#16A34A" stroke="#166534" strokeWidth="3.5" />
        </>
      )}
      {icon === 'ar_jump' && (
        <>
          <path d="M22 86 Q60 22 96 74" fill="none" stroke="#EA580C" strokeWidth="5.5" strokeDasharray="7 5" strokeLinecap="round" />
          <path d="M84 74 L98 76 L94 62" fill="none" stroke="#EA580C" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="58" cy="36" r="10" fill="#F97316" stroke="#9A3412" strokeWidth="3" />
          <line x1="20" y1="92" x2="100" y2="92" stroke="#64748B" strokeWidth="4" strokeLinecap="round" />
        </>
      )}
      {icon === 'ar_narrow' && (
        <>
          <rect x="20" y="24" width="22" height="72" rx="4" fill="#94A3B8" stroke="#334155" strokeWidth="3.5" />
          <rect x="78" y="24" width="22" height="72" rx="4" fill="#94A3B8" stroke="#334155" strokeWidth="3.5" />
          <path d="M28 60 H52 m-7 -7 l7 7 l-7 7 M92 60 H68 m7 -7 l-7 7 l7 7" fill="none" stroke="#DC2626" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {icon === 'ar_wide' && (
        <>
          <line x1="18" y1="26" x2="18" y2="94" stroke="#0F766E" strokeWidth="5" strokeLinecap="round" />
          <line x1="102" y1="26" x2="102" y2="94" stroke="#0F766E" strokeWidth="5" strokeLinecap="round" />
          <path d="M28 60 H92 M40 48 L26 60 L40 72 M80 48 L94 60 L80 72" fill="none" stroke="#0D9488" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
      {icon === 'ar_snail' && (
        <>
          <path d="M20 84 H86 C94 84 98 78 94 72 C90 66 82 68 78 72 H26 Z" fill="#86EFAC" stroke="#166534" strokeWidth="3.5" strokeLinejoin="round" />
          <circle cx="52" cy="60" r="22" fill="#F59E0B" stroke="#92400E" strokeWidth="4" />
          <path d="M52 60 m-8 0 a8 8 0 1 0 16 0 a12 12 0 1 0 -22 0" fill="none" stroke="#78350F" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="88" y1="68" x2="94" y2="54" stroke="#166534" strokeWidth="3" strokeLinecap="round" />
          <circle cx="94" cy="52" r="3" fill="#166534" />
        </>
      )}
    </svg>
  );
}

const TURKISH_MEANING_TO_VISUAL_ID: Record<string, string> = {
  cicek: 'dm-155',
  bahce: 'dm-171',
  cocuk: 'dm-077',
  'erkek kardes': 'dm-059',
  kardes: 'dm-059',
  'kiz kardes': 'dm-379',
  kizkardes: 'dm-379',
  ev: 'dm-199',
  okul: 'dm-358',
  sehir: 'dm-079',
  koy: 'dm-464',
  ulke: 'dm-093',
  ve: 'dm-017',
  yakin: 'dm-275',
  uzak: 'dm-142',
  mutlu: 'dm-187',
  kizgin: 'dm-018',
  temiz: 'dm-081',
  kirli: 'dm-109',
  yasli: 'dm-294',
  eski: 'dm-294',
  genc: 'dm-502',
  zengin: 'dm-350',
  fakir: 'dm-323',
  elma: 'dm-021',
  kitap: 'dm-052',
  su: 'dm-475',
  kahve: 'dm-086',
  sut: 'dm-262',
  yumurta: 'dm-126',
  portakal: 'dm-301',
  yemek: 'dm-124',
  icmek: 'dm-118',
  anne: 'dm-271',
  baba: 'dm-144',
  dede: 'dm-179',
  aile: 'dm-141',
  arkadas: 'dm-165',
  adam: 'dm-253',
  kadin: 'dm-492',
  ogretmen: 'dm-412',
  ogrenci: 'dm-402',
  doktor: 'dm-112',
  kedi: 'dm-073',
  kopek: 'dm-114',
  kus: 'dm-050',
  balik: 'dm-153',
  at: 'dm-202',
  agac: 'dm-443',
  araba: 'dm-070',
  otobus: 'dm-063',
  ucak: 'dm-005',
  hastane: 'dm-203',
  banka: 'dm-036',
  universite: 'dm-456',
  yol: 'dm-401',
  dag: 'dm-463',
  dunya: 'dm-495',
  bayrak: 'dm-274',
  yatak: 'dm-041',
  uyumak: 'dm-383',
  sandalye: 'dm-075',
  kapi: 'dm-115',
  duvar: 'dm-470',
  kalem: 'dm-312',
  kagit: 'dm-308',
  telefon: 'dm-315',
  resim: 'dm-318',
  goz: 'dm-136',
  kulak: 'dm-122',
  burun: 'dm-287',
  el: 'dm-184',
  kafa: 'dm-191',
  bas: 'dm-191',
  sabah: 'dm-270',
  aksam: 'dm-131',
  gece: 'dm-282',
  bugun: 'dm-435',
  yarin: 'dm-437',
  dun: 'dm-500',
  simdi: 'dm-290',
  gun: 'dm-099',
  hafta: 'dm-479',
  ay: 'dm-268',
  yil: 'dm-498',
  saat: 'dm-432',
  gunes: 'dm-406',
  yaz: 'dm-406',
  kis: 'dm-488',
  bahar: 'dm-395',
  buyuk: 'dm-049',
  kucuk: 'dm-386',
  uzun: 'dm-245',
  kisa: 'dm-372',
  hizli: 'dm-143',
  yavas: 'ar-snail',
  sicak: 'dm-204',
  soguk: 'dm-087',
  yeni: 'dm-279',
  kolay: 'dm-123',
  zor: 'dm-188',
  acik: 'dm-298',
  acmak: 'dm-298',
  kapatmak: 'dm-084',
  uzgun: 'dm-354',
  gulumsemek: 'dm-387',
  gulmek: 'dm-232',
  iyi: 'dm-178',
  kotu: 'dm-035',
  guzel: 'dm-038',
  sevgi: 'dm-250',
  sevmek: 'dm-241',
  baris: 'dm-311',
  para: 'dm-267',
  hediye: 'dm-173',
  evet: 'dm-499',
  hayir: 'dm-284',
  okumak: 'dm-337',
  yazmak: 'dm-497',
  gitmek: 'dm-177',
  gelmek: 'dm-089',
  kosmak: 'dm-353',
  yurumek: 'dm-469',
  konusmak: 'dm-392',
  dinlemek: 'dm-242',
  gormek: 'dm-362',
  bilmek: 'dm-228',
  calismak: 'dm-494',
  bir: 'dm-296',
  iki: 'dm-449',
  uc: 'dm-428',
  dort: 'dm-162',
  bes: 'dm-154',
  alti: 'dm-381',
  yedi: 'dm-370',
  sekiz: 'dm-127',
  dokuz: 'dm-283',
  on: 'dm-413',
  '1': 'dm-296',
  '2': 'dm-449',
  '3': 'dm-428',
  '4': 'dm-162',
  '5': 'dm-154',
  '6': 'dm-381',
  '7': 'dm-370',
  '8': 'dm-127',
  '9': 'dm-283',
  '10': 'dm-413',
  '30': 'dm-num-30',
  '40': 'dm-num-40',
  '50': 'dm-num-50',
  '60': 'dm-num-60',
  '70': 'dm-num-70',
  '80': 'dm-num-80',
  '90': 'dm-num-90',
  '100': 'dm-210',
  '1000': 'dm-427',
  yarim: 'dm-num-half',
  ben: 'dm-255',
  sen: 'dm-501',
  biz: 'dm-459',
  onlar: 'dm-197',
  // Extended Dr.Mac2 Arabic–Turkish vocabulary visual mappings
  ekmek: 'ar-bread',
  corba: 'ar-soup',
  et: 'ar-meat',
  tuz: 'ar-salt',
  'meyve suyu': 'ar-juice',
  bisiklet: 'ar-bicycle',
  motosiklet: 'ar-motorcycle',
  gemi: 'ar-ship',
  cadde: 'dm-401',
  oda: 'dm-169',
  salon: 'dm-169',
  kutuphane: 'ar-library',
  fakulte: 'dm-456',
  fabrika: 'ar-factory',
  stadyum: 'ar-stadium',
  mektup: 'ar-letter',
  bilet: 'ar-ticket',
  elbise: 'dm-085',
  renk: 'dm-088',
  sarki: 'dm-391',
  yagmur: 'ar-rain',
  deniz: 'ar-sea',
  hava: 'dm-477',
  aslan: 'ar-lion',
  insan: 'dm-314',
  misafir: 'dm-165',
  mudur: 'dm-264',
  muhendis: 'dm-129',
  bakan: 'dm-264',
  baskan: 'dm-227',
  dusman: 'dm-146',
  takim: 'dm-165',
  odul: 'ar-trophy',
  kural: 'dm-100',
  temel: 'dm-061',
  problem: 'dm-330',
  gol: 'ar-goal',
  destek: 'dm-194',
  parti: 'dm-274',
  modern: 'dm-279',
  soz: 'dm-392',
  torun: 'dm-077',
  ogul: 'dm-077',
  kiz: 'dm-077',
  amca: 'dm-451',
  hala: 'dm-030',
  dayi: 'dm-451',
  teyze: 'dm-030',
  nine: 'dm-179',
  kayin: 'dm-141',
  ayak: 'ar-foot',
  yuz: 'dm-137',
  arazi: 'dm-495',
  yer: 'dm-319',
  dogu: 'ar-east',
  bati: 'ar-west',
  kuzey: 'ar-north',
  guney: 'ar-south',
  on_yon: 'dm-160',
  arka: 'dm-045',
  alt: 'dm-452',
  ust: 'dm-306',
  uzeri: 'dm-295',
  once: 'dm-042',
  sonra: 'dm-009',
  son: 'dm-230',
  final: 'dm-230',
  pahali: 'dm-134',
  ucuz: 'dm-076',
  beyaz: 'ar-white',
  kirmizi: 'ar-red',
  dar: 'ar-narrow',
  genis: 'ar-wide',
  az: 'dm-001',
  cok: 'dm-002',
  bazi: 'dm-388',
  biraz: 'dm-388',
  hasta: 'dm-212',
  harika: 'dm-185',
  kalabalik: 'dm-313',
  erken: 'dm-270',
  gec: 'dm-131',
  uzuntulu: 'dm-354',
  kim: 'dm-486',
  ne: 'dm-481',
  'ne zaman': 'dm-482',
  nerede: 'dm-483',
  nicin: 'dm-487',
  nasil: 'dm-206',
  kac: 'dm-207',
  hangi: 'dm-484',
  haric: 'dm-133',
  degil: 'dm-284',
  birlikte: 'dm-490',
  ile: 'dm-490',
  bu: 'dm-319',
  bilakis: 'dm-349',
  okudu: 'dm-337',
  yazdi: 'dm-497',
  gitti: 'dm-177',
  geldi: 'dm-089',
  uyudu: 'dm-383',
  uyandi: 'dm-352',
  yikadi: 'ar-wash',
  pisirdi: 'ar-cook',
  oynadi: 'dm-321',
  kazandi: 'ar-trophy',
  sordu: 'dm-334',
  gordu: 'dm-362',
  duydu: 'dm-192',
  bildi: 'dm-228',
  anladi: 'dm-453',
  dusundu: 'dm-424',
  sevindi: 'dm-187',
  sevmedi: 'dm-035',
  uzuldu: 'dm-354',
  konustu: 'dm-392',
  yurudu: 'dm-469',
  durdu: 'dm-400',
  dondu: 'dm-349',
  cikti: 'dm-304',
  girdi: 'dm-215',
  indi: 'dm-116',
  acti: 'dm-298',
  aldi: 'dm-408',
  verdi: 'dm-176',
  kirdi: 'dm-056',
  koydu: 'dm-333',
  ekti: 'ar-sprout',
  tasidi: 'dm-058',
  tasindi: 'dm-177',
  topladi: 'dm-190',
  bekledi: 'dm-468',
  izledi: 'dm-246',
  inceledi: 'dm-248',
  tedavi: 'dm-112',
  yardim: 'dm-194',
  korudu: 'dm-071',
  ezberledi: 'dm-052',
  yasakladi: 'dm-400',
  yaydi: 'dm-367',
  yoruldu: 'dm-433',
  yoneldi: 'dm-160',
  basardi: 'ar-trophy',
  bindi: 'dm-070',
  cagirdi: 'dm-067',
  dua: 'ar-dua',
  ibadet: 'ar-mosque',
  secde: 'ar-mosque',
  oruc: 'ar-fasting',
  ogut: 'dm-412',
  vaaz: 'dm-412',
  dedi: 'dm-357',
  soyledi: 'dm-357',
  degistirdi: 'dm-053',
  dinlendi: 'dm-041',
  dustu: 'dm-116',
  edindi: 'dm-190',
  fayda: 'dm-178',
  gerekti: 'dm-467',
  giydi: 'dm-085',
  gizledi: 'dm-195',
  hukum: 'dm-100',
  hissetti: 'dm-250',
  icti: 'dm-118',
  ikamet: 'dm-199',
  istedi: 'dm-471',
  izin: 'dm-499',
  kaldirdi: 'dm-458',
  sicradi: 'ar-jump',
  hareket: 'ar-barakah',
  sigindi: 'dm-071',
  tuzak: 'dm-473',
  unuttu: 'dm-249',
  vaad: 'dm-013',
  yapti: 'dm-494',
  calisti: 'dm-494',
  uretti: 'dm-061',
  buyudu: 'dm-049',
  kaldi: 'dm-398',
  guvendi: 'dm-071',
  kalkti: 'dm-458',
  benzedi: 'dm-416',
  asildi: 'dm-331',
  cekti: 'dm-331',
  hibe: 'dm-173',
  oldu: 'dm-106',
  olmak: 'dm-106',
};

function normalizeTrLookup(raw: string): string {
  return raw
    .toLocaleLowerCase('tr-TR')
    .replace(/ç/g, 'c')
    .replace(/ğ/g, 'g')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ş/g, 's')
    .replace(/ü/g, 'u')
    .replace(/\([^)]*\)/g, ' ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function resolveMappedVisualId(word: DrMacWordEntry): string | null {
  if (word.visualId) return word.visualId;
  if (SPRITE_TILES[word.id] || WORD_VISUAL_BY_ID[word.id]) return word.id;

  const normTr = normalizeTrLookup(word.tr);
  if (TURKISH_MEANING_TO_VISUAL_ID[normTr]) {
    return TURKISH_MEANING_TO_VISUAL_ID[normTr];
  }
  // Check comma/slash separated Turkish meanings or individual words
  const segments = word.tr.split(/[,/;]+/).map(normalizeTrLookup).filter(Boolean);
  for (const seg of segments) {
    if (TURKISH_MEANING_TO_VISUAL_ID[seg]) return TURKISH_MEANING_TO_VISUAL_ID[seg];
    for (const token of seg.split(' ')) {
      if (TURKISH_MEANING_TO_VISUAL_ID[token]) return TURKISH_MEANING_TO_VISUAL_ID[token];
    }
  }
  return null;
}

function resolveWordVisual(word: DrMacWordEntry, mappedId: string | null): VisualSpec {
  const direct = (mappedId ? WORD_VISUAL_BY_ID[mappedId] : undefined) || WORD_VISUAL_BY_ID[word.id];
  if (direct) return direct;

  // Deterministic semantic fallback by category if a future word is added
  if (word.category === 'fiil') return { type: 'scene', icon: 'play', palette: 'mint' };
  if (word.category === 'sifat') return { type: 'scene', icon: 'sparkle', palette: 'amber' };
  if (word.category === 'zarf') return { type: 'time', mode: 'clock', palette: 'sky' };
  if (word.category === 'zamir-edat') return { type: 'spatial', mode: 'to', palette: 'indigo' };
  if (word.category === 'ifade') return { type: 'scene', icon: 'chat', palette: 'peach' };
  return { type: 'scene', icon: 'star', palette: 'cream' };
}

interface DrMacWordVisualProps {
  word: DrMacWordEntry;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<DrMacWordVisualProps['size']>, string> = {
  sm: 'w-14 h-14 rounded-xl',
  md: 'w-24 h-24 sm:w-28 sm:h-28 rounded-2xl',
  lg: 'w-36 h-36 sm:w-44 sm:h-44 rounded-3xl',
  xl: 'w-44 h-44 sm:w-56 sm:h-56 rounded-3xl',
};

export function DrMacWordVisual({ word, size = 'lg', className = '' }: DrMacWordVisualProps) {
  const sizeCls = SIZE_CLASSES[size];

  if (word.imageUrl) {
    const resolvedSrc = /^https?:|^data:/i.test(word.imageUrl)
      ? word.imageUrl
      : withBaseUrl(word.imageUrl);
    return (
      <div
        role="img"
        aria-label={`${word.en} görsel ipucu`}
        className={`shrink-0 overflow-hidden border border-amber-200/80 dark:border-slate-700/80 bg-[#FFF8EB] shadow-sm select-none ${sizeCls} ${className}`}
      >
        <img
          src={resolvedSrc}
          alt={`${word.en} - ${word.tr}`}
          className="w-full h-full object-cover"
          loading="lazy"
        />
      </div>
    );
  }

  const mappedId = resolveMappedVisualId(word);
  const spritePos = mappedId ? SPRITE_TILES[mappedId] : SPRITE_TILES[word.id];

  if (spritePos) {
    const [col, row] = spritePos;
    const posX = (col / 5) * 100;
    const posY = (row / 3) * 100;
    return (
      <div
        role="img"
        aria-label={`${word.en} görsel ipucu`}
        className={`shrink-0 overflow-hidden border border-amber-200/80 dark:border-slate-700/80 bg-[#FFF8EB] shadow-sm select-none ${sizeCls} ${className}`}
        style={{
          backgroundImage: `url("${withBaseUrl('images/drmac-cards-sprite.webp')}")`,
          backgroundSize: '600% 400%',
          backgroundPosition: `${posX}% ${posY}%`,
          backgroundRepeat: 'no-repeat',
        }}
      />
    );
  }

  const spec = resolveWordVisual(word, mappedId);
  const p = PALETTES[spec.palette];

  return (
    <div
      role="img"
      aria-label={`${word.en} görsel ipucu`}
      className={`shrink-0 overflow-hidden border border-slate-200/80 dark:border-slate-700/80 shadow-sm select-none ${sizeCls} ${className}`}
    >
      {spec.type === 'number' && (
        <svg viewBox="0 0 120 120" className="w-full h-full" aria-hidden="true">
          <rect width="120" height="120" fill={p.bg} />
          <text
            x="60"
            y={spec.dots <= 10 ? '62' : '72'}
            textAnchor="middle"
            fill={p.stroke}
            fontSize={spec.label.length >= 3 ? '36' : '48'}
            fontWeight="800"
            fontFamily="system-ui, sans-serif"
          >
            {spec.label}
          </text>
          {spec.dots <= 10 &&
            Array.from({ length: spec.dots }).map((_, idx) => {
              const rowLen = Math.min(spec.dots, 5);
              const r = Math.floor(idx / 5);
              const c = idx % 5;
              const countInRow = r === 0 ? rowLen : spec.dots - 5;
              const startX = 60 - ((countInRow - 1) * 14) / 2;
              return <circle key={idx} cx={startX + c * 14} cy={82 + r * 14} r="4.5" fill={p.accent} />;
            })}
        </svg>
      )}
      {spec.type === 'day' && (
        <svg viewBox="0 0 120 120" className="w-full h-full" aria-hidden="true">
          <rect width="120" height="120" fill={p.bg} />
          <rect x="18" y="22" width="84" height="78" rx="12" fill="#fff" stroke={p.stroke} strokeWidth="4" />
          <path d="M18 34 a12 12 0 0 1 12 -12 H90 a12 12 0 0 1 12 12 V46 H18 Z" fill={p.accent} />
          <text x="60" y="79" textAnchor="middle" fill={p.stroke} fontSize="26" fontWeight="800" fontFamily="system-ui, sans-serif">
            {spec.abbr}
          </text>
          <text x="60" y="40" textAnchor="middle" fill="#fff" fontSize="14" fontWeight="700">
            {spec.idx} / 7
          </text>
        </svg>
      )}
      {spec.type === 'spatial' && renderSpatialSvg(spec.mode, p)}
      {spec.type === 'compare' && renderCompareSvg(spec.mode, p)}
      {spec.type === 'time' && renderTimeSvg(spec.mode, p)}
      {spec.type === 'face' && renderFaceSvg(spec.mood, p)}
      {spec.type === 'scene' && renderSceneSvg(spec.icon, p)}
    </div>
  );
}
