const slides = Array.from(document.querySelectorAll('.slide'));
const currentEl = document.getElementById('currentSlide');
const totalEl = document.getElementById('totalSlides');
const progressEl = document.getElementById('progress');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const notesBtn = document.getElementById('notesBtn');
const overviewBtn = document.getElementById('overviewBtn');
const closeOverview = document.getElementById('closeOverview');
const overview = document.getElementById('overview');
const overviewGrid = document.getElementById('overviewGrid');

let current = 0;
let touchStartX = 0;

function pad(value) {
  return String(value).padStart(2, '0');
}

function renderOverview() {
  overviewGrid.innerHTML = '';
  slides.forEach((slide, index) => {
    const button = document.createElement('button');
    button.className = `thumb${index === current ? ' active' : ''}`;
    button.type = 'button';
    button.innerHTML = `<span>${pad(index + 1)}</span><b>${slide.dataset.title}</b>`;
    button.addEventListener('click', () => {
      goTo(index);
      setOverview(false);
    });
    overviewGrid.appendChild(button);
  });
}

function updateUrl() {
  const hash = `slide-${current + 1}`;
  if (location.hash !== `#${hash}`) history.replaceState(null, '', `#${hash}`);
}

function goTo(index) {
  current = Math.max(0, Math.min(index, slides.length - 1));
  slides.forEach((slide, i) => slide.classList.toggle('is-active', i === current));
  currentEl.textContent = pad(current + 1);
  totalEl.textContent = pad(slides.length);
  progressEl.style.width = `${((current + 1) / slides.length) * 100}%`;
  prevBtn.disabled = current === 0;
  nextBtn.disabled = current === slides.length - 1;
  updateUrl();
}

function setOverview(open) {
  overview.classList.toggle('is-open', open);
  overview.setAttribute('aria-hidden', String(!open));
  if (open) renderOverview();
}

function toggleNotes() {
  const show = document.body.classList.toggle('show-notes');
  notesBtn.textContent = show ? '노트닫기' : '발표노트';
}

prevBtn.addEventListener('click', () => goTo(current - 1));
nextBtn.addEventListener('click', () => goTo(current + 1));
notesBtn.addEventListener('click', toggleNotes);
overviewBtn.addEventListener('click', () => setOverview(true));
closeOverview.addEventListener('click', () => setOverview(false));

document.addEventListener('keydown', (event) => {
  if (overview.classList.contains('is-open')) {
    if (event.key === 'Escape') setOverview(false);
    return;
  }
  if (['ArrowRight', 'PageDown', ' '].includes(event.key)) {
    event.preventDefault();
    goTo(current + 1);
  }
  if (['ArrowLeft', 'PageUp'].includes(event.key)) {
    event.preventDefault();
    goTo(current - 1);
  }
  if (event.key.toLowerCase() === 'n') toggleNotes();
  if (event.key.toLowerCase() === 'o') setOverview(true);
  if (event.key === 'Home') goTo(0);
  if (event.key === 'End') goTo(slides.length - 1);
});

document.addEventListener('touchstart', (event) => {
  touchStartX = event.changedTouches[0].screenX;
}, { passive: true });

document.addEventListener('touchend', (event) => {
  const delta = event.changedTouches[0].screenX - touchStartX;
  if (Math.abs(delta) < 60) return;
  goTo(delta < 0 ? current + 1 : current - 1);
}, { passive: true });

const initial = Number(location.hash.replace('#slide-', '')) - 1;
goTo(Number.isInteger(initial) && initial >= 0 ? initial : 0);
