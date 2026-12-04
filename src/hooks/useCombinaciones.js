import { useCallback, useEffect, useMemo, useState } from 'react';
import { supabase, SIN_SUPABASE, SUPABASE_URL, SUPABASE_ANON_KEY } from '../lib/supabaseClient';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

// Puerto fiel de la lógica de combinaciones.html: combos_miembros + foro_comentarios
// + buckets de almacenamiento `combos` (fotos) y `combos-video` (video, subida resumible con tus-js-client).
const MAX_VIDEO = 2 * 1024 * 1024 * 1024;

function urlFoto(path) {
  if (!supabase || !path) return '';
  return supabase.storage.from('combos').getPublicUrl(path).data.publicUrl;
}
function urlVideo(path) {
  if (!supabase || !path) return '';
  return supabase.storage.from('combos-video').getPublicUrl(path).data.publicUrl;
}
export function ytId(u) {
  const m = /^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/i.exec(u || '');
  return m ? m[1] : '';
}
export function httpsOk(u) {
  return /^https:\/\/[^\s]+$/i.test(u || '');
}
function explicarError(e) {
  const t = String((e && e.message) || e || '');
  if (/413|too large|maximum allowed|exceeded/i.test(t)) return 'El archivo supera el tamaño máximo permitido. Prueba con uno más liviano.';
  if (/row-level security|403|unauthorized|violates/i.test(t)) return 'No tienes permiso para subir. Cierra sesión, vuelve a entrar e inténtalo otra vez.';
  if (/bucket not found|404/i.test(t)) return 'Falta activar el almacenamiento de videos. Avisa a un admin.';
  if (/mime|not supported|415/i.test(t)) return 'Formato de archivo no permitido.';
  return 'No se pudo publicar. Revisa tu conexión e inténtalo de nuevo.';
}

const DEMO_COMBOS = [
  {
    id: 'd1',
    nombre: 'Sombra veloz',
    clase: 'Ladrón',
    trajes: 'Capa de sombras, Botas de ceniza, Anillo carmesí',
    usuario: 'ShadowFang',
    usuario_id: null,
    imagen_path: null,
    video_path: null,
    video_url: '',
    creado_en: new Date().toISOString(),
  },
  {
    id: 'd2',
    nombre: 'Alto mago glacial',
    clase: 'Alto Mago',
    trajes: 'Báculo glacial, Túnica arcana, Anillo de maná',
    usuario: 'FrostWolf_Zz',
    usuario_id: null,
    imagen_path: null,
    video_path: null,
    video_url: '',
    creado_en: new Date().toISOString(),
  },
];

