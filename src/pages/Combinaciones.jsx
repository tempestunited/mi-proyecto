import { useMemo, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import useCombinaciones, { useForo, ytId, httpsOk } from '../hooks/useCombinaciones';

function fecha(iso) {
  return new Date(iso).toLocaleDateString('es', { dateStyle: 'medium' });
}

function VideoInline({ c, urlVideo }) {
  const [abierto, setAbierto] = useState(false);
  const yt = ytId(c.video_url);
  if (!c.video_path && !yt && !httpsOk(c.video_url)) return null;
  if (!c.video_path && !yt) {
    return (
      <a className="cb-btn" href={c.video_url} target="_blank" rel="noopener noreferrer">
        <i className="fa-solid fa-circle-play" /> Ver video
      </a>
    );
  }
  if (abierto) {
    return (
      <div className="cb-video">
        {c.video_path ? (
          <video controls autoPlay playsInline preload="metadata" src={urlVideo(c.video_path)} />
        ) : (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${yt}?autoplay=1`}
            title={`Video de ${c.nombre}`}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            loading="lazy"
          />
        )}
      </div>
    );
  }
  return (
    <button type="button" className="cb-btn" onClick={() => setAbierto(true)}>
      <i className="fa-solid fa-circle-play" /> Ver video
    </button>
  );
}

function TarjetaCombo({ c, urlFoto, urlVideo, miUsuarioId, onZoom, onForo, onEliminar }) {
  const mio = miUsuarioId && miUsuarioId === c.usuario_id;
  return (
    <article className="cb-card">
      <button type="button" className="cb-foto" style={{ padding: 0, border: 0 }} onClick={() => onZoom(urlFoto(c.imagen_path))}>
        {c.imagen_path ? <img className="cb-foto" src={urlFoto(c.imagen_path)} alt={c.nombre} loading="lazy" /> : <div className="cb-foto" />}
      </button>
      <div className="cb-cuerpo">
        <span className="cb-clase">{c.clase}</span>
        <h4>{c.nombre}</h4>
        <p className="cb-trajes">
          <b>Trajes:</b> {c.trajes}
        </p>
        <span className="cb-autor">
          por <b>{c.usuario}</b> · {fecha(c.creado_en)}
        </span>
        <div className="cb-acc">
          <VideoInline c={c} urlVideo={urlVideo} />
          <button type="button" className="cb-btn fuerte" onClick={() => onForo(c)}>
            <i className="fa-solid fa-comments" /> Foro
          </button>
          {mio ? (
            <button type="button" className="cb-btn" onClick={() => onEliminar(c)}>
              Eliminar
            </button>
          ) : null}
        </div>
      </div>
    </article>
  );
}

function ModalSubir({ abierto, onClose, publicar }) {
  const [nombre, setNombre] = useState('');
  const [clase, setClase] = useState('');
  const [trajes, setTrajes] = useState('');
  const [foto, setFoto] = useState(null);
  const [prev, setPrev] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [video, setVideo] = useState(null);
  const [error, setError] = useState('');
  const [progreso, setProgreso] = useState(0);
  const [enviando, setEnviando] = useState(false);
  const fotoRef = useRef(null);
  const videoRef = useRef(null);

  if (!abierto) return null;

  function limpiar() {
    setNombre('');
    setClase('');
    setTrajes('');
    setFoto(null);
    setPrev('');
    setVideoUrl('');
    setVideo(null);
    setError('');
    setProgreso(0);
    if (fotoRef.current) fotoRef.current.value = '';
    if (videoRef.current) videoRef.current.value = '';
  }

  async function enviar(e) {
    e.preventDefault();
    setEnviando(true);
    setError('');
    const { error: err } = await publicar({ nombre, clase, trajes, foto, video, videoUrl }, (p) => setProgreso(Math.round(p * 100)));
    setEnviando(false);
    if (err) {
      setError(err);
      return;
    }
    limpiar();
    onClose();
  }

  return (
    <div className="cb-modal abierto" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <form className="cb-caja" onSubmit={enviar}>
        <button type="button" className="cb-x" onClick={onClose} aria-label="Cerrar">
          <i className="fa-solid fa-xmark" />
        </button>
        <h3>
          Subir mi <span style={{ color: 'var(--rojo)' }}>combinación</span>
        </h3>
        <div className="cb-campo">
          <label>NOMBRE DE LA COMBINACIÓN</label>
          <input maxLength={60} value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Ej. Sombra veloz" />
        </div>
        <div className="cb-campo">
          <label>CLASE</label>
          <input maxLength={30} value={clase} onChange={(e) => setClase(e.target.value)} placeholder="Ej. Ladrón, Alto Mago…" />
        </div>
        <div className="cb-campo">
          <label>NOMBRE DE LOS TRAJES</label>
          <input
            maxLength={200}
            value={trajes}
            onChange={(e) => setTrajes(e.target.value)}
            placeholder="Ej. Capa de sombras, Botas de ceniza, Anillo carmesí"
          />
          <span className="cb-ayuda">Escribe los nombres separados por comas.</span>
        </div>
        <div className="cb-campo">
          <label>CAPTURA DE LA COMBINACIÓN</label>
          <input
            ref={fotoRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            onChange={(e) => {
              const f = e.target.files[0];
              setFoto(f || null);
              setPrev(f ? URL.createObjectURL(f) : '');
            }}
          />
          <span className="cb-ayuda">Imagen JPG, PNG, WEBP o GIF de máximo 5 MB.</span>
          {prev ? <img className="cb-prev" style={{ display: 'block' }} src={prev} alt="Vista previa" /> : null}
        </div>
        <div className="cb-campo">
          <label>VIDEO JUGANDO CON LA COMBINACIÓN (OPCIONAL)</label>
          <input
            type="url"
            maxLength={300}
            value={videoUrl}
            onChange={(e) => setVideoUrl(e.target.value)}
            placeholder="Enlace del video: https://www.youtube.com/watch?v=…"
          />
          <span className="cb-ayuda">Pega el enlace de tu video (YouTube u otra web con https).</span>
        </div>
        <div className="cb-campo">
          <label>…O SUBE EL VIDEO COMO ARCHIVO</label>
          <input ref={videoRef} type="file" accept="video/mp4,video/webm,video/quicktime" onChange={(e) => setVideo(e.target.files[0] || null)} />
          <span className="cb-ayuda">MP4, WEBM o MOV de hasta 2 GB. Usa solo una opción: enlace o archivo.</span>
        </div>
        {enviando && video ? (
          <div className="cb-prog" style={{ display: 'block' }}>
            <div>
              <i style={{ width: progreso + '%' }} />
            </div>
            <small>Subiendo video… {progreso}%</small>
          </div>
        ) : null}
        <p className="cb-error">{error}</p>
        <button type="submit" className="cb-btn fuerte" style={{ width: '100%', justifyContent: 'center', padding: 12 }} disabled={enviando}>
          {enviando ? 'Publicando…' : 'Publicar combinación'}
        </button>
      </form>
    </div>
  );
}

function ModalForo({ combo, onClose }) {
  const { comentarios, comentar, borrar, miUsuarioId } = useForo(combo?.id);
  const { user } = useAuth();
  const [texto, setTexto] = useState('');
  const [error, setError] = useState('');

  if (!combo) return null;

  async function enviar(e) {
    e.preventDefault();
    const { error: err } = await comentar(texto);
    if (err) {
      setError(err);
      return;
    }
    setTexto('');
    setError('');
  }

  return (
    <div className="cb-modal abierto" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="cb-caja">
        <button type="button" className="cb-x" onClick={onClose} aria-label="Cerrar">
          <i className="fa-solid fa-xmark" />
        </button>
        <h3>
          <i className="fa-solid fa-comments" /> Foro: <span>{combo.nombre}</span>
        </h3>
        <div className="cb-comentarios">
          {comentarios.length ? (
            comentarios.map((m) => (
              <div className="cb-com" key={m.id}>
                <div className="cb-com-cab">
                  <b>{m.usuario}</b>
                  <span>{fecha(m.creado_en)}</span>
                  {miUsuarioId && miUsuarioId === m.usuario_id ? (
                    <button type="button" onClick={() => borrar(m.id)}>
                      Eliminar
                    </button>
                  ) : null}
                </div>
                <p>{m.texto}</p>
              </div>
            ))
          ) : (
            <p className="cb-ayuda">Todavía no hay comentarios. ¡Escribe el primero!</p>
          )}
        </div>
        {user ? (
          <form onSubmit={enviar}>
            <div className="cb-campo">
              <label>TU COMENTARIO</label>
              <textarea maxLength={500} value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Escribe tu comentario…" />
            </div>
            <p className="cb-error">{error}</p>
            <button type="submit" className="cb-btn fuerte">
              Comentar
            </button>
          </form>
        ) : (
          <p className="cb-ayuda">Inicia sesión para comentar.</p>
        )}
      </div>
    </div>
  );
}

export default function Combinaciones() {
  const { combos, clases, demo, eliminar, publicar, urlFoto, urlVideo, miUsuarioId } = useCombinaciones();
  const { user } = useAuth();
  const toast = useToast();
  const [q, setQ] = useState('');
  const [filtroClase, setFiltroClase] = useState('');
  const [modalSubir, setModalSubir] = useState(false);
  const [comboForo, setComboForo] = useState(null);
  const [zoom, setZoom] = useState('');

  const lista = useMemo(() => {
    const query = q.trim().toLowerCase();
    return combos.filter(
      (c) =>
        (!filtroClase || c.clase === filtroClase) &&
        (!query || [c.nombre, c.trajes, c.usuario, c.clase].join(' ').toLowerCase().includes(query))
    );
  }, [combos, q, filtroClase]);

  function abrirSubir() {
    if (!user) {
      toast('Inicia sesión para subir tu combinación.');
      return;
    }
    setModalSubir(true);
  }

  return (
    <>
      <div className="page-hero">
        <span className="seccion-eyebrow">
          <i className="fa-solid fa-shield-halved" /> COMUNIDAD
        </span>
        <h2>
          Combinaciones de <span>miembros</span>
        </h2>
        <p>Comparte tu mejor combinación con una captura, la clase, el nombre de los trajes y un video jugando. Cada combinación tiene su foro para comentar.</p>
      </div>

      <section className="seccion">
        {demo ? (
          <div className="rk-aviso">Modo demostración: son datos de ejemplo. Conecta Supabase para ver las combinaciones reales.</div>
        ) : null}
        <div className="cb-barra">
          <input type="search" placeholder="Buscar por nombre, traje o jugador" aria-label="Buscar" value={q} onChange={(e) => setQ(e.target.value)} />
          <select aria-label="Filtrar por clase" value={filtroClase} onChange={(e) => setFiltroClase(e.target.value)}>
            <option value="">Todas las clases</option>
            {clases.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
          <button type="button" className="cb-btn fuerte" onClick={abrirSubir}>
            <i className="fa-solid fa-plus" /> Subir combinación
          </button>
        </div>

        {lista.length ? (
          <div className="cb-grid">
            {lista.map((c) => (
              <TarjetaCombo
                key={c.id}
                c={c}
                urlFoto={urlFoto}
                urlVideo={urlVideo}
                miUsuarioId={miUsuarioId}
                onZoom={setZoom}
                onForo={setComboForo}
                onEliminar={(combo) => {
                  if (window.confirm(`¿Eliminar tu combinación «${combo.nombre}»? También se borran sus comentarios.`)) eliminar(combo);
                }}
              />
            ))}
          </div>
        ) : (
          <p className="cb-vacio">{combos.length ? 'Ninguna combinación coincide con tu búsqueda.' : 'Todavía no hay combinaciones. ¡Sé el primero en subir la tuya!'}</p>
        )}
      </section>

      <ModalSubir abierto={modalSubir} onClose={() => setModalSubir(false)} publicar={publicar} />
      <ModalForo combo={comboForo} onClose={() => setComboForo(null)} />
      {zoom ? (
        <div className="cb-zoom abierto" onClick={() => setZoom('')}>
          <img src={zoom} alt="Captura ampliada" />
        </div>
      ) : null}
    </>
  );
}
