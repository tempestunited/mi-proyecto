import { useMemo, useState } from 'react';
import useRankingOficial from '../hooks/useRankingOficial';

const PAGE = 10;

function Cambio({ c }) {
  if (c > 0) return <span className="sube">▲ {c}</span>;
  if (c < 0) return <span className="baja">▼ {-c}</span>;
  return <span>■ 0</span>;
}

function Combo({ r }) {
  const imgs = [1, 2, 3]
    .map((n) => r['o' + n + '_img'])
    .filter((src) => /^https:\/\//.test(src || ''));
  if (!imgs.length && !r.clase) return null;
  return (
    <span className="combo">
      {imgs.map((src, i) => (
        <img key={i} src={src} alt="" loading="lazy" />
      ))}
      {r.clase ? <span className="clase">{r.clase}</span> : null}
    </span>
  );
}

function Podio({ ranked, onVerPerfil }) {
  const slots = [
    [1, 'pod p2 plata'],
    [0, 'pod p1 oro'],
    [2, 'pod p3 bronce'],
  ];
  return (
    <div className="podio">
      {slots.map(([i, cls]) => {
        const r = ranked[i];
        if (!r) {
          return (
            <div className={cls + ' libre'} key={i}>
              <div className="pos">{i + 1}.º</div>
              <div className="quien">Libre</div>
            </div>
          );
        }
        return (
          <div className={cls} key={r.id || i}>
            <div className="pos">
              {i === 0 ? <i className="fa-solid fa-crown" /> : null} {i + 1}.º
            </div>
            <div className="quien">
              <button className="nombre-link" onClick={() => onVerPerfil(r)}>
                {r.nombre}
              </button>
            </div>
            <Combo r={r} />
            <div className="num">{r.elo}</div>
            <div className="sub">
              {r.victorias}V - {r.derrotas}D · <Cambio c={r.cambio_90d} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Fila({ r, i, min, max, onVerPerfil }) {
  const w = Math.round(8 + (92 * (r.elo - min)) / Math.max(1, max - min));
  return (
    <li className="tend-item" style={{ '--i': i }}>
      <div className="tend-info">
        <span className="tend-rank">#{r.rank}</span>
        <button className="nombre-link tend-nombre" onClick={() => onVerPerfil(r)}>
          {r.nombre}
        </button>
        <Combo r={r} />
        <span className="tend-pct">{r.elo}</span>
      </div>
      <div className="tend-barra-fondo">
        <div className="tend-barra" style={{ width: w + '%' }} />
      </div>
      <div className="rk-sub">
        <span>
          {r.victorias}V - {r.derrotas}D ({r.porcentaje}%)
        </span>
        <span>
          Últimos 90 días: <Cambio c={r.cambio_90d} />
        </span>
      </div>
    </li>
  );
}

function PerfilModal({ r, onClose }) {
  if (!r) return null;
  const totalDuelos = r.victorias + r.derrotas;
  const winrate = totalDuelos > 0 ? Math.round((100 * r.victorias) / totalDuelos) : 0;
  return (
    <div className="perfil-overlay abierto" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="perfil-modal">
        <button className="perfil-modal-cerrar" onClick={onClose}>
          <i className="fa-solid fa-xmark" />
        </button>
        <div className="perfil-modal-avatar">{r.nombre.charAt(0).toUpperCase()}</div>
        <span className="perfil-modal-eyebrow">PERFIL DEL JUGADOR</span>
        <div className="perfil-modal-nombre">{r.nombre}</div>
        <Combo r={r} />
        <div className="perfil-modal-stats">
          <div className="perfil-modal-stat">
            <b>{r.elo}</b>
            <span>Elo</span>
          </div>
          <div className="perfil-modal-stat">
            <b>{r.victorias}</b>
            <span>Victorias</span>
          </div>
          <div className="perfil-modal-stat">
            <b>{r.derrotas}</b>
            <span>Derrotas</span>
          </div>
        </div>
        <ul className="perfil-modal-info">
          <li>
            <i className="fa-solid fa-percent" /> Winrate:{' '}
            <b style={{ color: winrate >= 50 ? '#00cc44' : 'var(--rojo)', marginLeft: 4 }}>{winrate}%</b>
          </li>
          <li>
            <i className="fa-solid fa-gamepad" /> Total de duelos: <b style={{ marginLeft: 4 }}>{totalDuelos}</b>
          </li>
          <li>
            <i className="fa-solid fa-arrow-trend-up" /> Cambio últimos 90 días: <Cambio c={r.cambio_90d} />
          </li>
          <li>
            <i className="fa-solid fa-ranking-star" /> Posición en el ranking:{' '}
            <b style={{ color: 'var(--cian)', marginLeft: 4 }}>#{r.rank}</b>
          </li>
        </ul>
      </div>
    </div>
  );
}

export default function RankingBoard({ tabla, eyebrow, titulo, tituloSpan, descripcion }) {
  const { filas, demo } = useRankingOficial(tabla);
  const [q, setQ] = useState('');
  const [shown, setShown] = useState(PAGE);
  const [perfil, setPerfil] = useState(null);

  const ranked = useMemo(() => filas.map((r, i) => ({ ...r, rank: i + 1 })), [filas]);
  const elos = ranked.map((r) => r.elo);
  const min = Math.min(...elos, 1000);
  const max = Math.max(...elos, 1000);
  const query = q.trim().toLowerCase();
  const pool = query ? ranked.filter((r) => r.nombre.toLowerCase().includes(query)) : ranked.slice(3);
  const visibles = pool.slice(0, shown);

  return (
    <>
      <div className="page-hero">
        <span className="seccion-eyebrow">
          <i className="fa-solid fa-trophy" /> {eyebrow}
        </span>
        <h2>
          {titulo} <span>{tituloSpan}</span>
        </h2>
        <p>{descripcion}</p>
      </div>

      <section className="seccion" style={{ paddingBottom: 24 }}>
        {demo ? (
          <div className="rk-aviso">
            Modo demostración: los datos son de ejemplo. Conecta Supabase para ver el ranking real.
          </div>
        ) : null}
        {!query ? <Podio ranked={ranked} onVerPerfil={setPerfil} /> : null}
      </section>

      <div className="rk-layout">
        <div className="panel-gamer">
          <span className="seccion-eyebrow">CLASIFICACIÓN</span>
          <h2 className="seccion-titulo" style={{ marginBottom: 24 }}>
            Mejores <span>jugadores</span>
          </h2>
          <div className="rk-tools">
            <input
              type="search"
              placeholder="Buscar jugador"
              aria-label="Buscar jugador"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setShown(PAGE);
              }}
            />
          </div>
          <ol className="rk-list">
            {visibles.length ? (
              visibles.map((r, i) => <Fila key={r.id || r.rank} r={r} i={i} min={min} max={max} onVerPerfil={setPerfil} />)
            ) : (
              <li className="rk-vacio">
                {query
                  ? 'Ningún jugador coincide con esa búsqueda.'
                  : 'Todavía no hay más jugadores en el ranking oficial. Se necesitan al menos 3 duelos registrados.'}
              </li>
            )}
          </ol>
          {pool.length > shown ? (
            <button className="btn-gamer rk-mas" onClick={() => setShown((s) => s + PAGE)}>
              Ver más jugadores
            </button>
          ) : null}
        </div>

        <div className="panel-gamer">
          <span className="seccion-eyebrow">CÓMO FUNCIONA</span>
          <h2 className="seccion-titulo" style={{ marginBottom: 24 }}>
            Sistema <span>Elo</span>
          </h2>
          <ul className="rk-nota" style={{ listStyle: 'none', display: 'grid', gap: 12, fontSize: 13, color: '#bbb', margin: 0 }}>
            <li>
              <i className="fa-solid fa-hand-fist" /> Solo cuentan los duelos oficiales que registran los admins.
            </li>
            <li>
              <i className="fa-solid fa-scale-balanced" /> Ganarle a alguien mejor que tú da más puntos; perder contra alguien más
              débil quita más.
            </li>
            <li>
              <i className="fa-solid fa-flag-checkered" /> Todos empiezan con 1000. Para aparecer necesitas al menos 3 duelos y
              haber jugado en los últimos 90 días.
            </li>
            <li>
              <i className="fa-solid fa-arrow-trend-up" /> ▲ y ▼ muestran cuánto cambió tu Elo en los últimos 90 días.
            </li>
            <li>
              <i className="fa-solid fa-user" /> Presiona el nombre de cualquier jugador para ver su perfil y estadísticas.
            </li>
            <li>
              <i className="fa-solid fa-clipboard-check" /> Los duelos anulados no cuentan, y cada duelo queda guardado con el
              admin que lo registró.
            </li>
          </ul>
        </div>
      </div>

      <PerfilModal r={perfil} onClose={() => setPerfil(null)} />
    </>
  );
}
