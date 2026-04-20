/* =========================================================
   Валерия и Сергей · 26.09.2026 · LOFT HALL
   ========================================================= */

/* ===== 1. Анимация текста — wrap words ===== */
function wrapWords(selector) {
  document.querySelectorAll(selector).forEach(el => {
    // Разбиваем по тегам <br> и пробелам
    const raw = el.innerHTML;
    // Заменяем <br> на маркер, потом обрабатываем
    const parts = raw.split(/<br\s*\/?>/i);
    el.innerHTML = parts.map(part => {
      return part.split(/\s+/).filter(Boolean).map(word => {
        return `<span class="word-wrap"><span class="word-inner">${word}</span></span>`;
      }).join(' ');
    }).join('<br>');
  });
}

document.addEventListener('DOMContentLoaded', () => {
  wrapWords('.animate-words');
  initPlayer();
  requestAnimationFrame(() => requestAnimationFrame(initCloth));
});

/* ===== 2. Лепестки внутри блоков ===== */
function initCloth() {
  const COLORS = [
    'rgba(242,228,200,.88)', 'rgba(225,205,168,.84)',
    'rgba(252,238,212,.80)', 'rgba(218,196,158,.86)',
    'rgba(240,220,186,.82)', 'rgba(235,212,180,.78)',
    'rgba(248,230,198,.76)', 'rgba(210,188,150,.84)'
  ];
  const SHAPES = [
    '72% 28% 62% 38% / 52% 62% 38% 58%',
    '62% 38% 72% 28% / 62% 38% 58% 42%',
    '50% 50% 42% 58% / 42% 62% 52% 48%',
    '80% 20% 58% 42% / 46% 56% 42% 60%',
    '65% 35% 55% 45% / 55% 45% 60% 40%'
  ];
  const COUNT = 16; // лепестков на блок

  document.querySelectorAll('.screen').forEach(screen => {
    const cloth = screen.querySelector('.cloth');
    if (!cloth) return;

    screen.style.setProperty('--block-h', screen.offsetHeight + 'px');

    for (let i = 0; i < COUNT; i++) {
      const p = document.createElement('div');
      p.className = 'petal';

      // Размеры: ширина 14–30px, высота пропорционально
      const w   = 14 + Math.random() * 16;
      const hPt = w  * (.52 + Math.random() * .38);
      const dx  = (Math.random() - .5) * 120;   // боковой дрейф ±60px
      const rot = 210 + Math.random() * 380;     // вращение 210–590°
      const op  = (.50 + Math.random() * .36).toFixed(2);
      const dur = 12 + Math.random() * 16;       // 12–28s
      const del = -(Math.random() * 28);         // случайная точка в цикле

      Object.assign(p.style, {
        left:              `${3 + Math.random() * 90}%`,
        width:             `${w.toFixed(1)}px`,
        height:            `${hPt.toFixed(1)}px`,
        background:        COLORS [Math.floor(Math.random() * COLORS.length)],
        borderRadius:      SHAPES [Math.floor(Math.random() * SHAPES.length)],
        transform:         `rotate(${(Math.random() * 360).toFixed(0)}deg)`,
        animationDuration: `${dur.toFixed(1)}s`,
        animationDelay:    `${del.toFixed(1)}s`,
      });
      p.style.setProperty('--op',  op);
      p.style.setProperty('--dx',  `${dx.toFixed(1)}px`);
      p.style.setProperty('--rot', `${rot.toFixed(0)}deg`);

      cloth.appendChild(p);
    }
  });
}

/* ===== 3. Музыкальный плеер ===== */
function initPlayer() {
  const audio  = document.getElementById('bg-audio');
  const btn    = document.getElementById('music-btn');
  const hint   = document.getElementById('music-hint');
  if (!audio || !btn) return;

  // Скрываем подсказку после первого касания
  function hideHint() {
    hint && hint.classList.add('hidden');
  }

  btn.addEventListener('click', () => {
    hideHint();
    if (audio.paused) {
      // Задаём src только при первом воспроизведении (экономим трафик)
      if (!audio.src || audio.src === window.location.href) {
        audio.load();
      }
      audio.play().then(() => {
        btn.classList.add('playing');
      }).catch(() => {
        // Браузер заблокировал автоплей — ничего страшного
      });
    } else {
      audio.pause();
      btn.classList.remove('playing');
    }
  });

  audio.addEventListener('ended', () => btn.classList.remove('playing'));
}

/* ===== 4. Reveal on scroll ===== */
(() => {
  const els = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    els.forEach(e => e.classList.add('in'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });
  els.forEach(e => io.observe(e));
})();

