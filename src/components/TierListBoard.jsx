import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import useContenido from '../hooks/useContenido';

const TIERS = [
  ['S', '#ff0033'],
  ['A', '#ff9a00'],
  ['B', '#ffd400'],
  ['C', '#2fd17a'],
  ['D', '#00a8ff'],
  ['E', '#b266ff'],
];
const SUBS = [
  ['+', '+'],
  ['=', '·'],
  ['-', '−'],
];
const SUBARMAS = {
  baston: 'Bastones y grimorios',
  espada: 'Espadas',
  daga: 'Dagas y shurikens',
  hacha: 'Hachas',
  lanza: 'Lanzas',
  martillo: 'Martillos y mazas',
};

const DEMO_FILAS = [
  ['Ejemplo 1', 'S', '=', 'armadura'],
  ['Ejemplo 2', 'S', '+', 'armadura'],
  ['Ejemplo 3', 'A', '=', 'armadura'],
  ['Ejemplo 4', 'A', '-', 'armadura'],
  ['Ejemplo 5', 'B', '=', 'armadura'],
  ['Ejemplo 6', 'C', '=', 'armadura'],
  ['Ejemplo 7', 'D', '=', 'armadura'],
].map(([titulo, tier, subtier, categoria], i) => ({
  id: 'd' + i,
  titulo,
  tier,
  subtier,
  categoria,
  texto: 'Así se vería la descripción de esta ficha.',
}));

