import { UI } from './content.js';

const KEY = 'bytno-lang';
let lang = 'tr';
try {
  const saved = localStorage.getItem(KEY);
  lang = saved === 'en' || saved === 'tr' ? saved : (navigator.language || 'tr').toLowerCase().startsWith('tr') ? 'tr' : 'en';
} catch {
  lang = 'tr';
}

export const getLang = () => lang;
export const t = (key) => UI[lang][key] ?? key;

export function applyI18n(root = document) {
  document.documentElement.lang = UI[lang].htmlLang;
  root.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
  root.querySelectorAll('[data-i18n-label]').forEach((el) => el.setAttribute('aria-label', t(el.dataset.i18nLabel)));
  root.querySelectorAll('[data-lang]').forEach((el) => {
    const active = el.dataset.lang === lang;
    el.setAttribute('aria-pressed', String(active));
    el.classList.toggle('is-active', active);
  });
}

export function setLang(next) {
  if (next !== 'tr' && next !== 'en') return;
  lang = next;
  try { localStorage.setItem(KEY, next); } catch {}
  applyI18n();
  window.dispatchEvent(new CustomEvent('langchange', { detail: next }));
}

export function bindLangToggle() {
  document.querySelectorAll('[data-lang]').forEach((btn) => btn.addEventListener('click', () => setLang(btn.dataset.lang)));
  applyI18n();
}
