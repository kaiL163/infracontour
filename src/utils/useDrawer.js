import { useEffect, useState } from 'react';

export function closeDrawer(drawer) {
  if (drawer === 'marker') return 'header';
  if (drawer === 'header') return 'menu';
  return null;
}

export function useDrawer() {
  const [drawer, setDrawer] = useState(() =>
    window.matchMedia('(max-width: 960px)').matches || sessionStorage.getItem('menu-hidden') === 'yes' ? null : 'menu'
  );

  useEffect(() => {
    const media = window.matchMedia('(max-width: 960px)');
    const resize = () => setDrawer(media.matches || sessionStorage.getItem('menu-hidden') === 'yes' ? null : 'menu');
    const escape = event => {
      if (event.key === 'Escape') setDrawer(closeDrawer);
    };
    media.addEventListener('change', resize);
    window.addEventListener('keydown', escape);
    return () => {
      media.removeEventListener('change', resize);
      window.removeEventListener('keydown', escape);
    };
  }, []);

  const change = value => {
    if (!window.matchMedia('(max-width: 960px)').matches && (value === 'menu' || value === null)) {
      sessionStorage.setItem('menu-hidden', value ? 'no' : 'yes');
    }
    setDrawer(value);
  };
  return [drawer, change];
}
