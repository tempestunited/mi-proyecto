import { useRef, useState } from 'react';
import usePersonalizar from '../hooks/usePersonalizar';
import { useAuth } from '../context/AuthContext';

const COLORES = ['#7a1fa2', '#c0392b', '#1565c0', '#00897b', '#ef6c00', '#8e24aa'];

// Puerto de personalizar.js: panel flotante con fondo / música / avatar.
export default function PersonalizarPanel() {
  const { user } = useAuth();
  const {
    fondo,
    archivoFondoUrl,
    archivoFondoTipo,
    aplicarFondo,
    subirFondo,
    listaMusica,
    pistaActual,
    reproduciendo,
    aleatorio,
    repetir,
    setAleatorio,
    setRepetir,
    agregarMusica,
    quitarMusica,
    siguientePista,
    anteriorPista,
    alternarReproduccion,
    onFinPista,
    audioRef,
    subirAvatar,
  } = usePersonalizar();

  const [abierto, setAbierto] = useState(false);
  const [tab, setTab] = useState('fondo');
  const inputFondo = useRef(null);
  const inputMusica = useRef(null);
  const inputAvatar = useRef(null);

  return (
    <>
      {/* Capa de fondo personalizado (imagen/video propio) */}
      <div id="fondoPersonal" aria-hidden="true">
        {fondo.modo === 'custom' && archivoFondoUrl && archivoFondoTipo === 'image' && (
          <img src={archivoFondoUrl} alt="" className="fp-img" />
        )}
        {fondo.modo === 'custom' && archivoFondoUrl && archivoFondoTipo === 'video' && (
          <video src={archivoFondoUrl} className="fp-img" autoPlay loop muted playsInline />
        )}
        {fondo.modo === 'aurora' && <div className="fp-aurora" style={{ '--fp-color': fondo.color }} />}
        {fondo.modo === 'neon' && <div className="fp-neon" style={{ '--fp-color': fondo.color }} />}
        {fondo.modo === 'color' && <div className="fp-solido" style={{ background: fondo.color }} />}
      </div>

      <audio ref={audioRef} onEnded={onFinPista} hidden />

      <button
        className="pz-boton"
        type="button"
        aria-label="Personalizar"
        aria-expanded={abierto}
        onClick={() => setAbierto((v) => !v)}
      >
        <i className="fa-solid fa-palette" />
      </button>

      <div className="pz-panel" hidden={!abierto} role="dialog" aria-label="Personalizar">
        <div className="pz-tabs">
          <button className={tab === 'fondo' ? 'activo' : ''} type="button" onClick={() => setTab('fondo')}>
            Fondo
          </button>
          <button className={tab === 'musica' ? 'activo' : ''} type="button" onClick={() => setTab('musica')}>
            Música
          </button>
          {user && (
            <button className={tab === 'perfil' ? 'activo' : ''} type="button" onClick={() => setTab('perfil')}>
              Foto
            </button>
          )}
        </div>

        {tab === 'fondo' && (
          <div className="pz-cuerpo">
            <div className="pz-modos">
              {['aurora', 'neon', 'color'].map((m) => (
                <button
                  key={m}
                  className={fondo.modo === m ? 'activo' : ''}
                  type="button"
                  onClick={() => aplicarFondo({ modo: m, color: fondo.color })}
                >
                  {m === 'aurora' ? 'Aurora' : m === 'neon' ? 'Neón' : 'Color sólido'}
                </button>
              ))}
            </div>
            <div className="pz-colores">
              {COLORES.map((c) => (
                <button
                  key={c}
                  className="pz-color"
                  style={{ background: c }}
                  aria-label={'Color ' + c}
                  type="button"
                  onClick={() => aplicarFondo({ modo: fondo.modo === 'custom' ? 'aurora' : fondo.modo, color: c })}
                />
              ))}
            </div>
            <button className="pz-btn" type="button" onClick={() => inputFondo.current?.click()}>
              Subir imagen o video de fondo
            </button>
            <input
              ref={inputFondo}
              type="file"
              accept="image/*,video/*"
              hidden
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) subirFondo(f);
                e.target.value = '';
              }}
            />
          </div>
        )}

        {tab === 'musica' && (
          <div className="pz-cuerpo">
            <button className="pz-btn" type="button" onClick={() => inputMusica.current?.click()}>
              Agregar canciones
            </button>
            <input
              ref={inputMusica}
              type="file"
              accept="audio/*"
              multiple
              hidden
              onChange={(e) => {
                const fs = Array.from(e.target.files || []);
                if (fs.length) agregarMusica(fs);
                e.target.value = '';
              }}
            />
            {listaMusica.length === 0 ? (
              <p className="pz-nota">Aún no agregaste canciones en este dispositivo.</p>
            ) : (
              <>
                <ul className="pz-lista">
                  {listaMusica.map((m, i) => (
                    <li key={m.id} className={i === pistaActual % listaMusica.length ? 'activo' : ''}>
                      <span>{m.nombre}</span>
                      <button type="button" aria-label="Quitar" onClick={() => quitarMusica(m.id)}>
                        ✕
                      </button>
                    </li>
                  ))}
                </ul>
                <div className="pz-controles">
                  <button type="button" onClick={anteriorPista} aria-label="Anterior">
                    <i className="fa-solid fa-backward-step" />
                  </button>
                  <button type="button" onClick={alternarReproduccion} aria-label="Reproducir/Pausar">
                    <i className={`fa-solid fa-${reproduciendo ? 'pause' : 'play'}`} />
                  </button>
                  <button type="button" onClick={siguientePista} aria-label="Siguiente">
                    <i className="fa-solid fa-forward-step" />
                  </button>
                  <button
                    type="button"
                    className={aleatorio ? 'activo' : ''}
                    onClick={() => setAleatorio((v) => !v)}
                    aria-label="Aleatorio"
                  >
                    <i className="fa-solid fa-shuffle" />
                  </button>
                  <button
                    type="button"
                    className={repetir ? 'activo' : ''}
                    onClick={() => setRepetir((v) => !v)}
                    aria-label="Repetir"
                  >
                    <i className="fa-solid fa-repeat" />
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {tab === 'perfil' && user && (
          <div className="pz-cuerpo">
            <p className="pz-nota">Sube una foto cuadrada: se recorta y ajusta automáticamente.</p>
            <button className="pz-btn" type="button" onClick={() => inputAvatar.current?.click()}>
              Subir foto de perfil
            </button>
            <input
              ref={inputAvatar}
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) subirAvatar(f);
                e.target.value = '';
              }}
            />
          </div>
        )}
      </div>

      <style>{`
#fondoPersonal { position: fixed; inset: 0; z-index: -1; overflow: hidden; }
.fp-img { width: 100%; height: 100%; object-fit: cover; }
.fp-solido { width: 100%; height: 100%; }
.fp-aurora, .fp-neon { width: 100%; height: 100%; background: radial-gradient(circle at 30% 20%, var(--fp-color, #7a1fa2) 0%, transparent 55%), radial-gradient(circle at 80% 80%, var(--fp-color, #7a1fa2) 0%, transparent 60%), #050014; }
.fp-neon { filter: saturate(1.4) brightness(1.1); }
.pz-boton { position: fixed; right: 14px; bottom: 14px; z-index: 880; width: 52px; height: 52px; border-radius: 50%; border: 1px solid var(--borde); background: var(--panel); color: #fff; font-size: 20px; cursor: pointer; }
.pz-panel { position: fixed; right: 14px; bottom: 78px; z-index: 890; width: min(320px, calc(100vw - 28px)); max-height: 70vh; overflow: auto; padding: 14px; background: var(--panel); border: 1px solid var(--borde); border-radius: 16px; box-shadow: 0 10px 40px rgba(0,0,0,0.6); }
.pz-panel[hidden] { display: none; }
.pz-tabs { display: flex; gap: 6px; margin-bottom: 10px; }
.pz-tabs button { flex: 1; padding: 6px; border-radius: 8px; border: 1px solid var(--borde); background: transparent; color: #ccc; font: 700 12px "Montserrat", sans-serif; cursor: pointer; }
.pz-tabs button.activo { background: var(--rojo); color: #fff; }
.pz-modos { display: flex; gap: 6px; margin-bottom: 10px; flex-wrap: wrap; }
.pz-modos button { padding: 6px 10px; border-radius: 8px; border: 1px solid var(--borde); background: transparent; color: #ddd; font-size: 12px; cursor: pointer; }
.pz-modos button.activo { background: #00a838; border-color: #00a838; }
.pz-colores { display: flex; gap: 8px; margin-bottom: 10px; }
.pz-color { width: 26px; height: 26px; border-radius: 50%; border: 2px solid #fff3; cursor: pointer; }
.pz-btn { width: 100%; padding: 8px; border-radius: 10px; border: 1px solid var(--borde); background: transparent; color: #fff; font: 700 12px "Montserrat", sans-serif; cursor: pointer; margin-bottom: 8px; }
.pz-btn:hover { background: var(--rojo); }
.pz-nota { color: #aaa; font-size: 12px; margin-bottom: 8px; }
.pz-lista { list-style: none; margin: 0 0 10px; padding: 0; max-height: 140px; overflow: auto; }
.pz-lista li { display: flex; justify-content: space-between; gap: 6px; padding: 5px 6px; border-radius: 6px; font-size: 12px; color: #ddd; }
.pz-lista li.activo { background: rgba(255,255,255,0.08); color: #fff; }
.pz-lista li button { background: none; border: none; color: #888; cursor: pointer; }
.pz-controles { display: flex; gap: 8px; justify-content: center; }
.pz-controles button { width: 34px; height: 34px; border-radius: 8px; border: 1px solid var(--borde); background: transparent; color: #fff; cursor: pointer; }
.pz-controles button.activo { background: #00a838; border-color: #00a838; }
      `}</style>
    </>
  );
}
