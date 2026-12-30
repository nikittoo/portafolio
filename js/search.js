// Theme toggle (dark mode by default)
const themeToggle = document.getElementById('theme-toggle');

function getStoredTheme() {
  try {
    return localStorage.getItem('theme');
  } catch (e) {
    return null;
  }
}

function setStoredTheme(theme) {
  try {
    localStorage.setItem('theme', theme);
  } catch (e) { }
}

function applyTheme(theme) {
  if (theme === 'light') {
    document.documentElement.setAttribute('data-theme', 'light');
    themeToggle.textContent = '☀️';
    themeToggle.setAttribute('aria-label', t('Cambiar a modo oscuro', 'Switch to dark mode'));
  } else {
    document.documentElement.removeAttribute('data-theme');
    themeToggle.textContent = '🌙';
    themeToggle.setAttribute('aria-label', t('Cambiar a modo claro', 'Switch to light mode'));
  }
}

applyTheme(getStoredTheme() === 'light' ? 'light' : 'dark');

themeToggle.addEventListener('click', () => {
  const isLight = document.documentElement.getAttribute('data-theme') === 'light';
  const nextTheme = isLight ? 'dark' : 'light';
  applyTheme(nextTheme);
  setStoredTheme(nextTheme);
});

// Hamburger menu toggle
const hamburger = document.getElementById('hamburger-menu');
const navbarMenu = document.getElementById('navbar-menu');

hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('active');
  navbarMenu.classList.toggle('active');
});

document.querySelectorAll('.navbar-links a, .navbar-brand a').forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('active');
    navbarMenu.classList.remove('active');
  });
});

// Secciones plegadas con botón "Ver más" (sin JavaScript se ve todo)
document.querySelectorAll('.ver-mas').forEach(boton => {
  const contenedor = document.getElementById(boton.getAttribute('aria-controls'));
  const items = [...contenedor.children];
  let plegada = true;

  // Cuántas quedan a la vista: una, o toda la primera fila si el botón lo pide
  function cantidadVisible() {
    if (boton.dataset.mostrar !== 'fila') return 1;
    return getComputedStyle(contenedor).gridTemplateColumns.split(' ').length;
  }

  // La tanda siguiente queda asomada y difuminada; el resto, oculto
  function actualizar() {
    contenedor.classList.toggle('plegada', plegada);
    const visibles = plegada ? cantidadVisible() : items.length;
    items.forEach((item, i) => {
      item.classList.toggle('asomada', i >= visibles && i < visibles * 2);
      item.classList.toggle('oculta', i >= visibles * 2);
    });
    boton.setAttribute('aria-expanded', String(!plegada));
    boton.textContent = plegada ? t('Ver más ▾', 'Show more ▾') : t('Ver menos ▴', 'Show less ▴');
  }

  function abrir() {
    plegada = false;
    actualizar();
  }

  actualizar();
  boton.hidden = false;
  window.addEventListener('resize', actualizar);
  document.addEventListener('cambio-idioma', actualizar);

  boton.addEventListener('click', () => {
    plegada = !plegada;
    actualizar();
    // Al plegar, evita quedar perdido más abajo en la página
    if (plegada) boton.scrollIntoView({ block: 'center' });
  });

  // Tocar (o llegar con el teclado a) una tarjeta difuminada también abre la sección
  ['click', 'focusin'].forEach(evento => {
    contenedor.addEventListener(evento, e => {
      if (e.target.closest('.asomada')) abrir();
    });
  });
});

let lastScrollTop = 0;
const header = document.querySelector('.header');

function updateHeaderHeight() {
  document.documentElement.style.setProperty('--header-height', `${header.offsetHeight}px`);
}
updateHeaderHeight();
window.addEventListener('resize', updateHeaderHeight);

// Al cambiar de idioma, el menú puede ocupar otro alto
document.addEventListener('cambio-idioma', () => {
  applyTheme(document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark');
  updateHeaderHeight();
});

window.addEventListener('scroll', () => {
  let currentScroll = window.pageYOffset || document.documentElement.scrollTop;

  if (currentScroll <= 50) {
    // Near the top of the page - always show header
    header.classList.remove('hide');
  } else if (currentScroll > lastScrollTop) {
    // Scrolling DOWN - hide header
    header.classList.add('hide');
  } else {
    // Scrolling UP - show header
    header.classList.remove('hide');
  }

  lastScrollTop = currentScroll <= 0 ? 0 : currentScroll;
});