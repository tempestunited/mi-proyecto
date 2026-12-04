import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import LoginModal from './LoginModal';
import { useAuth } from '../context/AuthContext';

const LINKS = [
  ['/', 'Inicio'],
  ['/noticias', 'Draconica Clan'],
  ['/eventos', 'Eventos'],
  ['/torneos', 'Torneos'],
  ['/ranking', 'Ranking de duelos'],
  ['/ranking-competitivo', 'Ranking competitivo'],
  ['/tierlist', 'Tier list'],
  ['/combinaciones', 'Combinaciones'],
];

export default function Navbar() {
  const [abierto, setAbierto] = useState(false);
  const [loginAbierto, setLoginAbierto] = useState(false);
  const { user, rol } = useAuth();
  const links = rol ? [...LINKS, ['/admin', 'Admin'], ['/torneo-especial', 'Torneo especial']] : LINKS;

  return (
    <>
      <header className="navbar-gamer">
        <NavLink to="/" className="logo">
          GUARIDA <span>DRACONICA</span>
        </NavLink>
        <button className="hamburger" aria-label="Abrir menú" onClick={() => setAbierto((v) => !v)}>
          <i className="fa-solid fa-bars" />
        </button>
        <nav>
          <ul className={`nav-links${abierto ? ' abierto' : ''}`}>
            {links.map(([to, label]) => (
              <li key={to}>
                <NavLink to={to} end={to === '/'} onClick={() => setAbierto(false)}>
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="nav-actions">
          {!user && (
            <button className="btn-gamer btn-login" onClick={() => setLoginAbierto(true)}>
              Entrar
            </button>
          )}
          {!user && (
            <NavLink to="/registro" className="btn-gamer btn-register">
              Registrarse
            </NavLink>
          )}
        </div>
      </header>
      <LoginModal abierto={loginAbierto} onClose={() => setLoginAbierto(false)} />
    </>
  );
}
