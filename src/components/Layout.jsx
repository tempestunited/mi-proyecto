import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import AhorroDatosBoton from './AhorroDatosBoton';
import PersonalizarPanel from './PersonalizarPanel';

// Envuelve todas las páginas: navbar + contenido + footer + widgets flotantes.
export default function Layout() {
  return (
    <>
      <Navbar />
      <Outlet />
      <Footer />
      <AhorroDatosBoton />
      <PersonalizarPanel />
    </>
  );
}
