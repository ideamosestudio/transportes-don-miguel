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

const navigation = header.querySelector('.main-nav');
const navLinks = Array.from(navigation.querySelectorAll('a'));
const navIndicator = navigation.querySelector('.nav-indicator');
const navSections = Array.from(document.querySelectorAll('main > section[id]'));
let activeNavLink = navLinks[0];
let previewNavLink = null;
let navFrame = 0;

function positionNavIndicator() {
  if (!navigation.clientWidth) return;
  const link = previewNavLink || activeNavLink;
  const inset = 12;
  navIndicator.style.width = `${link.offsetWidth + inset * 2}px`;
  navIndicator.style.transform = `translate3d(${link.offsetLeft - inset}px, -50%, 0)`;
  navigation.classList.add('has-indicator');
}

function updateActiveNavigation() {
  navFrame = 0;
  const readingLine = header.getBoundingClientRect().bottom + window.innerHeight * .15;
  let currentSection = navSections[0];
  for (const section of navSections) {
    if (section.getBoundingClientRect().top > readingLine) break;
    currentSection = section;
  }
  const selectedLink = navLinks.find((link) => link.hash === `#${currentSection.id}`) || navLinks[0];
  if (activeNavLink !== selectedLink) {
    activeNavLink.classList.remove('is-active');
    activeNavLink.removeAttribute('aria-current');
    activeNavLink = selectedLink;
    activeNavLink.classList.add('is-active');
    activeNavLink.setAttribute('aria-current', 'location');
    if (navigation.scrollWidth > navigation.clientWidth && !previewNavLink) {
      navigation.scrollTo({
        left: activeNavLink.offsetLeft + activeNavLink.offsetWidth / 2 - navigation.clientWidth / 2,
        behavior: reduceMotion ? 'instant' : 'smooth'
      });
    }
  }
  positionNavIndicator();
}

navLinks.forEach((link) => {
  link.addEventListener('pointerenter', (event) => {
    if (event.pointerType === 'touch' || !window.matchMedia('(min-width: 821px) and (hover: hover) and (pointer: fine)').matches) return;
    previewNavLink = link;
    positionNavIndicator();
  });
  link.addEventListener('focus', () => {
    if (!link.matches(':focus-visible')) return;
    previewNavLink = link;
    positionNavIndicator();
  });
  link.addEventListener('blur', () => {
    previewNavLink = null;
    positionNavIndicator();
  });
});
navigation.addEventListener('pointerleave', () => {
  previewNavLink = null;
  positionNavIndicator();
});
window.addEventListener('scroll', () => {
  if (!navFrame) navFrame = requestAnimationFrame(updateActiveNavigation);
}, { passive: true });
new ResizeObserver(positionNavIndicator).observe(navigation);
document.fonts.ready.then(positionNavIndicator);
updateActiveNavigation();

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

const countObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const target = Number(entry.target.dataset.count);
    if (reduceMotion) {
      entry.target.textContent = target;
    } else {
      const duration = Number(entry.target.dataset.countDuration) || 900;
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
