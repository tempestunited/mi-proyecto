import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ProfileCard from '../components/ProfileCard';

const NOTICIAS_DEFECTO = [
  {
    clase: 'img-gta',
    badge: 'DESTACADO',
    categoria: 'MRL',
    titulo: 'fecha confirmada para el torneo MRL',
    texto:
      'la administracion del torneo que se estara organizando confirmaron que ahora en enero se estara dando el torneo mas grande de magic rampage con una reecompensa para el primer lugar de 32k fichas',
  },
  {
    clase: 'img-gow',
    badge: 'NUEVO',
    badgeClase: 'card-badge--nuevo',
    categoria: 'se anuncio nuevo evento de mazmorra semanal',
    titulo: 'Nuevo: colmillo de ceniza',
    texto:
      'asantee ahora nos trae el evento de mazmorra semanal con la nueva arma asi que esten preparandose speedrunners',
  },
  {
    clase: 'img-wolver',
    badge: '🔥 HOT',
    badgeClase: 'card-badge--hot',
    categoria: 'salon de honor de tempest',
    titulo: 'nueva pestaña para la pagina',
    texto:
      'se confirma nueva pestaña para la pagina web para que los speedrunners puedan ver en que posicion quedaron en el top mediante una galeria de fotos de recuerdo.',
  },
];

export default function Home() {
  const { user } = useAuth();

  return (
    <>
      <section className="hero">
        <div className="hero-content">
          <span className="hero-eyebrow">COMUNIDAD EN VIVO</span>
          <h1>
            Descubre el mundo
            <br />
            <span className="glow">gamer</span> en un solo lugar
          </h1>
          <p>
            Noticias, eventos, torneos y tendencias en pelicula y en el mundo magic rampage
            <br />
            de lo mas importante dentro de magic rampage,minecraft y skullgirls
          </p>
          <div className="hero-buttons">
            <Link to="/eventos" className="btn-gamer">
              <i className="fa-solid fa-calendar-days" /> Ver Eventos
            </Link>
            <Link to="/noticias" className="btn-gamer btn-outline">
              <i className="fa-solid fa-newspaper" /> Ver clanes disponibles
            </Link>
          </div>
          <div className="hero-stats">
            <div>
              <span className="hero-stat-num">400+</span>
              <span className="hero-stat-label">Jugadores</span>
            </div>
            <div>
              <span className="hero-stat-num">¡nuevas</span>
              <span className="hero-stat-label">Noticias!</span>
            </div>
            <div>
              <span className="hero-stat-num">proximos</span>
              <span className="hero-stat-label">Torneos a futuro</span>
            </div>
          </div>
        </div>
      </section>

      <section className="perfil-seccion" id="perfil" hidden={!user}>
        {user && <ProfileCard />}
      </section>

      <div className="ticker">
        <span className="ticker-label">
          <i className="fa-solid fa-bolt" /> BREAKING
        </span>
        <div className="ticker-pista">
          <span className="ticker-texto">
            !fecha confirmada del torneo¡ &nbsp;•&nbsp; nuevo evento de mazmorra semanal &nbsp;•&nbsp; se abrira una
            nueva galeria de spedrun &nbsp;•&nbsp; diciembre proximamente se abrira oficialmente las inscripciones
            para el torneo MRL &nbsp;•&nbsp; nuevas guias de combinaciones sobre la nueva arma de mazmorra semanal
            &nbsp;•&nbsp; los fines de semana pasaremos peliculas para nuestros queridos rampagers &nbsp;•&nbsp;
            !fecha confirmada del torneo¡ &nbsp;•&nbsp; nuevo evento de mazmorra semanal &nbsp;•&nbsp; oficialmente
            se abre una nueva galeria de recuerdos para ver su antiguo ranking spedrunner &nbsp;•&nbsp; diciembre
            proximamente se abrira oficialmente las inscripciones para el torneo MRL &nbsp;•&nbsp;
          </span>
        </div>
      </div>

      <section className="seccion" id="noticias">
        <span className="seccion-eyebrow">NOTICIAS RECIENTES</span>
        <h2 className="seccion-titulo">
          Últimas <span>novedades</span>
        </h2>
        <div className="grid-noticias">
          {NOTICIAS_DEFECTO.map((n, i) => (
            <article className="card-noticia" key={i}>
              <div className={`card-noticia__img ${n.clase}`}>
                <span className={`card-badge ${n.badgeClase || ''}`}>{n.badge}</span>
              </div>
              <div className="card-noticia__body">
                <span className="card-categoria">{n.categoria}</span>
                <h3 className="card-titulo">{n.titulo}</h3>
                <p className="card-texto">{n.texto}</p>
                <a className="card-link" href="#">
                  Leer más <i className="fa-solid fa-arrow-right" />
                </a>
              </div>
            </article>
          ))}
        </div>
        <div style={{ textAlign: 'center', marginTop: 32 }}>
          <Link to="/noticias" className="btn-gamer">
            Ver todos los clanes de la comunidad
          </Link>
        </div>
      </section>
    </>
  );
}
