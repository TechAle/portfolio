import {useEffect, useState} from 'react'

type Role = 'backend' | 'fullstack' | 'platform'

type Layer = {
  id: 'interface' | 'api' | 'runtime' | 'data'
  number: string
  label: string
  className: string
  roles: Role[]
}

const layers: Layer[] = [
  {
    id: 'interface',
    number: '01',
    label: 'Interfaccia',
    className: 'shape--blue',
    roles: ['fullstack'],
  },
  {
    id: 'api',
    number: '02',
    label: 'API',
    className: 'shape--cyan',
    roles: ['backend', 'fullstack', 'platform'],
  },
  {
    id: 'runtime',
    number: '03',
    label: 'Runtime',
    className: 'shape--coral',
    roles: ['fullstack', 'platform'],
  },
  {
    id: 'data',
    number: '04',
    label: 'Dati',
    className: 'shape--yellow',
    roles: ['backend', 'fullstack', 'platform'],
  },
]

const roleNotes: Record<Role, string> = {
  backend: 'Backend · API e dati',
  fullstack: 'Full-stack · tutti i layer',
  platform: 'Platform · runtime, API e dati',
}

const email = 'alessandro.condello.email@gmail.com'

function PlaneIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7Z" />
    </svg>
  )
}

function App() {
  const [role, setRole] = useState<Role>('fullstack')
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <div className="page" data-role={role}>
      <header className="nav">
        <a className="nav-cta" href={`mailto:${email}`}>
          Contatti
        </a>
        <button
          className={`menu-toggle${menuOpen ? ' is-open' : ''}`}
          type="button"
          aria-label={menuOpen ? 'Chiudi menu' : 'Apri menu'}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          onClick={() => setMenuOpen(open => !open)}
        >
          <span />
          <span />
          <span />
        </button>
      </header>

      {menuOpen ? (
        <nav className="mobile-menu" id="mobile-menu" aria-label="Menu">
          {layers.map(layer => (
            <span className="menu-item" key={layer.id}>
              <i className={`menu-square ${layer.className.replace('shape--', 'menu-square--')}`} />
              {layer.label}
            </span>
          ))}
          <a
            className="menu-item menu-item--contact"
            href={`mailto:${email}`}
            onClick={() => setMenuOpen(false)}
          >
            <i className="menu-square menu-square--contact" />
            Contatti
          </a>
        </nav>
      ) : null}

      <main className="hero">
        <div className="hero-copy">
          <p className="hey">
            <span className="wave" aria-hidden="true">👋</span> Ciao, sono
          </p>
          <h1>
            Alessandro
            <br />
            Condello
          </h1>
          <p className="role-line">
            <span className="rule" aria-hidden="true" />
            <span>
              Full-Stack <span className="accent">Developer.</span>
            </span>
          </p>
          <p className="lead">
            Costruisco sistemi dal runtime all’interfaccia. Backend, API e
            client: mi piace capire il sistema intero, non solo il pezzo che si
            vede.
          </p>
          <div className="actions">
            <a className="btn" href={`mailto:${email}`}>
              Scrivimi
              <PlaneIcon />
            </a>
          </div>
          <div className="role-switch" role="group" aria-label="Esplora per ruolo">
            <span className="role-switch-label">Esplora per ruolo</span>
            {(['backend', 'fullstack', 'platform'] as Role[]).map(value => (
              <button
                className={`role-pill${role === value ? ' is-active' : ''}`}
                key={value}
                type="button"
                aria-pressed={role === value}
                onClick={() => setRole(value)}
              >
                {value === 'fullstack' ? 'Full-stack' : value === 'backend' ? 'Backend' : 'Platform'}
              </button>
            ))}
          </div>
          <p className="role-note" aria-live="polite">
            {roleNotes[role]}
          </p>
        </div>

        <div className="shape-stack" aria-hidden="true">
          {layers.map(layer => {
            const dimmed = !layer.roles.includes(role)
            return (
              <div
                className={`shape ${layer.className}${dimmed ? ' is-dim' : ''}`}
                key={layer.id}
                aria-hidden="true"
              >
                <span>{layer.number}</span>
                <b>{layer.label}</b>
              </div>
            )
          })}
        </div>
      </main>

      <footer className="foot">
        <span>Alessandro Condello · 2026</span>
        <div className="foot-links">
          <a href="https://github.com/TechAle" target="_blank" rel="noreferrer">
            GitHub ↗
          </a>
          <a
            href="https://www.linkedin.com/in/alessandro-condello-06018a232/"
            target="_blank"
            rel="noreferrer"
          >
            LinkedIn ↗
          </a>
        </div>
      </footer>
    </div>
  )
}

export default App
