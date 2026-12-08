import { useState } from 'react';
import { registerUser } from './api.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]).{8,}$/;

export function Register({ onBack }) {
  const [form, setForm] = useState({
    name: '',
    username: '',
    email: '',
    password: '',
    ciudad: '',
    nivel: '',
    disponibilidadPortero: '',
    acceptedTerms: false,
  });
  const [errors, setErrors] = useState({});
  const [backendError, setBackendError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => {
    const { name, type, value, checked } = e.target;
    const fieldValue = type === 'checkbox' ? checked : value;
    setForm((prev) => ({ ...prev, [name]: fieldValue }));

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

    if (!form.name || form.name.trim().length === 0) {
      nextErrors.name = 'El nombre es obligatorio';
    }

    if (!form.username || form.username.trim().length === 0) {
      nextErrors.username = 'El nombre de usuario es obligatorio';
    }

    if (!form.email) {
      nextErrors.email = 'El correo electrónico es obligatorio';
    } else if (!EMAIL_REGEX.test(form.email)) {
      nextErrors.email = 'El correo electrónico no es válido';
    }

    if (!form.password) {
      nextErrors.password = 'La contraseña es obligatoria';
    } else if (!PASSWORD_REGEX.test(form.password)) {
      nextErrors.password =
        'La contraseña debe tener al menos 8 caracteres, una mayúscula, una minúscula, un número y un carácter especial';
    }

    if (!form.ciudad || form.ciudad.trim().length === 0) {
      nextErrors.ciudad = 'La ciudad es obligatoria';
    }

    const nivelesValidos = ['Principiante', 'Intermedio', 'Avanzado'];
    if (!nivelesValidos.includes(form.nivel)) {
      nextErrors.nivel = 'Selecciona un nivel: Principiante, Intermedio o Avanzado';
    }

    const porterosValidos = ['si', 'no', 'si_es_necesario'];
    if (!porterosValidos.includes(form.disponibilidadPortero)) {
      nextErrors.disponibilidadPortero =
        "Selecciona 'si', 'no' o 'si_es_necesario'";
    }

    if (form.acceptedTerms !== true) {
      nextErrors.acceptedTerms = 'Debes aceptar los términos y la política de privacidad';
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
      const result = await registerUser({
        name: form.name.trim(),
        username: form.username.trim().toLowerCase(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        ciudad: form.ciudad.trim(),
        nivel: form.nivel,
        disponibilidadPortero: form.disponibilidadPortero,
        acceptedTerms: form.acceptedTerms,
      });

      if (result.ok) {
        setSuccess(true);
        setForm({ name: '', username: '', email: '', password: '' });
        setErrors({});
      } else {
        setBackendError(result.error || 'Error al registrar el usuario');
      }
    } catch {
      setBackendError('No se ha podido conectar con el servidor');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <section className="section register success">
        <div className="container">
          <h2>Registro completado</h2>
          <p>Te has registrado correctamente. Ya puedes iniciar sesión.</p>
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
    <section className="section register">
      <div className="container">
        <h2>Crear cuenta</h2>
        <form onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="name">Nombre completo</label>
            <input
              id="name"
              name="name"
              type="text"
              value={form.name}
              onChange={handleChange}
              placeholder="Juan Pérez"
              disabled={loading}
              aria-invalid={!!errors.name}
            />
            {errors.name && (
              <span className="error-message" role="alert">
                {errors.name}
              </span>
            )}
          </div>

          <div className="field">
            <label htmlFor="username">Nombre de usuario</label>
            <input
              id="username"
              name="username"
              type="text"
              value={form.username}
              onChange={handleChange}
              placeholder="juanperez"
              disabled={loading}
              aria-invalid={!!errors.username}
            />
            {errors.username && (
              <span className="error-message" role="alert">
                {errors.username}
              </span>
            )}
          </div>

          <div className="field">
            <label htmlFor="email">Correo electrónico</label>
            <input
              id="email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="juan@example.com"
              disabled={loading}
              aria-invalid={!!errors.email}
            />
            {errors.email && (
              <span className="error-message" role="alert">
                {errors.email}
              </span>
            )}
          </div>

          <div className="field">
            <label htmlFor="password">Contraseña</label>
            <input
              id="password"
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              placeholder="••••••••"
              disabled={loading}
              aria-invalid={!!errors.password}
            />
            {errors.password && (
              <span className="error-message" role="alert">
                {errors.password}
              </span>
            )}
          </div>

          <div className="field">
            <label htmlFor="ciudad">Ciudad</label>
            <input
              id="ciudad"
              name="ciudad"
              type="text"
              value={form.ciudad}
              onChange={handleChange}
              placeholder="Cádiz"
              disabled={loading}
              aria-invalid={!!errors.ciudad}
            />
            {errors.ciudad && (
              <span className="error-message" role="alert">
                {errors.ciudad}
              </span>
            )}
          </div>

          <div className="field">
            <label htmlFor="nivel">Nivel de juego</label>
            <select
              id="nivel"
              name="nivel"
              value={form.nivel}
              onChange={handleChange}
              disabled={loading}
              aria-invalid={!!errors.nivel}
            >
              <option value="">Selecciona tu nivel</option>
              <option value="Principiante">Principiante</option>
              <option value="Intermedio">Intermedio</option>
              <option value="Avanzado">Avanzado</option>
            </select>
            {errors.nivel && (
              <span className="error-message" role="alert">
                {errors.nivel}
              </span>
            )}
          </div>

          <div className="field">
            <label htmlFor="disponibilidadPortero">
              Disponibilidad como portero
            </label>
            <select
              id="disponibilidadPortero"
              name="disponibilidadPortero"
              value={form.disponibilidadPortero}
              onChange={handleChange}
              disabled={loading}
              aria-invalid={!!errors.disponibilidadPortero}
            >
              <option value="">Selecciona una opción</option>
              <option value="si">Sí</option>
              <option value="no">No</option>
              <option value="si_es_necesario">Sí, si es necesario</option>
            </select>
            {errors.disponibilidadPortero && (
              <span className="error-message" role="alert">
                {errors.disponibilidadPortero}
              </span>
            )}
          </div>

          <div className="field terms">
            <input
              id="acceptedTerms"
              name="acceptedTerms"
              type="checkbox"
              checked={form.acceptedTerms}
              onChange={handleChange}
              disabled={loading}
            />
            <label htmlFor="acceptedTerms">
              Acepto la política de privacidad y las condiciones de uso
            </label>
            {errors.acceptedTerms && (
              <span className="error-message" role="alert">
                {errors.acceptedTerms}
              </span>
            )}
          </div>

          {backendError && (
            <div className="backend-error" role="alert">
              {backendError}
            </div>
          )}

          <button type="submit" disabled={loading}>
            {loading ? 'Registrando…' : 'Registrarse'}
          </button>
        </form>
      </div>
    </section>
  );
}
