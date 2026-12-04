import { useEffect, useRef, useState } from 'react';
import useAhorroDatos, { pesoPagina, tamano, textoConexion } from '../hooks/useAhorroDatos';

// Puerto de ahorro.js: botón flotante "hoja" + panel con el interruptor.
export default function AhorroDatosBoton() {
  const { activo, aplicar, ver, toggleVer } = useAhorroDatos();
  const [abierto, setAbierto] = useState(false);
  const [dato, setDato] = useState('');
  const [avisoVisible, setAvisoVisible] = useState(false);
  const panelRef = useRef(null);
  const botonRef = useRef(null);

  useEffect(() => {
    function fuera(e) {
      if (abierto && panelRef.current && !panelRef.current.contains(e.target) && !botonRef.current.contains(e.target)) {
        setAbierto(false);
      }
    }
    document.addEventListener('click', fuera);
    return () => document.removeEventListener('click', fuera);
  }, [abierto]);

  useEffect(() => {
    const actualizar = () => {
      const kb = pesoPagina();
      const con = textoConexion();
      setDato((kb ? 'Esta página descargó ~' + tamano(kb) + ' (archivos del sitio). ' : '') + (con ? 'Conexión: ' + con + '.' : ''));
    };
    actualizar();
    const t = setTimeout(actualizar, 500);
    return () => clearTimeout(t);
  }, [abierto]);

  // Sugerencia automática si la conexión parece lenta (una vez por sesión)
  useEffect(() => {
    const c = navigator.connection;
    if (!c || activo) return;
    try {
      if (sessionStorage.getItem('guarida.ahorro.visto')) return;
    } catch {
      /* sin almacenamiento */
    }
    if (!(c.saveData || ['slow-2g', '2g', '3g'].includes(c.effectiveType))) return;
    try {
      sessionStorage.setItem('guarida.ahorro.visto', '1');
    } catch {
      /* nada */
    }
    setAvisoVisible(true);
  }, [activo]);

  return (
    <>
      <button
        ref={botonRef}
        className={`ad-boton${activo ? ' on' : ''}`}
        type="button"
        aria-label="Ahorro de datos"
        aria-expanded={abierto}
        onClick={() => setAbierto((v) => !v)}
      >
        <i className="fa-solid fa-leaf" />
        <span className="ad-punto" />
      </button>

      <div className="ad-panel" hidden={!abierto} ref={panelRef} role="dialog" aria-label="Ahorro de datos">
        <div className="ad-cab">
          <span>Ahorro de datos</span>
          <button
            className="ad-sw"
            type="button"
            role="switch"
            aria-checked={activo}
            aria-label="Activar ahorro de datos"
            onClick={() => aplicar(!activo)}
          >
            <span />
          </button>
        </div>
        <p className="ad-nota">Pensado para quien tiene pocos megas o internet lento. Al activarlo:</p>
        <ul className="ad-lista">
          <li>No descarga las imágenes grandes de las tarjetas ni el fondo del inicio.</li>
          <li>Apaga animaciones y efectos.</li>
          <li>Las fotos pequeñas se cargan solo cuando llegas a verlas.</li>
          <li>Se recuerda en este dispositivo.</li>
        </ul>
        {activo && (
          <button className="ad-btn" type="button" onClick={toggleVer}>
            {ver ? 'Volver a ocultar las imágenes' : 'Ver las imágenes de esta página'}
          </button>
        )}
        <p className="ad-dato">{dato}</p>
      </div>

      {avisoVisible && (
        <div className="ad-aviso" role="alert">
          <span>Tu conexión parece lenta. ¿Activar el ahorro de datos?</span>
          <button className="ad-btn" type="button" onClick={() => { aplicar(true); setAvisoVisible(false); }}>
            Activar
          </button>
          <button className="ad-btn" type="button" onClick={() => setAvisoVisible(false)}>
            No, gracias
          </button>
        </div>
      )}

      {/* Estilos propios del widget (antes vivían en ahorro.js) */}
      <style>{`
.ad-boton { position: fixed; right: 76px; bottom: 14px; z-index: 880; width: 52px; height: 52px; border-radius: 50%; border: 1px solid var(--borde); background: var(--panel); color: #fff; font-size: 20px; cursor: pointer; box-shadow: 0 0 18px rgba(0,204,68,0.22); }
.ad-boton:hover, .ad-boton:focus-visible { outline: none; box-shadow: 0 0 26px rgba(0,204,68,0.55); }
.ad-boton.on { color: #00cc44; border-color: #00cc44; box-shadow: 0 0 18px rgba(0,204,68,0.55); }
.ad-punto { position: absolute; top: 8px; right: 8px; width: 9px; height: 9px; border-radius: 50%; background: #00cc44; display: none; }
.ad-boton.on .ad-punto { display: block; }
.ad-panel { position: fixed; right: 14px; bottom: 78px; z-index: 890; width: min(340px, calc(100vw - 28px)); padding: 14px; background: var(--panel); border: 1px solid var(--borde); border-radius: 16px; box-shadow: 0 10px 40px rgba(0,0,0,0.6); font-size: 13px; }
.ad-panel[hidden] { display: none; }
.ad-cab { display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px; font: 700 13px "Orbitron", sans-serif; }
.ad-sw { position: relative; width: 50px; height: 28px; padding: 0; border-radius: 14px; border: 1px solid var(--borde); background: #2a1a40; cursor: pointer; }
.ad-sw span { position: absolute; top: 3px; left: 3px; width: 20px; height: 20px; border-radius: 50%; background: #fff; transition: left 0.2s; }
.ad-sw[aria-checked="true"] { background: #00a838; }
.ad-sw[aria-checked="true"] span { left: 25px; }
.ad-nota, .ad-dato { color: #aaa; font-size: 12px; line-height: 1.5; }
.ad-lista { margin: 8px 0 10px 18px; color: #ddd; font-size: 12px; line-height: 1.55; }
.ad-btn { padding: 7px 14px; border-radius: 10px; border: 1px solid var(--borde); background: transparent; color: #fff; font: 700 12px "Montserrat", sans-serif; cursor: pointer; }
.ad-btn:hover { background: var(--rojo); }
.ad-dato { margin-top: 10px; }
.ad-aviso { position: fixed; left: 50%; bottom: 78px; transform: translateX(-50%); z-index: 900; display: flex; flex-wrap: wrap; gap: 10px; align-items: center; justify-content: center; width: max-content; max-width: min(520px, calc(100vw - 24px)); padding: 12px 16px; background: var(--panel); border: 1px solid #00cc44; border-radius: 14px; box-shadow: 0 0 20px rgba(0,204,68,0.3); font-size: 13px; }
      `}</style>
    </>
  );
}
