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
  });
  const [errors, setErrors] = useState({});
  const [backendError, setBackendError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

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
