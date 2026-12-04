import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import useTorneoEspecial from '../hooks/useTorneoEspecial';

function Bracket({ bracket, campeon, onDeclarar }) {
  if (!bracket.length) return <p className="admin-vacio">Todavía no se generó ningún bracket. Añade jugadores y presiona «Generar bracket».</p>;
  return (
    <div className="bracket-scroll">
      <div className="bracket-row">
        {bracket.map((ronda, rIdx) => (
          <div className="bracket-ronda" key={rIdx}>
            <h4>{ronda.nombre}</h4>
            {ronda.partidos.map((p, pIdx) => (
              <div className="bracket-par" key={pIdx}>
                <button
                  className={'bracket-slot' + (p.ganador === p.a ? ' ganador' : '') + (!p.b ? ' bye' : '')}
                  onClick={() => p.b && onDeclarar(rIdx, pIdx, p.a)}
                  disabled={!p.b}
                >
                  {p.a} {p.ganador === p.a ? '✔' : ''}
                </button>
                {p.b ? (
                  <button className={'bracket-slot' + (p.ganador === p.b ? ' ganador' : '')} onClick={() => onDeclarar(rIdx, pIdx, p.b)}>
                    {p.b} {p.ganador === p.b ? '✔' : ''}
                  </button>
                ) : (
                  <button className="bracket-slot bye" disabled>
                    (pasa directo)
                  </button>
                )}
              </div>
            ))}
          </div>
        ))}
        {campeon ? (
          <div className="bracket-campeon">
            <span style={{ color: 'var(--naranja)', fontWeight: 700, fontSize: 11 }}>🏆 CAMPEÓN</span>
            <div className="trofeo">🏆</div>
            <div style={{ fontFamily: '"Orbitron", sans-serif', fontWeight: 700 }}>{campeon}</div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

export default function TorneoEspecial() {
  const { user, rol, cargando } = useAuth();
  const t = useTorneoEspecial();
  const [nuevo, setNuevo] = useState('');

  if (cargando) {
    return (
      <main className="form-page">
        <p className="form-subtitulo">Cargando…</p>
      </main>
    );
  }

  if (!user || !rol) {
    return (
      <main className="form-page">
        <div className="form-caja">
          <h2 className="form-titulo">Acceso restringido</h2>
          <p className="form-subtitulo">Esta herramienta es solo para administradores.</p>
        </div>
      </main>
    );
  }

  return (
    <section className="seccion">
      <div className="page-hero">
        <span className="seccion-eyebrow">
          <i className="fa-solid fa-dice" /> EVENTO ESPECIAL
        </span>
        <h2>
          Panel de torneo <span>especial</span>
        </h2>
        <p>Herramienta local para sorteos (ruleta) y brackets de torneos especiales. Se guarda solo en este navegador.</p>
      </div>

      <div className="torneo-esp-grid">
        <div className="admin-panel">
          <h3>🎡 Ruleta de sorteo</h3>
          <div className={'ruleta-circulo' + (t.ruletaGirando ? ' girando' : '')}>
            <span>{t.ruletaGirando ? 'Girando…' : t.ruletaResultado || '¿Quién sigue?'}</span>
          </div>
          <button className="btn-gamer" style={{ display: 'block', margin: '0 auto' }} disabled={!t.jugadores.length || t.ruletaGirando} onClick={() => t.girarRuleta(t.jugadores)}>
            🎲 Girar ruleta
          </button>
        </div>

        <div className="admin-panel">
          <h3>⚙️ Configuración del torneo</h3>
          <p style={{ color: '#999', fontSize: 13, marginBottom: 10 }}>
            {t.jugadores.length} participante(s) · Formato: Eliminación directa
          </p>
          <div className="admin-form">
            <input placeholder="Nombre del participante" value={nuevo} onChange={(e) => setNuevo(e.target.value)} />
            <button
              className="btn-gamer"
              onClick={() => {
                t.agregarJugador(nuevo);
                setNuevo('');
              }}
            >
              Añadir
            </button>
          </div>
          <ul className="jugadores-lista">
            {t.jugadores.map((n) => (
              <li key={n}>
                {n}
                <button onClick={() => t.quitarJugador(n)} aria-label={`Quitar a ${n}`}>
                  ✕
                </button>
              </li>
            ))}
          </ul>
          <div className="admin-form">
            <button className="btn-gamer" onClick={t.generarBracket} disabled={t.jugadores.length < 2}>
              🔀 Generar bracket
            </button>
            <button className="btn-gamer" style={{ background: 'transparent', border: '1px solid var(--rojo)' }} onClick={t.reiniciar}>
              🔄 Reiniciar
            </button>
          </div>
        </div>
      </div>

      <div className="admin-panel">
        <h3>🏆 Bracket del torneo</h3>
        <Bracket bracket={t.bracket} campeon={t.campeon} onDeclarar={t.declararGanador} />
      </div>

      <div className="admin-panel">
        <h3>Historial</h3>
        {t.historial.length ? (
          <ul className="historial-lista">
            {t.historial.map((h, i) => (
              <li key={i}>
                {new Date(h.fecha).toLocaleString('es')} — {h.texto}
              </li>
            ))}
          </ul>
        ) : (
          <p className="admin-vacio">Sin actividad todavía.</p>
        )}
      </div>
    </section>
  );
}
