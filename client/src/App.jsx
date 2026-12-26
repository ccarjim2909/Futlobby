import './App.css';
import { useEffect, useState } from 'react';
import { Register } from './Register.jsx';
import { Login } from './Login.jsx';
import { CrearPartido } from './CrearPartido.jsx';
import { PartidosCreados } from './PartidosCreados.jsx';
import { PartidosPublicos } from './PartidosPublicos.jsx';
import { PartidoDetalle } from './PartidoDetalle.jsx';
import { PrivateRoute } from './components/PrivateRoute.jsx';
import { logoutUser } from './api.js';

export default function App() {
  const [status, setStatus] = useState('idle');
  const [view, setView] = useState('home');
  const [user, setUser] = useState(null);
  const [partidoIdSeleccionado, setPartidoIdSeleccionado] = useState(null);

  const handleIrAMisPartidos = () => setView('misPartidos');
  const handleIrACrearPartido = () => setView('crearPartido');
  const handleIrAPartidosPublicos = () => setView('partidosPublicos');
  const handleSeleccionarPartido = (id) => setPartidoIdSeleccionado(id);
  const handleRedirigirLogin = () => {
    setUser(null);
    setView('login');
  };

  useEffect(() => {
    let cancelled = false;

    fetch('/api/health')
      .then((response) => {
        if (cancelled) return;
        if (response.ok) {
          setStatus('ok');
        } else if (response.status === 503) {
          setStatus('mongoDown');
        } else {
          setStatus('error');
        }
      })
      .catch(() => {
        if (cancelled) return;
        setStatus('error');
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function verificarSesion() {
      try {
        const response = await fetch('/api/auth/me', {
          credentials: 'include',
        });
        if (cancelled) return;
        if (response.ok) {
          const data = await response.json();
          setUser(data.user);
        }
      } catch {
        if (cancelled) return;
      }
    }

    verificarSesion();

    return () => {
      cancelled = true;
    };
  }, []);

  const messages = {
    idle: 'Consultando el estado de la API...',
    ok: 'La API responde y MongoDB también',
    mongoDown: 'La API responde, pero MongoDB no está disponible',
    error: 'No se ha podido consultar la API',
  };

  const handleLogin = (usuario) => {
    setUser(usuario);
    setView('home');
  };

  const handleLogout = async () => {
    await logoutUser();
    setUser(null);
    setView('home');
  };

  const handleRegister = () => setView('register');
  const handleBackToHome = () => setView('home');

  const isAuthenticated = user !== null;

  return (
    <>
      <header className="header">
        <div className="container">
          <h1 className="logo">Futlobby</h1>
          <p className="tagline">Organiza partidos de fútbol con tu gente</p>
        </div>
      </header>

      <main className="main">
        {view === 'login' ? (
          <section className="section">
            <button
              type="button"
              onClick={handleBackToHome}
              className="back-button"
            >
              ← Volver al inicio
            </button>
            <Login onRegister={handleRegister} onSuccess={handleLogin} />
          </section>
        ) : view === 'register' ? (
          <section className="section">
            <button
              type="button"
              onClick={handleBackToHome}
              className="back-button"
            >
              ← Volver al inicio
            </button>
            <Register onBack={handleBackToHome} />
          </section>
        ) : view === 'crearPartido' ? (
          <section className="section">
            <button
              type="button"
              onClick={handleBackToHome}
              className="back-button"
            >
              ← Volver al inicio
            </button>
            <PrivateRoute isAuthenticated={isAuthenticated}>
              <CrearPartido onBack={handleBackToHome} />
            </PrivateRoute>
          </section>
        ) : view === 'misPartidos' ? (
          <section className="section">
            <button
              type="button"
              onClick={handleBackToHome}
              className="back-button"
            >
              ← Volver al inicio
            </button>
            <PrivateRoute isAuthenticated={isAuthenticated}>
              <PartidosCreados
                onBack={handleBackToHome}
                onGoToCrearPartido={handleIrACrearPartido}
                onRedirectLogin={handleRedirigirLogin}
              />
            </PrivateRoute>
          </section>
        ) : view === 'partidosPublicos' ? (
          <section className="section">
            <button
              type="button"
              onClick={handleBackToHome}
              className="back-button"
            >
              ← Volver al inicio
            </button>
            <PartidosPublicos
              onBack={handleBackToHome}
              onSelectPartido={handleSeleccionarPartido}
            />
          </section>
        ) : view === 'partidoDetalle' ? (
          <section className="section">
            <button
              type="button"
              onClick={() => setPartidoIdSeleccionado(null)}
              className="back-button"
            >
              ← Volver al listado
            </button>
            <PartidoDetalle
              partidoId={partidoIdSeleccionado}
              onBack={() => setPartidoIdSeleccionado(null)}
            />
          </section>
        ) : (
          <section className="section hero">
            <h2>Bienvenido a Futlobby</h2>
            <p>
              Encuentra jugadores, apúntate a encuentros públicos y facilita la
              reserva de pistas para tu próximo partido.
            </p>
            <p className="status">{messages[status]}</p>
            {user && (
              <p className="welcome">
                Sesión iniciada como <strong>{user.name}</strong>
              </p>
            )}
            {isAuthenticated ? (
              <button type="button" onClick={handleLogout}>
                Cerrar sesión
              </button>
            ) : (
              <button type="button" onClick={() => setView('login')}>
                Iniciar sesión
              </button>
            )}
            {!isAuthenticated && (
              <button type="button" onClick={handleRegister}>
                Crear cuenta
              </button>
            )}
            {isAuthenticated && (
              <>
                <button type="button" onClick={() => setView('crearPartido')}>
                  Crear partido
                </button>
                <button type="button" onClick={handleIrAMisPartidos}>
                  Mis partidos
                </button>
                <button type="button" onClick={handleIrAPartidosPublicos}>
                  Partidos públicos
                </button>
              </>
            )}
          </section>
        )}
      </main>

      <footer className="footer">
        <div className="container">
          <p>&copy; 2026 Futlobby. Todos los derechos reservados.</p>
        </div>
      </footer>
    </>
  );
}
