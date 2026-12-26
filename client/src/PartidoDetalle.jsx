import { useEffect, useState } from 'react';
import { obtenerPartido } from './api.js';

export function PartidoDetalle({ partidoId, onBack }) {
  const [partido, setPartido] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function cargarPartido() {
      setLoading(true);
      setError(null);
      setPartido(null);
      try {
        const result = await obtenerPartido(partidoId);
        if (cancelled) return;
        if (result.ok) {
          setPartido(result.data.partido);
        } else if (result.status === 404) {
          setError('Partido no encontrado');
        } else {
          setError(result.error || 'No se pudo obtener el partido');
        }
      } catch {
        if (cancelled) return;
        setError('No se ha podido conectar con el servidor');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    cargarPartido();

    return () => {
      cancelled = true;
    };
  }, [partidoId]);

  const formatearFecha = (fechaISO) => {
    const d = new Date(fechaISO);
    if (isNaN(d.getTime())) return fechaISO;
    const dia = String(d.getDate()).padStart(2, '0');
    const mes = String(d.getMonth() + 1).padStart(2, '0');
    const anio = String(d.getFullYear()).slice(-2);
    return `${dia}/${mes}/${anio}`;
  };

  const plazasLibres = partido
    ? partido.maximoJugadores - (partido.plazasOcupadas || 0)
    : null;

  if (loading) {
    return (
      <section className="section">
        <div className="container">
          <h2>Detalle del partido</h2>
          <p>Cargando partido…</p>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="section">
        <div className="container">
          <h2>Detalle del partido</h2>
          <div className="error-message" role="alert">{error}</div>
          {onBack && (
            <button type="button" onClick={onBack}>
              Volver al listado
            </button>
          )}
        </div>
      </section>
    );
  }

  if (!partido || partido.estado !== 'abierta') {
    return (
      <section className="section">
        <div className="container">
          <h2>Detalle del partido</h2>
          <p>
            Este partido ya no está disponible para apuntarse.
          </p>
          {onBack && (
            <button type="button" onClick={onBack}>
              Volver al listado
            </button>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className="section">
      <div className="container">
        <h2>Detalle del partido</h2>
        <div className="partido-detalle">
          <p>
            <strong>Título:</strong> {partido.título}
          </p>
          <p>
            <strong>Fecha:</strong> {formatearFecha(partido.fecha)}
          </p>
          <p>
            <strong>Hora:</strong> {partido.hora}
          </p>
          <p>
            <strong>Modalidad:</strong> {partido.modalidad}
          </p>
          <p>
            <strong>Ubicación:</strong>{' '}
            {partido.polideportivo && typeof partido.polideportivo === 'object'
              ? `${partido.polideportivo.nombre}, ${partido.polideportivo.direccion}, ${partido.polideportivo.ciudad}`
              : 'Sin ubicación'}
          </p>
          <p>
            <strong>Precio:</strong> {partido.precio} €
          </p>
          <p>
            <strong>Plazas totales:</strong> {partido.maximoJugadores}
          </p>
          <p>
            <strong>Plazas libres:</strong> {plazasLibres}
          </p>
          <p>
            <strong>Plazas ocupadas:</strong> {partido.plazasOcupadas || 0}
          </p>
          <p>
            <strong>Estado:</strong> {partido.estado}
          </p>
          <p>
            <strong>Organizador:</strong>{' '}
            {partido.organizador && typeof partido.organizador === 'object'
              ? partido.organizador.name || partido.organizador.email
              : partido.organizador}
          </p>
        </div>
        {onBack && (
          <button type="button" onClick={onBack}>
            Volver al listado
          </button>
        )}
      </div>
    </section>
  );
}

export default PartidoDetalle;
