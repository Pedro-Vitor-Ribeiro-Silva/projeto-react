// Paletas disponíveis. Cada tema vira um conjunto de CSS custom properties.

const THEMES = {
  serika: {
    label: 'serika dark',
    colors: {
      '--bg': '#323437',
      '--sub': '#646669',
      '--sub-alt': '#2c2e31',
      '--text': '#d1d0c5',
      '--main': '#e2b714',
      '--error': '#ca4754',
      '--error-extra': '#7e2a33',
    },
  },
  dracula: {
    label: 'dracula',
    colors: {
      '--bg': '#282a36',
      '--sub': '#6272a4',
      '--sub-alt': '#22232d',
      '--text': '#f8f8f2',
      '--main': '#bd93f9',
      '--error': '#ff5555',
      '--error-extra': '#8b2f2f',
    },
  },
  nord: {
    label: 'nord',
    colors: {
      '--bg': '#242933',
      '--sub': '#4c566a',
      '--sub-alt': '#2e3440',
      '--text': '#d8dee9',
      '--main': '#88c0d0',
      '--error': '#bf616a',
      '--error-extra': '#6d3a3f',
    },
  },
  matrix: {
    label: 'matrix',
    colors: {
      '--bg': '#000000',
      '--sub': '#005500',
      '--sub-alt': '#0a0f0a',
      '--text': '#15ff00',
      '--main': '#15ff00',
      '--error': '#ff4444',
      '--error-extra': '#8a2222',
    },
  },
  light: {
    label: 'light',
    colors: {
      '--bg': '#eaeaea',
      '--sub': '#a1a1a1',
      '--sub-alt': '#dcdcdc',
      '--text': '#333333',
      '--main': '#e2732a',
      '--error': '#d63c3c',
      '--error-extra': '#8a2626',
    },
  },
  peach: {
    label: 'peach',
    colors: {
      '--bg': '#2b2028',
      '--sub': '#7a5c6b',
      '--sub-alt': '#241a22',
      '--text': '#ffe4d6',
      '--main': '#ff9770',
      '--error': '#ff5c73',
      '--error-extra': '#8a2f3f',
    },
  },
};

export function applyTheme(name) {
  const theme = THEMES[name] || THEMES.serika;
  const root = document.documentElement;
  Object.entries(theme.colors).forEach(([key, value]) => {
    root.style.setProperty(key, value);
  });
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme.colors['--bg']);
}

export default THEMES;
