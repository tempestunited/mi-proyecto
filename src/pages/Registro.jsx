import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Registro() {
  const { registro } = useAuth();
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    setEnviando(true);
    const res = await registro(usuario.trim(), password);
    setEnviando(false);
    if (!res.error) {
      navigate('/');
    } else {
      setError(res.error);
    }
  }

  return (
    <main className="form-page">
      <div className="form-caja">
        <h2 className="form-titulo">
          Crear <span>Cuenta</span>
        </h2>
        <p className="form-subtitulo">Únete a la comunidad gamer más grande</p>

        <form id="formRegistro" noValidate onSubmit={onSubmit}>
          <div className="form-campo">
            <label htmlFor="inputUsuario">Usuario</label>
            <input
              type="text"
              id="inputUsuario"
              placeholder="Ej. Pepito_Perez23"
              maxLength={20}
              autoComplete="username"
              value={usuario}
              onChange={(e) => setUsuario(e.target.value)}
            />
          </div>

          <div className="form-campo">
            <label htmlFor="inputPassword">Contraseña</label>
            <input
              type="password"
              id="inputPassword"
              placeholder="Mín. 6 caracteres, 1 mayúscula y 1 número"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && <p className="form-error form-error--general">{error}</p>}

          <button type="submit" className="form-submit" disabled={enviando}>
            {enviando ? 'Creando...' : 'Crear cuenta'}
          </button>

          <p className="form-pie">
            ¿Ya tienes cuenta? <Link to="/login">Inicia sesión aquí</Link>
          </p>
        </form>
      </div>
    </main>
  );
}
