import { bindLangToggle, t, getLang } from './i18n.js';
import { SERVICES } from './content.js';

const ENDPOINT = 'https://app.bytno.com/api/embed/submit';

const form = document.getElementById('leadForm');
const statusEl = document.getElementById('leadStatus');
const serviceSel = document.getElementById('lf-service');
const submitBtn = form.querySelector('.lead-submit');

function fillServices() {
  const lang = getLang();
  serviceSel.replaceChildren();
  const any = document.createElement('option');
  any.value = '';
  any.textContent = t('formServiceAny');
  serviceSel.append(any);
  for (const s of SERVICES) {
    const o = document.createElement('option');
    o.value = s[lang].name;
    o.textContent = s[lang].name;
    serviceSel.append(o);
  }
}

const apply = () => {
  document.title = t('contactTitle');
  const md = document.querySelector('meta[name="description"]');
  if (md) md.content = t('contactDesc');
  fillServices();
};

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  statusEl.className = 'lead-status';
  const data = Object.fromEntries(new FormData(form));
  if (!data.name?.trim() || !data.phone?.trim()) {
    statusEl.textContent = t('formRequired');
    statusEl.classList.add('is-error');
    return;
  }
  submitBtn.disabled = true;
  submitBtn.textContent = t('formSending');
  try {
    const res = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: data.name.trim(),
        phone: data.phone.trim(),
        email: (data.email || '').trim(),
        service: data.service || '',
        message: (data.message || '').trim(),
        formId: 'bytno-contact',
        source: 'bytno.com',
      }),
    });
    if (!res.ok) throw new Error(String(res.status));
    statusEl.textContent = t('formSuccess');
    statusEl.classList.add('is-ok');
    form.reset();
  } catch {
    statusEl.textContent = t('formError');
    statusEl.classList.add('is-error');
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = t('formSend');
  }
});

bindLangToggle();
apply();
window.addEventListener('langchange', apply);
