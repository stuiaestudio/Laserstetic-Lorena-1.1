const WA = 'https://wa.me/34646663566';
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

/* Cabecera y menú móvil */
const header = $('.top');
const onScroll = () => header.classList.toggle('scrolled', scrollY > 30);
addEventListener('scroll', onScroll, { passive: true }); onScroll();
const burger = $('.burger');
burger.addEventListener('click', () => {
  const open = document.body.classList.toggle('menu-open');
  burger.setAttribute('aria-expanded', open);
});
$$('.nav a').forEach(a => a.addEventListener('click', () => {
  document.body.classList.remove('menu-open'); burger.setAttribute('aria-expanded', false);
}));

/* Animaciones de entrada */
const io = new IntersectionObserver(entries => entries.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { threshold: .12, rootMargin: '0px 0px -40px 0px' });
const watch = () => $$('.reveal:not(.in)').forEach(el => io.observe(el));
$$('.hero .reveal').forEach((el, i) => setTimeout(() => el.classList.add('in'), 120 + i * 110));
watch();

/* Diálogos */
$$('dialog').forEach(d => {
  d.addEventListener('click', e => { if (e.target === d) d.close(); });
  $$('[data-close]', d).forEach(b => b.addEventListener('click', () => d.close()));
});

/* Consulta por WhatsApp */
const panel = $('#consulta'), form = $('form', panel);
$$('[data-chat]').forEach(link => link.addEventListener('click', e => {
  if (typeof panel.showModal !== 'function') return;
  e.preventDefault();
  form.elements.tratamiento.value = link.dataset.topic || '';
  panel.showModal();
}));
form.addEventListener('submit', e => {
  e.preventDefault();
  const topic = form.elements.tratamiento.value;
  const detail = form.elements.consulta.value.trim();
  const msg = (topic ? `Hola, me gustaría información sobre ${topic}.` : 'Hola, me gustaría pedir información sobre Laserstetic.') + (detail ? `\n${detail}` : '');
  window.open(`${WA}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  panel.close();
});

/* Abierto ahora (hora de Canarias) */
const openNow = $('#openNow');
try {
  const parts = new Intl.DateTimeFormat('es-ES', { timeZone: 'Atlantic/Canary', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date());
  const get = t => parts.find(p => p.type === t).value;
  const day = get('weekday').toLowerCase(), mins = +get('hour') * 60 + +get('minute');
  const weekday = !/^(sáb|dom)/.test(day);
  const open = weekday && mins >= 600 && mins < 1080;
  openNow.textContent = open ? 'Abierto ahora' : 'Cerrado ahora · escríbenos por WhatsApp';
  openNow.classList.add(open ? 'on' : 'off');
} catch { openNow.remove(); }

/* Galería: fotos públicas de la ficha de Google Maps */
const ids = [
  'ANWiy9QqYuR5MMTdsda5rhibS_7eG6J0ezge1u0vm89I-_b3W2rBiGdhBnsG-w2KiS4ESox-cW3xHGn8SFPctaExGpYQxpEkoOrp3XiCpIxJI7knDsvVzUrcVV3Gin3DG632gy0DtBYvzw',
  'ANWiy9RVJfM_mHLTt2Lg4H5qmQG8YeQgj6PRNmSdOZAZPqdEo9ksJ3q8ibMFLu5iTvt7gPN8QeFMGVx_H3jWudYrIobrDBL1-_XkZO4pVlEddleteO2Abtvyz3qyAn8MrBQ3_hj17-j7',
  'ANWiy9QfqHIOB78Y3PI8TBPVKXgMrg2jfmoh7l4yi5Mbmg9Mbcay4OIDJgILZ4CRyQoDRQacDIPSDd0siRI8c5ffZXNOGv7ATBSFhh6jMUYR5TcdZYq4BmJ2F3UutMh7qZAff3ZoALNA',
  'ANWiy9TygeJAxipym_rsUTXj4nM5ZE-sEb03A1B27q80mkqyIasXio7rUT1WRAh1AXSe2UDQ-gZQG7ka9SRtXVG43fDAhQ4iNkmyqMI_MN__x5sdkCAj7zpAtKwfCJMPqD4hWJi0BT3EPA',
  'ANWiy9RI3SNLboO5AQS4HGQJ6WmJmdYaNMuZPIAzMK6yqwZiS8M4m4AWIAYvcs4DLst0Xj9nKIdsF3yWMSoeH-UG6IcLViA9MjiwdsOsZLTN1qK172mZ615CxcxCvzJaz8IDwylZlr4_',
  'ANWiy9S6yCMMgwAWLw1pDrhnHXRmaO1217RV8Dn5k4Ws1fFQ3VJIVLi7BTLii3q7qBp46XW40lDAg0BakdR1DrKJLu9lOOMS64OEPRsbmVnMVPvnc6DgQEGixMzh6c9m89SCDN3JpTU',
  'ANWiy9QeSsqq7Fdb2AZa22DCorYKxKxlLExnC2R9hW8IUViitHIunuEuUXDkt2SS7KYo1TC_RYHhPhratVeB5e4rP5uGPvZTl-u4K6GlSeZnQVg9q3R1yZjQyhyQ6hX8a-sjTZslT2v9oPfdzaUQ',
  'ANWiy9Qm2zExvIIwfl0FF4v-vRxi1DsPBa8yWuDNzjJtvjcNvhAJHXEAyPNfdFSsUsjlrcQeiZPrMTKMN-eLJxNv1-gp7F0fT4vZusjI9mudBUDU18lIGQWymcDWP1DSaqe1u-ip0cvhAcSrs-z0',
  'ANWiy9SQ2vs11wZLMEFuN3itUF1B5lU-b3SOW_Or_PrIn52sAet6I6kqgeezWRgjSc6mAVdML2ZStm6IH-1FBVWbE9zh1b6y1WpVibQfo8275IOezsdHZ4Z_mcUIdp-faz23KfLx5vBq2w',
  'ANWiy9RtSDzUUv1vfW0V7OJ_fBVinl-2AT9QORV21vyDhYpC07y1s8uiWdKCkcZHWeKODb13l9FXWhnUpK5u13ZHsbLZ4t6G_BX-01b7krt_fyDErjigYozecLGdJG5ayoFJJzc_77M',
  'ANWiy9RZarhQKR9hs0zOT8vleRLFuc3p4HMf_kK7-lcmwMxeajIOqSuZ9yEBjdmSxCegLQ3lMZ-zcT-Okt_pgf9L12COv29gzYICWhue9_N4JL4F4Jlkzrgsy2_kb8I8fLwuWye9ONFRrg',
  'ANWiy9TUA13EDCDaZ623BKdwKvKPKHEcxcR3A6soc7yCrKGueLsqf2qjsW1Yp62eTYFQaO1m3__cFJ38i44AtRK-OE0jFB9Yc014zlojbm_sqcc5i-VmRKipBfPPw7kHhJrMKT8By4FZQg'
];
const base = 'https://lh3.googleusercontent.com/gps-cs-s/';
const fallback = ['img/card-facial.webp', 'img/card-corporal.webp', 'img/card-masajes.webp', 'img/card-laser.webp'];
const gallery = $('#gallery');
let photos = [];

function addPhoto(thumb, full, alt) {
  const a = document.createElement('a');
  a.href = full; a.className = 'reveal';
  a.setAttribute('aria-label', 'Ampliar: ' + alt);
  const img = new Image(); img.loading = 'lazy'; img.alt = alt; img.src = thumb;
  img.onerror = () => { a.remove(); photos = photos.filter(p => p !== a); if (!photos.length) useFallback(); };
  a.append(img); gallery.append(a); photos.push(a); return a;
}
function useFallback() {
  gallery.innerHTML = ''; photos = [];
  fallback.forEach((src, i) => addPhoto(src, src, 'Laserstetic · imagen ' + (i + 1)));
  watch();
}
ids.forEach((id, i) => addPhoto(`${base}${id}=w800-k-no`, `${base}${id}=w1920-k-no`, `Interior del centro Laserstetic · foto ${i + 1}`));
watch();

/* Visor */
const visor = $('#visor'), vImg = $('img', visor), vNum = $('[aria-live]', visor);
let cur = 0;
const show = i => { cur = (i + photos.length) % photos.length; const a = photos[cur]; vImg.src = a.href; vImg.alt = a.querySelector('img').alt; vNum.textContent = `${cur + 1} / ${photos.length}`; };
gallery.addEventListener('click', e => {
  const a = e.target.closest('a'); if (!a || typeof visor.showModal !== 'function') return;
  e.preventDefault(); show(photos.indexOf(a)); visor.showModal();
});
$('.prev', visor).onclick = () => show(cur - 1);
$('.next', visor).onclick = () => show(cur + 1);
visor.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') show(cur - 1); if (e.key === 'ArrowRight') show(cur + 1); });

$('#year').textContent = new Date().getFullYear();
