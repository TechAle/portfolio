import {useEffect, useState} from 'react'
import {
  projectLayers,
  projects,
  type ProjectLayer,
} from './data/projects'

type Section = {
  id: string
  label: string
  number: string
  className: string
  href: string
  download?: string
}

const email = 'alessandro.condello.email@gmail.com'
const cvHref = `${import.meta.env.BASE_URL}cv.pdf`
const photoHref = `${import.meta.env.BASE_URL}photo.jpg`

const sections: Section[] = [
  {id: 'top', label: 'Home', number: '01', className: 'shape--blue', href: '#top'},
  {id: 'about', label: 'About', number: '02', className: 'shape--cyan', href: '#about'},
  {id: 'progetti', label: 'Progetti', number: '03', className: 'shape--coral', href: '#progetti'},
  {id: 'contatti', label: 'Contatti', number: '04', className: 'shape--yellow', href: '#contatti'},
]

const watchedSections = ['top', 'about', 'progetti', 'contatti'] as const

const layerClass: Record<ProjectLayer, string> = {
  Interfaccia: 'layer--blue',
  API: 'layer--cyan',
  Runtime: 'layer--coral',
  Dati: 'layer--yellow',
}

function PlaneIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7Z" />
    </svg>
  )
}

function App() {
  const [activeLayer, setActiveLayer] = useState<ProjectLayer | 'Tutti'>('Tutti')
  const [activeSection, setActiveSection] = useState<string | null>(null)

  useEffect(() => {
    const update = () => {
      const line = window.innerHeight * 0.5
      let next: string | null = null
      for (const id of watchedSections) {
        const element = document.getElementById(id)
        if (!element) {
          continue
        }
        const rect = element.getBoundingClientRect()
        if (rect.top <= line && rect.bottom > line) {
          next = id
          break
        }
      }
      setActiveSection(current => (current === next ? current : next))
    }
    update()
    window.addEventListener('scroll', update, {passive: true})
    window.addEventListener('resize', update)
    document.addEventListener('visibilitychange', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      document.removeEventListener('visibilitychange', update)
    }
  }, [])

  const matchingProjects =
    activeLayer === 'Tutti'
      ? projects.length
      : projects.filter(project => project.layers.includes(activeLayer)).length

  return (
    <div className="page">
      <main>
        <section className="hero" id="top">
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
              client: mi piace capire il sistema intero, non solo il pezzo che
              si vede.
            </p>
            <div className="actions">
              <a className="btn" href={`mailto:${email}`}>
                Scrivimi
                <PlaneIcon />
              </a>
              <a className="text-link" href="#progetti">
                Vedi i progetti →
              </a>
              <a
                className="text-link"
                href={cvHref}
                download="Alessandro-Condello-CV.pdf"
              >
                Scarica CV ↓
              </a>
            </div>
          </div>

          <a className="hero-scroll" href="#about">
            <span>Scorri</span>
            <i aria-hidden="true" />
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M12 4v16M6 14l6 6 6-6" />
            </svg>
          </a>

          <div className="shape-stack">
            {sections.map(section => (
              <a
                className={`shape ${section.className}${activeSection === section.id ? ' is-active' : ''}`}
                href={section.href}
                download={section.download}
                aria-current={activeSection === section.id ? 'location' : undefined}
                key={section.id}
              >
                <span>{section.number}</span>
                <b>{section.label}</b>
              </a>
            ))}
          </div>
        </section>

        <section className="section about-section" id="about">
          <div className="about-grid">
            <div className="portrait-wrap">
              <img src={photoHref} alt="Ritratto di Alessandro Condello" />
              <span className="sticker">Ciao!</span>
            </div>
            <div className="about-copy">
              <h2>
                About<span>.</span>
              </h2>
              <p>
                Neolaureato in Informatica all’Università di Milano-Bicocca. Ho
                lavorato su una piattaforma per la validazione di software
                safety-critical in RFI e nel tempo libero costruisco sistemi
                personali, client open source e piccoli strumenti.
              </p>
              <p>
                Mi interessa la parte invisibile — API, concorrenza,
                persistenza, deploy — ma anche che il risultato finale sia
                chiaro, veloce e piacevole da usare.
              </p>

              <div className="timeline">
                <div className="timeline-item">
                  <span className="timeline-year">2026</span>
                  <div>
                    <h3>Software Developer Intern · RFI</h3>
                    <p>
                      Piattaforma safety-critical per la validazione di software
                      ferroviario: FastAPI, SQLite, concorrenza e import ZIP/Excel.
                    </p>
                  </div>
                </div>
                <div className="timeline-item">
                  <span className="timeline-year">2021–26</span>
                  <div>
                    <h3>Laurea triennale in Informatica · Milano-Bicocca</h3>
                    <p>
                      93/110. Tesi: Continuous Integration Pipeline for
                      Cyber-Physical Systems.
                    </p>
                  </div>
                </div>
                <div className="timeline-item">
                  <span className="timeline-year">2016–21</span>
                  <div>
                    <h3>Diploma ITT Informatica e Telecomunicazioni</h3>
                    <p>ITT “G. Fauser”, Novara · 100/100.</p>
                  </div>
                </div>
              </div>

              <div className="stack-block">
                <span className="stack-label">Stack</span>
                <div className="stack-chips">
                  {[
                    'TypeScript',
                    'Node',
                    'Express',
                    'React',
                    'React Native',
                    'Python',
                    'FastAPI',
                    'SQL',
                    'Java',
                    'Docker',
                    'CI',
                    'Linux',
                  ].map(item => (
                    <span className="stack-chip" key={item}>
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              <a className="btn cv-btn" href={cvHref} download="Alessandro-Condello-CV.pdf">
                Scarica CV
              </a>
            </div>
          </div>
        </section>

        <section className="section projects-section" id="progetti">
          <div className="section-head">
            <div>
              <h2>
                Progetti<span>.</span>
              </h2>
              <p>
                Quattro progetti scelti per mostrare profondità, ampiezza e
                contesti diversi. Filtra per layer per vedere cosa cambia.
              </p>
            </div>
            <span className="project-count">
              {matchingProjects} {matchingProjects === 1 ? 'progetto' : 'progetti'}
            </span>
          </div>

          <div className="filters" role="group" aria-label="Filtra i progetti per layer">
            <button
              className={`filter-pill${activeLayer === 'Tutti' ? ' is-active' : ''}`}
              type="button"
              aria-pressed={activeLayer === 'Tutti'}
              onClick={() => setActiveLayer('Tutti')}
            >
              Tutti
            </button>
            {projectLayers.map(layer => (
              <button
                className={`filter-pill ${layerClass[layer]}${activeLayer === layer ? ' is-active' : ''}`}
                key={layer}
                type="button"
                aria-pressed={activeLayer === layer}
                onClick={() => setActiveLayer(layer)}
              >
                {layer}
              </button>
            ))}
          </div>

          <div className="projects-grid">
            {projects.map((project, index) => {
              const dimmed =
                activeLayer !== 'Tutti' && !project.layers.includes(activeLayer)
              return (
                <article
                  className={`project tone--${project.tone}${dimmed ? ' is-dim' : ''}`}
                  key={project.id}
                >
                  <div className="project-top">
                    <span className="project-index">
                      {String(index + 1).padStart(2, '0')} / {project.title}
                    </span>
                    <span className="project-tag">{project.tag}</span>
                    <a
                      className="project-link"
                      href={project.href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`Apri ${project.title} su GitHub`}
                    >
                      ↗
                    </a>
                  </div>
                  <h3>{project.title}</h3>
                  <p className="project-subtitle">{project.subtitle}</p>
                  <p className="project-description">{project.description}</p>
                  <div className="project-layers">
                    {project.layers.map(layer => (
                      <button
                        className={`layer-tag ${layerClass[layer]}${activeLayer === layer ? ' is-active' : ''}`}
                        key={layer}
                        type="button"
                        aria-pressed={activeLayer === layer}
                        onClick={() => setActiveLayer(layer)}
                      >
                        {layer}
                      </button>
                    ))}
                  </div>
                  <div className="project-foot">
                    <span>{project.stack.join(' · ')}</span>
                    <span>{project.metric ?? project.meta}</span>
                  </div>
                </article>
              )
            })}
          </div>

          <a
            className="archive-link"
            href="https://github.com/TechAle"
            target="_blank"
            rel="noreferrer"
          >
            Altri progetti su GitHub ↗
          </a>
        </section>

        <section className="section contact-section" id="contatti">
          <div className="contact-card">
            <h2>Parliamo.</h2>
            <p>
              Cerco un ruolo backend o full-stack. Scrivimi: rispondo
              volentieri.
            </p>
            <a className="contact-mail" href={`mailto:${email}`}>
              {email}
            </a>
            <div className="contact-links">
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
              <a href={cvHref} download="Alessandro-Condello-CV.pdf">
                CV PDF ↗
              </a>
              <span>Cameri (NO) · Milano · remoto</span>
            </div>
          </div>
        </section>
      </main>

      <footer className="foot">
        <span>Alessandro Condello · 2026</span>
        <a href="#top">Torna su ↑</a>
      </footer>
    </div>
  )
}

export default App
