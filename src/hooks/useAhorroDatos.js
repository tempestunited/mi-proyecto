import { useCallback, useEffect, useState } from 'react';

// Puerto de script.js (núcleo) + ahorro.js, sin el DOM manual: aplica/retira la
// clase 'ahorro-datos' en <html> (el CSS vive en index.css) y expone el estado.
const CSS_ID = 'ahorroEstilos';
const CSS = `
html.ahorro-datos:not(.ahorro-ver) .hero{background:linear-gradient(135deg,#1a0030,#050014)!important}
html.ahorro-datos:not(.ahorro-ver) .card-noticia__img{background-image:none!important;background-color:#1a0030!important}
html.ahorro-datos *,html.ahorro-datos *::before,html.ahorro-datos *::after{animation-duration:.001s!important;animation-delay:0s!important;animation-iteration-count:1!important;transition:none!important;scroll-behavior:auto!important;box-shadow:none!important;text-shadow:none!important}
html.ahorro-datos .ticker-texto{animation:none!important;transform:none!important;white-space:normal!important}
html.ahorro-datos .fp-aurora::before,html.ahorro-datos .fp-neon::before{animation:none!important}
html.ahorro-datos #fondoPersonal canvas,html.ahorro-datos #fondoPersonal video{display:none!important}
html.ahorro-datos .navbar-gamer,html.ahorro-datos .modal-overlay{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
`;

function aplicarClase(on) {
  document.documentElement.classList.toggle('ahorro-datos', !!on);
  if (on && !document.getElementById(CSS_ID)) {
    const st = document.createElement('style');
    st.id = CSS_ID;
    st.textContent = CSS;
    document.head.appendChild(st);
  }
}

const tamano = (n) => (n >= 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.round(n / 1024) + ' KB');

export function pesoPagina() {
  let total = 0;
  for (const r of performance.getEntriesByType('resource')) total += r.transferSize || r.encodedBodySize || 0;
  const nav = performance.getEntriesByType('navigation')[0];
  if (nav) total += nav.transferSize || nav.encodedBodySize || 0;
  return total;
}

export function textoConexion() {
  const c = navigator.connection;
  if (!c) return '';
  const tipo = c.effectiveType ? c.effectiveType.toUpperCase().replace('SLOW-2G', '2G muy lenta') : '';
  return [tipo, c.downlink ? '~' + c.downlink + ' Mb/s' : '', c.saveData ? 'ahorro de datos del navegador activo' : ''].filter(Boolean).join(' · ');
}
export { tamano };

export default function useAhorroDatos() {
  const [activo, setActivo] = useState(() => {
    try {
      return localStorage.getItem('guarida.ahorro') === '1';
    } catch {
      return false;
    }
  });
  const [ver, setVer] = useState(false);

  useEffect(() => {
    aplicarClase(activo);
  }, [activo]);

  useEffect(() => {
    document.documentElement.classList.toggle('ahorro-ver', ver);
  }, [ver]);

  const aplicar = useCallback((si) => {
    setActivo(si);
    try {
      localStorage.setItem('guarida.ahorro', si ? '1' : '0');
    } catch {
      /* sin almacenamiento */
    }
  }, []);

  const toggleVer = useCallback(() => setVer((v) => !v), []);

  return { activo, aplicar, ver, toggleVer };
}
