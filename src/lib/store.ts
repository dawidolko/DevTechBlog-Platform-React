/* Small values kept in the browser: the theme and the articles marked as read. They are read after the page has been taken over, so the first drawing matches the server. */
import { useSyncExternalStore } from 'react';

const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  addEventListener('storage', listener);
  return () => { listeners.delete(listener); removeEventListener('storage', listener); };
};
const tell = () => listeners.forEach((listener) => listener());
function load(key: string): string {
  try { return localStorage.getItem(key) ?? ''; } catch { return ''; }
}
function save(key: string, value: string) {
  try { localStorage.setItem(key, value); } catch { /* A private window without storage: the choice lasts for this page. */ }
}

const READ = 'devpulse.read';
const NONE: string[] = [];
let known = '';
let list: string[] = NONE;
function readNow(): string[] {
  const text = load(READ);
  if (text !== known) { known = text; list = text ? text.split(',') : NONE; }
  return list;
}
export const useRead = () => useSyncExternalStore(subscribe, readNow, () => NONE);
export function setRead(id: string, read: boolean) {
  const next = readNow().filter((item) => item !== id);
  if (read) next.push(id);
  save(READ, next.join(','));
  tell();
}

export const useDark = () => useSyncExternalStore(subscribe, () => document.documentElement.dataset.theme === 'dark', () => false);
export function toggleTheme() {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  save('devpulse.theme', next);
  tell();
}
