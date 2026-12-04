import { useEffect, useState } from 'react';
import { supabase, SIN_SUPABASE } from '../lib/supabaseClient';

// Puerto de contenido.js: trae filas publicadas de la tabla `contenido` para una
// sección dada. Si no hay filas (o no hay conexión), el componente que llama a
// este hook debe mostrar su contenido estático de respaldo (igual que el sitio original).
export default function useContenido(seccion, { ordenarPor = 'orden', asc = true } = {}) {
  const [filas, setFilas] = useState([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    let activo = true;
    async function cargar() {
      if (SIN_SUPABASE) {
        setCargando(false);
        return;
      }
      let q = supabase.from('contenido').select('*').eq('seccion', seccion).eq('publicado', true);
      q = q.order(ordenarPor, { ascending: asc });
      const { data, error } = await q;
      if (!activo) return;
      if (!error && data && data.length) setFilas(data);
      setCargando(false);
    }
    cargar();
    return () => {
      activo = false;
    };
  }, [seccion, ordenarPor, asc]);

  return { filas, cargando, hayContenido: filas.length > 0 };
}
