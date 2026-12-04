import TierListBoard from '../components/TierListBoard';

const TIPOS = [
  { clave: 'armadura', etiqueta: 'Armadura', icono: 'fa-shield-halved' },
  { clave: 'anillo', etiqueta: 'Anillo', icono: 'fa-ring' },
  { clave: 'arma', etiqueta: 'Arma', icono: 'fa-khanda' },
  { clave: 'clase', etiqueta: 'Clase', icono: 'fa-hat-wizard' },
  { clave: 'tonico', etiqueta: 'Tónicos', icono: 'fa-flask' },
];

export default function TierList() {
  return (
    <>
      <div className="page-hero">
        <span className="seccion-eyebrow">
          <i className="fa-solid fa-ranking-star" /> GUÍA DE LA COMUNIDAD
        </span>
        <h2>
          Tier <span>list</span>
        </h2>
        <p>Clasificación de la comunidad: de lo más fuerte (S) a lo más flojo (E). Elige una pestaña y toca cualquier ficha para ver su descripción.</p>
      </div>
      <TierListBoard
        seccion="tier"
        tipos={TIPOS}
        tituloA="Tier list"
        rutaA="/tierlist"
        tituloB="Tier list competitivo"
        rutaB="/tierlist-competitivo"
        activa="a"
      />
    </>
  );
}
