// Mapa de correlativas. Los datos están en materias.js
(function () {
  const ESTADOS = {
    aprobada: { icono: '✅', texto: 'Aprobada' },
    regular: { icono: '📝', texto: 'Regular' },
    disponible: { icono: '🔓', texto: 'Disponible' },
    bloqueada: { icono: '🔒', texto: 'Bloqueada' }
  };

  const porId = new Map(MATERIAS.map(m => [m.id, {
    ...m,
    aprobada: m.aprobada || [],
    regular: m.regular || [],
    desbloquea: []
  }]));

  const estaAprobada = id => APROBADAS.includes(id);
  const estaCursada = id => APROBADAS.includes(id) || REGULARES.includes(id);

  porId.forEach(m => {
    m.necesita = [
      ...m.aprobada.map(id => ({ id, exigeAprobada: true })),
      ...m.regular.map(id => ({ id, exigeAprobada: false }))
    ];
    m.necesita.forEach(c => porId.get(c.id).desbloquea.push({ id: m.id, exigeAprobada: c.exigeAprobada }));

    if (estaAprobada(m.id)) m.estado = 'aprobada';
    else if (REGULARES.includes(m.id)) m.estado = 'regular';
    else if (m.aprobada.every(estaAprobada) && m.regular.every(estaCursada)) m.estado = 'disponible';
    else m.estado = 'bloqueada';
  });

  // Columna de cada materia: una más que la correlativa que está más a la derecha
  const niveles = new Map();
  function nivel(id) {
    if (!niveles.has(id)) {
      const previas = porId.get(id).necesita.map(c => nivel(c.id));
      niveles.set(id, previas.length ? Math.max(...previas) + 1 : 0);
    }
    return niveles.get(id);
  }

  function el(tag, clase, texto) {
    const nodo = document.createElement(tag);
    if (clase) nodo.className = clase;
    if (texto !== undefined) nodo.textContent = texto;
    return nodo;
  }

  // ===== RESUMEN =====
  const total = porId.size;
  const contar = estado => [...porId.values()].filter(m => m.estado === estado).length;
  const aprobadas = contar('aprobada');
  const regulares = contar('regular');
  const porcentaje = n => Math.round((n / total) * 100);

  document.getElementById('progreso-porcentaje').textContent = `${porcentaje(aprobadas + regulares)}%`;
  document.getElementById('barra-aprobadas').style.width = `${(aprobadas / total) * 100}%`;
  document.getElementById('barra-regulares').style.width = `${(regulares / total) * 100}%`;
  document.getElementById('progreso-detalle').textContent =
    `${aprobadas + regulares} de ${total} materias cursadas · ${porcentaje(aprobadas)}% ya aprobado`;

  const leyenda = document.getElementById('leyenda');
  Object.entries(ESTADOS).forEach(([clave, info]) => {
    const item = el('li', `leyenda-item estado-${clave}`);
    item.append(
      el('span', 'leyenda-icono', info.icono), ' ',
      el('span', 'leyenda-texto', info.texto), ' ',
      el('span', 'leyenda-numero', contar(clave))
    );
    leyenda.appendChild(item);
  });

  // ===== MAPA =====
  const mapa = document.getElementById('mapa');
  const lineas = document.getElementById('lineas');
  const tarjetas = new Map();
  const columnas = [];

  porId.forEach(m => {
    const n = nivel(m.id);
    if (!columnas[n]) columnas[n] = [];
    columnas[n].push(m);
  });

  columnas.forEach((materias, i) => {
    const columna = el('div', 'nivel');
    columna.appendChild(el('h3', 'nivel-titulo', `Nivel ${i + 1}`));
    const lista = el('div', 'nivel-materias');

    materias.forEach(m => {
      const tarjeta = el('button', `materia estado-${m.estado}`);
      tarjeta.type = 'button';
      tarjeta.setAttribute('aria-pressed', 'false');
      tarjeta.appendChild(el('span', 'materia-nombre', m.nombre));
      tarjeta.appendChild(el('span', 'materia-estado', `${ESTADOS[m.estado].icono} ${ESTADOS[m.estado].texto}`));
      tarjeta.appendChild(el('span', 'materia-relacion'));
      tarjeta.addEventListener('click', () => seleccionar(seleccionada === m.id ? null : m.id));
      tarjetas.set(m.id, tarjeta);
      lista.appendChild(tarjeta);
    });

    columna.appendChild(lista);
    mapa.appendChild(columna);
  });

  // ===== CELULAR: un nivel por pantalla =====
  const celular = window.matchMedia('(max-width: 768px)');
  const mapaScroll = document.getElementById('mapa-scroll');
  const nivelesDom = [...mapa.querySelectorAll('.nivel')];

  const tabs = columnas.map((materias, i) => {
    const tab = el('button', 'nivel-tab', i + 1);
    tab.type = 'button';
    tab.setAttribute('aria-label', `Nivel ${i + 1}`);
    tab.classList.toggle('tiene-disponible', materias.some(m => m.estado === 'disponible'));
    tab.appendChild(el('span', 'puntos'));
    tab.addEventListener('click', () => irAlNivel(i, 'smooth'));
    document.getElementById('niveles-tabs').appendChild(tab);
    return tab;
  });

  function irAlNivel(i, behavior) {
    mapaScroll.scrollTo({ left: nivelesDom[i].offsetLeft, behavior });
  }

  function marcarNivelVisible() {
    const paso = nivelesDom[1].offsetLeft - nivelesDom[0].offsetLeft;
    const alFinal = mapaScroll.scrollLeft >= mapaScroll.scrollWidth - mapaScroll.clientWidth - 4;
    const visible = alFinal ? tabs.length - 1 : Math.round(mapaScroll.scrollLeft / paso);
    tabs.forEach((tab, i) => tab.setAttribute('aria-current', String(i === visible)));
  }

  // Arranca en el nivel con más materias disponibles
  function nivelInicial() {
    const disponibles = columnas.map(c => c.filter(m => m.estado === 'disponible').length);
    return disponibles.indexOf(Math.max(...disponibles));
  }

  function prepararCelular() {
    if (!celular.matches) return;
    irAlNivel(nivelInicial(), 'instant');
    marcarNivelVisible();
  }

  mapaScroll.addEventListener('scroll', () => { if (celular.matches) marcarNivelVisible(); }, { passive: true });
  celular.addEventListener('change', prepararCelular);
  prepararCelular();

  // ===== SELECCIÓN =====
  const panel = document.getElementById('panel');
  const panelTitulo = document.getElementById('panel-titulo');
  const panelEstado = document.getElementById('panel-estado');
  const panelNecesita = document.getElementById('panel-necesita');
  const panelDesbloquea = document.getElementById('panel-desbloquea');
  const panelRendir = document.getElementById('panel-rendir');
  let seleccionada = null;

  function itemCorrelativa(id, detalle, cumplida) {
    const item = el('li');
    const boton = el('button', 'enlace-materia', porId.get(id).nombre);
    boton.type = 'button';
    boton.addEventListener('click', () => {
      seleccionar(id);
      mostrar(id);
    });
    if (cumplida !== undefined) item.appendChild(el('span', 'marca', cumplida ? '✔' : '✖'));
    item.appendChild(boton);
    item.appendChild(el('span', 'detalle', detalle));
    item.appendChild(el('span', 'detalle solo-celular', `· nivel ${nivel(id) + 1}`));
    return item;
  }

  function llenarPanel(m) {
    panelTitulo.textContent = m.nombre;
    panelEstado.textContent = `${ESTADOS[m.estado].icono} ${ESTADOS[m.estado].texto}`;
    panelEstado.className = `panel-estado estado-${m.estado}`;

    panelNecesita.replaceChildren(...m.necesita.map(c => itemCorrelativa(
      c.id,
      c.exigeAprobada ? 'aprobada' : 'al menos regular',
      c.exigeAprobada ? estaAprobada(c.id) : estaCursada(c.id)
    )));
    if (!m.necesita.length) panelNecesita.appendChild(el('li', 'detalle', 'No tiene correlativas.'));

    panelDesbloquea.replaceChildren(...m.desbloquea.map(c => itemCorrelativa(
      c.id,
      c.exigeAprobada ? 'te la pide aprobada' : 'te alcanza con regular'
    )));
    if (!m.desbloquea.length) panelDesbloquea.appendChild(el('li', 'detalle', 'Ninguna materia depende de esta.'));

    const faltanRendir = m.necesita.filter(c => !estaAprobada(c.id)).map(c => porId.get(c.id).nombre);
    if (m.estado === 'aprobada' || !m.necesita.length) panelRendir.textContent = '';
    else if (faltanRendir.length) panelRendir.textContent = `Para rendirla te falta aprobar: ${faltanRendir.join(', ')}.`;
    else panelRendir.textContent = 'Ya tenés aprobado todo lo necesario para rendirla.';
  }

  function seleccionar(id) {
    seleccionada = id;
    const m = id === null ? null : porId.get(id);
    mapa.classList.toggle('con-seleccion', m !== null);

    tarjetas.forEach((tarjeta, otroId) => {
      const esNecesaria = m !== null && m.necesita.some(c => c.id === otroId);
      const esDesbloqueada = m !== null && m.desbloquea.some(c => c.id === otroId);
      tarjeta.classList.toggle('seleccionada', otroId === id);
      tarjeta.classList.toggle('necesaria', esNecesaria);
      tarjeta.classList.toggle('desbloqueada', esDesbloqueada);
      tarjeta.setAttribute('aria-pressed', String(otroId === id));
      tarjeta.querySelector('.materia-relacion').textContent =
        esNecesaria ? '← la necesita' : esDesbloqueada ? 'desbloquea →' : '';
    });

    // En el celular, los puntos de cada nivel avisan dónde están las materias relacionadas
    tabs.forEach((tab, i) => {
      const tiene = lista => m !== null && lista.some(c => nivel(c.id) === i);
      tab.classList.toggle('tiene-necesaria', m !== null && tiene(m.necesita));
      tab.classList.toggle('tiene-desbloqueada', m !== null && tiene(m.desbloquea));
    });
    document.getElementById('niveles-tabs').classList.toggle('con-seleccion', m !== null);

    panel.hidden = m === null;
    if (m) {
      llenarPanel(m);
      panel.scrollTop = 0;
    }
    document.body.style.paddingBottom = m ? `${panel.offsetHeight}px` : '';
    dibujarLineas();
    if (m) destapar(tarjetas.get(id));
  }

  // Lleva a la vista una materia elegida desde el panel
  function mostrar(id) {
    const tarjeta = tarjetas.get(id);
    if (!celular.matches) {
      tarjeta.scrollIntoView({ block: 'center', inline: 'center', behavior: 'smooth' });
      return;
    }
    irAlNivel(nivel(id), 'smooth');
    const rect = tarjeta.getBoundingClientRect();
    const centroLibre = panel.getBoundingClientRect().top / 2;
    window.scrollBy({ top: rect.top + rect.height / 2 - centroLibre, behavior: 'smooth' });
  }

  // Si el panel de abajo tapa la materia que se tocó, corre la página
  function destapar(tarjeta) {
    const sobra = tarjeta.getBoundingClientRect().bottom - panel.getBoundingClientRect().top + 12;
    if (sobra > 0) window.scrollBy({ top: sobra, behavior: 'smooth' });
  }

  // Líneas entre la materia elegida y sus correlativas (solo en pantallas anchas)
  function dibujarLineas() {
    lineas.replaceChildren();
    if (seleccionada === null) return;

    const base = mapa.getBoundingClientRect();
    const trazar = (desde, hasta, clase) => {
      const a = tarjetas.get(desde).getBoundingClientRect();
      const b = tarjetas.get(hasta).getBoundingClientRect();
      const x1 = a.right - base.left;
      const y1 = a.top + a.height / 2 - base.top;
      const x2 = b.left - base.left;
      const y2 = b.top + b.height / 2 - base.top;
      const medio = (x1 + x2) / 2;
      const linea = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      linea.setAttribute('d', `M ${x1} ${y1} C ${medio} ${y1}, ${medio} ${y2}, ${x2} ${y2}`);
      linea.setAttribute('class', clase);
      lineas.appendChild(linea);
    };

    const m = porId.get(seleccionada);
    m.necesita.forEach(c => trazar(c.id, m.id, `linea necesaria${c.exigeAprobada ? '' : ' punteada'}`));
    m.desbloquea.forEach(c => trazar(m.id, c.id, `linea desbloqueada${c.exigeAprobada ? '' : ' punteada'}`));
  }

  document.getElementById('panel-cerrar').addEventListener('click', () => seleccionar(null));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && seleccionada !== null) seleccionar(null);
  });
  mapa.addEventListener('click', e => {
    if (!e.target.closest('.materia')) seleccionar(null);
  });
  new ResizeObserver(dibujarLineas).observe(mapa);
})();
