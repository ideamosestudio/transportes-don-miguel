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

const navLinks = Array.from(header.querySelectorAll('.main-nav a'));
const navSections = Array.from(document.querySelectorAll('main > section[id]'));
let activeNavLink = navLinks[0];
let navFrame = 0;

function updateActiveNavigation() {
  navFrame = 0;
  const readingLine = header.getBoundingClientRect().bottom + window.innerHeight * .15;
  let currentSection = navSections[0];
  for (const section of navSections) {
    if (section.getBoundingClientRect().top > readingLine) break;
    currentSection = section;
  }
  const selectedLink = navLinks.find((link) => link.dataset.section === currentSection.id) || navLinks[0];
  if (activeNavLink !== selectedLink) {
    activeNavLink.classList.remove('is-active');
    activeNavLink.removeAttribute('aria-current');
    activeNavLink = selectedLink;
    activeNavLink.classList.add('is-active');
    activeNavLink.setAttribute('aria-current', 'location');
  }
}

if (navLinks[0].dataset.section) {
  window.addEventListener('scroll', () => {
    if (!navFrame) navFrame = requestAnimationFrame(updateActiveNavigation);
  }, { passive: true });
  updateActiveNavigation();
}

const photoMotion = window.matchMedia('(min-width: 821px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
if (photoMotion.matches) {
  document.querySelectorAll('.hero-bg, .fleet-bg, .contact > img').forEach((photo) => {
    const section = photo.closest('section');
    let frame = 0;
    let pointerX = 0;
    let pointerY = 0;

    section.addEventListener('pointermove', (event) => {
      if (!photoMotion.matches || event.pointerType === 'touch') return;
      pointerX = event.clientX;
      pointerY = event.clientY;
      if (frame) return;

      frame = requestAnimationFrame(() => {
        frame = 0;
        const bounds = section.getBoundingClientRect();
        const x = (pointerX - bounds.left) / bounds.width - .5;
        const y = (pointerY - bounds.top) / bounds.height - .5;
        photo.style.transform = `translate3d(${x * 12}px, ${y * 8}px, 0) scale(1.018)`;
      });
    });

    const resetPhoto = () => {
      cancelAnimationFrame(frame);
      frame = 0;
      photo.style.removeProperty('transform');
    };
    section.addEventListener('pointerleave', resetPhoto);
    photoMotion.addEventListener('change', resetPhoto);
  });
}

if (!reduceMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  document.querySelectorAll('.button').forEach((button) => {
    button.addEventListener('pointermove', (event) => {
      const rect = button.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width * 100;
      const y = (event.clientY - rect.top) / rect.height * 100;
      button.style.setProperty('--specular-x', `${x}%`);
      button.style.setProperty('--specular-y', `${y}%`);
    });
    button.addEventListener('pointerleave', () => {
      button.style.removeProperty('--specular-x');
      button.style.removeProperty('--specular-y');
    });
  });
}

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

function animateCount(element) {
  const target = Number(element.dataset.count);
  const duration = target <= 24 ? 1200 : target <= 100 ? 1500 : 2000;
  const interval = duration / (target - 1);
  const start = performance.now();
  let value = 1;

  function tick() {
    value += 1;
    element.textContent = value;
    if (value < target) {
      const nextTick = start + value * interval;
      window.setTimeout(tick, Math.max(0, nextTick - performance.now()));
    }
  }

  if (target > 1) window.setTimeout(tick, interval);
}

if (!reduceMotion) {
  const countObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.intersectionRatio < .6) return;
      const counter = entry.target;
      observer.unobserve(counter);
      const entrance = counter.closest('.benefit')?.getAnimations()[0];
      if (entrance) {
        entrance.finished.then(() => animateCount(counter), () => animateCount(counter));
      } else {
        animateCount(counter);
      }
    });
  }, { threshold: .6 });

  document.querySelectorAll('[data-count]').forEach((element) => {
    element.textContent = '1';
    countObserver.observe(element);
  });
}