export default function useCombinaciones() {
  const { user, nombre: miNombre } = useAuth();
  const toast = useToast();
  const [combos, setCombos] = useState([]);
  const [demo, setDemo] = useState(false);
  const [cargando, setCargando] = useState(true);

  const cargar = useCallback(async () => {
    if (SIN_SUPABASE) {
      setCombos(DEMO_COMBOS);
      setDemo(true);
      setCargando(false);
      return;
    }
    const { data, error } = await supabase.from('combos_miembros').select('*').order('creado_en', { ascending: false }).limit(150);
    if (error || !data) {
      setCombos(DEMO_COMBOS);
      setDemo(true);
    } else {
      setCombos(data);
      setDemo(false);
    }
    setCargando(false);
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const clases = useMemo(() => [...new Set(combos.map((c) => c.clase))].sort((a, b) => a.localeCompare(b)), [combos]);

  const eliminar = useCallback(
    async (c) => {
      if (SIN_SUPABASE) return;
      if (c.imagen_path) await supabase.storage.from('combos').remove([c.imagen_path]);
      if (c.video_path) await supabase.storage.from('combos-video').remove([c.video_path]);
      const { data, error } = await supabase.from('combos_miembros').delete().eq('id', c.id).select();
      if (error || !data?.length) {
        toast('No se pudo eliminar.');
        return;
      }
      toast('Combinación eliminada.');
      cargar();
    },
    [toast, cargar]
  );

  const subirVideoResumible = useCallback(async (ruta, archivo, alProgreso) => {
    const { data } = await supabase.auth.getSession();
    const token = data.session && data.session.access_token;
    if (!token) throw new Error('sin sesión');
    const { Upload } = await import('tus-js-client');
    return new Promise((ok, mal) => {
      new Upload(archivo, {
        endpoint: `${SUPABASE_URL}/storage/v1/upload/resumable`,
        retryDelays: [0, 3000, 5000, 10000, 20000],
        headers: { authorization: 'Bearer ' + token, apikey: SUPABASE_ANON_KEY, 'x-upsert': 'false' },
        uploadDataDuringCreation: true,
        removeFingerprintOnSuccess: true,
        chunkSize: 6 * 1024 * 1024,
        metadata: { bucketName: 'combos-video', objectName: ruta, contentType: archivo.type, cacheControl: '3600' },
        onError: (er) => mal(er),
        onProgress: (hecho, total) => alProgreso(hecho / total),
        onSuccess: () => ok(),
      }).start();
    });
  }, []);

  const publicar = useCallback(
    async ({ nombre, clase, trajes, foto, video, videoUrl }, onProgreso) => {
      if (!user) return { error: 'Inicia sesión para subir tu combinación.' };
      if (SIN_SUPABASE) return { error: 'Falta conectar Supabase.' };
      nombre = nombre.trim().replace(/\s+/g, ' ');
      clase = clase.trim().replace(/\s+/g, ' ');
      trajes = trajes.trim().replace(/\s+/g, ' ');
      videoUrl = (videoUrl || '').trim();
      if (nombre.length < 2) return { error: 'Escribe el nombre de la combinación (mínimo 2 letras).' };
      if (clase.length < 2) return { error: 'Escribe la clase.' };
      if (trajes.length < 2) return { error: 'Escribe el nombre de los trajes.' };
      if (!foto) return { error: 'Elige la captura de tu combinación.' };
      if (!/^image\/(png|jpeg|webp|gif)$/.test(foto.type)) return { error: 'La captura debe ser JPG, PNG, WEBP o GIF.' };
      if (foto.size > 5 * 1024 * 1024) return { error: 'La imagen pesa más de 5 MB. Redúcela e inténtalo otra vez.' };
      if (videoUrl && !httpsOk(videoUrl)) return { error: 'El enlace del video debe empezar con https://' };
      if (videoUrl && video) return { error: 'Elige solo una opción para el video: enlace o archivo.' };
      if (video && !/^video\/(mp4|webm|quicktime)$/.test(video.type)) return { error: 'El video debe ser MP4, WEBM o MOV.' };
      if (video && video.size > MAX_VIDEO) return { error: 'El video pesa más de 2 GB. Comprímelo e inténtalo otra vez.' };

      const extI = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/gif': 'gif' }[foto.type];
      const extV = video ? { 'video/mp4': 'mp4', 'video/webm': 'webm', 'video/quicktime': 'mov' }[video.type] : '';
      const rutaI = user.id + '/' + crypto.randomUUID() + '.' + extI;
      const rutaV = video ? user.id + '/' + crypto.randomUUID() + '.' + extV : null;
      let subioI = false;
      let subioV = false;
      try {
        const sube = await supabase.storage.from('combos').upload(rutaI, foto, { contentType: foto.type, cacheControl: '3600' });
        if (sube.error) throw sube.error;
        subioI = true;
        if (video) {
          await subirVideoResumible(rutaV, video, onProgreso || (() => {}));
          subioV = true;
        }
        const { error } = await supabase
          .from('combos_miembros')
          .insert({ nombre, clase, trajes, imagen_path: rutaI, video_path: rutaV, video_url: videoUrl || null });
        if (error) throw error;
        await cargar();
        return { error: null };
      } catch (e) {
        if (subioI) supabase.storage.from('combos').remove([rutaI]);
        if (subioV) supabase.storage.from('combos-video').remove([rutaV]);
        return { error: explicarError(e) };
      }
    },
    [user, subirVideoResumible, cargar]
  );

  return { combos, clases, demo, cargando, eliminar, publicar, urlFoto, urlVideo, miUsuarioId: user?.id || null, miNombre };
}

export function useForo(comboId) {
  const { user } = useAuth();
  const [comentarios, setComentarios] = useState([]);
  const [cargando, setCargando] = useState(false);

  const cargar = useCallback(async () => {
    if (!comboId || SIN_SUPABASE) {
      setComentarios([]);
      return;
    }
    setCargando(true);
    const { data, error } = await supabase
      .from('foro_comentarios')
      .select('*')
      .eq('combo_id', comboId)
      .order('creado_en', { ascending: true });
    setCargando(false);
    if (!error) setComentarios(data || []);
  }, [comboId]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const comentar = useCallback(
    async (texto) => {
      if (!user) return { error: 'Inicia sesión para comentar.' };
      if (!texto.trim()) return { error: 'Escribe algo antes de enviar.' };
      const { error } = await supabase.from('foro_comentarios').insert({ combo_id: comboId, texto: texto.trim() });
      if (error) return { error: 'No se pudo enviar el comentario.' };
      await cargar();
      return { error: null };
    },
    [user, comboId, cargar]
  );

  const borrar = useCallback(
    async (id) => {
      const { data, error } = await supabase.from('foro_comentarios').delete().eq('id', id).select();
      if (error || !data?.length) return false;
      await cargar();
      return true;
    },
    [cargar]
  );

  return { comentarios, cargando, comentar, borrar, miUsuarioId: user?.id || null };
}
