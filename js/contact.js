import { bindLangToggle, t } from './i18n.js';

const apply = () => {
  document.title = t('contactTitle');
  const md = document.querySelector('meta[name="description"]');
  if (md) md.content = t('contactDesc');
  document.getElementById('formFrame').title = t('contactForm');
};
bindLangToggle();
apply();
window.addEventListener('langchange', apply);
