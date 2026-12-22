'use strict';
// Isi data akademik di sini. Baris yang kosong tidak ditampilkan.
const ACADEMIC = { course: '', program: '', institution: '', year: '2026' };

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
document.documentElement.classList.add('js');
[['Course', ACADEMIC.course], ['Study program', ACADEMIC.program], ['Institution', ACADEMIC.institution]]
  .filter(x => x[1]).forEach(([k, v]) => $('#academic').append(`${k}: ${v}`, document.createElement('br')));
$('#year').textContent = ACADEMIC.year;

// Reveal on scroll
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { threshold: .08 });
$$('.reveal').forEach(el => io.observe(el));

// Progress bar, active link, back to top
const sections = $$('main .sec'), links = $$('#links a');
function current() {
  let i = 0;
  sections.forEach((s, n) => { if (s.getBoundingClientRect().top <= innerHeight * .35) i = n; });
  return i;
}
function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  $('#progress').style.transform = `scaleX(${max ? scrollY / max : 0})`;
  $('#top').classList.toggle('show', scrollY > 600);
  const id = '#' + sections[current()].id;
  links.forEach(a => a.classList.toggle('active', a.hash === id));
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();
$('#top').onclick = () => scrollTo({ top: 0 });

// Mobile menu
function menu(open) { $('#links').classList.toggle('open', open); $('#menu').setAttribute('aria-expanded', open); }
$('#menu').onclick = () => menu(!$('#links').classList.contains('open'));
links.forEach(a => a.addEventListener('click', () => menu(false)));

// Tabs
$$('[role=tab]').forEach(t => t.onclick = () => $$('[role=tab]').forEach(o => {
  o.setAttribute('aria-selected', o === t);
  document.getElementById(o.getAttribute('aria-controls')).hidden = o !== t;
}));

// Rakut sitelu
const roles = [
  'The founding family that opened the kuta. Their merga is regarded as owner of the land.',
  'The family that marries women of the founding merga. They came together with the founders.',
  'The wife-giving side. Together with the other two it forms a pillar of the village to this day.'
];
$$('.tri button').forEach(b => b.onclick = () => {
  $$('.tri button').forEach(o => o.setAttribute('aria-pressed', o === b));
  $('#role').textContent = roles[b.dataset.r];
});

// Gallery filter and lightbox
$$('.filters button').forEach(b => b.onclick = () => {
  $$('.filters button').forEach(o => o.setAttribute('aria-pressed', o === b));
  $$('.item').forEach(f => f.hidden = b.dataset.f !== 'all' && !f.classList.contains(b.dataset.f));
});
const box = $('#box');
$$('.zoom').forEach(z => z.onclick = () => {
  const img = z.querySelector('img');
  box.querySelector('img').src = img.src;
  box.querySelector('img').alt = img.alt;
  box.querySelector('p').textContent = img.alt;
  box.showModal();
});
box.onclick = e => { if (e.target === box || e.target.tagName === 'BUTTON') box.close(); };

// Presentation mode: tall sections advance one screen at a time
let presenting = false;
function step(dir) {
  const i = current(), r = sections[i].getBoundingClientRect(), view = innerHeight - 64;
  if (dir > 0 && r.bottom > innerHeight + 20) scrollBy({ top: Math.min(view * .85, r.bottom - innerHeight) });
  else if (dir < 0 && r.top < 44) scrollBy({ top: Math.max(-view * .85, r.top - 64) });
  else sections[Math.max(0, Math.min(sections.length - 1, i + dir))].scrollIntoView();
}
function present(on) {
  presenting = on;
  document.body.classList.toggle('presenting', on);
  $('#deck').hidden = !on;
  menu(false);
  if (on) {
    $$('.reveal').forEach(el => el.classList.add('in'));
    document.documentElement.requestFullscreen?.().catch(() => {});
  } else if (document.fullscreenElement) document.exitFullscreen();
}
$('#present').onclick = e => { e.currentTarget.blur(); present(!presenting); };
$('#next').onclick = () => step(1);
$('#prev').onclick = () => step(-1);
$('#exit').onclick = () => present(false);
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && presenting) present(false); });
addEventListener('keydown', e => {
  if (!presenting || box.open) return;
  if (e.key === ' ' && e.target.closest('button, summary')) return;
  if (['ArrowRight', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); step(1); }
  else if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); step(-1); }
  else if (e.key === 'Escape') present(false);
});
