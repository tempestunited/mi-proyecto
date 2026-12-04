import RankingBoard from '../components/RankingBoard';

export default function RankingCompetitivo() {
  return (
    <RankingBoard
      tabla="ranking_competitivo_oficial"
      eyebrow="TEMPORADA COMPETITIVA"
      titulo="Ranking"
      tituloSpan="competitivo"
      descripcion="Tabla oficial de jugadores en el modo competitivo por temporada, basada en Elo verificado por los admins."
    />
  );
}
