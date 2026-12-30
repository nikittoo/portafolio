// ===== IDIOMA =====
// El texto en español está en el HTML y su traducción al lado, en el atributo data-en.
// Si cambiás un texto en español, actualizá también su data-en.
let idiomaActual = 'es';

// Para los textos que arma JavaScript
function t(es, en) {
  return idiomaActual === 'en' ? en : es;
}

(function () {
  const boton = document.getElementById('lang-toggle');

  function aplicar(idioma) {
    idiomaActual = idioma;
    document.documentElement.lang = idioma;

    document.querySelectorAll('[data-en]').forEach(nodo => {
      if (nodo.dataset.es === undefined) nodo.dataset.es = nodo.textContent;
      nodo.textContent = t(nodo.dataset.es, nodo.dataset.en);
    });

    ['alt', 'aria-label'].forEach(atributo => {
      document.querySelectorAll(`[data-en-${atributo}]`).forEach(nodo => {
        const original = `data-es-${atributo}`;
        if (!nodo.hasAttribute(original)) nodo.setAttribute(original, nodo.getAttribute(atributo));
        nodo.setAttribute(atributo, t(nodo.getAttribute(original), nodo.getAttribute(`data-en-${atributo}`)));
      });
    });

    // El botón muestra el idioma al que se puede cambiar
    boton.textContent = t('EN', 'ES');
    boton.setAttribute('aria-label', t('Switch to English', 'Cambiar a español'));

    document.dispatchEvent(new Event('cambio-idioma'));
  }

  function guardar(idioma) {
    try {
      localStorage.setItem('lang', idioma);
    } catch (e) { }
  }

  function guardado() {
    try {
      return localStorage.getItem('lang');
    } catch (e) {
      return null;
    }
  }

  // Un enlace con ?lang=en abre la página directamente en inglés
  const pedido = new URLSearchParams(location.search).get('lang');
  if (pedido === 'en' || pedido === 'es') guardar(pedido);
  aplicar((pedido || guardado()) === 'en' ? 'en' : 'es');

  boton.addEventListener('click', () => {
    const siguiente = t('en', 'es');
    guardar(siguiente);
    // Saca ?lang= de la dirección para que al recargar no pise la elección
    const url = new URL(location.href);
    url.searchParams.delete('lang');
    try {
      history.replaceState(null, '', url);
    } catch (e) { }
    aplicar(siguiente);
  });
})();
