import { useEffect, useState } from 'react';
import { obtenerPartidosPublicos } from './api.js';

export function PartidosPublicos({ onBack, onSelectPartido }) {
  const [partidos, setPartidos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function cargarPartidos() {
      setLoading(true);
      setError(null);
      try {
        const result = await obtenerPartidosPublicos();
        if (cancelled) return;
        if (result.ok) {
          setPartidos(result.data.partidos || []);
        } else {
          setError(result.error || 'No se pudieron cargar los partidos públicos');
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
  }, []);

  const reintentar = () => {
    setError(null);
    setLoading(true);
    void obtenerPartidosPublicos()
      .then((result) => {
        if (result.ok) {
          setPartidos(result.data.partidos || []);
        } else {
          setError(result.error || 'No se pudieron cargar los partidos públicos');
        }
      })
      .catch(() => {
        setError('No se ha podido conectar con el servidor');
      })
      .finally(() => {
        setLoading(false);
      });
  };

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
          <h2>Partidos públicos</h2>
          <p>Cargando partidos disponibles…</p>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="section">
        <div className="container">
          <h2>Partidos públicos</h2>
          <div className="error-message" role="alert">{error}</div>
          <button type="button" onClick={reintentar}>
            Volver a intentar
          </button>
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
          <h2>Partidos públicos</h2>
          <p>No hay partidos disponibles en este momento.</p>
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
        <h2>Partidos públicos</h2>
        <div className="partidos-lista">
          {partidos.map((p) => (
            <div
              key={p.id}
              className="partido-card"
              onClick={() => onSelectPartido && onSelectPartido(p.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && onSelectPartido) {
                  onSelectPartido(p.id);
                }
              }}
            >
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
                <strong>Ubicación:</strong>{' '}
                {p.polideportivo && typeof p.polideportivo === 'object'
                  ? `${p.polideportivo.nombre}, ${p.polideportivo.ciudad}`
                  : 'Sin ubicación'}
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

export default PartidosPublicos;
