import TierListBoard from '../components/TierListBoard';

const TIPOS = [
  { clave: 'arma', etiqueta: 'Armas', icono: 'fa-khanda' },
  { clave: 'armadura', etiqueta: 'Armaduras', icono: 'fa-shield-halved' },
  { clave: 'anillo', etiqueta: 'Anillos', icono: 'fa-ring' },
  { clave: 'tonico', etiqueta: 'Tónicos', icono: 'fa-flask' },
];

export default function TierListCompetitivo() {
  return (
    <>
      <div className="page-hero">
        <span className="seccion-eyebrow">
          <i className="fa-solid fa-ranking-star" /> META COMPETITIVO
        </span>
        <h2>
          Tier list <span>competitivo</span>
        </h2>
        <p>La clasificación usada en torneos y duelos oficiales, filtrada por tipo de objeto.</p>
      </div>
      <TierListBoard
        seccion="tier_comp"
        tipos={TIPOS}
        tituloA="Tier list"
        rutaA="/tierlist"
        tituloB="Tier list competitivo"
        rutaB="/tierlist-competitivo"
        activa="b"
      />
    </>
  );
}
