import './index.css'

type Project = {
  title: string
  description: string
  href: string
  tag: string
  stack: string
}

const projects: Project[] = [
  {
    title: 'Home Server',
    description:
      'Monorepo personale con app React Native e backend Express: AniList, download locali, player e servizi domestici.',
    href: 'https://github.com/TechAle/home-server',
    tag: 'Personale',
    stack: 'React Native · Express · SQLite',
  },
  {
    title: 'Portfolio',
    description:
      'Il sito che stai guardando: React, TypeScript, Vite e deploy automatico su GitHub Pages.',
    href: 'https://github.com/TechAle/portfolio',
    tag: 'In costruzione',
    stack: 'React · Vite · GitHub Pages',
  },
]

const currentYear = new Date().getFullYear()

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
      <path
        fill="currentColor"
        d="M12 .5a11.5 11.5 0 0 0-3.64 22.42c.58.1.79-.25.79-.56v-2.2c-3.21.7-3.89-1.36-3.89-1.36-.53-1.34-1.29-1.7-1.29-1.7-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.56-.29-5.26-1.28-5.26-5.71 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.8 0c2.21-1.49 3.18-1.18 3.18-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.44-2.7 5.42-5.27 5.7.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z"
      />
    </svg>
  )
}

function App() {
  return (
    <div className="page">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="Torna all'inizio">
          AC<span>.</span>
        </a>
        <nav className="nav" aria-label="Navigazione principale">
          <a href="#about">Chi sono</a>
          <a href="#projects">Progetti</a>
          <a
            className="nav-github"
            href="https://github.com/TechAle"
            target="_blank"
            rel="noreferrer"
          >
            <GitHubIcon />
            GitHub
          </a>
        </nav>
      </header>

      <main id="top">
        <section className="hero" aria-labelledby="hero-title">
          <p className="eyebrow">
            <span className="pulse" aria-hidden="true" />
            Portfolio in costruzione
          </p>
          <h1 id="hero-title">
            Ciao, sono <span className="gradient">Alessandro</span>.
          </h1>
          <p className="lead">
            Software engineer. Costruisco applicazioni web, strumenti e piccoli
            sistemi che mi servono davvero.
          </p>
          <div className="actions">
            <a className="button primary" href="#projects">
              Guarda i progetti
            </a>
            <a
              className="button ghost"
              href="https://github.com/TechAle"
              target="_blank"
              rel="noreferrer"
            >
              <GitHubIcon />
              github.com/TechAle
            </a>
          </div>
          <p className="meta">React · TypeScript · Node · Raspberry Pi</p>
        </section>

        <section id="about" className="section" aria-labelledby="about-title">
          <p className="section-kicker">01 — Chi sono</p>
          <h2 id="about-title">
            Curioso per mestiere, smanettone per passione.
          </h2>
          <p>
            Mi piace capire come funzionano le cose e trasformare un’idea in
            qualcosa che funziona: dal front-end al server, dal database al
            Raspberry Pi in salotto.
          </p>
          <p>
            Questo portfolio è appena iniziato. Qui raccoglierò i progetti a
            cui tengo, le cose che imparo e i piccoli esperimenti che diventano
            strumenti veri.
          </p>
        </section>

        <section
          id="projects"
          className="section"
          aria-labelledby="projects-title"
        >
          <p className="section-kicker">02 — Progetti</p>
          <h2 id="projects-title">Alcune cose che ho costruito.</h2>
          <div className="cards">
            {projects.map(project => (
              <a
                className="card"
                href={project.href}
                key={project.title}
                target="_blank"
                rel="noreferrer"
              >
                <div className="card-top">
                  <span className="tag">{project.tag}</span>
                  <span className="arrow" aria-hidden="true">
                    ↗
                  </span>
                </div>
                <h3>{project.title}</h3>
                <p>{project.description}</p>
                <span className="stack">{project.stack}</span>
              </a>
            ))}
          </div>
        </section>

        <section className="section contact" aria-labelledby="contact-title">
          <p className="section-kicker">03 — Contatti</p>
          <h2 id="contact-title">Parliamone.</h2>
          <p>
            Per ora il modo più semplice per trovarmi è GitHub. Scrivimi lì o
            apri una issue.
          </p>
          <a
            className="button primary"
            href="https://github.com/TechAle"
            target="_blank"
            rel="noreferrer"
          >
            <GitHubIcon />
            Apri GitHub
          </a>
        </section>
      </main>

      <footer>
        <span>© {currentYear} Alessandro Condello</span>
        <span>React · Vite · GitHub Pages</span>
      </footer>
    </div>
  )
}

export default App
