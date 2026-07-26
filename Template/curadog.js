/* ============================================================
   CuraDog Training · SHARED JAVASCRIPT
   Used by: Plan Template + all client index.html files
   Never edit per-plan. PLAN variables live in plan-config
   inside each index.html, not here.
============================================================ */

// ── Hero bg loaded animation ──
window.addEventListener('load', () => {
  const bg = document.getElementById('heroBg');
  if (bg) setTimeout(() => bg.classList.add('loaded'), 80);
});

// ── Section reveal on scroll ──
const revealObs = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('visible'); revealObs.unobserve(e.target); }
  });
}, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
document.querySelectorAll('.section').forEach(el => revealObs.observe(el));

// ── Progress bars in depth block ──
const barObs = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.querySelectorAll('.db-b').forEach((bar, i) => {
        setTimeout(() => { bar.style.width = bar.dataset.w + '%'; }, i * 220);
      });
      barObs.unobserve(e.target);
    }
  });
}, { threshold: 0.4 });
const dBlock = document.getElementById('depthBlock');
if (dBlock) barObs.observe(dBlock);

// ── Reading progress bar ──
const pb = document.getElementById('progressBar');
window.addEventListener('scroll', () => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const pct = Math.min(100, Math.max(0, (window.scrollY / max) * 100));
  pb.style.width = pct + '%';
}, { passive: true });

// ── Filter dropdown nav ──
const tocBtn = document.getElementById('tocBtn');
const tocDropdown = document.getElementById('tocDropdown');
const tocCurrentLabel = document.getElementById('tocCurrentLabel');
const dropLinks = document.querySelectorAll('.toc-drop-list a');

tocBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  tocBtn.classList.toggle('open');
  tocDropdown.classList.toggle('open');
});
document.addEventListener('click', (e) => {
  if (!tocBtn.contains(e.target) && !tocDropdown.contains(e.target)) {
    tocBtn.classList.remove('open');
    tocDropdown.classList.remove('open');
  }
});
dropLinks.forEach(a => {
  a.addEventListener('click', (e) => {
    e.preventDefault();
    const id = a.getAttribute('href');
    const target = document.querySelector(id);
    if (target) {
      const top = target.getBoundingClientRect().top + window.pageYOffset - 80;
      window.scrollTo({ top, behavior: 'smooth' });
    }
    tocCurrentLabel.textContent = a.textContent;
    dropLinks.forEach(l => l.classList.remove('active'));
    a.classList.add('active');
    tocBtn.classList.remove('open');
    tocDropdown.classList.remove('open');
  });
});

// ── Active section tracking in nav ──
const sections = Array.from(document.querySelectorAll('section.section[id]'));
window.addEventListener('scroll', () => {
  const y = window.scrollY + 120;
  for (let i = sections.length - 1; i >= 0; i--) {
    if (sections[i].offsetTop <= y) {
      const id = '#' + sections[i].id;
      const link = document.querySelector('.toc-drop-list a[href="' + id + '"]');
      if (link && tocCurrentLabel.textContent !== link.textContent) {
        tocCurrentLabel.textContent = link.textContent;
        dropLinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');
      }
      break;
    }
  }
}, { passive: true });

// ── Carousels ──
document.querySelectorAll('.carousel').forEach(c => {
  const slides = c.querySelectorAll('.carousel-slide');
  if (slides.length < 1) return;
  const dotsWrap = c.querySelector('.carousel-dots');
  const prev = c.querySelector('.carousel-prev');
  const next = c.querySelector('.carousel-next');
  let idx = 0, timer = null;
  const auto = parseInt(c.dataset.autoplay || '0', 10);

  if (dotsWrap) {
    slides.forEach((_, i) => {
      const d = document.createElement('button');
      d.className = 'carousel-dot' + (i === 0 ? ' active' : '');
      d.setAttribute('aria-label', 'Go to slide ' + (i + 1));
      d.addEventListener('click', () => go(i));
      dotsWrap.appendChild(d);
    });
  }

  function go(n) {
    slides[idx].classList.remove('active');
    if (dotsWrap) dotsWrap.children[idx].classList.remove('active');
    idx = (n + slides.length) % slides.length;
    slides[idx].classList.add('active');
    if (dotsWrap) dotsWrap.children[idx].classList.add('active');
    restart();
  }
  function restart() {
    if (!auto || slides.length < 2) return;
    clearInterval(timer);
    timer = setInterval(() => go(idx + 1), auto);
  }
  if (prev) prev.addEventListener('click', () => go(idx - 1));
  if (next) next.addEventListener('click', () => go(idx + 1));
  c.addEventListener('mouseenter', () => clearInterval(timer));
  c.addEventListener('mouseleave', restart);
  c.tabIndex = 0;
  c.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') go(idx - 1);
    if (e.key === 'ArrowRight') go(idx + 1);
  });
  restart();
});

// ── PDF download — uses PLAN.dogs defined in plan-config ──
function downloadPDF() {
  document.title = 'CuraDog Training – ' + PLAN.dogs + ' – Training Plan';
  window.print();
}
