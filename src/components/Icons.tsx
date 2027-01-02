import { createElement, type SVGProps } from 'react';

type IconNode = [string, Record<string, string | number>][];

export interface IconProps extends SVGProps<SVGSVGElement> {
  size?: string | number;
  strokeWidth?: string | number;
}

function makeIcon(iconNode: IconNode) {
  return function Icon({ size = 24, strokeWidth = 2, className, ...rest }: IconProps) {
    return createElement(
      'svg',
      {
        xmlns: 'http://www.w3.org/2000/svg',
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        className,
        'aria-hidden': true,
        ...rest,
      },
      ...iconNode.map(([tag, attrs]) => createElement(tag, attrs))
    );
  };
}

export const ArrowLeft = makeIcon([ ["path", { d: "m12 19-7-7 7-7", key: "1l729n" }], ["path", { d: "M19 12H5", key: "x3x0zl" }] ]);
export const ArrowLeftRight = makeIcon([ ["path", { d: "M8 3 4 7l4 4", key: "9rb6wj" }], ["path", { d: "M4 7h16", key: "6tx8e3" }], ["path", { d: "m16 21 4-4-4-4", key: "siv7j2" }], ["path", { d: "M20 17H4", key: "h6l3hr" }] ]);
export const ArrowRight = makeIcon([ ["path", { d: "M5 12h14", key: "1ays0h" }], ["path", { d: "m12 5 7 7-7 7", key: "xquz4c" }] ]);
export const ArrowUp = makeIcon([ ["path", { d: "m5 12 7-7 7 7", key: "hav0vg" }], ["path", { d: "M12 19V5", key: "x0mq9r" }] ]);
export function TallArrowUp({ className, strokeWidth = 2.6, ...rest }: IconProps) {
  return createElement(
    'svg',
    {
      xmlns: 'http://www.w3.org/2000/svg',
      width: 28,
      height: 52,
      viewBox: '0 0 24 44',
      fill: 'none',
      stroke: 'currentColor',
      strokeWidth,
      strokeLinecap: 'round',
      strokeLinejoin: 'round',
      className,
      'aria-hidden': true,
      ...rest,
    },
    createElement('path', { d: 'm5 12 7-8 7 8', key: 'head' }),
    createElement('path', { d: 'M12 40V4', key: 'shaft' })
  );
}
export const Bell = makeIcon([ ["path", { d: "M10.268 21a2 2 0 0 0 3.464 0", key: "vwvbt9" }], [ "path", { d: "M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326", key: "11g9vi" } ] ]);
export const BellOff = makeIcon([ ["path", { d: "M10.268 21a2 2 0 0 0 3.464 0", key: "vwvbt9" }], [ "path", { d: "M17 17H4a1 1 0 0 1-.74-1.673C4.59 13.956 6 12.499 6 8a6 6 0 0 1 .258-1.742", key: "178tsu" } ], ["path", { d: "m2 2 20 20", key: "1ooewy" }], ["path", { d: "M8.668 3.01A6 6 0 0 1 18 8c0 2.687.77 4.653 1.707 6.05", key: "1hqiys" }] ]);
export const BellRing = makeIcon([ ["path", { d: "M10.268 21a2 2 0 0 0 3.464 0", key: "vwvbt9" }], ["path", { d: "M22 8c0-2.3-.8-4.3-2-6", key: "5bb3ad" }], [ "path", { d: "M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.411 5.956-2.738 7.326", key: "11g9vi" } ], ["path", { d: "M4 2C2.8 3.7 2 5.7 2 8", key: "tap9e0" }] ]);
export const BookOpen = makeIcon([ ["path", { d: "M12 7v14", key: "1akyts" }], [ "path", { d: "M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z", key: "ruj8y" } ] ]);
export const Building2 = makeIcon([ ["path", { d: "M10 12h4", key: "a56b0p" }], ["path", { d: "M10 8h4", key: "1sr2af" }], ["path", { d: "M14 21v-3a2 2 0 0 0-4 0v3", key: "1rgiei" }], [ "path", { d: "M6 10H4a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-2", key: "secmi2" } ], ["path", { d: "M6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16", key: "16ra0t" }] ]);
export const Calendar = makeIcon([ ["path", { d: "M8 2v4", key: "1cmpym" }], ["path", { d: "M16 2v4", key: "4m81vk" }], ["rect", { width: "18", height: "18", x: "3", y: "4", rx: "2", key: "1hopcy" }], ["path", { d: "M3 10h18", key: "8toen8" }] ]);
export const CalendarDays = makeIcon([ ["path", { d: "M8 2v4", key: "1cmpym" }], ["path", { d: "M16 2v4", key: "4m81vk" }], ["rect", { width: "18", height: "18", x: "3", y: "4", rx: "2", key: "1hopcy" }], ["path", { d: "M3 10h18", key: "8toen8" }], ["path", { d: "M8 14h.01", key: "6423bh" }], ["path", { d: "M12 14h.01", key: "1etili" }], ["path", { d: "M16 14h.01", key: "1gbofw" }], ["path", { d: "M8 18h.01", key: "lrp35t" }], ["path", { d: "M12 18h.01", key: "mhygvu" }], ["path", { d: "M16 18h.01", key: "kzsmim" }] ]);
export const Check = makeIcon([["path", { d: "M20 6 9 17l-5-5", key: "1gmf2c" }]]);
export const CheckCircle2 = makeIcon([ ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }], ["path", { d: "m9 12 2 2 4-4", key: "dzmm74" }] ]);
export const ChefHat = makeIcon([ [ "path", { d: "M17 21a1 1 0 0 0 1-1v-5.35c0-.457.316-.844.727-1.041a4 4 0 0 0-2.134-7.589 5 5 0 0 0-9.186 0 4 4 0 0 0-2.134 7.588c.411.198.727.585.727 1.041V20a1 1 0 0 0 1 1Z", key: "1qvrer" } ], ["path", { d: "M6 17h12", key: "1jwigz" }] ]);
export const ChevronDown = makeIcon([["path", { d: "m6 9 6 6 6-6", key: "qrunsl" }]]);
export const ChevronLeft = makeIcon([["path", { d: "m15 18-6-6 6-6", key: "1wnfg3" }]]);
export const ChevronRight = makeIcon([["path", { d: "m9 18 6-6-6-6", key: "mthhwq" }]]);
export const Clock = makeIcon([ ["path", { d: "M12 6v6l4 2", key: "mmk7yg" }], ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }] ]);
export const Coins = makeIcon([ ["circle", { cx: "8", cy: "8", r: "6", key: "3yglwk" }], ["path", { d: "M18.09 10.37A6 6 0 1 1 10.34 18", key: "t5s6rm" }], ["path", { d: "M7 6h1v4", key: "1obek4" }], ["path", { d: "m16.71 13.88.7.71-2.82 2.82", key: "1rbuyh" }] ]);
export const Copy = makeIcon([ ["rect", { width: "14", height: "14", x: "8", y: "8", rx: "2", ry: "2", key: "17jyea" }], ["path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2", key: "zix9uf" }] ]);
export const Download = makeIcon([ ["path", { d: "M12 15V3", key: "m9g1x1" }], ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", key: "ih7n3h" }], ["path", { d: "m7 10 5 5 5-5", key: "brsn70" }] ]);
export const ExternalLink = makeIcon([ ["path", { d: "M15 3h6v6", key: "1q9fwt" }], ["path", { d: "M10 14 21 3", key: "gplh6r" }], ["path", { d: "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6", key: "a6xqqp" }] ]);
export const Eye = makeIcon([ [ "path", { d: "M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0", key: "1nclc0" } ], ["circle", { cx: "12", cy: "12", r: "3", key: "1v7zrd" }] ]);
export const EyeOff = makeIcon([ [ "path", { d: "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49", key: "ct8e1f" } ], ["path", { d: "M14.084 14.158a3 3 0 0 1-4.242-4.242", key: "151rxh" }], [ "path", { d: "M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143", key: "13bj9a" } ], ["path", { d: "m2 2 20 20", key: "1ooewy" }] ]);
export const Globe = makeIcon([ ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }], ["path", { d: "M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20", key: "13o1zl" }], ["path", { d: "M2 12h20", key: "9i4pu4" }] ]);
export const GraduationCap = makeIcon([ [ "path", { d: "M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z", key: "j76jl0" } ], ["path", { d: "M22 10v6", key: "1lu8f3" }], ["path", { d: "M6 12.5V16a6 3 0 0 0 12 0v-3.5", key: "1r8lef" }] ]);
export const HelpCircle = makeIcon([ ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }], ["path", { d: "M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3", key: "1u773s" }], ["path", { d: "M12 17h.01", key: "p32p05" }] ]);
export const Home = makeIcon([ ["path", { d: "M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8", key: "home-1" }], ["path", { d: "M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z", key: "home-2" }] ]);
export const KeyRound = makeIcon([ [ "path", { d: "M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z", key: "1s6t7t" } ], ["circle", { cx: "16.5", cy: "7.5", r: ".5", fill: "currentColor", key: "w0ekpg" }] ]);
export const Landmark = makeIcon([ ["path", { d: "M10 18v-7", key: "wt116b" }], [ "path", { d: "M11.12 2.198a2 2 0 0 1 1.76.006l7.866 3.847c.476.233.31.949-.22.949H3.474c-.53 0-.695-.716-.22-.949z", key: "1m329m" } ], ["path", { d: "M14 18v-7", key: "vav6t3" }], ["path", { d: "M18 18v-7", key: "aexdmj" }], ["path", { d: "M3 22h18", key: "8prr45" }], ["path", { d: "M6 18v-7", key: "1ivflk" }] ]);
export const LayoutGrid = makeIcon([ ["rect", { width: "7", height: "7", x: "3", y: "3", rx: "1", key: "1g98yp" }], ["rect", { width: "7", height: "7", x: "14", y: "3", rx: "1", key: "6d4xhi" }], ["rect", { width: "7", height: "7", x: "14", y: "14", rx: "1", key: "nxv5o0" }], ["rect", { width: "7", height: "7", x: "3", y: "14", rx: "1", key: "1bb6yr" }] ]);
export const ListChecks = makeIcon([ ["path", { d: "M13 5h8", key: "a7qcls" }], ["path", { d: "M13 12h8", key: "h98zly" }], ["path", { d: "M13 19h8", key: "c3s6r1" }], ["path", { d: "m3 17 2 2 4-4", key: "1jhpwq" }], ["path", { d: "m3 7 2 2 4-4", key: "1obspn" }] ]);
export const LocateFixed = makeIcon([ ["line", { x1: "2", x2: "5", y1: "12", y2: "12", key: "bvdh0s" }], ["line", { x1: "19", x2: "22", y1: "12", y2: "12", key: "1tbv5k" }], ["line", { x1: "12", x2: "12", y1: "2", y2: "5", key: "11lu5j" }], ["line", { x1: "12", x2: "12", y1: "19", y2: "22", key: "x3vr5v" }], ["circle", { cx: "12", cy: "12", r: "7", key: "fim9np" }], ["circle", { cx: "12", cy: "12", r: "3", key: "1v7zrd" }] ]);
export const Lock = makeIcon([ ["rect", { width: "18", height: "11", x: "3", y: "11", rx: "2", ry: "2", key: "1w4ew1" }], ["path", { d: "M7 11V7a5 5 0 0 1 10 0v4", key: "fwvmzm" }] ]);
export const MapPin = makeIcon([ [ "path", { d: "M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0", key: "1r0f0z" } ], ["circle", { cx: "12", cy: "10", r: "3", key: "ilqhr7" }] ]);
export const Minus = makeIcon([["path", { d: "M5 12h14", key: "1ays0h" }]]);
export const Moon = makeIcon([ [ "path", { d: "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401", key: "kfwtm" } ] ]);
export const Newspaper = makeIcon([ ["path", { d: "M15 18h-5", key: "95g1m2" }], ["path", { d: "M18 14h-8", key: "sponae" }], [ "path", { d: "M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-4 0v-9a2 2 0 0 1 2-2h2", key: "39pd36" } ], ["rect", { width: "8", height: "4", x: "10", y: "6", rx: "1", key: "aywv1n" }] ]);
export const Pause = makeIcon([ ["rect", { x: "14", y: "4", width: "4", height: "16", rx: "1", key: "zuxfzm" }], ["rect", { x: "6", y: "4", width: "4", height: "16", rx: "1", key: "1okwgv" }] ]);
export const Play = makeIcon([ ["polygon", { points: "6 3 20 12 6 21 6 3", key: "1oa8hb" }] ]);
export const Printer = makeIcon([ ["path", { d: "M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2", key: "1otten" }], ["path", { d: "M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6", key: "1itne7" }], ["rect", { x: "6", y: "14", width: "12", height: "8", rx: "1", key: "1ye8vr" }] ]);
export const Radio = makeIcon([ ["path", { d: "M4.9 19.1C1 15.2 1 8.8 4.9 4.9", key: "1v1v2f" }], ["path", { d: "M7.8 16.2c-2.3-2.3-2.3-6.1 0-8.5", key: "u74t8j" }], ["circle", { cx: "12", cy: "12", r: "2", key: "1c9p78" }], ["path", { d: "M16.2 7.8c2.3 2.3 2.3 6.1 0 8.5", key: "1b8h0r" }], ["path", { d: "M19.1 4.9C23 8.8 23 15.1 19.1 19", key: "1c7k2e" }] ]);
export const RefreshCw = makeIcon([ ["path", { d: "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8", key: "v9h5vc" }], ["path", { d: "M21 3v5h-5", key: "1q7to0" }], ["path", { d: "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16", key: "3uifl3" }], ["path", { d: "M8 16H3v5", key: "1cv678" }] ]);
export const RotateCcw = makeIcon([ ["path", { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8", key: "1357e3" }], ["path", { d: "M3 3v5h5", key: "1xhq8a" }] ]);
export const Save = makeIcon([ ["path", { d: "M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z", key: "1uomrc" }], ["path", { d: "M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7", key: "1ydtos" }], ["path", { d: "M7 3v4a1 1 0 0 0 1 1h7", key: "t51u73" }] ]);
export const ScrollText = makeIcon([ ["path", { d: "M15 12h-5", key: "r2hzpk" }], ["path", { d: "M15 8h-5", key: "1qk906" }], ["path", { d: "M19 17V5a2 2 0 0 0-2-2H4", key: "zz82l3" }], ["path", { d: "M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3", key: "1ph1d1" }] ]);
export const Search = makeIcon([ ["path", { d: "m21 21-4.34-4.34", key: "14j7rj" }], ["circle", { cx: "11", cy: "11", r: "8", key: "4ej97u" }] ]);
export const Share = makeIcon([ ["path", { d: "M12 2v13", key: "1km8f5" }], ["path", { d: "m16 6-4-4-4 4", key: "13yo43" }], ["path", { d: "M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8", key: "1b2hhj" }] ]);
export const Share2 = makeIcon([ ["circle", { cx: "18", cy: "5", r: "3", key: "gq8acd" }], ["circle", { cx: "6", cy: "12", r: "3", key: "w7nqdw" }], ["circle", { cx: "18", cy: "19", r: "3", key: "1xt0gg" }], ["line", { x1: "8.59", x2: "15.42", y1: "13.51", y2: "17.49", key: "47mynk" }], ["line", { x1: "15.41", x2: "8.59", y1: "6.51", y2: "10.49", key: "1n3mei" }] ]);
export const ShieldCheck = makeIcon([ [ "path", { d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z", key: "oel41y" } ], ["path", { d: "m9 12 2 2 4-4", key: "dzmm74" }] ]);
export const Shuffle = makeIcon([ ["path", { d: "m18 14 4 4-4 4", key: "10pe0f" }], ["path", { d: "m18 2 4 4-4 4", key: "pucp1d" }], ["path", { d: "M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-8.6a4 4 0 0 1 3.3-1.7H22", key: "1ailkh" }], ["path", { d: "M2 6h1.972a4 4 0 0 1 3.6 2.2", key: "km57vx" }], ["path", { d: "M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45", key: "os18l9" }] ]);
export const SlidersHorizontal = makeIcon([ ["line", { x1: "21", x2: "14", y1: "4", y2: "4", key: "obed67" }], ["line", { x1: "10", x2: "3", y1: "4", y2: "4", key: "1q1y2x" }], ["line", { x1: "21", x2: "12", y1: "12", y2: "12", key: "1iu4un" }], ["line", { x1: "8", x2: "3", y1: "12", y2: "12", key: "14f86b" }], ["line", { x1: "21", x2: "16", y1: "20", y2: "20", key: "1l84i0" }], ["line", { x1: "12", x2: "3", y1: "20", y2: "20", key: "6j8s5z" }], ["line", { x1: "14", x2: "14", y1: "2", y2: "6", key: "14e3p3" }], ["line", { x1: "8", x2: "8", y1: "10", y2: "14", key: "1i8g1r" }], ["line", { x1: "16", x2: "16", y1: "18", y2: "22", key: "1l0t1t" }] ]);
export const Square = makeIcon([ ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }] ]);
export const Sun = makeIcon([ ["circle", { cx: "12", cy: "12", r: "4", key: "4exip2" }], ["path", { d: "M12 2v2", key: "tus03m" }], ["path", { d: "M12 20v2", key: "1lh1kg" }], ["path", { d: "m4.93 4.93 1.41 1.41", key: "149t6j" }], ["path", { d: "m17.66 17.66 1.41 1.41", key: "ptbguv" }], ["path", { d: "M2 12h2", key: "1t8f8n" }], ["path", { d: "M20 12h2", key: "1q8mjw" }], ["path", { d: "m6.34 17.66-1.41 1.41", key: "1m8zz5" }], ["path", { d: "m19.07 4.93-1.41 1.41", key: "1shlcs" }] ]);
export const Sunrise = makeIcon([ ["path", { d: "M12 2v8", key: "1q4o3n" }], ["path", { d: "m4.93 10.93 1.41 1.41", key: "2a7f42" }], ["path", { d: "M2 18h2", key: "j10viu" }], ["path", { d: "M20 18h2", key: "wocana" }], ["path", { d: "m19.07 10.93-1.41 1.41", key: "15zs5n" }], ["path", { d: "M22 22H2", key: "19qnx5" }], ["path", { d: "m8 6 4-4 4 4", key: "ybng9g" }], ["path", { d: "M16 18a4 4 0 0 0-8 0", key: "1lzouq" }] ]);
export const Sunset = makeIcon([ ["path", { d: "M12 10V2", key: "16sf7g" }], ["path", { d: "m4.93 10.93 1.41 1.41", key: "2a7f42" }], ["path", { d: "M2 18h2", key: "j10viu" }], ["path", { d: "M20 18h2", key: "wocana" }], ["path", { d: "m19.07 10.93-1.41 1.41", key: "15zs5n" }], ["path", { d: "M22 22H2", key: "19qnx5" }], ["path", { d: "m16 6-4 4-4-4", key: "6wukr" }], ["path", { d: "M16 18a4 4 0 0 0-8 0", key: "1lzouq" }] ]);
export const Theater = makeIcon([ ["path", { d: "M2 10s3-3 3-8", key: "3xiif0" }], ["path", { d: "M22 10s-3-3-3-8", key: "ioaa5q" }], ["path", { d: "M10 2c0 4.4-3.6 8-8 8", key: "16fkpi" }], ["path", { d: "M14 2c0 4.4 3.6 8 8 8", key: "b9eulq" }], ["path", { d: "M2 10s2 2 2 5", key: "1au1lb" }], ["path", { d: "M22 10s-2 2-2 5", key: "qi2y5e" }], ["path", { d: "M8 15h8", key: "45n4r" }], ["path", { d: "M2 22v-1a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v1", key: "1vsc2m" }], ["path", { d: "M14 22v-1a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v1", key: "hrha4u" }] ]);
export const TrendingDown = makeIcon([ ["path", { d: "M16 17h6v-6", key: "t6n2it" }], ["path", { d: "m22 17-8.5-8.5-5 5L2 7", key: "x473p" }] ]);
export const TrendingUp = makeIcon([ ["path", { d: "M16 7h6v6", key: "box55l" }], ["path", { d: "m22 7-8.5 8.5-5-5L2 17", key: "1t1m79" }] ]);
export const Trophy = makeIcon([ ["path", { d: "M10 14.66v1.626a2 2 0 0 1-.976 1.696A5 5 0 0 0 7 21.978", key: "1n3hpd" }], ["path", { d: "M14 14.66v1.626a2 2 0 0 0 .976 1.696A5 5 0 0 1 17 21.978", key: "rfe1zi" }], ["path", { d: "M18 9h1.5a1 1 0 0 0 0-5H18", key: "7xy6bh" }], ["path", { d: "M4 22h16", key: "57wxv0" }], ["path", { d: "M6 9a6 6 0 0 0 12 0V3a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1z", key: "1mhfuq" }], ["path", { d: "M6 9H4.5a1 1 0 0 1 0-5H6", key: "tex48p" }] ]);
export const Upload = makeIcon([ ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", key: "upl-1" }], ["polyline", { points: "17 8 12 3 7 8", key: "upl-2" }], ["line", { x1: "12", x2: "12", y1: "3", y2: "15", key: "upl-3" }] ]);
export const Users = makeIcon([ ["path", { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2", key: "1yyitq" }], ["path", { d: "M16 3.128a4 4 0 0 1 0 7.744", key: "16gr8j" }], ["path", { d: "M22 21v-2a4 4 0 0 0-3-3.87", key: "kshegd" }], ["circle", { cx: "9", cy: "7", r: "4", key: "nufk8" }] ]);
export const UtensilsCrossed = makeIcon([ ["path", { d: "m16 2-2.3 2.3a3 3 0 0 0 0 4.2l1.8 1.8a3 3 0 0 0 4.2 0L22 8", key: "n7qcjb" }], [ "path", { d: "M15 15 3.3 3.3a4.2 4.2 0 0 0 0 6l7.3 7.3c.7.7 2 .7 2.8 0L15 15Zm0 0 7 7", key: "d0u48b" } ], ["path", { d: "m2.1 21.8 6.4-6.3", key: "yn04lh" }], ["path", { d: "m19 5-7 7", key: "194lzd" }] ]);
export const Volume2 = makeIcon([ [ "path", { d: "M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z", key: "uqj9uw" } ], ["path", { d: "M16 9a5 5 0 0 1 0 6", key: "1q6k2b" }], ["path", { d: "M19.364 18.364a9 9 0 0 0 0-12.728", key: "ijwkga" }] ]);
export const VolumeX = makeIcon([ [ "path", { d: "M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z", key: "uqj9uw" } ], ["line", { x1: "22", x2: "16", y1: "9", y2: "15", key: "1ewh16" }], ["line", { x1: "16", x2: "22", y1: "9", y2: "15", key: "5ykzw1" }] ]);
export const WifiOff = makeIcon([ ["path", { d: "M12 20h.01", key: "zekei9" }], ["path", { d: "M8.5 16.429a5 5 0 0 1 7 0", key: "1bycff" }], ["path", { d: "M5 12.859a10 10 0 0 1 5.17-2.69", key: "1dl1wf" }], ["path", { d: "M19 12.859a10 10 0 0 0-2.007-1.523", key: "4k23kn" }], ["path", { d: "M2 8.82a15 15 0 0 1 4.177-2.643", key: "1grhjp" }], ["path", { d: "M22 8.82a15 15 0 0 0-11.288-3.764", key: "z3jwby" }], ["path", { d: "m2 2 20 20", key: "1ooewy" }] ]);
export const FileText = makeIcon([ ["path", { d: "M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z", key: "1rqfz7" }], ["path", { d: "M14 2v4a2 2 0 0 0 2 2h4", key: "tnqrlb" }], ["path", { d: "M10 9H8", key: "b1mrlr" }], ["path", { d: "M16 13H8", key: "t4e002" }], ["path", { d: "M16 17H8", key: "z1uh3a" }] ]);
export const Trash2 = makeIcon([ ["path", { d: "M3 6h18", key: "d0wm0j" }], ["path", { d: "M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6", key: "4alrt4" }], ["path", { d: "M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2", key: "v07s0e" }], ["line", { x1: "10", x2: "10", y1: "11", y2: "17", key: "1uufr5" }], ["line", { x1: "14", x2: "14", y1: "11", y2: "17", key: "xtxkd" }] ]);
export const Tv = makeIcon([ ["rect", { width: "20", height: "15", x: "2", y: "7", rx: "2", ry: "2", key: "tv-body" }], ["polyline", { points: "17 2 12 7 7 2", key: "tv-ant" }] ]);
export const Maximize2 = makeIcon([ ["polyline", { points: "15 3 21 3 21 9", key: "m2-1" }], ["polyline", { points: "9 21 3 21 3 15", key: "m2-2" }], ["line", { x1: "21", x2: "14", y1: "3", y2: "10", key: "m2-3" }], ["line", { x1: "3", x2: "10", y1: "21", y2: "14", key: "m2-4" }] ]);
export const Minimize2 = makeIcon([ ["polyline", { points: "4 14 10 14 10 20", key: "n2-1" }], ["polyline", { points: "20 10 14 10 14 4", key: "n2-2" }], ["line", { x1: "14", x2: "21", y1: "10", y2: "3", key: "n2-3" }], ["line", { x1: "3", x2: "10", y1: "21", y2: "14", key: "n2-4" }] ]);
export const X = makeIcon([ ["path", { d: "M18 6 6 18", key: "1bl5f8" }], ["path", { d: "m6 6 12 12", key: "d8bk6v" }] ]);
export const XCircle = makeIcon([ ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }], ["path", { d: "m15 9-6 6", key: "1uzhvr" }], ["path", { d: "m9 9 6 6", key: "z0biqf" }] ]);
export const Heart = makeIcon([ ["path", { d: "M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z", key: "heart-1" }] ]);
export const Sparkles = makeIcon([ ["path", { d: "M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z", key: "sp-1" }], ["path", { d: "M20 3v4", key: "sp-2" }], ["path", { d: "M22 5h-4", key: "sp-3" }], ["path", { d: "M4 17v2", key: "sp-4" }], ["path", { d: "M5 18H3", key: "sp-5" }] ]);
export const Compass = makeIcon([ ["circle", { cx: "12", cy: "12", r: "10", key: "cmp-1" }], ["polygon", { points: "16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76", key: "cmp-2" }] ]);
export const Camera = makeIcon([ ["path", { d: "M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z", key: "cam-1" }], ["circle", { cx: "12", cy: "13", r: "3", key: "cam-2" }] ]);
export const CameraOff = makeIcon([ ["line", { x1: "2", x2: "22", y1: "2", y2: "22", key: "coff-1" }], ["path", { d: "M7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16", key: "coff-2" }], ["path", { d: "M9.5 4h5L17 7h3a2 2 0 0 1 2 2v7.5", key: "coff-3" }], ["path", { d: "M14.121 15.121A3 3 0 1 1 9.88 10.88", key: "coff-4" }] ]);
export const Mic = makeIcon([ ["path", { d: "M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z", key: "mic-1" }], ["path", { d: "M19 10v2a7 7 0 0 1-14 0v-2", key: "mic-2" }], ["line", { x1: "12", x2: "12", y1: "19", y2: "22", key: "mic-3" }] ]);
export const MicOff = makeIcon([ ["line", { x1: "2", x2: "22", y1: "2", y2: "22", key: "moff-1" }], ["path", { d: "M18.89 13.23A7.12 7.12 0 0 0 19 12v-2", key: "moff-2" }], ["path", { d: "M5 10v2a7 7 0 0 0 12 5", key: "moff-3" }], ["path", { d: "M15 9.34V5a3 3 0 0 0-5.68-1.33", key: "moff-4" }], ["path", { d: "M9 9v3a3 3 0 0 0 5.12 2.12", key: "moff-5" }], ["line", { x1: "12", x2: "12", y1: "19", y2: "22", key: "moff-6" }] ]);
export const Send = makeIcon([ ["path", { d: "M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z", key: "snd-1" }], ["path", { d: "m21.854 2.147-10.94 10.939", key: "snd-2" }] ]);
export const MessageCircle = makeIcon([ ["path", { d: "M7.9 20A9 9 0 1 0 4 16.1L2 22Z", key: "mc-1" }] ]);
export const Music = makeIcon([ ["path", { d: "M9 18V5l12-2v13", key: "mus-1" }], ["circle", { cx: "6", cy: "18", r: "3", key: "mus-2" }], ["circle", { cx: "18", cy: "16", r: "3", key: "mus-3" }] ]);
export const Fingerprint = makeIcon([ ["path", { d: "M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4", key: "fp-1" }], ["path", { d: "M14 13.12c0 2.38 0 6.38-1 8.88", key: "fp-2" }], ["path", { d: "M17.29 21.02c.12-.6.43-2.3.5-3.02", key: "fp-3" }], ["path", { d: "M2 12a10 10 0 0 1 18-6", key: "fp-4" }], ["path", { d: "M2 16h.01", key: "fp-5" }], ["path", { d: "M21.8 16c.2-2 .131-5.354 0-6", key: "fp-6" }], ["path", { d: "M5 19.5C5.5 18 6 15 6 12a6 6 0 0 1 .34-2", key: "fp-7" }], ["path", { d: "M8.65 22c.21-.66.45-1.32.57-2", key: "fp-8" }], ["path", { d: "M9 6.8a6 6 0 0 1 9 5.2v2", key: "fp-9" }] ]);
export const Calculator = makeIcon([ ["rect", { width: "16", height: "20", x: "4", y: "2", rx: "2", key: "calc-1" }], ["line", { x1: "8", x2: "16", y1: "6", y2: "6", key: "calc-2" }], ["line", { x1: "16", x2: "16", y1: "14", y2: "18", key: "calc-3" }], ["path", { d: "M16 10h.01", key: "calc-4" }], ["path", { d: "M12 10h.01", key: "calc-5" }], ["path", { d: "M8 10h.01", key: "calc-6" }], ["path", { d: "M12 14h.01", key: "calc-7" }], ["path", { d: "M8 14h.01", key: "calc-8" }], ["path", { d: "M12 18h.01", key: "calc-9" }], ["path", { d: "M8 18h.01", key: "calc-10" }] ]);
export const Car = makeIcon([ ["path", { d: "M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2", key: "car-1" }], ["circle", { cx: "7", cy: "17", r: "2", key: "car-2" }], ["path", { d: "M9 17h6", key: "car-3" }], ["circle", { cx: "17", cy: "17", r: "2", key: "car-4" }] ]);
export const Info = makeIcon([ ["circle", { cx: "12", cy: "12", r: "10", key: "inf-1" }], ["path", { d: "M12 16v-4", key: "inf-2" }], ["path", { d: "M12 8h.01", key: "inf-3" }] ]);
export const Gamepad2 = makeIcon([ ["line", { x1: "6", x2: "10", y1: "11", y2: "11", key: "gp-1" }], ["line", { x1: "8", x2: "8", y1: "9", y2: "13", key: "gp-2" }], ["line", { x1: "15", x2: "15.01", y1: "12", y2: "12", key: "gp-3" }], ["line", { x1: "18", x2: "18.01", y1: "10", y2: "10", key: "gp-4" }], ["path", { d: "M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z", key: "gp-5" }] ]);
export const Star = makeIcon([ ["polygon", { points: "12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2", key: "star-1" }] ]);





