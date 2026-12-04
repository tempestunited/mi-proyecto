import useContenido from '../hooks/useContenido';

const CLANES_DEMO = [
  { clase: 'img-gta', badge: 'NUEVO', titulo: 'CLAN KNK', texto: 'El clan knk de la comunidad se unio hace bastante tiempo en esta misma manteniendo una fuerte amistad con el lider' },
  { clase: 'img-gow', badge: 'DESTACADO', badgeClase: 'card-badge--nuevo', titulo: 'TCMD-death to the clans', texto: 'un clan que de igual forma esta desde hace tiempo en la comunidad magic rampage no son lo que eran antes pero ahora buscan un mejor futuro para sus miembros' },
  { clase: 'img-xbox', titulo: 'NOE-Nexus of Eclipse', texto: 'Un clan que actual sigue sobreviviendo gracias al apoyo de uno de sus lideres y que buscan tambien la gloria gracias al apoyo de sus miembros' },
  { clase: 'img-wolver', badge: '🔥 HOT', badgeClase: 'card-badge--hot', titulo: 'Centinelas de la cripta', texto: 'un clan nuevo en la comunidad que busca miembros para poder destacarse mas en el juego ¿te nos unes querido rampager?' },
  { clase: 'img-re', titulo: 'Clan SRK', texto: 'de igual forma intentan destacarse en el juego en el modo duelos ademas de ayudar a principiantes' },
  { clase: 'img-SC-SHADOW', titulo: 'SC-Shadow Crimson', texto: 'el primer clan en el cual la comunidad tempest dio su primeros pasos para llegar hasta este momento junto con la comunidad' },
  { clase: 'img-SNX-CLAN', titulo: 'CLAN-SNX', texto: 'un clan creado por uno de los miembros del grandioso KNK para poder seguir expandiendose dentro del juego ¿gustas apoyarlos tambien uniendote a sus fuerzas?' },
  { clase: 'img-GOLD-NATIONAL', titulo: 'Classy Gold National', texto: 'jugadores que juegan de la manera mas sotisficada y fina manteniendose como jugadores que como dice buscan pertenecer o crear una era dorada' },
  { clase: 'img-CSR-CSR', titulo: 'Cara sucia rampager (CSR)', texto: 'pertenecientes a una era dorada del juego los mas fieles se quedaron en el clan, actualmente buscan revivir y necesitan nuevos miembros que esten dispuestos a dar ese apoyo ¿interesado?' },
  { clase: 'img-BRS-CLAN', titulo: 'Bane Red Shadow (BRS)', texto: 'nacidos en las sombras,forjados en la batalla.no buscamos reconocimiento buscamos dominio. cuando la oscuridad cae,nuestra sombra es lo ultimo que veras' },
  { clase: 'img-jrrk-p', titulo: '(JRRK) Patrulla roja', texto: 'una unidad forjada para la batalla. disciplina,estrategia y lealtad son nuestros pilares. No retrocedemos ante ningun desafio' },
  { clase: 'img-LS-P', titulo: '(LS) Lunar Shadows', texto: 'Desde el silencio de la noche emergemos como sombras bajo la luna. somos un clan unido por la lealtad,la estrategia y determinacion. no necesitamos estar en la luz para demostrar nuestro poder' },
  { clase: 'img-RMA-A', titulo: '(RMA)', texto: 'Cada miembro lleva consigo una parte de ese legado,buscando mantenerlo vivo y llevarlo cada vez mas lejos' },
  { clase: 'img-LGML-L', titulo: '(LGML)', texto: 'aqui los grandes maestros tambien fueron simples novatos e individuos que ahora con su experiencia buscan enseñar ya que en esos novatos se ven a ellos mismos' },
];

function ClanCard({ clase, badge, badgeClase, titulo, texto, categoria }) {
  return (
    <article className="card-noticia">
      <div className={`card-noticia__img ${clase}`}>
        {badge && <span className={`card-badge ${badgeClase || ''}`}>{badge}</span>}
      </div>
      <div className="card-noticia__body">
        <span className="card-categoria">{categoria || 'Tempest United'}</span>
        <h3 className="card-titulo">{titulo}</h3>
        <p className="card-texto">{texto}</p>
        <a className="card-link" href="#">
          unirse al clan <i className="fa-solid fa-arrow-right" />
        </a>
      </div>
    </article>
  );
}

export default function Noticias() {
  const { filas, hayContenido } = useContenido('clanes');

  return (
    <>
      <div className="page-hero">
        <span className="seccion-eyebrow">
          <i className="fa-solid fa-newspaper" /> NUESTROS CLANES DE LA ALIANZA DRACONICA
        </span>
        <h2>
          DRACONICA <span>CLANES</span>
        </h2>
        <p>
          estos clanes buscan conquistar de igual forma el mágic rampage enfrentándose a los más fuertes y teniendo una
          determinacion inquebrantable si deseas ser parte puedes ver la lista de los disponibles
        </p>
      </div>

      <section className="seccion">
        <div className="grid-noticias">
          {hayContenido
            ? filas.map((r) => (
                <ClanCard
                  key={r.id}
                  clase={r.imagen_url ? '' : r.img_clase}
                  badge={r.etiqueta}
                  categoria={r.categoria}
                  titulo={r.titulo}
                  texto={r.texto}
                />
              ))
            : CLANES_DEMO.map((c, i) => <ClanCard key={i} {...c} />)}
        </div>
      </section>
    </>
  );
}
