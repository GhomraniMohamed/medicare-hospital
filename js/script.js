'use strict';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
document.documentElement.classList.add('js');
$('#year').textContent = new Date().getFullYear();
const hideLoader = () => $('#loader').classList.add('done');
addEventListener('load', hideLoader);
setTimeout(hideLoader, 2000); // never block the page on slow images

/* ===== Data: [name, group, description, icon path] ===== */
const departments = [
  ['Cardiology', 'Specialist', 'Heart and circulation care, ECG, echocardiography and prevention.', 'M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-3 4.5 4.5 0 0 1 8 3c0 6-8 11-8 11z'],
  ['Neurology', 'Specialist', 'Diagnosis and treatment of brain, spine and nerve conditions.', 'M12 4v16M12 6a4 4 0 0 0-7 3 4 4 0 0 0 1 7 4 4 0 0 0 6 2M12 6a4 4 0 0 1 7 3 4 4 0 0 1-1 7 4 4 0 0 1-6 2'],
  ['Pediatrics', 'Everyday', 'Gentle care for infants, children and teenagers.', 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M9 10h.01M15 10h.01M8 14q4 4 8 0'],
  ['Orthopedics', 'Specialist', 'Bones, joints, sports injuries and joint replacement.', 'M7 17 17 7M7 17a2.5 2.5 0 1 1-3-3M7 17a2.5 2.5 0 1 1-3 3M17 7a2.5 2.5 0 1 1 3 3M17 7a2.5 2.5 0 1 1 3-3'],
  ['Dentistry', 'Everyday', 'Check-ups, restorative dentistry and oral surgery.', 'M7 3c3 0 3 2 5 2s2-2 5-2c5 0 3 8 2 11s-1 7-3 7-1-6-4-6-2 6-4 6-2-4-3-7-3-11 2-11z'],
  ['Dermatology', 'Specialist', 'Care for skin, hair and nail conditions, including mole checks.', 'M12 3s7 7 7 12a7 7 0 0 1-14 0c0-5 7-12 7-12z'],
  ['Ophthalmology', 'Specialist', 'Vision tests, cataract surgery and eye disease care.', 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6'],
  ['General Medicine', 'Everyday', 'First consultations, long-term conditions and referrals.', 'M6 3v6a5 5 0 0 0 10 0V3M11 14v2a4 4 0 0 0 8 0v-2M19 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4'],
  ['Emergency Medicine', 'Urgent and diagnostic', 'Round-the-clock triage and treatment for urgent cases.', 'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z'],
  ['Radiology', 'Urgent and diagnostic', 'X-ray, ultrasound, CT and MRI with specialist reporting.', 'M4 4h16v16H4zM12 7v10M8 9q4 3 8 0M8 13q4 3 8 0']
];

/* [name, specialty, years, availability, Unsplash photo id] */
const doctors = [
  ['Dr. James Carter', 'Cardiology', 16, 'Mon, Wed, Fri mornings', '1612349317150-e413f6a5b16d'],
  ['Dr. Sarah Bennett', 'Neurology', 12, 'Tue and Thu, all day', '1559839734-2b71ea197ec2'],
  ['Dr. Omar Haddad', 'Orthopedics', 14, 'Mon to Thu afternoons', '1622253692010-333f2da6031d'],
  ['Dr. Emily Chen', 'Pediatrics', 9, 'Monday to Friday', '1594824476967-48c8b964273f'],
  ['Dr. Daniel Moreau', 'General Medicine', 18, 'Daily except Sunday', '1537368910025-700350fe46c7'],
  ['Dr. Priya Raman', 'Dermatology', 11, 'Wed and Sat mornings', '1651008376811-b90baee60c1f']
];

/* ===== Departments, doctors and filters ===== */
$('#deptGrid').innerHTML = departments.map(([name, group, text, icon]) => `
  <article class="reveal" data-group="${group}"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${icon}"/></svg><h3>${name}</h3><p>${text}</p><button class="filter" data-open="${name}" aria-label="Learn more about ${name}">Learn More</button></article>`).join('');

$('#docGrid').innerHTML = doctors.map(([name, spec, years, when, photo]) => `
  <article class="doctor reveal" data-group="${spec}"><img src="https://images.unsplash.com/photo-${photo}?w=600&q=70" alt="${name}" loading="lazy"><div><h3>${name}</h3><p><strong>${spec}</strong><br>${years} years of experience<br>Consultations: ${when}</p><button class="filter" data-doctor="${name}">Book Appointment</button></div></article>`).join('');

function addFilters(bar, grid, groups, search) {
  bar.innerHTML = ['All', ...groups].map((g, i) => `<button type="button" class="filter" aria-pressed="${!i}">${g}</button>`).join('');
  let group = 'All';
  const apply = () => {
    const term = search ? search.value.trim().toLowerCase() : '';
    let shown = 0;
    $$('article', grid).forEach(card => {
      const match = (group === 'All' || card.dataset.group === group) && card.textContent.toLowerCase().includes(term);
      card.style.display = match ? '' : 'none';
      shown += match;
    });
    if (search) $('#noResults').hidden = shown > 0;
  };
  bar.addEventListener('click', e => {
    const chosen = e.target.closest('button');
    if (!chosen) return;
    group = chosen.textContent;
    $$('button', bar).forEach(x => x.setAttribute('aria-pressed', x === chosen));
    apply();
  });
  search?.addEventListener('input', apply);
}
addFilters($('#deptFilters'), $('#deptGrid'), [...new Set(departments.map(d => d[1]))], $('#search'));
addFilters($('#docFilters'), $('#docGrid'), doctors.map(d => d[1]));

/* ===== Appointment selects and date ===== */
const book = $('#bookForm');
const { department, doctor, date, time } = book.elements;
const option = (value, label = value) => `<option value="${value}">${label}</option>`;
department.innerHTML = option('', 'Select a department') + departments.map(d => option(d[0])).join('');
function fillDoctors() {
  const list = doctors.filter(d => d[1] === department.value);
  doctor.innerHTML = option('', 'Select a doctor') + list.map(d => option(d[0])).join('') +
    (department.value ? option('First available', 'First available specialist') : '');
}
fillDoctors();
department.addEventListener('change', fillDoctors);
const today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
date.min = today();

function startBooking(dept, name = '') {
  department.value = dept;
  fillDoctors();
  doctor.value = name;
  [department, doctor].forEach(f => f.hasAttribute('aria-invalid') && validate(f));
  updateProgress();
  $('#appointments').scrollIntoView();
}

// Keep dependent fields, errors and progress in step
const required = $$('[required]', book);
function updateProgress() {
  $('#progress').value = required.filter(f => !errorFor(f)).length;
}
book.addEventListener('input', e => {
  const dependent = e.target === department ? doctor : e.target === date ? time : null;
  if (dependent?.hasAttribute('aria-invalid')) validate(dependent);
  updateProgress();
});
book.addEventListener('reset', () => setTimeout(() => { fillDoctors(); updateProgress(); }));

/* Hero quick finder */
const finder = $('#finderDept');
finder.innerHTML = department.innerHTML;
$('#finder').addEventListener('submit', e => {
  e.preventDefault();
  startBooking(finder.value);
});

/* ===== Dialog and buttons ===== */
const dialog = $('#dialog');
let selected = '';
document.addEventListener('click', e => {
  const open = e.target.closest('[data-open]');
  const pick = e.target.closest('[data-doctor]');
  if (open) {
    const [name, , text] = departments.find(d => d[0] === open.dataset.open);
    selected = name;
    $('#dTitle').textContent = name;
    $('#dText').textContent = `${text} Bring previous reports and a list of current medicines to your first visit.`;
    dialog.showModal();
  }
  if (pick) {
    const found = doctors.find(d => d[0] === pick.dataset.doctor);
    startBooking(found[1], found[0]);
  }
});
dialog.addEventListener('click', e => e.target === dialog && dialog.close());
$('#dClose').addEventListener('click', () => dialog.close());
$('#dBook').addEventListener('click', () => { dialog.close(); startBooking(selected); });

/* ===== Form validation (demo: nothing leaves the browser) ===== */
function errorFor(field) {
  const v = field.value.trim();
  if (field.required && !v) return 'This field is required.';
  if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'Enter an email like name@example.com.';
  if (field.type === 'tel' && (field.validity.patternMismatch || v.replace(/\D/g, '').length < 8)) return 'Enter a phone number with at least 8 digits.';
  if (field.minLength > 0 && v.length < field.minLength) return `Enter at least ${field.minLength} characters.`;
  if (field === date && v < today()) return 'Choose today or a later date.';
  if (field === date && new Date(`${v}T12:00`).getDay() === 0) return 'Outpatient clinics are closed on Sundays.';
  if (field === time && date.value === today() && new Date(`${date.value}T${v}`) <= new Date()) return 'Choose a later time.';
  return '';
}
function validate(field) {
  const message = errorFor(field);
  let note = $('.error', field.parentElement);
  if (!note) {
    note = document.createElement('span');
    note.className = 'error';
    field.parentElement.append(note);
  }
  note.textContent = message;
  field.setAttribute('aria-invalid', Boolean(message));
  return !message;
}
function setupForm(form, success) {
  const status = $('.status', form);
  form.addEventListener('input', e => {
    status.textContent = '';
    if (e.target.hasAttribute('aria-invalid')) validate(e.target);
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const invalid = $$('input, select, textarea', form).filter(f => !validate(f));
    if (invalid.length) return invalid[0].focus();
    form.reset();
    $$('[aria-invalid]', form).forEach(f => f.removeAttribute('aria-invalid'));
    status.textContent = success;
  });
}
setupForm(book, 'Demo complete. Your form passed validation, but no appointment was booked and no data was sent or stored.');
setupForm($('#contactForm'), 'Demo complete. No message was sent. Please call or email the hospital instead.');

/* ===== Navigation ===== */
const menu = $('#menu');
const burger = $('#burger');
const setMenu = open => { menu.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); };
burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
document.addEventListener('click', e => { if (e.target !== burger) setMenu(false); });
addEventListener('keydown', e => e.key === 'Escape' && setMenu(false));

const sections = $$('#menu a:not(.btn)').map(a => $(a.hash));
function onScroll() {
  const current = sections.filter(s => s.getBoundingClientRect().top < innerHeight * 0.4).at(-1) || sections[0];
  const last = innerHeight + scrollY >= document.body.scrollHeight - 4 ? sections.at(-1) : current;
  $$('#menu a:not(.btn)').forEach(a => a.classList.toggle('active', a.hash === `#${last.id}`));
  $('#top').classList.toggle('show', scrollY > 600);
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();
$('#top').addEventListener('click', () => scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }));

