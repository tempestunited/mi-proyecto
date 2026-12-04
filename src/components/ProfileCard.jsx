import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import useTorneoInscripcion from '../hooks/useTorneoInscripcion';
import { supabase, SIN_SUPABASE } from '../lib/supabaseClient';

const APODO_OK = /^[\p{L}\p{N}_.\- ]{2,20}$/u;

// Puerto de auth.js (pintarPerfil/pintarPerfilExtra) + torneo.js (apodo/inscripciones).
export default function ProfileCard() {
  const { user, perfil, rangos, nombre, salir } = useAuth();
  const { inscripciones, cancelar } = useTorneoInscripcion();
  const [apodoAbierto, setApodoAbierto] = useState(false);

  if (!user) return null;

  const rango = rangos?.find((r) => r.id === perfil?.rango_id);

  return (
    <div className="perfil-card">
      <div className="perfil-card__cab">
        <img
          className="perfil-card__avatar"
          src={perfil?.avatar_url || '/img/avatar-default.png'}
          alt={`Avatar de ${nombre}`}
        />
        <div>
          <h3 className="perfil-card__nombre">{nombre}</h3>
          {rango && (
            <span className="perfil-card__rango" style={{ color: rango.color || undefined }}>
              {rango.nombre}
            </span>
          )}
        </div>
      </div>

      <div className="perfil-torneo">
        <div className="pt-fila">
          <span className="pt-et">APODO</span>
          <span className="pt-val">{perfil?.apodo ? perfil.apodo : <em>Sin apodo</em>}</span>
          <button type="button" className="pt-btn" onClick={() => setApodoAbierto(true)}>
            {perfil?.apodo ? '✎ Cambiar' : '+ Elegir apodo'}
          </button>
        </div>
        <div className="pt-fila">
          <span className="pt-et">TORNEO</span>
          <span className="pt-val">
            {inscripciones.length === 0 ? (
              <>
                <em>Sin inscripción</em> · <a href="/torneos">ver torneos</a>
              </>
            ) : (
              inscripciones.map((i) => (
                <span key={i.id}>
                  🏆 {i.contenido?.titulo || 'Torneo'}
                  <button
                    type="button"
                    className="pt-x"
                    title="Cancelar inscripción"
                    aria-label="Cancelar inscripción"
                    onClick={() => cancelar(i.id)}
                  >
                    ✕
                  </button>
                  <br />
                </span>
              ))
            )}
          </span>
        </div>
      </div>

      <div className="perfil-card__acciones">
        <button type="button" onClick={salir}>
          Cerrar sesión
        </button>
      </div>

      {apodoAbierto && <ApodoModal onClose={() => setApodoAbierto(false)} />}
    </div>
  );
}

function ApodoModal({ onClose }) {
  const { perfil, recargarPerfil } = useAuth();
  const toast = useToast();
  const [valor, setValor] = useState(perfil?.apodo || '');
  const [error, setError] = useState('');

  async function guardar(e) {
    e.preventDefault();
    const apodo = valor.trim().replace(/\s+/g, ' ');
    if (!APODO_OK.test(apodo)) {
      setError('De 2 a 20 caracteres: letras, números, espacios, guion, guion bajo o punto.');
      return;
    }
    if (SIN_SUPABASE) {
      onClose();
      return;
    }
    const { data, error: err } = await supabase.from('perfiles').update({ apodo }).eq('id', perfil.id).select();
    if (err || !data?.length) {
      setError(err && err.code === '23505' ? 'Ese apodo ya está en uso. Elige otro.' : 'No se pudo guardar el apodo. Prueba de nuevo.');
      return;
    }
    await recargarPerfil();
    toast('Apodo guardado: ' + apodo);
    onClose();
  }

  return (
    <div className="modal-overlay abierto" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <form className="modal-caja" noValidate onSubmit={guardar}>
        <button type="button" className="modal-cerrar" onClick={onClose} aria-label="Cerrar">
          <i className="fa-solid fa-xmark" />
        </button>
        <h3 className="modal-titulo">
          Tu <span>apodo</span> de competidor
        </h3>
        <p className="pt-texto">
          Elige con qué apodo quieres que te reconozcan en los torneos. Puedes cambiarlo cuando quieras desde tu
          perfil, en el inicio.
        </p>
        <div className="modal-campo">
          <label htmlFor="apodoInput">Apodo</label>
          <input
            id="apodoInput"
            type="text"
            maxLength={20}
            autoComplete="off"
            placeholder="Ej. Sombra Carmesí"
            value={valor}
            onChange={(e) => setValor(e.target.value)}
          />
          <span className="modal-error">{error}</span>
        </div>
        <button type="submit" className="modal-submit">
          Guardar apodo
        </button>
        <p className="modal-pie">
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              onClose();
            }}
          >
            Ahora no
          </a>
        </p>
      </form>
    </div>
  );
}
