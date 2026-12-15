import { useState, useEffect } from 'react';
import { crearPartido, obtenerPolideportivos, registrarPolideportivo } from './api.js';

const MODALIDADES = ['F5', 'F7', 'F11'];

export function CrearPartido({ onBack }) {
  const [form, setForm] = useState({
    título: '',
    fecha: '',
    hora: '',
    modalidad: '',
    precio: '',
    maximoJugadores: '',
  });
  const [polideportivoSeleccionado, setPolideportivoSeleccionado] = useState('');
  const [polideportivos, setPolideportivos] = useState([]);
  const [mostrarFormPolideportivo, setMostrarFormPolideportivo] = useState(false);
  const [nuevoPolideportivo, setNuevoPolideportivo] = useState({
    nombre: '',
    direccion: '',
    ciudad: '',
  });
  const [errors, setErrors] = useState({});
  const [backendError, setBackendError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [partidoCreado, setPartidoCreado] = useState(null);

  useEffect(() => {
    let ignorar = false;
    const cargarPolideportivos = async () => {
      const result = await obtenerPolideportivos();
      if (!ignorar && result.ok) {
        setPolideportivos(result.data.polideportivos || []);
      }
    };
    cargarPolideportivos();
    return () => {
      ignorar = true;
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));

    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }

    if (backendError) setBackendError(null);
    if (success) setSuccess(false);
  };

  const validate = () => {
    const nextErrors = {};

    if (!form.título || form.título.trim().length === 0) {
      nextErrors.título = 'El título es obligatorio';
    }

    if (!form.fecha) {
      nextErrors.fecha = 'La fecha es obligatoria';
    } else if (isNaN(new Date(form.fecha).getTime())) {
      nextErrors.fecha = 'La fecha no es válida';
    }

    if (!form.hora) {
      nextErrors.hora = 'La hora es obligatoria';
    } else if (!/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/.test(form.hora)) {
      nextErrors.hora = 'La hora debe tener el formato HH:mm';
    }

    if (!MODALIDADES.includes(form.modalidad)) {
      nextErrors.modalidad = 'Selecciona una modalidad: F5, F7 o F11';
    }

    if (!form.precio || isNaN(Number(form.precio)) || Number(form.precio) <= 0) {
      nextErrors.precio = 'El precio debe ser un número mayor que 0';
    }

    if (
      !form.maximoJugadores ||
      !Number.isInteger(Number(form.maximoJugadores)) ||
      Number(form.maximoJugadores) <= 0
    ) {
      nextErrors.maximoJugadores =
        'El número máximo de jugadores debe ser un entero mayor que 0';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBackendError(null);
    setSuccess(false);

    if (!validate()) return;

    setLoading(true);
    try {
      const result = await crearPartido({
        título: form.título.trim(),
        fecha: form.fecha,
        hora: form.hora,
        modalidad: form.modalidad,
        precio: Number(form.precio),
        maximoJugadores: Number(form.maximoJugadores),
        polideportivo: polideportivoSeleccionado,
      });

      if (result.ok) {
        setPartidoCreado(result.data.partido);
        setSuccess(true);
        setErrors({});
        setForm({
          título: '',
          fecha: '',
          hora: '',
          modalidad: '',
          precio: '',
          maximoJugadores: '',
        });
      } else {
        setBackendError(result.error || 'Error al crear el partido');
      }
    } catch {
      setBackendError('No se ha podido conectar con el servidor');
    } finally {
      setLoading(false);
    }
  };

  const handlePolideportivoChange = (e) => {
    const { name, value } = e.target;
    setNuevoPolideportivo((prev) => ({ ...prev, [name]: value }));
  };

  const handleAgregarPolideportivo = async (e) => {
    e.preventDefault();
    setBackendError(null);

    if (
      !nuevoPolideportivo.nombre.trim() ||
      !nuevoPolideportivo.direccion.trim() ||
      !nuevoPolideportivo.ciudad.trim()
    ) {
      setBackendError('Rellena nombre, dirección y ciudad del polideportivo');
      return;
    }

    const result = await registrarPolideportivo({
      nombre: nuevoPolideportivo.nombre.trim(),
      direccion: nuevoPolideportivo.direccion.trim(),
      ciudad: nuevoPolideportivo.ciudad.trim(),
    });

    if (!result.ok) {
      setBackendError(result.error || 'Error al registrar el polideportivo');
      return;
    }

    const creado = result.data.polideportivo;
    const opcion = {
      id: creado.id,
      nombre: creado.nombre,
      direccion: creado.direccion,
      ciudad: creado.ciudad,
    };

    setPolideportivos((prev) => [...prev, opcion]);
    setPolideportivoSeleccionado(creado.id);
    setNuevoPolideportivo({ nombre: '', direccion: '', ciudad: '' });
    setMostrarFormPolideportivo(false);
  };

  if (success) {
    return (
      <section className="section crear-partido success">
        <div className="container">
          <h2>Partido creado</h2>
          <p>Has creado el partido correctamente.</p>
          {partidoCreado && partidoCreado.id && (
            <p>
              Identificador del partido: <strong>{partidoCreado.id}</strong>
            </p>
          )}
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
    <section className="section crear-partido">
      <div className="container">
        <h2>Crear partido</h2>
        <form onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="título">Título</label>
            <input
              id="título"
              name="título"
              type="text"
              value={form.título}
              onChange={handleChange}
              placeholder="Partido amistoso sábado"
              disabled={loading}
              aria-invalid={!!errors.título}
            />
            {errors.título && (
              <span className="error-message" role="alert">
                {errors.título}
              </span>
            )}
          </div>

          <div className="field">
            <label htmlFor="fecha">Fecha</label>
            <input
              id="fecha"
              name="fecha"
              type="date"
              value={form.fecha}
              onChange={handleChange}
              disabled={loading}
              aria-invalid={!!errors.fecha}
            />
            {errors.fecha && (
              <span className="error-message" role="alert">
                {errors.fecha}
              </span>
            )}
          </div>

          <div className="field">
            <label htmlFor="hora">Hora</label>
            <input
              id="hora"
              name="hora"
              type="time"
              value={form.hora}
              onChange={handleChange}
              disabled={loading}
              aria-invalid={!!errors.hora}
            />
            {errors.hora && (
              <span className="error-message" role="alert">
                {errors.hora}
              </span>
            )}
          </div>

          <div className="field">
            <label htmlFor="modalidad">Modalidad</label>
            <select
              id="modalidad"
              name="modalidad"
              value={form.modalidad}
              onChange={handleChange}
              disabled={loading}
              aria-invalid={!!errors.modalidad}
            >
              <option value="">Selecciona una modalidad</option>
              {MODALIDADES.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
            {errors.modalidad && (
              <span className="error-message" role="alert">
                {errors.modalidad}
              </span>
            )}
          </div>

          <div className="field">
            <label htmlFor="precio">Precio (€)</label>
            <input
              id="precio"
              name="precio"
              type="number"
              min="0"
              step="0.01"
              value={form.precio}
              onChange={handleChange}
              placeholder="10"
              disabled={loading}
              aria-invalid={!!errors.precio}
            />
            {errors.precio && (
              <span className="error-message" role="alert">
                {errors.precio}
              </span>
            )}
          </div>

          <div className="field">
            <label htmlFor="maximoJugadores">Número máximo de jugadores</label>
            <input
              id="maximoJugadores"
              name="maximoJugadores"
              type="number"
              min="1"
              value={form.maximoJugadores}
              onChange={handleChange}
              placeholder="10"
              disabled={loading}
              aria-invalid={!!errors.maximoJugadores}
            />
            {errors.maximoJugadores && (
              <span className="error-message" role="alert">
                {errors.maximoJugadores}
              </span>
            )}
          </div>

          <div className="field polideportivo">
            <label htmlFor="polideportivo">Polideportivo</label>
            <select
              id="polideportivo"
              name="polideportivo"
              value={polideportivoSeleccionado}
              onChange={(e) => setPolideportivoSeleccionado(e.target.value)}
              disabled={loading}
            >
              <option value="">Seleccionar polideportivo…</option>
              {polideportivos.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nombre} ({p.ciudad})
                </option>
              ))}
            </select>
            <div className="polideportivo-actions">
              <button
                type="button"
                onClick={() => setMostrarFormPolideportivo(true)}
                disabled={loading}
              >
                Añadir polideportivo
              </button>
            </div>

          </div>

          {mostrarFormPolideportivo && (
            <div className="field polideportivo-form">
              <h3>Registrar polideportivo nuevo</h3>
              <div className="subfield">
                <label htmlFor="polideportivo-nombre">Nombre</label>
                <input
                  id="polideportivo-nombre"
                  name="nombre"
                  type="text"
                  value={nuevoPolideportivo.nombre}
                  onChange={handlePolideportivoChange}
                  placeholder="Polideportivo Municipal"
                  disabled={loading}
                />
              </div>
              <div className="subfield">
                <label htmlFor="polideportivo-direccion">Dirección</label>
                <input
                  id="polideportivo-direccion"
                  name="direccion"
                  type="text"
                  value={nuevoPolideportivo.direccion}
                  onChange={handlePolideportivoChange}
                  placeholder="Calle Mayor, 1"
                  disabled={loading}
                />
              </div>
              <div className="subfield">
                <label htmlFor="polideportivo-ciudad">Ciudad</label>
                <input
                  id="polideportivo-ciudad"
                  name="ciudad"
                  type="text"
                  value={nuevoPolideportivo.ciudad}
                  onChange={handlePolideportivoChange}
                  placeholder="Cádiz"
                  disabled={loading}
                />
              </div>
              <button
                type="button"
                onClick={handleAgregarPolideportivo}
                disabled={loading}
              >
                Guardar polideportivo
              </button>
              <button
                type="button"
                onClick={() => setMostrarFormPolideportivo(false)}
                className="secondary"
              >
                Cancelar
              </button>
            </div>
          )}

          {backendError && (
            <div className="backend-error" role="alert">
              {backendError}
            </div>
          )}

          <button type="submit" disabled={loading}>
            {loading ? 'Creando partido…' : 'Crear partido'}
          </button>

          {onBack && (
            <button type="button" onClick={onBack} className="secondary">
              Volver al inicio
            </button>
          )}
        </form>
      </div>
    </section>
  );
}

export default CrearPartido;
