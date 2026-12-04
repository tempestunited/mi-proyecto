import useContenido from '../hooks/useContenido';
import useTorneoInscripcion from '../hooks/useTorneoInscripcion';

const DEMO = [
  {
    icono: 'fa-crosshairs',
    premio: '$500 USD',
    nombre: 'Fortnite Championship',
    lineas: ['Battle Royale — Solo', '15 Julio 2026', '18:00 BOT', '64 cupos — 12 inscritos'],
    estado: 'abierto',
  },
  {
    icono: 'fa-bomb',
    premio: '$300 USD + Skins',
    nombre: 'Counter Strike 2 Cup',
    lineas: ['5 vs 5 Competitivo', '20 Julio 2026', '20:00 BOT', '16 equipos — 9 inscritos'],
    estado: 'abierto',
  },
  {
    icono: 'fa-skull',
    premio: '$200 USD',
    nombre: 'Left 4 Dead 2 Survival',
    lineas: ['Cooperativo — Equipos de 4', '25 Julio 2026', '19:00 BOT', '8 equipos — 8 inscritos'],
    estado: 'lleno',
  },
  {
    icono: 'fa-dragon',
    premio: '$1,000 USD',
    nombre: 'Dota 2 Clash',
    lineas: ['Ranked — Equipos de 5', '28 Julio 2026', '17:00 BOT', '16 equipos — 5 inscritos'],
    estado: 'abierto',
  },
  {
    icono: 'fa-gun',
    premio: '$400 USD',
    nombre: 'Valorant Invitational',
    lineas: ['5 vs 5 Táctico', '10 Agosto 2026', '19:00 BOT', '16 equipos — 2 inscritos'],
    estado: 'proximo',
  },
  {
    icono: 'fa-chess',
    premio: '$150 USD',
    nombre: 'Minecraft Build Battle',
    lineas: ['Construcción — Solo', '05 Agosto 2026', '15:00 BOT', '32 cupos — 18 inscritos'],
    estado: 'abierto',
  },
];

const ESTADOS = {
  abierto: ['✔ Inscripciones abiertas', 'Registrarse para competir'],
  lleno: ['⚠ Cupos llenos', 'Sin cupos disponibles'],
  proximo: ['⏳ Abre pronto', 'Inscripciones próximamente'],
};

function TorneoCardDemo({ t }) {
  const [textoEstado, textoBoton] = ESTADOS[t.estado];
  return (
    <div className="torneo-card">
      <div className="torneo-header">
        <div className="torneo-icono">
          <i className={`fa-solid ${t.icono}`} />
        </div>
        <span className="torneo-prize">{t.premio}</span>
      </div>
      <h3 className="torneo-nombre">{t.nombre}</h3>
      <div className="torneo-meta">
        {t.lineas.map((l, i) => (
          <span key={i}>{l}</span>
        ))}
      </div>
      <span className={`torneo-estado estado-${t.estado}`}>{textoEstado}</span>
      {t.estado === 'abierto' ? (
        <a href="/registro" className="torneo-btn">
          {textoBoton}
        </a>
      ) : (
        <button className="torneo-btn deshabilitado" disabled>
          {textoBoton}
        </button>
      )}
    </div>
  );
}

function TorneoCardDB({ r }) {
  const { inscripciones, inscribir } = useTorneoInscripcion();
  const estado = ESTADOS[r.estado] ? r.estado : 'proximo';
  const [textoEstado, textoBoton] = ESTADOS[estado];
  const inscrito = inscripciones.some((i) => i.torneo_id === r.id);
  const lineas = (r.texto || '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  const iconos = ['fa-gamepad', 'fa-regular fa-calendar', 'fa-regular fa-clock', 'fa-users'];

  return (
    <div className="torneo-card" data-torneo={r.id}>
      <div className="torneo-header">
        <div className="torneo-icono">
          <i className={`fa-solid ${r.img_clase || 'fa-trophy'}`} />
        </div>
        <span className="torneo-prize">{r.premio}</span>
      </div>
      <h3 className="torneo-nombre">{r.titulo}</h3>
      <div className="torneo-meta">
        {lineas.map((l, i) => (
          <span key={i}>
            <i className={iconos[i]?.includes('fa-') && !iconos[i].includes('fa-solid') ? iconos[i] : `fa-solid ${iconos[i] || 'fa-circle-info'}`} /> {l}
          </span>
        ))}
      </div>
      <span className={`torneo-estado estado-${estado}`}>{textoEstado}</span>
      {inscrito ? (
        <button className="torneo-btn inscrito" disabled>
          ✔ Ya estás inscrito
        </button>
      ) : estado === 'abierto' ? (
        <button className="torneo-btn" onClick={() => inscribir(r.id, r.titulo)}>
          {textoBoton}
        </button>
      ) : (
        <button className="torneo-btn deshabilitado" disabled>
          {textoBoton}
        </button>
      )}
    </div>
  );
}

export default function Torneos() {
  const { filas, hayContenido } = useContenido('torneos');

  return (
    <>
      <div className="page-hero">
        <span className="seccion-eyebrow">
          <i className="fa-solid fa-trophy" /> COMPETENCIAS
        </span>
        <h2>
          Torneos <span>Oficiales</span>
        </h2>
        <p>Compite en los mejores torneos gamer y demuestra tu nivel. Premios reales, rivales reales.</p>
      </div>

      <section className="seccion">
        <div className="torneos-grid">
          {hayContenido
            ? filas.map((r) => <TorneoCardDB key={r.id} r={r} />)
            : DEMO.map((t, i) => <TorneoCardDemo key={i} t={t} />)}
        </div>

        <div className="requisitos-box">
          <h3>
            <i className="fa-solid fa-clipboard-list" /> Requisitos de participación
          </h3>
          <ul>
            <li>Cuenta registrada en Zona Gamer (activa y verificada)</li>
            <li>Conexión estable a internet — mínimo 10 Mbps recomendado</li>
            <li>Respetar las reglas del torneo y el código de conducta</li>
            <li>Edad mínima: 16 años para participar</li>
            <li>Los premios en efectivo se pagan vía PayPal o transferencia bancaria</li>
          </ul>
        </div>
      </section>
    </>
  );
}
