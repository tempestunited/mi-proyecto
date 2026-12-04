import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-grid">
        <div>
          <p className="footer-logo">
            GUARIDA <span>DRACONICA</span>
          </p>
          <p className="footer-slogan">Tu portal de noticias, torneos y eventos gamer.</p>
          <div className="footer-redes">
            <a href="https://www.facebook.com/share/g/1F5JUXiEAT/" className="footer-red"><i className="fa-brands fa-facebook" /></a>
            <a href="https://discord.gg/a877AMgH6" className="footer-red"><i className="fa-brands fa-discord" /></a>
            <a href="https://www.facebook.com/share/g/1JA7L7tTZp/" className="footer-red"><i className="fa-brands fa-facebook" /></a>
            <a href="https://chat.whatsapp.com/E2L1P5HkYa9Aog9ZKnJuWw?s=cl&p=a&iam=2" className="footer-red"><i className="fa-brands fa-whatsapp" /></a>
          </div>
        </div>
        <div className="footer-col">
          <h4>Secciones</h4>
          <ul>
            <li><Link to="/">Inicio</Link></li>
            <li><Link to="/noticias">Draconica Clan</Link></li>
            <li><Link to="/eventos">Eventos</Link></li>
            <li><Link to="/torneos">Torneos</Link></li>
            <li><Link to="/ranking">Ranking de Duelos</Link></li>
            <li><Link to="/ranking-competitivo">Ranking Competitivo</Link></li>
            <li><Link to="/tierlist">Tier list</Link></li>
            <li><Link to="/combinaciones">Combinaciones</Link></li>
          </ul>
        </div>
        <div className="footer-col">
          <h4>Cuenta</h4>
          <ul>
            <li><Link to="/registro">Registrarse</Link></li>
            <li><Link to="/login">Iniciar Sesión</Link></li>
          </ul>
        </div>
      </div>
      <div className="footer-bottom">
        <p>© 2026 GUARIDA DRACONICA — Todos los derechos reservados</p>
      </div>
    </footer>
  );
}
