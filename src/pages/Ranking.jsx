import RankingBoard from '../components/RankingBoard';

export default function Ranking() {
  return (
    <RankingBoard
      tabla="ranking_oficial"
      eyebrow="DUELOS DEL DESTINO"
      titulo="Ranking de"
      tituloSpan="duelos"
      descripcion="Ranking oficial basado en duelos registrados por los admins. Cada victoria suma o resta puntos Elo según el nivel del rival."
    />
  );
}
