import { useCallback, useEffect, useState } from 'react';
import { supabase, SIN_SUPABASE } from '../lib/supabaseClient';
import { useToast } from '../context/ToastContext';

// Puerto simplificado y funcional de admin.html: trae los datos reales de las
// tablas que ya usa el resto del sitio (jugadores/duelos de los dos rankings,
// perfiles/admins/rangos, inscripciones y contenido) para gestionarlos desde un panel.
// Nota de alcance: galería, objetos de combinación y moderación de combos/foro
// del admin.html original no se portaron aquí; se gestionan directamente
// desde sus propias páginas (Combinaciones ya permite borrar lo propio).
export default function useAdminData() {
  const toast = useToast();
  const [cargando, setCargando] = useState(true);
  const [perfiles, setPerfiles] = useState([]);
  const [admins, setAdmins] = useState([]);
  const [rangos, setRangos] = useState([]);
  const [jugadoresOf, setJugadoresOf] = useState([]);
  const [duelosOf, setDuelosOf] = useState([]);
  const [jugadoresComp, setJugadoresComp] = useState([]);
  const [duelosComp, setDuelosComp] = useState([]);
  const [contenido, setContenido] = useState([]);
  const [inscripciones, setInscripciones] = useState([]);

  const cargarTodo = useCallback(async () => {
    if (SIN_SUPABASE) {
      setCargando(false);
      return;
    }
    setCargando(true);
    const [per, adm, rg, jOf, dOf, jComp, dComp, con, insc] = await Promise.all([
      supabase.from('perfiles').select('id, usuario, creado_en, rango').order('creado_en', { ascending: false }),
      supabase.from('admins').select('user_id, rol'),
      supabase.from('rangos').select('*').order('orden'),
      supabase.from('jugadores').select('*').order('elo', { ascending: false }),
      supabase.from('duelos').select('*').order('jugado_en', { ascending: false }).limit(100),
      supabase.from('jugadores_comp').select('*').order('elo', { ascending: false }),
      supabase.from('duelos_comp').select('*').order('jugado_en', { ascending: false }).limit(100),
      supabase.from('contenido').select('*').order('seccion').order('orden'),
      supabase.from('inscripciones').select('id, torneo_id, creado_en, perfiles(usuario), contenido(titulo)').order('creado_en', { ascending: false }),
    ]);
    setPerfiles(per.data || []);
    setAdmins(adm.data || []);
    setRangos(rg.data || []);
    setJugadoresOf(jOf.data || []);
    setDuelosOf(dOf.data || []);
    setJugadoresComp(jComp.data || []);
    setDuelosComp(dComp.data || []);
    setContenido(con.data || []);
    setInscripciones(insc.data || []);
    setCargando(false);
  }, []);

  useEffect(() => {
    cargarTodo();
  }, [cargarTodo]);

  const tabla = (modo) => ({
    jugadores: modo === 'comp' ? 'jugadores_comp' : 'jugadores',
    duelos: modo === 'comp' ? 'duelos_comp' : 'duelos',
  });

  const agregarJugador = useCallback(
    async (nombre, modo) => {
      const n = nombre.trim();
      if (n.length < 2 || n.length > 30) {
        toast('El nombre debe tener entre 2 y 30 caracteres.');
        return;
      }
      const { error } = await supabase.from(tabla(modo).jugadores).insert({ nombre: n });
      if (error) {
        toast(error.code === '23505' ? 'Ese jugador ya existe.' : 'No se pudo añadir.');
        return;
      }
      toast('Jugador añadido.');
      cargarTodo();
    },
    [toast, cargarTodo]
  );

  const registrarDuelo = useCallback(
    async ({ jugadorA, jugadorB, ganador, evento, evidenciaUrl, fecha }, modo) => {
      if (!jugadorA || !jugadorB || jugadorA === jugadorB) {
        toast('Elige dos jugadores distintos.');
        return;
      }
      if (!ganador) {
        toast('Elige quién ganó.');
        return;
      }
      const fila = {
        jugador_a: jugadorA,
        jugador_b: jugadorB,
        ganador,
        evento: evento?.trim() || null,
        evidencia_url: evidenciaUrl?.trim() || null,
        jugado_en: fecha ? new Date(fecha).toISOString() : new Date().toISOString(),
      };
      const { error } = await supabase.from(tabla(modo).duelos).insert(fila);
      if (error) {
        toast('No se pudo registrar el duelo.');
        return;
      }
      toast('Duelo registrado. El Elo se recalculó.');
      await cargarTodo();
    },
    [toast, cargarTodo]
  );

  const anularDuelo = useCallback(
    async (id, modo) => {
      const { data, error } = await supabase.from(tabla(modo).duelos).update({ anulado: true }).eq('id', id).select();
      if (error || !data?.length) {
        toast('No se pudo anular.');
        return;
      }
      toast('Duelo anulado.');
      await cargarTodo();
    },
    [toast, cargarTodo]
  );

  const togglePublicado = useCallback(
    async (fila) => {
      const { error } = await supabase.from('contenido').update({ publicado: !fila.publicado }).eq('id', fila.id);
      if (error) {
        toast('No se pudo actualizar.');
        return;
      }
      cargarTodo();
    },
    [toast, cargarTodo]
  );

  const borrarContenido = useCallback(
    async (id) => {
      if (!window.confirm('¿Eliminar esta fila de contenido?')) return;
      const { error } = await supabase.from('contenido').delete().eq('id', id);
      if (error) {
        toast('No se pudo eliminar.');
        return;
      }
      toast('Eliminado.');
      cargarTodo();
    },
    [toast, cargarTodo]
  );

  const toggleAdmin = useCallback(
    async (userId, esAdminActual) => {
      const q = !esAdminActual
        ? supabase.from('admins').insert({ user_id: userId, rol: 'admin' }).select()
        : supabase.from('admins').delete().eq('user_id', userId).select();
      const { error } = await q;
      if (error) {
        toast('No se pudo actualizar el rol.');
        return;
      }
      toast('Rol actualizado.');
      cargarTodo();
    },
    [toast, cargarTodo]
  );

  return {
    cargando,
    perfiles,
    admins,
    rangos,
    jugadoresOf,
    duelosOf,
    jugadoresComp,
    duelosComp,
    contenido,
    inscripciones,
    agregarJugador,
    registrarDuelo,
    anularDuelo,
    togglePublicado,
    borrarContenido,
    toggleAdmin,
    recargar: cargarTodo,
  };
}
