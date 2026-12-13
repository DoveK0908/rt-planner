/* 固定能力描述补丁：让等级行里 disabled 的固定能力（英勇冲锋等）可以点开看说明。
   不改变原有点选逻辑，只额外挂一个只读弹窗。数据直接读站点自带的 localization/facts。 */
(() => {
  const LOCALES = ['en', 'ru', 'de', 'fr', 'cn', 'es', 'jp', 'tr'];
  const state = { locale: null, map: null };

  function localeNow() {
    let saved = null;
    try { saved = localStorage.getItem('lang'); } catch (e) {}
    if (saved && LOCALES.includes(saved)) return saved;
    const active = document.querySelector('.btn.btn-active');
    const t = active ? (active.textContent || '').trim() : '';
    if (LOCALES.includes(t)) return t;
    return 'en';
  }

  async function load(locale) {
    if (state.locale === locale && state.map) return;
    const base = 'localization/facts/';
    const [names, descs] = await Promise.all([
      fetch(base + 'name/' + locale + '.json').then((r) => r.json()),
      fetch(base + 'description/' + locale + '.json').then((r) => r.json())
    ]);
    const map = new Map();
    for (const id in names) {
      const name = names[id];
      const html = descs[id];
      if (!name || !html) continue;
      if (!map.has(name)) map.set(name, html);
    }
    state.locale = locale;
    state.map = map;
  }

  function ensureModal() {
    let d = document.getElementById('rt_feature_desc_modal');
    if (d) return d;
    d = document.createElement('dialog');
    d.id = 'rt_feature_desc_modal';
    d.className = 'modal';
    d.innerHTML =
      '<div class="modal-box w-11/12 max-w-3xl max-h-[80vh] flex flex-col">' +
      '<div class="flex justify-between items-start gap-4 mb-3 flex-shrink-0">' +
      '<h3 class="font-bold text-lg"></h3>' +
      '<form method="dialog"><button class="btn btn-sm btn-ghost" aria-label="close">✕</button></form>' +
      '</div>' +
      '<div class="overflow-auto text-sm leading-relaxed pr-1 rt-feature-desc-body"></div>' +
      '</div>';
    document.body.appendChild(d);
    return d;
  }

  function show(name) {
    const html = state.map && state.map.get(name);
    if (!html) return;
    const d = ensureModal();
    d.querySelector('h3').textContent = name;
    d.querySelector('.rt-feature-desc-body').innerHTML = html;
    if (typeof d.showModal === 'function') {
      if (!d.open) d.showModal();
    } else {
      d.setAttribute('open', '');
    }
  }

  const SEL = 'button[disabled].input-bordered.p-0';

  function enhance() {
    if (!state.map) return;
    document.querySelectorAll(SEL).forEach((b) => {
      if (!b || b.dataset.rtFeature) return;
      const name = (b.textContent || '').trim();
      if (!name || !state.map.has(name)) return;
      b.dataset.rtFeature = name;
      b.disabled = false;
      b.setAttribute('aria-disabled', 'true');
      b.setAttribute('role', 'button');
      b.title = name;
      b.style.cursor = 'pointer';
      b.style.opacity = '0.72';
    });
  }

  let timer = 0;
  function schedule() {
    clearTimeout(timer);
    timer = setTimeout(() => {
      load(localeNow())
        .then(enhance)
        .catch(() => {});
    }, 120);
  }

  document.addEventListener(
    'click',
    (e) => {
      const target = e.target;
      const row = target && target.closest ? target.closest('[data-rt-feature]') : null;
      if (row) {
        e.preventDefault();
        e.stopPropagation();
        show(row.dataset.rtFeature);
        return;
      }
      const btn = target && target.closest ? target.closest('button.btn') : null;
      if (btn) {
        const txt = (btn.textContent || '').trim();
        if (LOCALES.includes(txt)) schedule();
      }
    },
    true
  );

  function boot() {
    new MutationObserver(() => {
      if (state.map) enhance();
    }).observe(document.body, { childList: true, subtree: true });
    schedule();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
