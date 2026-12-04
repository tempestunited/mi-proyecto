import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Equivalente de la ventana "Entrar" (#modalOverlay / #modalForm en el HTML original)
export default function LoginModal({ abierto, onClose }) {
  const { login } = useAuth();
  const [usuario, setUsuario] = useState('');
  const [pass, setPass] = useState('');
  const [errU, setErrU] = useState('');
  const [errP, setErrP] = useState('');

  if (!abierto) return null;

  function limpiar() {
    setUsuario('');
    setPass('');
    setErrU('');
    setErrP('');
  }

  async function onSubmit(e) {
    e.preventDefault();
    setErrU('');
    setErrP('');
    const { error } = await login(usuario, pass);
    if (error) {
      setErrP(error);
      return;
    }
    limpiar();
    onClose();
  }

  return (
    <div className="modal-overlay abierto" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <form className="modal-caja" noValidate onSubmit={onSubmit}>
        <button type="button" className="modal-cerrar" onClick={onClose} aria-label="Cerrar">
          <i className="fa-solid fa-xmark" />
        </button>
        <h3 className="modal-titulo">
          Iniciar <span>Sesión</span>
        </h3>
        <div className="modal-campo">
          <label htmlFor="loginUsuario">Usuario</label>
          <input
            id="loginUsuario"
            type="text"
            placeholder="Pepito_Perez23"
            autoComplete="username"
            value={usuario}
            onChange={(e) => setUsuario(e.target.value)}
            className={errU ? 'invalido' : usuario ? 'valido' : ''}
          />
          <span className="modal-error">{errU}</span>
        </div>
        <div className="modal-campo">
          <label htmlFor="loginPassword">Contraseña</label>
          <input
            id="loginPassword"
            type="password"
            placeholder="••••••••"
            autoComplete="current-password"
            value={pass}
            onChange={(e) => setPass(e.target.value)}
          />
          <span className="modal-error">{errP}</span>
        </div>
        <button type="submit" className="modal-submit">
          Entrar
        </button>
        <p className="modal-pie">
          ¿No tienes cuenta?{' '}
          <Link to="/registro" onClick={onClose}>
            Regístrate aquí
          </Link>
        </p>
      </form>
    </div>
  );
}
