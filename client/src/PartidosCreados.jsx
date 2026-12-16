import { useEffect, useState } from 'react';
import { obtenerMisPartidos } from './api.js';

export function PartidosCreados({ onBack, onGoToCrearPartido, onRedirectLogin }) {
  const [partidos, setPartidos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function cargarPartidos() {
      setLoading(true);
      setError(null);
      try {
        const result = await obtenerMisPartidos();
        if (cancelled) return;
        if (result.ok) {
          setPartidos(result.data.partidos || []);
        } else if (result.status === 401) {
          setError('Sesión caducada. Serás redirigido a la pantalla de inicio de sesión.');
          if (onRedirectLogin) onRedirectLogin();
        } else {
          setError(result.error || 'No se pudieron cargar los partidos');
        }
      } catch {
        if (cancelled) return;
        setError('No se ha podido conectar con el servidor');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    cargarPartidos();

    return () => {
      cancelled = true;
    };
  }, [onRedirectLogin]);

  const formatearFecha = (fechaISO) => {
    const d = new Date(fechaISO);
    if (isNaN(d.getTime())) return fechaISO;
    const dia = String(d.getDate()).padStart(2, '0');
    const mes = String(d.getMonth() + 1).padStart(2, '0');
    const anio = String(d.getFullYear()).slice(-2);
    return `${dia}/${mes}/${anio}`;
  };

  if (loading) {
    return (
      <section className="section">
        <div className="container">
          <h2>Mis partidos</h2>
          <p>Cargando partidos…</p>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="section">
        <div className="container">
          <h2>Mis partidos</h2>
          <div className="error-message" role="alert">{error}</div>
          {onBack && (
            <button type="button" onClick={onBack}>
              Volver al inicio
            </button>
          )}
        </div>
      </section>
    );
  }

  if (partidos.length === 0) {
    return (
      <section className="section">
        <div className="container">
          <h2>Mis partidos</h2>
          <p>
            Vaya, parece que no hay partidos planeados en éste momento,{' '}
            <button
              type="button"
              onClick={onGoToCrearPartido}
              className="enlace"
            >
              ¿te animas a crear tu uno?
            </button>
          </p>
          {onBack && (
            <button type="button" onClick={onBack}>
              Volver al inicio
            </button>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="section">
      <div className="container">
        <h2>Mis partidos</h2>
        <div className="partidos-lista">
          {partidos.map((p) => (
            <div key={p.id} className="partido-card">
              <h3>{p.título}</h3>
              <p>
                <strong>Fecha:</strong> {formatearFecha(p.fecha)}
              </p>
              <p>
                <strong>Hora:</strong> {p.hora}
              </p>
              <p>
                <strong>Modalidad:</strong> {p.modalidad}
              </p>
              <p>
                <strong>Precio:</strong> {p.precio} €
              </p>
              <p>
                <strong>Plazas:</strong> {p.maximoJugadores}
              </p>
              <p>
                <strong>Organizador:</strong>{' '}
                {p.organizador && typeof p.organizador === 'object'
                  ? p.organizador.name || p.organizador.email
                  : p.organizador}
              </p>
            </div>
          ))}
        </div>
        {onBack && (
          <button type="button" onClick={onBack}>
            Volver al inicio
          </button>
        )}
      </div>
    </section>
  );
}

export default PartidosCreados;
