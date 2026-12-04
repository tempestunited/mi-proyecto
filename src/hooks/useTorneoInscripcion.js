import { useCallback, useEffect, useState } from 'react';
import { supabase, SIN_SUPABASE } from '../lib/supabaseClient';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

// Puerto fiel de torneo.js: usa la tabla `inscripciones` (torneo_id -> contenido.id,
// usuario_id lo asigna Supabase por defecto/RLS) y `perfiles.apodo`.
export default function useTorneoInscripcion() {
  const { user, perfil, recargarPerfil } = useAuth();
  const toast = useToast();
  const [inscripciones, setInscripciones] = useState([]);
  const [cargando, setCargando] = useState(false);

  const cargarInscripciones = useCallback(async () => {
    if (!user || SIN_SUPABASE) {
      setInscripciones([]);
      return;
    }
    const { data, error } = await supabase
      .from('inscripciones')
      .select('id, torneo_id, creado_en, contenido(titulo)')
      .eq('usuario_id', user.id)
      .order('creado_en', { ascending: false });
    if (!error) setInscripciones(data || []);
  }, [user]);

  useEffect(() => {
    cargarInscripciones();
  }, [cargarInscripciones]);

  const inscribir = useCallback(
    async (torneoId, titulo) => {
      if (!user) {
        toast('Inicia sesión para inscribirte al torneo.');
        return false;
      }
      if (SIN_SUPABASE) {
        toast('Conexión con la base de datos no configurada.');
        return false;
      }
      if (inscripciones.some((i) => i.torneo_id === torneoId)) {
        toast('Ya estás inscrito en este torneo.');
        return false;
      }
      setCargando(true);
      const { error } = await supabase.from('inscripciones').insert({ torneo_id: torneoId });
      setCargando(false);
      if (error) {
        const m = String(error.message || '').toLowerCase();
        toast(
          error.code === '23505'
            ? 'Ya estás inscrito en este torneo.'
            : m.includes('inscripciones') && (m.includes('does not exist') || m.includes('schema cache'))
              ? 'Falta ejecutar supabase-torneos.sql en Supabase.'
              : 'No se pudo completar el registro. Puede que las inscripciones ya estén cerradas.'
        );
        return false;
      }
      await cargarInscripciones();
      toast(`✔ Registro completado: ya estás inscrito en «${titulo}».`);
      return true;
    },
    [user, inscripciones, toast, cargarInscripciones]
  );

  const cancelar = useCallback(
    async (inscripcionId) => {
      if (SIN_SUPABASE) return;
      const { data, error } = await supabase.from('inscripciones').delete().eq('id', inscripcionId).select();
      if (error || !data?.length) {
        toast('No se pudo cancelar la inscripción.');
        return;
      }
      toast('Inscripción cancelada.');
      await cargarInscripciones();
    },
    [toast, cargarInscripciones]
  );

  return { inscripciones, inscribir, cancelar, cargando, apodo: perfil?.apodo || '', recargarPerfil };
}
