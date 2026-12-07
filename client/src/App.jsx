import './App.css';
import { useEffect, useState } from 'react';
import { Register } from './Register.jsx';

export default function App() {
  const [status, setStatus] = useState('idle');
  const [showRegister, setShowRegister] = useState(false);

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

  const messages = {
    idle: 'Consultando el estado de la API...',
    ok: 'La API responde y MongoDB también',
    mongoDown: 'La API responde, pero MongoDB no está disponible',
    error: 'No se ha podido consultar la API',
  };

  if (showRegister) {
    return (
      <>
        <header className="header">
          <div className="container">
            <h1 className="logo">Futlobby</h1>
            <p className="tagline">Organiza partidos de fútbol con tu gente</p>
          </div>
        </header>

        <main className="main">
          <section className="section">
            <button
              type="button"
              onClick={() => setShowRegister(false)}
              className="back-button"
            >
              ← Volver al inicio
            </button>
            <Register onBack={() => setShowRegister(false)} />
          </section>
        </main>

        <footer className="footer">
          <div className="container">
            <p>&copy; 2026 Futlobby. Todos los derechos reservados.</p>
          </div>
        </footer>
      </>
    );
  }

  return (
    <>
      <header className="header">
        <div className="container">
          <h1 className="logo">Futlobby</h1>
          <p className="tagline">Organiza partidos de fútbol con tu gente</p>
        </div>
      </header>

      <main className="main">
        <section className="section hero">
          <h2>Bienvenido a Futlobby</h2>
          <p>
            Encuentra jugadores, apúntate a encuentros públicos y facilita la
            reserva de pistas para tu próximo partido.
          </p>
          <p className="status">{messages[status]}</p>
          <button type="button" onClick={() => setShowRegister(true)}>
            Crear cuenta
          </button>
        </section>
      </main>

      <footer className="footer">
        <div className="container">
          <p>&copy; 2026 Futlobby. Todos los derechos reservados.</p>
        </div>
      </footer>
    </>
  );
}
