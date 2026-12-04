import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase, SIN_SUPABASE } from '../lib/supabaseClient';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { guardarArchivo, listarArchivos, borrarArchivo } from '../lib/idb';

const CLAVE_FONDO = 'guarida.fondo'; // { modo:'color'|'aurora'|'neon'|'custom', color, archivoId }
const CLAVE_MUSICA = 'guarida.musica'; // { activa:true/false, volumen }

function leerJSON(clave, porDefecto) {
  try {
    const v = localStorage.getItem(clave);
    return v ? JSON.parse(v) : porDefecto;
  } catch {
    return porDefecto;
  }
}
function guardarJSON(clave, valor) {
  try {
    localStorage.setItem(clave, JSON.stringify(valor));
  } catch {
    /* sin almacenamiento */
  }
}

// Puerto de personalizar.js: fondo (color / aurora / neón / imagen-video propio vía IndexedDB),
// lista de música (IndexedDB) con reproductor, y subida de foto de perfil a Supabase Storage.
export default function usePersonalizar() {
  const { user, recargarPerfil } = useAuth();
  const mostrar = useToast();

  const [fondo, setFondoState] = useState(() => leerJSON(CLAVE_FONDO, { modo: 'aurora', color: '#7a1fa2' }));
  const [archivoFondoUrl, setArchivoFondoUrl] = useState(null);
  const [archivoFondoTipo, setArchivoFondoTipo] = useState(null); // 'image' | 'video'

  const [listaMusica, setListaMusica] = useState([]);
  const [pistaActual, setPistaActual] = useState(0);
  const [reproduciendo, setReproduciendo] = useState(false);
  const [aleatorio, setAleatorio] = useState(false);
  const [repetir, setRepetir] = useState(false);
  const audioRef = useRef(null);
  const urlAudioRef = useRef(null);

  // --- Fondo ---
  const aplicarFondo = useCallback(async (nuevo) => {
    setFondoState(nuevo);
    guardarJSON(CLAVE_FONDO, { modo: nuevo.modo, color: nuevo.color });
    if (nuevo.modo === 'custom' && nuevo.archivoId) {
      const archivos = await listarArchivos('fondo');
      const registro = archivos.find((a) => a.id === nuevo.archivoId);
      if (registro) {
        const url = URL.createObjectURL(registro.blob);
        setArchivoFondoUrl(url);
        setArchivoFondoTipo(registro.blob.type.startsWith('video') ? 'video' : 'image');
        return;
      }
    }
    setArchivoFondoUrl(null);
    setArchivoFondoTipo(null);
  }, []);

  const subirFondo = useCallback(
    async (archivo) => {
      if (!archivo) return;
      const id = await guardarArchivo('fondo', archivo, archivo.name);
      await aplicarFondo({ modo: 'custom', archivoId: id, color: fondo.color });
      mostrar('Fondo personalizado aplicado');
    },
    [aplicarFondo, fondo.color, mostrar]
  );

  useEffect(() => {
    aplicarFondo(fondo);
    // solo al montar: restaura el fondo guardado (incluye buscar el blob si era custom)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // --- Música ---
  const refrescarLista = useCallback(async () => {
    const archivos = await listarArchivos('musica');
    setListaMusica(archivos);
  }, []);

  useEffect(() => {
    refrescarLista();
  }, [refrescarLista]);

  const agregarMusica = useCallback(
    async (archivos) => {
      for (const archivo of archivos) {
        await guardarArchivo('musica', archivo, archivo.name);
      }
      await refrescarLista();
      mostrar(archivos.length > 1 ? 'Canciones agregadas' : 'Canción agregada');
    },
    [refrescarLista, mostrar]
  );

  const quitarMusica = useCallback(
    async (id) => {
      await borrarArchivo(id);
      await refrescarLista();
    },
    [refrescarLista]
  );

  useEffect(() => {
    if (!listaMusica.length) {
      setArchivoFondoTipo((t) => t); // no-op, mantiene lint contento
      if (urlAudioRef.current) URL.revokeObjectURL(urlAudioRef.current);
      urlAudioRef.current = null;
      return;
    }
    const pista = listaMusica[pistaActual % listaMusica.length];
    if (!pista) return;
    if (urlAudioRef.current) URL.revokeObjectURL(urlAudioRef.current);
    const url = URL.createObjectURL(pista.blob);
    urlAudioRef.current = url;
    if (audioRef.current) {
      audioRef.current.src = url;
      if (reproduciendo) audioRef.current.play().catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listaMusica, pistaActual]);

  const siguientePista = useCallback(() => {
    if (!listaMusica.length) return;
    setPistaActual((i) => (aleatorio ? Math.floor(Math.random() * listaMusica.length) : (i + 1) % listaMusica.length));
  }, [listaMusica.length, aleatorio]);

  const anteriorPista = useCallback(() => {
    if (!listaMusica.length) return;
    setPistaActual((i) => (i - 1 + listaMusica.length) % listaMusica.length);
  }, [listaMusica.length]);

  const alternarReproduccion = useCallback(() => {
    setReproduciendo((r) => {
      const nuevo = !r;
      if (audioRef.current) {
        if (nuevo) audioRef.current.play().catch(() => {});
        else audioRef.current.pause();
      }
      return nuevo;
    });
  }, []);

  const onFinPista = useCallback(() => {
    if (repetir && audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => {});
      return;
    }
    siguientePista();
  }, [repetir, siguientePista]);

  // --- Avatar (Supabase Storage) ---
  const subirAvatar = useCallback(
    async (archivo) => {
      if (!user) {
        mostrar('Inicia sesión para cambiar tu foto');
        return;
      }
      if (SIN_SUPABASE) {
        mostrar('Conexión con la base de datos no configurada');
        return;
      }
      try {
        const bitmap = await createImageBitmap(archivo);
        const tam = 256;
        const canvas = document.createElement('canvas');
        canvas.width = tam;
        canvas.height = tam;
        const ctx = canvas.getContext('2d');
        const lado = Math.min(bitmap.width, bitmap.height);
        const sx = (bitmap.width - lado) / 2;
        const sy = (bitmap.height - lado) / 2;
        ctx.drawImage(bitmap, sx, sy, lado, lado, 0, 0, tam, tam);
        const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/webp', 0.85));
        const ruta = `${user.id}/avatar.webp`;
        const { error: errSubida } = await supabase.storage.from('avatares').upload(ruta, blob, {
          upsert: true,
          contentType: 'image/webp',
        });
        if (errSubida) throw errSubida;
        const { data } = supabase.storage.from('avatares').getPublicUrl(ruta);
        const url = `${data.publicUrl}?t=${Date.now()}`;
        const { error: errPerfil } = await supabase.from('perfiles').update({ avatar_url: url }).eq('id', user.id);
        if (errPerfil) throw errPerfil;
        await recargarPerfil();
        mostrar('Foto de perfil actualizada');
      } catch (e) {
        mostrar('No se pudo actualizar la foto: ' + (e.message || 'error desconocido'));
      }
    },
    [user, mostrar, recargarPerfil]
  );

  return {
    fondo,
    archivoFondoUrl,
    archivoFondoTipo,
    aplicarFondo,
    subirFondo,
    listaMusica,
    pistaActual,
    reproduciendo,
    aleatorio,
    repetir,
    setAleatorio,
    setRepetir,
    agregarMusica,
    quitarMusica,
    siguientePista,
    anteriorPista,
    alternarReproduccion,
    onFinPista,
    audioRef,
    subirAvatar,
  };
}