function colorDe(t) {
  return (TIERS.find((x) => x[0] === t) || [0, '#888'])[1];
}
function norm(t) {
  return String(t || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .trim()
    .replace(/s$/, '');
}

function Ficha({ r, apagada, onAbrir }) {
  const img = /^https:\/\//.test(r.imagen_url || '') ? r.imagen_url : '';
  return (
    <button
      className={'ficha' + (apagada ? ' apagada' : '')}
      style={{ '--c': colorDe(r.tier) }}
      title={r.titulo}
      aria-label={r.titulo}
      onClick={() => onAbrir(r)}
    >
      {img ? <img src={img} alt="" loading="lazy" /> : <span className="ini">{r.titulo.charAt(0).toUpperCase()}</span>}
    </button>
  );
}

function DetalleModal({ r, onClose }) {
  if (!r) return null;
  const sub = r.subtier === '=' ? '' : r.subtier === '-' ? '−' : '+';
  const img = /^https:\/\//.test(r.imagen_url || '') ? r.imagen_url : '';
  return (
    <div className="modal-overlay abierto" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-caja det" style={{ maxWidth: 480, '--c': colorDe(r.tier) }}>
        <button type="button" className="modal-cerrar" onClick={onClose} aria-label="Cerrar">
          <i className="fa-solid fa-xmark" />
        </button>
        <div className="det-cab">
          <div className="det-img">{img ? <img src={img} alt="" /> : null}</div>
          <div>
            <h3 className="modal-titulo" style={{ marginBottom: 6 }}>
              {r.titulo}
            </h3>
            <span className="det-tier">
              TIER {r.tier}
              {sub}
            </span>
            <span style={{ color: '#999', fontSize: 12 }}>
              {r.categoriaLabel}
              {SUBARMAS[r.subtipo] ? ' · ' + SUBARMAS[r.subtipo] : ''}
            </span>
          </div>
        </div>
        {r.texto ? <p>{r.texto}</p> : <p style={{ color: '#777' }}>Sin descripción todavía.</p>}
      </div>
    </div>
  );
}

export default function TierListBoard({ seccion, tipos, tituloA, rutaA, tituloB, rutaB, activa }) {
  const { filas: filasDB, hayContenido } = useContenido(seccion);
  const filas = hayContenido ? filasDB : DEMO_FILAS;
  const [tipo, setTipo] = useState(tipos[0].clave);
  const [sub, setSub] = useState('baston');
  const [q, setQ] = useState('');
  const [detalle, setDetalle] = useState(null);

  const tipoLabel = tipos.find((t) => t.clave === tipo)?.etiqueta || tipo;
  const query = q.trim().toLowerCase();

  const visibles = useMemo(
    () => filas.filter((r) => norm(r.categoria) === tipo && (tipo !== 'arma' || r.subtipo === sub)),
    [filas, tipo, sub]
  );

  const ultima = useMemo(() => {
    const fechas = filas.map((r) => r.actualizado_en).filter(Boolean).sort();
    return fechas.length ? new Date(fechas[fechas.length - 1]).toLocaleDateString('es', { dateStyle: 'long' }) : '';
  }, [filas]);

  return (
    <main className="tl">
      {!hayContenido ? (
        <div className="aviso-t">Modo demostración: son datos de ejemplo. Conecta Supabase para ver la tier list real.</div>
      ) : null}

      <div className="filtros" style={{ marginBottom: 14 }}>
        <Link className={'filtro-btn' + (activa === 'a' ? ' active' : '')} to={rutaA} style={{ textDecoration: 'none' }}>
          {tituloA}
        </Link>
        <Link className={'filtro-btn' + (activa === 'b' ? ' active' : '')} to={rutaB} style={{ textDecoration: 'none' }}>
          {tituloB}
        </Link>
      </div>

      <div className="tl-barra">
        <div className="filtros">
          {tipos.map((t) => (
            <button key={t.clave} className={'filtro-btn' + (t.clave === tipo ? ' active' : '')} onClick={() => setTipo(t.clave)}>
              <i className={`fa-solid ${t.icono}`} /> {t.etiqueta}
            </button>
          ))}
        </div>
        <input type="search" placeholder="Buscar" aria-label="Buscar en la tier list" value={q} onChange={(e) => setQ(e.target.value)} />
        {ultima ? <span className="tl-fecha">Última actualización: {ultima}</span> : null}
      </div>

      {tipo === 'arma' ? (
        <div className="filtros" style={{ margin: '0 0 16px' }}>
          {Object.entries(SUBARMAS).map(([clave, etiqueta]) => (
            <button key={clave} className={'filtro-btn' + (clave === sub ? ' active' : '')} onClick={() => setSub(clave)}>
              {etiqueta}
            </button>
          ))}
        </div>
      ) : null}

      <div>
        {TIERS.map(([letra, color], i) => {
          const filasLetra = SUBS.map(([clave, etiqueta]) => {
            const items = visibles.filter((r) => r.tier === letra && (r.subtier || '=') === clave);
            if (!items.length) return null;
            return (
              <div className="sub" key={clave}>
                <div className="sub-lab">{etiqueta}</div>
                <div className="sub-items">
                  {items.map((r) => (
                    <Ficha
                      key={r.id}
                      r={r}
                      apagada={!!(query && !r.titulo.toLowerCase().includes(query))}
                      onAbrir={(it) => setDetalle({ ...it, categoriaLabel: tipoLabel })}
                    />
                  ))}
                </div>
              </div>
            );
          }).filter(Boolean);
          return (
            <div className="tier" key={letra} style={{ '--c': color, '--i': i }}>
              <div className="tier-letra">{letra}</div>
              <div>
                {filasLetra.length ? (
                  filasLetra
                ) : (
                  <div className="sub">
                    <div className="sub-lab" />
                    <div className="sub-items">
                      <span className="vacio-t">—</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <section className="guia">
        <div className="panel-gamer">
          <span className="seccion-eyebrow">CÓMO SE LEE</span>
          <p>
            S es lo más fuerte y E lo más flojo. Dentro de cada letra, + va por encima de · y · por encima de −. Toca una ficha
            para ver su descripción.
          </p>
        </div>
        <div className="panel-gamer">
          <span className="seccion-eyebrow">PESTAÑAS</span>
          <p>Cada pestaña es su propia tier list. La actualizan los admins según la experiencia de la comunidad; no es una regla absoluta.</p>
        </div>
      </section>

      <DetalleModal r={detalle} onClose={() => setDetalle(null)} />
    </main>
  );
}