const footer = document.querySelector('.site-footer');
const footerInner = footer.querySelector('.footer-inner');
const mainContent = document.querySelector('main');
const footerMedia = window.matchMedia('(min-width: 821px) and (prefers-reduced-motion: no-preference)');
let footerFrame = 0;

function updateFooterReveal() {
  footerFrame = 0;
  if (!document.body.classList.contains('has-sticky-footer')) return;
  const footerHeight = footer.getBoundingClientRect().height;
  const visibleHeight = window.innerHeight - mainContent.getBoundingClientRect().bottom;
  const progress = Math.max(0, Math.min(1, visibleHeight / footerHeight));
  footerInner.style.transform = `translateY(${(1 - progress) * 26}px) scale(${.96 + progress * .04})`;
  footerInner.style.opacity = .65 + progress * .35;
}

function syncFooterReveal() {
  const fits = footer.getBoundingClientRect().height < window.innerHeight - header.getBoundingClientRect().height;
  const enabled = footerMedia.matches && fits;
  document.body.classList.toggle('has-sticky-footer', enabled);
  if (enabled) {
    updateFooterReveal();
  } else {
    footerInner.style.removeProperty('transform');
    footerInner.style.removeProperty('opacity');
  }
}

window.addEventListener('scroll', () => {
  if (document.body.classList.contains('has-sticky-footer') && !footerFrame) {
    footerFrame = requestAnimationFrame(updateFooterReveal);
  }
}, { passive: true });
window.addEventListener('resize', syncFooterReveal);
footerMedia.addEventListener('change', syncFooterReveal);
new ResizeObserver(syncFooterReveal).observe(footer);

footer.addEventListener('focusin', () => {
  if (document.body.classList.contains('has-sticky-footer') &&
    mainContent.getBoundingClientRect().bottom > footer.getBoundingClientRect().top) {
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
  }
});
syncFooterReveal();

if (!reduceMotion) {
  const ambientObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      entry.target.classList.toggle('is-in-view', entry.isIntersecting);
    });
  });
  document.querySelectorAll('.ambient-section, .fleet').forEach((section) => ambientObserver.observe(section));
}

const coverageVisual = document.querySelector('.coverage-visual');
if (coverageVisual && !reduceMotion) {
  const coverageSection = coverageVisual.closest('.coverage');
  const coverageMap = coverageVisual.querySelector('.coverage-map');
  const routes = coverageVisual.querySelectorAll('.coverage-route');
  const nodes = coverageVisual.querySelectorAll('.coverage-node');
  const packets = coverageVisual.querySelectorAll('animateMotion');

  routes.forEach((route, index) => {
    route.style.animationDelay = `${250 + index * 30}ms`;
  });
  nodes.forEach((node, index) => {
    node.style.animationDelay = `${350 + index * 30}ms`;
  });

  const coverageObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      coverageVisual.classList.toggle('is-in-view', entry.isIntersecting);
      if (!entry.isIntersecting) {
        coverageMap.pauseAnimations();
        return;
      }
      coverageMap.unpauseAnimations();
      if (entry.intersectionRatio < .25 || coverageVisual.classList.contains('is-active')) return;
      coverageVisual.classList.add('is-active');
      packets.forEach((packet, index) => {
        const delay = .7 + (index % 9) * .18;
        packet.parentElement.style.animationDelay = `${delay}s`;
        packet.beginElementAt(delay);
      });
    });
  }, { threshold: [0, .25] });
  coverageObserver.observe(coverageVisual);

  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    coverageSection.addEventListener('pointermove', (event) => {
      const bounds = coverageSection.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width - .5;
      const y = (event.clientY - bounds.top) / bounds.height - .5;
      coverageMap.style.transform = `translate3d(${x * 22}px, ${y * 16}px, 0) rotateX(${-y * 20}deg) rotateY(${x * 26}deg)`;
    });

    coverageSection.addEventListener('pointerleave', () => {
      coverageMap.style.transform = '';
    });
  }
}
