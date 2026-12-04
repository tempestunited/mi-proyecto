import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Login from './pages/Login';
import Registro from './pages/Registro';
import Noticias from './pages/Noticias';
import Torneos from './pages/Torneos';
import Eventos from './pages/Eventos';
import Ranking from './pages/Ranking';
import RankingCompetitivo from './pages/RankingCompetitivo';
import TierList from './pages/TierList';
import TierListCompetitivo from './pages/TierListCompetitivo';
import Combinaciones from './pages/Combinaciones';
import Admin from './pages/Admin';
import TorneoEspecial from './pages/TorneoEspecial';
import Placeholder from './pages/Placeholder';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/noticias" element={<Noticias />} />
        <Route path="/eventos" element={<Eventos />} />
        <Route path="/torneos" element={<Torneos />} />
        <Route path="/ranking" element={<Ranking />} />
        <Route path="/ranking-competitivo" element={<RankingCompetitivo />} />
        <Route path="/tierlist" element={<TierList />} />
        <Route path="/tierlist-competitivo" element={<TierListCompetitivo />} />
        <Route path="/combinaciones" element={<Combinaciones />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/torneo-especial" element={<TorneoEspecial />} />
        <Route path="*" element={<Placeholder titulo="Página no encontrada" />} />
      </Route>
    </Routes>
  );
}
