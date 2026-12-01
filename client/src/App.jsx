import './App.css';

export default function App() {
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
