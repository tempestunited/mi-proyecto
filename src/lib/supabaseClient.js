// Cliente único de Supabase para toda la app React.
// Antes vivía como variable global `window.sb` creada en auth.js;
// ahora cualquier componente lo importa con:  import { supabase } from '../lib/supabaseClient'
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

const configurado =
  !!SUPABASE_URL &&
  !!SUPABASE_ANON_KEY &&
  !SUPABASE_URL.includes('TU-PROYECTO');

export const supabase = configurado
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

// true si faltan las variables de entorno (modo "demo" / sin conexión)
export const SIN_SUPABASE = !configurado;

// Usado por la subida de video resumible (tus-js-client) en Combinaciones.
export { SUPABASE_URL, SUPABASE_ANON_KEY };

// Igual que en auth.js: el "usuario" de Supabase Auth es en realidad
// usuario@DOMINIO, para no pedir correo real en el registro.
// Debe coincidir exactamente con el DOMINIO usado en tu proyecto actual.
export const DOMINIO = 'gmail.com';
export const correoDe = (usuario) => `${usuario.toLowerCase()}@${DOMINIO}`;
