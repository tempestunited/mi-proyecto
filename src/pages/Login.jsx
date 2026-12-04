import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [usuario, setUsuario] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setError('');
    setEnviando(true);
    const res = await login(usuario.trim(), password);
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
          Iniciar <span>Sesión</span>
        </h2>
        <p className="form-subtitulo">Bienvenido de vuelta, gamer</p>

        <form id="formLogin" noValidate onSubmit={onSubmit}>
          <div className="form-campo">
            <label htmlFor="loginUsuario">Usuario</label>
            <input
              type="text"
              id="loginUsuario"
              placeholder="Pepito_Perez23"
              autoComplete="username"
              value={usuario}
              onChange={(e) => setUsuario(e.target.value)}
            />
          </div>

          <div className="form-campo">
            <label htmlFor="loginPassword">Contraseña</label>
            <input
              type="password"
              id="loginPassword"
              placeholder="••••••••"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && <p className="form-error form-error--general">{error}</p>}

          <button type="submit" className="form-submit" disabled={enviando}>
            {enviando ? 'Entrando...' : 'Entrar'}
          </button>

          <p className="form-pie">
            ¿No tienes cuenta? <Link to="/registro">Regístrate aquí</Link>
          </p>
        </form>
      </div>
    </main>
  );
}
