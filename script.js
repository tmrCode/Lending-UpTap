// Smooth scroll for anchors
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const id = a.getAttribute('href').slice(1);
  if (!id) return;
  const target = document.getElementById(id);
  if (target) {
    e.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
});

// Appear on view
const io = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) entry.target.classList.add('in-view');
  });
}, { threshold: 0.2 });

document.querySelectorAll('[data-animate]').forEach(el => io.observe(el));

// Parallax (disabled on mobile)
const isMobile = window.matchMedia('(max-width: 768px)').matches;
if (!isMobile) {
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  function parallaxFrame() {
    const vh = window.innerHeight;
    document.querySelectorAll('[data-parallax]').forEach((el) => {
      const speed = parseFloat(el.dataset.speed || '0.3');
      const rect = el.getBoundingClientRect();
      const progress = clamp((rect.top - vh * 0.5) / vh, -1, 1);
      const amplitude = 20;
      const shift = -progress * amplitude * speed * 2;
      el.style.transform = `translate3d(0, ${shift.toFixed(2)}px, 0)`;
    });
    requestAnimationFrame(parallaxFrame);
  }
  requestAnimationFrame(parallaxFrame);
}

// HOW: desktop hover + mobile swipe
(function howInteractive() {
  const grid = document.getElementById('howGrid');
  if (!grid) return;
  const cards = Array.from(grid.querySelectorAll('.how-card'));
  let index = 0;

  function setActive(i) {
    index = (i + cards.length) % cards.length;
    cards.forEach((c, j) => c.classList.toggle('is-active', j === index));
  }

  // Mobile swipe
  const mq = window.matchMedia('(max-width: 768px)');
  let startX = 0, dragging = false;

  function onPointerDown(e) {
    if (!mq.matches) return;
    dragging = true;
    startX = e.clientX || (e.touches && e.touches[0]?.clientX) || 0;
  }
  function onPointerUp(e) {
    if (!dragging || !mq.matches) return;
    const endX = e.clientX || (e.changedTouches && e.changedTouches[0]?.clientX) || 0;
    const dx = endX - startX;
    const THRESH = 40;
    if (Math.abs(dx) > THRESH) {
      setActive(index + (dx < 0 ? 1 : -1));
    }
    dragging = false;
  }

  grid.addEventListener('pointerdown', onPointerDown, { passive: true });
  grid.addEventListener('pointerup', onPointerUp, { passive: true });
  grid.addEventListener('touchstart', onPointerDown, { passive: true });
  grid.addEventListener('touchend', onPointerUp, { passive: true });

  setActive(0);
})();

// FORM handler
(function formHandler() {
  const form = document.getElementById('leadForm');
  if (!form) return;
  const input = form.querySelector('input[name="telegram"]');
  const hp = form.querySelector('.lead-form__hp');
  const status = document.getElementById('formStatus');
  const TG_RE = /^@?[a-zA-Z0-9_]{5,32}$/;

  let firstFocusAt = 0;
  input.addEventListener('focus', () => { if (!firstFocusAt) firstFocusAt = Date.now(); }, { passive: true });

  function showStatus(msg, ok = false) {
    status.textContent = msg;
    status.hidden = false;
    status.classList.toggle('form__status--ok', ok);
    status.classList.toggle('form__status--err', !ok);
    if (ok) setTimeout(() => { status.hidden = true; }, 7000);
  }

  function validate() {
    const v = (input.value || '').trim();
    return TG_RE.test(v);
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    if (hp.value) { return; }
    if (!firstFocusAt || Date.now() - firstFocusAt < 3000) {
      showStatus('Похоже, вы торопитесь 😊 Попробуйте отправить ещё раз через пару секунд.', false);
      return;
    }
    if (!validate()) {
      showStatus('Введите корректный Telegram: от 5 до 32 символов, буквы/цифры/_.', false);
      input.focus();
      return;
    }

    const payload = {
      telegram: input.value.startsWith('@') ? input.value : '@' + input.value,
      source: 'uptap-landing',
      timestamp: new Date().toISOString()
    };

    try {
      // TODO: Замените endpoint на рабочий URL вашей CRM
      const res = await fetch('https://example.com/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) throw new Error('Bad response');

      input.value = '';
      firstFocusAt = 0;
      showStatus('Заявка отправлена! В ближайшее время с Вами свяжется персональный менеджер, чтобы помочь с первыми шагами, ответить на все вопросы и подключить к системе.', true);
    } catch (err) {
      showStatus('Не удалось отправить. Попробуйте ещё раз.', false);
      console.error(err);
    }
  });
})();
