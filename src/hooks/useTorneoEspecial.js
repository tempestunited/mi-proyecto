import { useCallback, useEffect, useState } from 'react';

// Puerto de la herramienta de torneo especial: a diferencia del resto del sitio,
// el original (guarida_draconica_panel_de_torneo_especial.html) no usa Supabase —
// guarda todo en localStorage del navegador del admin. Aquí se replica esa misma idea
// con hooks de React en vez de manipulación directa del DOM.
const CLAVES = {
  jugadores: 'gd_torneo_jugadores',
  bracket: 'gd_torneo_bracket',
  historial: 'gd_torneo_historial',
};

function leer(clave, porDefecto) {
  try {
    const v = JSON.parse(localStorage.getItem(clave));
    return v ?? porDefecto;
  } catch {
    return porDefecto;
  }
}

function barajar(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function nombreRonda(nParticipantesRonda) {
  if (nParticipantesRonda <= 2) return 'Final';
  if (nParticipantesRonda <= 4) return 'Semifinal';
  if (nParticipantesRonda <= 8) return 'Cuartos de final';
  if (nParticipantesRonda <= 16) return 'Octavos de final';
  return `Ronda de ${nParticipantesRonda}`;
}

function generarBracketDesdeNombres(nombres) {
  const barajados = barajar(nombres);
  const ronda0 = [];
  for (let i = 0; i < barajados.length; i += 2) {
    ronda0.push({
      a: barajados[i],
      b: barajados[i + 1] || null, // null = bye (pasa directo)
      ganador: barajados[i + 1] ? null : barajados[i],
    });
  }
  return [{ nombre: nombreRonda(barajados.length), partidos: ronda0 }];
}

export default function useTorneoEspecial() {
  const [jugadores, setJugadores] = useState(() => leer(CLAVES.jugadores, []));
  const [bracket, setBracket] = useState(() => leer(CLAVES.bracket, []));
  const [historial, setHistorial] = useState(() => leer(CLAVES.historial, []));
  const [ruletaGirando, setRuletaGirando] = useState(false);
  const [ruletaResultado, setRuletaResultado] = useState(null);

  useEffect(() => {
    localStorage.setItem(CLAVES.jugadores, JSON.stringify(jugadores));
  }, [jugadores]);
  useEffect(() => {
    localStorage.setItem(CLAVES.bracket, JSON.stringify(bracket));
  }, [bracket]);
  useEffect(() => {
    localStorage.setItem(CLAVES.historial, JSON.stringify(historial));
  }, [historial]);

  const agregarJugador = useCallback((nombre) => {
    const n = nombre.trim();
    if (!n) return;
    setJugadores((prev) => (prev.includes(n) ? prev : [...prev, n]));
  }, []);

  const quitarJugador = useCallback((nombre) => {
    setJugadores((prev) => prev.filter((n) => n !== nombre));
  }, []);

  const generarBracket = useCallback(() => {
    if (jugadores.length < 2) return;
    setBracket(generarBracketDesdeNombres(jugadores));
    setHistorial((h) => [{ texto: `Bracket generado con ${jugadores.length} participantes.`, fecha: new Date().toISOString() }, ...h]);
  }, [jugadores]);

  const reiniciar = useCallback(() => {
    if (!window.confirm('¿Reiniciar el torneo? Se perderá el bracket actual.')) return;
    setBracket([]);
    setHistorial((h) => [{ texto: 'Torneo reiniciado.', fecha: new Date().toISOString() }, ...h]);
  }, []);

  const declararGanador = useCallback(
    (rondaIdx, partidoIdx, ganador) => {
      setBracket((prev) => {
        const copia = prev.map((r) => ({ ...r, partidos: r.partidos.map((p) => ({ ...p })) }));
        copia[rondaIdx].partidos[partidoIdx].ganador = ganador;
        // Si todos los partidos de esta ronda ya tienen ganador y no existe la siguiente, la crea.
        const rondaActual = copia[rondaIdx];
        const todosListos = rondaActual.partidos.every((p) => p.ganador);
        if (todosListos && !copia[rondaIdx + 1]) {
          const ganadores = rondaActual.partidos.map((p) => p.ganador);
          if (ganadores.length > 1) {
            const siguientes = [];
            for (let i = 0; i < ganadores.length; i += 2) {
              siguientes.push({ a: ganadores[i], b: ganadores[i + 1] || null, ganador: ganadores[i + 1] ? null : ganadores[i] });
            }
            copia.push({ nombre: nombreRonda(ganadores.length), partidos: siguientes });
          }
        }
        return copia;
      });
      setHistorial((h) => [{ texto: `${ganador} avanza de ronda.`, fecha: new Date().toISOString() }, ...h]);
    },
    []
  );

  const girarRuleta = useCallback(
    (opciones) => {
      if (!opciones?.length || ruletaGirando) return;
      setRuletaGirando(true);
      setRuletaResultado(null);
      setTimeout(() => {
        const elegido = opciones[Math.floor(Math.random() * opciones.length)];
        setRuletaResultado(elegido);
        setRuletaGirando(false);
        setHistorial((h) => [{ texto: `Ruleta: salió «${elegido}».`, fecha: new Date().toISOString() }, ...h]);
      }, 1800);
    },
    [ruletaGirando]
  );

  const campeon =
    bracket.length && bracket[bracket.length - 1].partidos.length === 1 ? bracket[bracket.length - 1].partidos[0].ganador : null;

  return {
    jugadores,
    bracket,
    historial,
    campeon,
    ruletaGirando,
    ruletaResultado,
    agregarJugador,
    quitarJugador,
    generarBracket,
    reiniciar,
    declararGanador,
    girarRuleta,
  };
}
