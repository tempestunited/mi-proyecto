import { useMemo, useState } from 'react';
import useContenido from '../hooks/useContenido';

const DEMO = [
  {
    mes: 'JUNIO 2026',
    eventos: [
      {
        tipo: 'showcase',
        dia: '08',
        mesCorto: 'JUN',
        tag: 'Showcase',
        hora: '18:00 BOT',
        titulo: 'Xbox Games Showcase 2026',
        texto:
          'Microsoft revela su lineup completo: Gears E-Day, Clockwork Revolution, Halo y novedades de Game Pass.',
        plataforma: 'YouTube / Twitch',
        estado: 'Próximo',
      },
      {
        tipo: 'showcase',
        dia: '13',
        mesCorto: 'JUN',
        tag: 'Showcase',
        hora: '22:00 BOT',
        titulo: 'Summer Game Fest 2026',
        texto: 'Geoff Keighley presenta lo mejor del año con anuncios mundiales en vivo desde Los Ángeles.',
        plataforma: 'Twitch / Steam',
        estado: 'Próximo',
      },
    ],
  },
  {
    mes: 'JULIO 2026',
    eventos: [
      {
        tipo: 'esports',
        dia: '08',
        mesCorto: 'JUL',
        tag: 'eSports',
        hora: '16:00 BOT',
        titulo: 'The International 2026 — Dota 2',
        texto:
          'El torneo más grande de Dota 2 con un prize pool estimado de $25M. Los mejores equipos del mundo compiten por el Aegis.',
        plataforma: 'Twitch / Steam.tv',
        estado: 'Próximo',
      },
      {
        tipo: 'lanzamiento',
        dia: '18',
        mesCorto: 'JUL',
        tag: 'Lanzamiento',
        hora: '00:00 BOT',
        titulo: "Assassin's Creed — Lanzamiento global",
        texto: 'La nueva entrega de la saga llega a PS5, Xbox Series X y PC con un mundo abierto ambientado en el Japón feudal.',
        plataforma: 'PS5 / Xbox / PC',
        estado: 'Esperado',
      },
    ],
  },
  {
    mes: 'AGOSTO 2026',
    eventos: [
      {
        tipo: 'expo',
        dia: '20',
        mesCorto: 'AGO',
        tag: 'Expo',
        hora: 'Colonia, Alemania',
        esLugar: true,
        titulo: 'Gamescom 2026',
        texto:
          'La feria de videojuegos más grande del mundo abre sus puertas. Demos jugables, anuncios sorpresa y el Opening Night Live.',
        plataforma: 'Presencial + Stream',
        estado: 'Próximo',
      },
    ],
  },
  {
    mes: 'SEPTIEMBRE 2026',
    eventos: [
      {
        tipo: 'lanzamiento',
        destacado: true,
        dia: '15',
        mesCorto: 'SEP',
        tag: 'Lanzamiento',
        hora: '00:00 BOT',
        titulo: "Marvel's Wolverine — Día de lanzamiento",
        texto: 'Insomniac Games lanza el título más esperado del año. Acción brutal exclusiva de PS5 en el universo Marvel.',
        plataforma: 'PS5 Exclusivo',
        estado: '🔥 Muy esperado',
      },
      {
        tipo: 'lanzamiento',
        destacado: true,
        dia: '26',
        mesCorto: 'SEP',
        tag: 'Lanzamiento',
        hora: '00:00 BOT',
        titulo: 'GTA 6 — Lanzamiento mundial',
        texto: 'El juego más anticipado de la historia llega a PS5 y Xbox Series X. Rockstar Games y la ciudad de Leonida.',
        plataforma: 'PS5 / Xbox Series X',
        estado: '⚡ MEGA HYPE',
      },
    ],
  },
  {
    mes: 'DICIEMBRE 2026',
    eventos: [
      {
        tipo: 'esports',
        dia: '11',
        mesCorto: 'DIC',
        tag: 'eSports',
        hora: '20:00 BOT',
        titulo: 'The Game Awards 2026',
        texto: 'La noche más grande de los videojuegos. GOTY, anuncios mundiales y actuaciones en vivo desde Los Ángeles.',
        plataforma: 'YouTube / Twitch',
        estado: 'Próximo',
      },
      {
        tipo: 'lanzamiento',
        dia: '20',
        mesCorto: 'DIC',
        tag: 'Lanzamiento',
        hora: '00:00 BOT',
        titulo: 'EA Sports UFC 6 — Lanzamiento',
        texto: 'La nueva entrega de la saga de artes marciales mixtas con el motor gráfico más avanzado de la franquicia.',
        plataforma: 'PS5 / Xbox Series X',
        estado: 'Próximo',
      },
    ],
  },
];