/* ===== 5. Countdown ===== */
(() => {
  const target = new Date('2026-09-26T15:30:00+03:00').getTime();
  const $d = document.getElementById('cd-days');
  const $h = document.getElementById('cd-hours');
  const $m = document.getElementById('cd-mins');
  const $s = document.getElementById('cd-secs');
  if (!$d) return;
  const pad = n => String(Math.max(0, n)).padStart(2, '0');
  function tick() {
    const diff = target - Date.now();
    if (diff <= 0) { [$d,$h,$m,$s].forEach(el => el.textContent = '00'); return; }
    $d.textContent = pad(Math.floor(diff / 86400000));
    $h.textContent = pad(Math.floor(diff / 3600000) % 24);
    $m.textContent = pad(Math.floor(diff / 60000) % 60);
    $s.textContent = pad(Math.floor(diff / 1000) % 60);
  }
  tick();
  setInterval(tick, 1000);
})();

/* ===== 4. RSVP форма ===== */
const CONFIG = {
  // Вставьте URL задеплоенного Google Apps Script Web App (см. README и gs/Code.gs)
  webAppUrl: '',

  // Или Google Forms prefill (см. README)
  googleForm: {
    formId: '',
    entry: { name: '', attend: '', plusOne: '', wishes: '' }
  }
};

(() => {
  const form   = document.getElementById('rsvp-form');
  const status = document.getElementById('form-status');
  if (!form) return;

  function collect() {
    const fd = new FormData(form);
    return {
      timestamp: new Date().toISOString(),
      name:     (fd.get('name')     || '').toString().trim(),
      attend:   (fd.get('attend')   || '').toString(),
      plus_one: (fd.get('plus_one') || '').toString().trim(),
      wishes:   (fd.get('wishes')   || '').toString().trim()
    };
  }

  function validate(data) {
    if (!data.name)   return 'Пожалуйста, укажите Ваше имя.';
    if (!data.attend) return 'Пожалуйста, отметьте, будете ли Вы на свадьбе.';
    return null;
  }

  function setStatus(text, type) {
    status.textContent = text;
    status.className = 'form-status' + (type ? ' ' + type : '');
  }

  async function sendWebApp(data) {
    if (!CONFIG.webAppUrl) return false;
    await fetch(CONFIG.webAppUrl, {
      method: 'POST', mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(data)
    });
    return true;
  }

  async function sendGoogleForm(data) {
    const { formId, entry } = CONFIG.googleForm;
    if (!formId || !entry.name) return false;
    const url = `https://docs.google.com/forms/d/e/${formId}/formResponse`;
    const body = new URLSearchParams();
    if (entry.name)    body.append(entry.name,    data.name);
    if (entry.attend)  body.append(entry.attend,  data.attend);
    if (entry.plusOne) body.append(entry.plusOne, data.plus_one);
    if (entry.wishes)  body.append(entry.wishes,  data.wishes);
    await fetch(url, { method: 'POST', mode: 'no-cors', body });
    return true;
  }

  function saveLocal(data) {
    const KEY = 'rsvp_v1';
    const all = JSON.parse(localStorage.getItem(KEY) || '[]');
    all.push(data);
    localStorage.setItem(KEY, JSON.stringify(all));
  }

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const data = collect();
    const err = validate(data);
    if (err) { setStatus(err, 'err'); return; }
    setStatus('Отправляем…');
    try {
      let sent = await sendWebApp(data);
      if (!sent) sent = await sendGoogleForm(data);
      saveLocal(data);
      setStatus(sent
        ? 'Спасибо! Ответ сохранён ♥'
        : 'Спасибо! Ответ записан. ♥', 'ok');
      form.reset();
    } catch {
      saveLocal(data);
      setStatus('Спасибо! Ответ записан ♥', 'ok');
      form.reset();
    }
  });
})();

/* ===== 5. Утилиты хоста (консоль браузера) ===== */
(function() {
  const KEY = 'rsvp_v1';
  const getAll = () => JSON.parse(localStorage.getItem(KEY) || '[]');
  const dl = (blob, name) => {
    const a = Object.assign(document.createElement('a'),
      { href: URL.createObjectURL(blob), download: name });
    document.body.appendChild(a); a.click();
    setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(a.href); }, 200);
  };
  window.rsvpExportCSV = () => {
    const rows = getAll();
    const cols = ['timestamp','name','attend','plus_one','wishes'];
    const head = ['Дата','Имя','Придёт','Пара','Пожелания'];
    const esc = v => { const s=(v??'').toString().replace(/"/g,'""'); return /[",;\n\r]/.test(s)?`"${s}"`:s; };
    const lines = [head.join(';'), ...rows.map(r => cols.map(c => esc(r[c])).join(';'))];
    dl(new Blob(['\uFEFF'+lines.join('\r\n')], {type:'text/csv;charset=utf-8'}), 'rsvp.csv');
  };
  window.rsvpExportJSON = () =>
    dl(new Blob([JSON.stringify(getAll(),null,2)],{type:'application/json'}), 'rsvp.json');
  window.rsvpClear = () => { if(confirm('Очистить?')) localStorage.removeItem(KEY); };
})();
