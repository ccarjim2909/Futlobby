import { useState } from 'react';
import { loginUser } from './api.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function Login({ onRegister, onSuccess }) {
  const [form, setForm] = useState({
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState({});
  const [backendError, setBackendError] = useState(null);
  const [loading, setLoading] = useState(false);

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
  };

  const validate = () => {
    const nextErrors = {};

    if (!form.email) {
      nextErrors.email = 'El correo electrónico es obligatorio';
    } else if (!EMAIL_REGEX.test(form.email)) {
      nextErrors.email = 'El correo electrónico no es válido';
    }

    if (!form.password) {
      nextErrors.password = 'La contraseña es obligatoria';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setBackendError(null);

    if (!validate()) return;

    setLoading(true);
    try {
      const result = await loginUser({
        email: form.email.trim().toLowerCase(),
        password: form.password,
      });

      if (result.ok) {
        setForm({ email: '', password: '' });
        setErrors({});
        if (onSuccess) onSuccess();
      } else {
        setBackendError(result.error || 'Error al iniciar sesión');
      }
    } catch {
      setBackendError('No se ha podido conectar con el servidor');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="section login">
      <div className="container">
        <h2>Iniciar sesión</h2>
        <form onSubmit={handleSubmit} noValidate>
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
            {loading ? 'Iniciando sesión…' : 'Iniciar sesión'}
          </button>
        </form>

        {onRegister && (
          <p className="register-link">
            ¿No tienes cuenta?{' '}
            <button type="button" onClick={onRegister}>
              Crear cuenta
            </button>
          </p>
        )}
      </div>
    </section>
  );
}