/* ===== Reveal and counters ===== */
function countUp(el) {
  const start = performance.now();
  const tick = now => {
    const p = Math.min((now - start) / 1500, 1);
    el.textContent = Math.round(el.dataset.count * p).toLocaleString('en-US') + el.dataset.suffix;
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
const observer = new IntersectionObserver(entries => entries.forEach(({ isIntersecting, target }) => {
  if (!isIntersecting) return;
  target.classList.add('visible');
  if (target.dataset.count && !reduced) countUp(target);
  observer.unobserve(target);
}), { threshold: 0.1 });
$$('.reveal, [data-count]').forEach(el => observer.observe(el));

/* ===== Testimonials ===== */
const slides = $$('#track figure');
let index = 0;
function show(i) {
  index = (i + slides.length) % slides.length;
  $('#track').style.transform = `translateX(-${index * 100}%)`;
  $('#count').textContent = `${index + 1} of ${slides.length}`;
  slides.forEach((s, n) => s.setAttribute('aria-hidden', n !== index));
  $$('#dots button').forEach((d, n) => d.setAttribute('aria-current', n === index));
}
$('#prev').addEventListener('click', () => show(index - 1));
$('#next').addEventListener('click', () => show(index + 1));
$('#dots').innerHTML = slides.map((_, i) => `<button type="button" aria-label="Show story ${i + 1}"></button>`).join('');
$$('#dots button').forEach((dot, i) => dot.addEventListener('click', () => show(i)));
let startX = 0;
$('#track').addEventListener('pointerdown', e => (startX = e.clientX));
$('#track').addEventListener('pointerup', e => {
  if (Math.abs(e.clientX - startX) > 50) show(index + (e.clientX < startX ? 1 : -1));
});
show(0);
