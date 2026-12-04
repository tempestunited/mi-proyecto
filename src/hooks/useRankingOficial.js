import { useEffect, useState } from 'react';
import { supabase, SIN_SUPABASE } from '../lib/supabaseClient';

// Puerto fiel de la lógica de ranking.js / ranking-competitivo.js:
// trae filas de la tabla indicada (ranking_oficial o ranking_competitivo_oficial),
// ordenadas por Elo. Si no hay Supabase configurado o la tabla está vacía,
// el componente que llama a este hook debe usar sus datos de demostración.
const DEMO_ROWS = [
  ['Aldric', 1342, 18, 3, 42],
  ['Nyx', 1288, 15, 5, -12],
  ['Brasa', 1215, 12, 6, 30],
  ['Tomás', 1170, 9, 6, 8],
  ['Lyra', 1102, 8, 7, -20],
  ['Kael', 1064, 6, 6, 0],
  ['Ónix', 1031, 5, 7, 14],
].map(([nombre, elo, victorias, derrotas, cambio_90d], i) => ({
  id: 'd' + i,
  clase: ['Guerrero', 'Mago', 'Arquero'][i % 3],
  nombre,
  elo,
  victorias,
  derrotas,
  porcentaje: Math.round((100 * victorias) / (victorias + derrotas)),
  cambio_90d,
}));

export default function useRankingOficial(tabla) {
  const [filas, setFilas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [demo, setDemo] = useState(false);

  useEffect(() => {
    let activo = true;
    async function cargar() {
      if (SIN_SUPABASE) {
        if (activo) {
          setFilas(DEMO_ROWS);
          setDemo(true);
          setCargando(false);
        }
        return;
      }
      const { data, error } = await supabase
        .from(tabla)
        .select('*')
        .order('elo', { ascending: false })
        .order('victorias', { ascending: false });
      if (!activo) return;
      if (error || !data || !data.length) {
        setFilas(DEMO_ROWS);
        setDemo(true);
      } else {
        setFilas(data);
        setDemo(false);
      }
      setCargando(false);
    }
    cargar();
    return () => {
      activo = false;
    };
  }, [tabla]);

  return { filas, cargando, demo };
}