const FILTROS = [
  ['todos', 'Todos'],
  ['showcase', 'Showcases'],
  ['expo', 'Expos'],
  ['lanzamiento', 'Lanzamientos'],
  ['esports', 'eSports'],
];

function EventoCard({ e }) {
  return (
    <article className={`evento-card${e.destacado ? ' evento-card--destacado' : ''}`} data-tipo={e.tipo}>
      <div className="evento-fecha">
        <span className="evento-dia">{e.dia}</span>
        <span className="evento-mes">{e.mesCorto}</span>
      </div>
      <div className="evento-body">
        <div className="evento-header">
          <span className={`evento-tag tag-${e.tipo}`}>{e.tag}</span>
          <span className="evento-horario">
            <i className={e.esLugar ? 'fa-solid fa-location-dot' : 'fa-regular fa-clock'} /> {e.hora}
          </span>
        </div>
        <h3 className="evento-titulo">{e.titulo}</h3>
        <p className="evento-desc">{e.texto}</p>
        <div className="evento-footer">
          <span className="evento-plataforma">
            <i className="fa-solid fa-gamepad" /> {e.plataforma}
          </span>
          <span>{e.estado}</span>
        </div>
      </div>
    </article>
  );
}

export default function Eventos() {
  const { filas, hayContenido } = useContenido('eventos', { ordenarPor: 'fecha', asc: true });
  const [filtro, setFiltro] = useState('todos');

  const meses = useMemo(() => {
    if (hayContenido) {
      const MESES = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];
      const MESES_LARGO = [
        'ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO', 'JUNIO', 'JULIO', 'AGOSTO', 'SEPTIEMBRE', 'OCTUBRE', 'NOVIEMBRE', 'DICIEMBRE',
      ];
      const agrupado = {};
      filas
        .filter((r) => r.fecha)
        .forEach((r) => {
          const clave = r.fecha.slice(0, 7);
          (agrupado[clave] = agrupado[clave] || []).push(r);
        });
      return Object.keys(agrupado)
        .sort()
        .map((k) => {
          const [anio, mesNum] = k.split('-');
          return {
            mes: `${MESES_LARGO[+mesNum - 1]} ${anio}`,
            eventos: agrupado[k].map((r) => ({
              tipo: r.tipo || 'showcase',
              dia: r.fecha.slice(8, 10),
              mesCorto: MESES[+mesNum - 1],
              tag: r.tipo || 'Showcase',
              hora: r.hora || '',
              esLugar: !/\d{1,2}:\d{2}/.test(r.hora || ''),
              titulo: r.titulo,
              texto: r.texto,
              plataforma: r.plataforma,
              estado: r.etiqueta || r.estado,
              destacado: r.destacado,
            })),
          };
        });
    }
    return DEMO;
  }, [filas, hayContenido]);

  return (
    <>
      <div className="page-hero">
        <span className="seccion-eyebrow">
          <i className="fa-solid fa-calendar-days" /> AGENDA GAMER
        </span>
        <h2>
          Eventos <span>2026</span>
        </h2>
        <p>Conferencias, lanzamientos y showcases oficiales. Todos los horarios en BOT (Bolivia).</p>
      </div>

      <div className="filtros">
        {FILTROS.map(([valor, etiqueta]) => (
          <button
            key={valor}
            className={`filtro-btn${filtro === valor ? ' active' : ''}`}
            onClick={() => setFiltro(valor)}
          >
            {etiqueta}
          </button>
        ))}
      </div>

      <div className="timeline-contenedor">
        {meses.map((m) => {
          const visibles = m.eventos.filter((e) => filtro === 'todos' || e.tipo === filtro);
          if (!visibles.length) return null;
          return (
            <div className="timeline-mes" key={m.mes}>
              <p className="timeline-mes__label">{m.mes}</p>
              {visibles.map((e, i) => (
                <EventoCard e={e} key={i} />
              ))}
            </div>
          );
        })}
      </div>
    </>
  );
}
