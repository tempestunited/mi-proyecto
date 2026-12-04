import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import useAdminData from '../hooks/useAdminData';

const TABS = ['Elo Ranking', 'Duelos', 'Contenido', 'Usuarios y Rangos', 'Inscritos'];

function EloRankingTab({ data }) {
  const [modo, setModo] = useState('oficial');
  const [nombre, setNombre] = useState('');
  const jugadores = modo === 'comp' ? data.jugadoresComp : data.jugadoresOf;

  return (
    <div className="admin-panel">
      <h3>Elo Ranking — {modo === 'comp' ? 'Competitivo' : 'Oficial (duelos)'}</h3>
      <div className="admin-form">
        <select value={modo} onChange={(e) => setModo(e.target.value)}>
          <option value="oficial">Ranking de duelos</option>
          <option value="comp">Ranking competitivo</option>
        </select>
        <input placeholder="Nombre del nuevo jugador" value={nombre} onChange={(e) => setNombre(e.target.value)} />
        <button
          className="btn-gamer"
          onClick={() => {
            data.agregarJugador(nombre, modo);
            setNombre('');
          }}
        >
          Añadir jugador
        </button>
      </div>
      {jugadores.length ? (
        <table className="admin-tabla">
          <thead>
            <tr>
              <th>Jugador</th>
              <th>Elo</th>
              <th>Clase</th>
            </tr>
          </thead>
          <tbody>
            {jugadores.map((j) => (
              <tr key={j.id}>
                <td>{j.nombre}</td>
                <td>{j.elo}</td>
                <td>{j.clase || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="admin-vacio">Todavía no hay jugadores en este ranking.</p>
      )}
    </div>
  );
}

function DuelosTab({ data }) {
  const [modo, setModo] = useState('oficial');
  const jugadores = modo === 'comp' ? data.jugadoresComp : data.jugadoresOf;
  const duelos = modo === 'comp' ? data.duelosComp : data.duelosOf;
  const [form, setForm] = useState({ jugadorA: '', jugadorB: '', ganador: '', evento: '', evidenciaUrl: '', fecha: '' });

  function nombreDe(id) {
    return jugadores.find((j) => j.id === id)?.nombre || id;
  }

  return (
    <div className="admin-panel">
      <h3>Registrar duelo — {modo === 'comp' ? 'Competitivo' : 'Oficial'}</h3>
      <div className="admin-form">
        <select value={modo} onChange={(e) => setModo(e.target.value)}>
          <option value="oficial">Ranking de duelos</option>
          <option value="comp">Ranking competitivo</option>
        </select>
      </div>
      <form
        className="admin-form"
        onSubmit={(e) => {
          e.preventDefault();
          data.registrarDuelo(form, modo);
          setForm({ jugadorA: '', jugadorB: '', ganador: '', evento: '', evidenciaUrl: '', fecha: '' });
        }}
      >
        <select value={form.jugadorA} onChange={(e) => setForm({ ...form, jugadorA: e.target.value })}>
          <option value="">Jugador A</option>
          {jugadores.map((j) => (
            <option key={j.id} value={j.id}>
              {j.nombre}
            </option>
          ))}
        </select>
        <select value={form.jugadorB} onChange={(e) => setForm({ ...form, jugadorB: e.target.value })}>
          <option value="">Jugador B</option>
          {jugadores.map((j) => (
            <option key={j.id} value={j.id}>
              {j.nombre}
            </option>
          ))}
        </select>
        <select value={form.ganador} onChange={(e) => setForm({ ...form, ganador: e.target.value })}>
          <option value="">Ganador</option>
          {[form.jugadorA, form.jugadorB].filter(Boolean).map((id) => (
            <option key={id} value={id}>
              {nombreDe(id)}
            </option>
          ))}
        </select>
        <input placeholder="Evento (opcional)" value={form.evento} onChange={(e) => setForm({ ...form, evento: e.target.value })} />
        <input placeholder="Enlace de evidencia (opcional)" value={form.evidenciaUrl} onChange={(e) => setForm({ ...form, evidenciaUrl: e.target.value })} />
        <input type="datetime-local" value={form.fecha} onChange={(e) => setForm({ ...form, fecha: e.target.value })} />
        <button className="btn-gamer" type="submit">
          Registrar duelo
        </button>
      </form>

      {duelos.length ? (
        <table className="admin-tabla">
          <thead>
            <tr>
              <th>Fecha</th>
              <th>A</th>
              <th>B</th>
              <th>Ganador</th>
              <th>Evento</th>
              <th>Estado</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {duelos.map((d) => (
              <tr key={d.id} style={d.anulado ? { opacity: 0.4 } : undefined}>
                <td>{new Date(d.jugado_en).toLocaleDateString('es')}</td>
                <td>{nombreDe(d.jugador_a)}</td>
                <td>{nombreDe(d.jugador_b)}</td>
                <td>{nombreDe(d.ganador)}</td>
                <td>{d.evento || '—'}</td>
                <td>{d.anulado ? 'Anulado' : 'Válido'}</td>
                <td>
                  {!d.anulado ? <button onClick={() => data.anularDuelo(d.id, modo)}>Anular</button> : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="admin-vacio">Todavía no hay duelos registrados.</p>
      )}
    </div>
  );
}

const SECCIONES = [
  { clave: 'noticias', etiqueta: 'Draconica Clan' },
  { clave: 'torneos', etiqueta: 'Torneos' },
  { clave: 'eventos', etiqueta: 'Eventos' },
  { clave: 'tier', etiqueta: 'Tier list' },
  { clave: 'tier_comp', etiqueta: 'Tier list competitivo' },
];

function ContenidoTab({ data }) {
  const [seccion, setSeccion] = useState('noticias');
  const filas = data.contenido.filter((f) => f.seccion === seccion);

  return (
    <div className="admin-panel">
      <h3>Contenido</h3>
      <div className="admin-form">
        <select value={seccion} onChange={(e) => setSeccion(e.target.value)}>
          {SECCIONES.map((s) => (
            <option key={s.clave} value={s.clave}>
              {s.etiqueta}
            </option>
          ))}
        </select>
      </div>
      {filas.length ? (
        <table className="admin-tabla">
          <thead>
            <tr>
              <th>Título</th>
              <th>Publicado</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {filas.map((f) => (
              <tr key={f.id}>
                <td>{f.titulo}</td>
                <td>{f.publicado ? 'Sí' : 'No'}</td>
                <td>
                  <button onClick={() => data.togglePublicado(f)}>{f.publicado ? 'Despublicar' : 'Publicar'}</button>{' '}
                  <button onClick={() => data.borrarContenido(f.id)}>Eliminar</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="admin-vacio">No hay filas de contenido en esta sección todavía.</p>
      )}
    </div>
  );
}

function UsuariosTab({ data }) {
  function esAdmin(userId) {
    return data.admins.some((a) => a.user_id === userId);
  }
  return (
    <div className="admin-panel">
      <h3>Usuarios registrados</h3>
      {data.perfiles.length ? (
        <table className="admin-tabla">
          <thead>
            <tr>
              <th>Usuario</th>
              <th>Rango</th>
              <th>Registrado</th>
              <th>Admin</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {data.perfiles.map((p) => (
              <tr key={p.id}>
                <td>{p.usuario}</td>
                <td>{p.rango || '—'}</td>
                <td>{new Date(p.creado_en).toLocaleDateString('es')}</td>
                <td>{esAdmin(p.id) ? 'Sí' : 'No'}</td>
                <td>
                  <button onClick={() => data.toggleAdmin(p.id, esAdmin(p.id))}>{esAdmin(p.id) ? 'Quitar admin' : 'Hacer admin'}</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="admin-vacio">Todavía no hay usuarios registrados.</p>
      )}

      <h3 style={{ marginTop: 28 }}>Rangos</h3>
      {data.rangos.length ? (
        <table className="admin-tabla">
          <thead>
            <tr>
              <th>Orden</th>
              <th>Nombre</th>
              <th>Insignia</th>
            </tr>
          </thead>
          <tbody>
            {data.rangos.map((r) => (
              <tr key={r.orden}>
                <td>{r.orden}</td>
                <td>{r.nombre}</td>
                <td>{r.insignia}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="admin-vacio">Todavía no hay rangos configurados.</p>
      )}
    </div>
  );
}

function InscritosTab({ data }) {
  return (
    <div className="admin-panel">
      <h3>Inscritos a torneos</h3>
      {data.inscripciones.length ? (
        <table className="admin-tabla">
          <thead>
            <tr>
              <th>Torneo</th>
              <th>Usuario</th>
              <th>Fecha</th>
            </tr>
          </thead>
          <tbody>
            {data.inscripciones.map((i) => (
              <tr key={i.id}>
                <td>{i.contenido?.titulo || '—'}</td>
                <td>{i.perfiles?.usuario || '—'}</td>
                <td>{new Date(i.creado_en).toLocaleDateString('es')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="admin-vacio">Todavía no hay inscripciones.</p>
      )}
    </div>
  );
}

export default function Admin() {
  const { user, rol, cargando: cargandoAuth } = useAuth();
  const data = useAdminData();
  const [tab, setTab] = useState(TABS[0]);

  if (cargandoAuth || data.cargando) {
    return (
      <main className="form-page">
        <p className="form-subtitulo">Cargando panel…</p>
      </main>
    );
  }

  if (!user || !rol) {
    return (
      <main className="form-page">
        <div className="form-caja">
          <h2 className="form-titulo">Acceso restringido</h2>
          <p className="form-subtitulo">Esta sección es solo para administradores. Inicia sesión con una cuenta de admin.</p>
        </div>
      </main>
    );
  }

  return (
    <section className="seccion">
      <div className="page-hero">
        <span className="seccion-eyebrow">
          <i className="fa-solid fa-user-shield" /> ACCESO RESTRINGIDO
        </span>
        <h2>
          Panel de <span>administración</span>
        </h2>
        <p>Gestión central de contenido, usuarios, rankings e inscripciones de la comunidad.</p>
      </div>

      <div className="admin-stats">
        <div className="admin-stat">
          <b>{data.perfiles.length}</b>
          <span>Usuarios registrados</span>
        </div>
        <div className="admin-stat">
          <b>{data.contenido.filter((c) => c.seccion === 'torneos').length}</b>
          <span>Torneos publicados</span>
        </div>
        <div className="admin-stat">
          <b>{data.inscripciones.length}</b>
          <span>Inscripciones a torneos</span>
        </div>
        <div className="admin-stat">
          <b>{data.jugadoresOf.length + data.jugadoresComp.length}</b>
          <span>Jugadores en rankings</span>
        </div>
      </div>

      <div className="admin-tabs">
        {TABS.map((t) => (
          <button key={t} className={'admin-tab' + (t === tab ? ' active' : '')} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>

      {tab === 'Elo Ranking' ? <EloRankingTab data={data} /> : null}
      {tab === 'Duelos' ? <DuelosTab data={data} /> : null}
      {tab === 'Contenido' ? <ContenidoTab data={data} /> : null}
      {tab === 'Usuarios y Rangos' ? <UsuariosTab data={data} /> : null}
      {tab === 'Inscritos' ? <InscritosTab data={data} /> : null}
    </section>
  );
}
