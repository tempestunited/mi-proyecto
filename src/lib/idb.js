// Mini helper IndexedDB para "Personalizar" (fondo/música), sin dependencias.
const DB_NAME = 'guaridaDB';
const DB_VERSION = 1;
const STORE = 'archivos'; // { id, tipo: 'fondo'|'musica', blob, nombre }

function abrirDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { keyPath: 'id', autoIncrement: true });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function conTienda(modo, fn) {
  const db = await abrirDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, modo);
    const tienda = tx.objectStore(STORE);
    const resultado = fn(tienda);
    tx.oncomplete = () => resolve(resultado?.result ?? resultado);
    tx.onerror = () => reject(tx.error);
  });
}

export async function guardarArchivo(tipo, blob, nombre) {
  const db = await abrirDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    const tienda = tx.objectStore(STORE);
    const req = tienda.add({ tipo, blob, nombre, creado: Date.now() });
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function listarArchivos(tipo) {
  const db = await abrirDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readonly');
    const tienda = tx.objectStore(STORE);
    const req = tienda.getAll();
    req.onsuccess = () => resolve(req.result.filter((r) => r.tipo === tipo));
    req.onerror = () => reject(req.error);
  });
}

export async function borrarArchivo(id) {
  const db = await abrirDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, 'readwrite');
    tx.objectStore(STORE).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export { conTienda };
