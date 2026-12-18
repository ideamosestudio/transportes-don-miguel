const header = document.querySelector('.site-header');
const dialog = document.querySelector('#quote-dialog');
const closeButton = dialog.querySelector('.dialog-close');
const form = document.querySelector('#quote-form');
const status = document.querySelector('#form-status');
const openButtons = document.querySelectorAll('.js-open-quote');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let returnFocus = null;

const updateHeader = () => header.classList.toggle('is-scrolled', window.scrollY > 24);
updateHeader();
window.addEventListener('scroll', updateHeader, { passive: true });

function openDialog(event) {
  returnFocus = event.currentTarget;
  status.textContent = '';
  dialog.showModal();
  document.body.classList.add('dialog-open');
  requestAnimationFrame(() => dialog.querySelector('input').focus());
}

function closeDialog() {
  if (!dialog.open) return;
  if (reduceMotion) {
    dialog.close();
    return;
  }
  dialog.classList.add('is-closing');
  window.setTimeout(() => {
    dialog.close();
    dialog.classList.remove('is-closing');
  }, 220);
}

openButtons.forEach((button) => button.addEventListener('click', openDialog));
closeButton.addEventListener('click', closeDialog);
dialog.addEventListener('cancel', (event) => {
  event.preventDefault();
  closeDialog();
});
dialog.addEventListener('click', (event) => {
  if (event.target === dialog) closeDialog();
});
dialog.addEventListener('close', () => {
  document.body.classList.remove('dialog-open');
  if (returnFocus) returnFocus.focus();
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const data = new FormData(form);
  const message = [
    'Hola Don Miguel, quiero solicitar una cotización.',
    '',
    `Nombre: ${data.get('nombre')}`,
    `Empresa: ${data.get('empresa')}`,
    `Teléfono: ${data.get('telefono')}`,
    `Correo: ${data.get('email')}`,
    `Origen: ${data.get('origen')}`,
    `Destino: ${data.get('destino')}`,
    `Carga: ${data.get('carga')}`
  ].join('\n');
  status.textContent = 'Abriendo WhatsApp con los datos de la consulta…';
  window.open(`https://wa.me/5491152506296?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
});

const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('is-visible');
    observer.unobserve(entry.target);
  });
}, { threshold: .22 });
document.querySelectorAll('.photo-develops').forEach((element) => revealObserver.observe(element));

const countObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const target = Number(entry.target.dataset.count);
    if (reduceMotion) {
      entry.target.textContent = target;
    } else {
      const duration = 900;
      const start = performance.now();
      const tick = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        entry.target.textContent = Math.round(target * eased);
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }
    observer.unobserve(entry.target);
  });
}, { threshold: .7 });
document.querySelectorAll('[data-count]').forEach((element) => countObserver.observe(element));
