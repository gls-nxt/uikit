import { useSyncExternalStore } from 'react';

const darkScheme = () => window.matchMedia('(prefers-color-scheme: dark)');

function subscribe(onChange: () => void) {
  const scheme = darkScheme();
  scheme.addEventListener('change', onChange);
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributeFilter: ['data-theme', 'data-viewport'],
  });
  return () => {
    scheme.removeEventListener('change', onChange);
    observer.disconnect();
  };
}

function getSnapshot() {
  const { theme = '', viewport = '' } = document.documentElement.dataset;
  return `${darkScheme().matches}|${theme}|${viewport}`;
}

/** Renders the caller again when the resolved token values can change: OS colour scheme, or `data-theme` / `data-viewport` on the root. */
export function useTokenRefresh(): void {
  useSyncExternalStore(subscribe, getSnapshot);
}
