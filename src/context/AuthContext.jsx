import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { supabase, correoDe } from '../lib/supabaseClient';
import { useToast } from './ToastContext';

// Equivalente en React de auth.js: sesión, login, registro, perfil y rango.
const AuthContext = createContext(null);

const RE = {
  usuario: /^[a-zA-Z0-9_]{4,20}$/,
  pass: /^(?=.*[A-Z])(?=.*[0-9]).{6,}$/,
};

function nombreDe(user) {
  return user?.user_metadata?.usuario || (user?.email || '').split('@')[0];
}

function msgError(err) {
  const m = ((err && err.message) || '').toLowerCase();
  if (m.includes('invalid login')) return 'Usuario o contraseña incorrectos.';
  if (m.includes('already registered')) return 'Ese usuario ya existe. Elige otro.';
  if (m.includes('database error')) return 'Ese nombre de usuario ya está en uso o no es válido.';
  if (m.includes('not confirmed')) return 'Supabase aún exige confirmar el correo. Desactiva esa opción.';
  if (m.includes('invalid') && m.includes('email')) return 'Supabase rechazó la dirección interna. Revisa DOMINIO en supabaseClient.js.';
  if (m.includes('rate limit')) return 'Demasiados intentos. Espera unos minutos.';
  if (m.includes('failed to fetch')) return 'No se pudo conectar con Supabase.';
  return 'Error: ' + ((err && err.message) || 'desconocido');
}

export function AuthProvider({ children }) {
  const toast = useToast();
  const [user, setUser] = useState(null);
  const [rol, setRol] = useState(null); // 'dueno' | 'admin' | null
  const [perfil, setPerfil] = useState(null); // fila de la tabla perfiles (incluye rango)
  const [rangos, setRangos] = useState([]);
  const [cargando, setCargando] = useState(true);

  const cargarPerfil = useCallback(async (u) => {
    if (!u || !supabase) {
      setRol(null);
      setPerfil(null);
      return;
    }
    const [adm, per, rg] = await Promise.all([
      supabase.from('admins').select('rol').eq('user_id', u.id).maybeSingle(),
      supabase.from('perfiles').select('*').eq('id', u.id).maybeSingle(),
      supabase.from('rangos').select('*').order('orden'),
    ]);
    setRol(adm.data ? adm.data.rol : null);
    setPerfil(per.data || null);
    setRangos(rg.data || []);
  }, []);

  useEffect(() => {
    if (!supabase) {
      setCargando(false);
      return;
    }
    supabase.auth.getSession().then(({ data }) => {
      const u = data.session?.user || null;
      setUser(u);
      cargarPerfil(u).finally(() => setCargando(false));
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_evt, session) => {
      const u = session?.user || null;
      setUser(u);
      cargarPerfil(u);
    });
    return () => sub.subscription.unsubscribe();
  }, [cargarPerfil]);

  const login = useCallback(
    async (usuario, pass) => {
      const okU = RE.usuario.test(usuario);
      const okP = pass.length >= 6;
      if (!okU) return { error: 'Usuario inválido (letras, números y _, de 4 a 20 caracteres).' };
      if (!okP) return { error: 'La contraseña debe tener al menos 6 caracteres.' };
      if (!supabase) return { error: 'Falta conectar Supabase: revisa tu archivo .env.' };
      const { data, error } = await supabase.auth.signInWithPassword({
        email: correoDe(usuario),
        password: pass,
      });
      if (error) return { error: msgError(error) };
      toast(`¡Bienvenido de vuelta, ${nombreDe(data.user)}!`);
      return { error: null };
    },
    [toast]
  );

  const registro = useCallback(async (usuario, pass) => {
    const okU = RE.usuario.test(usuario);
    const okP = RE.pass.test(pass);
    if (!okU) return { error: 'Usa letras, números y _ (de 4 a 20 caracteres).' };
    if (!okP) return { error: 'Mínimo 6 caracteres, una mayúscula y un número.' };
    if (!supabase) return { error: 'Falta conectar Supabase: revisa tu archivo .env.' };
    const { data, error } = await supabase.auth.signUp({
      email: correoDe(usuario),
      password: pass,
      options: { data: { usuario } },
    });
    if (error) return { error: msgError(error) };
    if (data.user && data.user.identities && data.user.identities.length === 0) {
      return { error: 'Ese usuario ya existe. Elige otro.' };
    }
    if (!data.session) return { error: 'Cuenta creada, pero Supabase exige confirmar un correo. Desactiva esa opción.' };
    return { error: null, usuario };
  }, []);

  const salir = useCallback(async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    toast('Sesión cerrada.');
  }, [toast]);

  const recargarPerfil = useCallback(() => cargarPerfil(user), [cargarPerfil, user]);

  const value = useMemo(
    () => ({
      user,
      rol,
      perfil,
      rangos,
      cargando,
      nombre: user ? nombreDe(user) : '',
      login,
      registro,
      salir,
      recargarPerfil,
    }),
    [user, rol, perfil, rangos, cargando, login, registro, salir, recargarPerfil]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
