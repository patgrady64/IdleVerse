const paths = {
  user: 'M12 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2',
  info: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20ZM12 11v5M12 7h.01',
  coffee: 'M4 9h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5V9ZM17 10h2a3 3 0 0 1 0 6h-2M3 22h16M8 2v4m5-4v4',
  'chevron-down': 'm6 9 6 6 6-6',
  sliders: 'M4 7h9m4 0h3M4 12h3m4 0h9M4 17h11m4 0h1M13 5v4M7 10v4m8 1v4',
  grid: 'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z',
  list: 'M9 5h12M9 12h12M9 19h12M3 5h1M3 12h1M3 19h1',
  'thumbs-up': 'M7 11v10H3V11h4ZM7 12l5-9c3 0 3 3 2 7h5a2 2 0 0 1 2 2.4l-1.5 7A2 2 0 0 1 17.5 21H7',
  'thumbs-down': 'M7 13v-10H3v10h4ZM7 12l5 9c3 0 3-3 2-7h5a2 2 0 0 0 2-2.4l-1.5-7A2 2 0 0 0 17.5 3H7',
  star: 'm12 2 3 6.5 7 .8-5.2 4.8 1.4 7-6.2-3.5-6.2 3.5 1.4-7L2 9.3l7-.8Z',
  history: 'M3 12a9 9 0 1 1 2.6 6.4M3 4v8h8m1-5v5l3 2',
  home: 'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z',
  orbit: 'M20 4c2 2-1 8-6 13s-11 8-13 6M4 20C2 18 5 12 10 7s11-8 13-6M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z',
  gamepad: 'M7 6h10c3 0 4 3 5 8s-2 6-4 4l-3-3H9l-3 3c-2 2-5 1-4-4s2-8 5-8ZM7 9v5M4.5 11.5h5M16 10h.01M19 13h.01',
  puzzle: 'M3 3h7v3a2 2 0 1 0 4 0V3h7v7h-3a2 2 0 1 0 0 4h3v7h-7v-3a2 2 0 1 0-4 0v3H3v-7h3a2 2 0 1 0 0-4H3Z',
  palette: 'M12 3a9 9 0 1 0 0 18h1a2 2 0 0 0 1-3.7 1.8 1.8 0 0 1 1-3.3h3a3 3 0 0 0 3-3c0-4-4-8-9-8ZM7 10h.01M10 6h.01M15 6h.01M18 9h.01',
  swords: 'm3 3 5 1 12 12-4 4L4 8ZM21 3l-5 1-4 4M12 16l-4 4-4-4 4-4M17 13l5 5M13 17l5 5M2 18l4 4M2 14l8 8',
  telescope: 'm3 10 15-7 3 6-15 7ZM10 14l2 7M12 13l6 8M6 16l-2 4',
  code: 'm8 5-6 7 6 7m8-14 6 7-6 7M14 3l-4 18',
  search: 'M10.5 3a7.5 7.5 0 1 0 0 15 7.5 7.5 0 0 0 0-15ZM16 16l5 5M8 10h5M10.5 7.5v5',
  pen: 'm15 4 5 5M4 20l5-1L21 7l-5-5L4 14ZM4 14l5 5M12 21h9',
  moon: 'M20.5 14A9 9 0 0 1 10 3.5 9 9 0 1 0 20.5 14ZM18 2v6M15 5h6',
  spark: 'M12 2l2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6ZM20 2v4M18 4h4',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  chevron: 'm9 5 7 7-7 7',
  menu: 'M4 6h16M4 12h16M4 18h16',
  close: 'm6 6 12 12M18 6 6 18',
  shuffle: 'M3 5h2c6 0 8 14 14 14h2m-4-4 4 4-4 4M3 19h2c2 0 4-2 6-5m2-4c2-3 4-5 6-5h2m-4-4 4 4-4 4',
};

export default function VerseIcon({ name, size = 24 }) {
  return <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name] || paths.spark} /></svg>;
}
