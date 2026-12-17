import {useEffect, useRef, useState} from 'react'
import {Backdrop} from './components/Backdrop'
import {Markdown} from './components/Markdown'
import {fetchProjects, type Project} from './data/projects'
import {fetchSkills, type Skill} from './data/skills'

type Section = {
  id: string
  label: string
  number: string
  className: string
  href: string
}

type ActiveFilter = {kind: 'type' | 'stack'; value: string} | null

const email = 'alessandro.condello.email@gmail.com'
const cvHref = `${import.meta.env.BASE_URL}cv.pdf`
const photoHref = `${import.meta.env.BASE_URL}photo.jpg`

const sections: Section[] = [
  {id: 'top', label: 'Home', number: '01', className: 'shape--blue', href: '#top'},
  {id: 'about', label: 'About', number: '02', className: 'shape--cyan', href: '#about'},
  {id: 'progetti', label: 'Progetti', number: '03', className: 'shape--coral', href: '#progetti'},
  {id: 'contatti', label: 'Contatti', number: '04', className: 'shape--yellow', href: '#contatti'},
]

const projectTones = ['peach', 'lavender', 'mint', 'butter'] as const

const months = ['gen', 'feb', 'mar', 'apr', 'mag', 'giu', 'lug', 'ago', 'set', 'ott', 'nov', 'dic']

function monthLabel(value: string): string | null {
  const match = value.match(/^(\d{4})-(\d{2})$/)
  if (!match) {
    return null
  }
  const month = months[Number(match[2]) - 1]
  return month ? `${month} ${match[1]}` : null
}

function stackTechnologies(project: Project): string[] {
  return [...new Set(project.stack.flatMap(group => group.technologies))]
}

function projectPeriod(project: Project): string | null {
  const start = project.start_date ? monthLabel(project.start_date) : null
  const end = project.end_date ? monthLabel(project.end_date) : null
  if (start && end) {
    return start === end ? start : `${start} – ${end}`
  }
  if (start) {
    return `dal ${start}`
  }
  if (end) {
    return `fino a ${end}`
  }
  return null
}

function typeLabel(type: string): string {
  let wordStart = true
  return type
    .split(/([/\s]+)/)
    .map(part => {
      if (!part) {
        return part
      }
      if (/^[/\s]+$/.test(part)) {
        wordStart = true
        return part
      }
      if (part.includes('-')) {
        const words = part.split('-')
        const label = words.every(word => word.length <= 3)
          ? words.map(word => word.toUpperCase()).join('-')
          : [words[0].charAt(0).toUpperCase() + words[0].slice(1), ...words.slice(1)].join(' ')
        wordStart = false
        return label
      }
      const label =
        part.length <= 3
          ? part.toUpperCase()
          : wordStart
            ? part.charAt(0).toUpperCase() + part.slice(1)
            : part
      wordStart = false
      return label
    })
    .join('')
}

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    const copied = document.execCommand('copy')
    textarea.remove()
    return copied
  }
}

type RatedSkill = Skill & {score: number}

const ratingLevels: Record<number, {label: string; description: string}> = {
  1: {
    label: 'Principiante',
    description: 'Conosco la sintassi, servono istruzioni.',
  },
  2: {
    label: 'Didattico',
    description: 'Appreso a scuola/esercizi, non in progetti veri.',
  },
  3: {
    label: 'Autonomo',
    description: 'Lo uso da solo per compiti normali in un progetto esistente.',
  },
  4: {
    label: 'Solido/avanzato',
    description:
      'Lo uso in progetti veri, risolvo problemi non ovvi, so fare scelte tecniche e debugging senza aiuto.',
  },
  5: {
    label: 'Esperto',
    description:
      'Padronanza profonda, anni di pratica, posso impostare l’architettura e insegnarlo.',
  },
}

function formatScore(value: number): string {
  return value.toLocaleString('it-IT', {maximumFractionDigits: 1})
}

function normalizeSearch(value: string): string {
  return value
    .toLocaleLowerCase('it')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

function ratingLevel(score: number) {
  const index = Math.max(1, Math.min(5, Math.floor(score)))
  return ratingLevels[index]
}

function StarIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2.6l2.8 5.9 6.4.8-4.7 4.4 1.2 6.3-5.7-3.1-5.7 3.1 1.2-6.3L2.8 9.3l6.4-.8L12 2.6z" />
    </svg>
  )
}

function Stars({value}: {value: number}) {
  const label =
    value === 1 ? '1 stella su 5' : `${formatScore(value)} stelle su 5`
  return (
    <span className="stars" role="img" aria-label={label}>
      {[0, 1, 2, 3, 4].map(index => {
        const remaining = value - index
        const state =
          remaining >= 1 ? 'full' : remaining >= 0.5 ? 'half' : 'empty'
        return (
          <span className={`star ${state}`} key={index} aria-hidden="true">
            <StarIcon />
            {state !== 'empty' ? (
              <span className="star-fill">
                <StarIcon />
              </span>
            ) : null}
          </span>
        )
      })}
    </span>
  )
}

function SkillRow({
  skill,
  showDescription = false,
}: {
  skill: RatedSkill
  showDescription?: boolean
}) {
  const level = ratingLevel(skill.score)
  return (
    <div className="skill-row">
      <span className="skill-name">{skill.name}</span>
      <span className="skill-text" title={level.description}>
        {level.label}
      </span>
      <Stars value={skill.score} />
      <span className="skill-level">{formatScore(skill.score)}/5</span>
      {showDescription && skill.description ? (
        <p className="skill-description">{skill.description}</p>
      ) : null}
    </div>
  )
}

function PlaneIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7Z" />
    </svg>
  )
}

function App() {
  const [projects, setProjects] = useState<Project[]>([])
  const [projectsError, setProjectsError] = useState(false)
  const [skills, setSkills] = useState<Skill[] | null>(null)
  const [skillsError, setSkillsError] = useState(false)
  const [openProject, setOpenProject] = useState<Project | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [skillsOpen, setSkillsOpen] = useState(false)
  const [skillQuery, setSkillQuery] = useState('')
  const skillsDialogRef = useRef<HTMLDialogElement>(null)
  const [activeFilter, setActiveFilter] = useState<ActiveFilter>(null)
  const [stackFiltersOpen, setStackFiltersOpen] = useState(false)
  const [activeSection, setActiveSection] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const update = () => {
      const line = window.innerHeight * 0.5
      let next: string | null = null
      for (const section of sections) {
        const element = document.getElementById(section.id)
        if (!element) {
          continue
        }
        const rect = element.getBoundingClientRect()
        if (rect.top <= line && rect.bottom > line) {
          next = section.id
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

  useEffect(() => {
    const items = Array.from(document.querySelectorAll<HTMLElement>('.timeline-item h3'))
    const update = () => {
      for (const item of items) {
        const role = item.querySelector('.timeline-role')
        const org = item.querySelector('.timeline-org')
        if (!role || !org) {
          continue
        }
        const lines = role.getClientRects()
        const lastLineTop = lines[lines.length - 1].top
        const wrapped = org.getBoundingClientRect().top > lastLineTop + 2
        item.classList.toggle('is-wrapped', wrapped)
      }
    }
    update()
    const observer = new ResizeObserver(update)
    for (const item of items) {
      observer.observe(item)
    }
    document.fonts.ready.then(update)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!copied) {
      return
    }
    const timer = window.setTimeout(() => setCopied(false), 2200)
    return () => window.clearTimeout(timer)
  }, [copied])

  useEffect(() => {
    const controller = new AbortController()
    fetchProjects(controller.signal)
      .then(setProjects)
      .catch(() => {
        if (!controller.signal.aborted) {
          setProjectsError(true)
        }
      })
    return () => controller.abort()
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    fetchSkills(controller.signal)
      .then(setSkills)
      .catch(() => {
        if (!controller.signal.aborted) {
          setSkillsError(true)
        }
      })
    return () => controller.abort()
  }, [])

  const types = [...new Set(projects.flatMap(project => project.types))].sort((a, b) =>
    a.localeCompare(b),
  )
  const stackMap = new Map<string, Set<string>>()
  for (const project of projects) {
    for (const group of project.stack) {
      const technologies = stackMap.get(group.category) ?? new Set<string>()
      for (const technology of group.technologies) {
        technologies.add(technology)
      }
      stackMap.set(group.category, technologies)
    }
  }
  const languages = [...new Set(projects.flatMap(project => project.languages))].sort((a, b) =>
    a.localeCompare(b),
  )
  const ratedSkills = (skills ?? [])
    .filter((skill): skill is RatedSkill => skill.score !== null)
    .sort(
      (a, b) =>
        b.score - a.score ||
        a.name.localeCompare(b.name, 'it', {sensitivity: 'base'}),
    )
  const unratedSkills = (skills ?? [])
    .filter(skill => skill.score === null)
    .sort((a, b) =>
      a.name.localeCompare(b.name, 'it', {sensitivity: 'base'}),
    )
  const favouriteSkills = ratedSkills.filter(skill => skill.favourite)
  const normalizedSkillQuery = normalizeSearch(skillQuery.trim())
  const matchesSkillQuery = (skill: Skill) =>
    normalizedSkillQuery === '' ||
    normalizeSearch(skill.name).includes(normalizedSkillQuery)
  const visibleRatedSkills = ratedSkills.filter(matchesSkillQuery)
  const visibleUnratedSkills = unratedSkills.filter(matchesSkillQuery)
  const stackGroups = [
    ...(languages.length > 0 ? [{category: 'linguaggi', technologies: languages}] : []),
    ...[...stackMap.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([category, technologies]) => ({
        category,
        technologies: [...technologies].sort((a, b) => a.localeCompare(b)),
      })),
  ]
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) {
      return
    }
    if (openProject) {
      if (!dialog.open) {
        dialog.showModal()
        dialog.querySelector<HTMLElement>('.dialog-scroll')?.focus()
      }
    } else if (dialog.open) {
      dialog.close()
    }
  }, [openProject])

  useEffect(() => {
    const dialog = skillsDialogRef.current
    if (!dialog) {
      return
    }
    if (skillsOpen) {
      if (!dialog.open) {
        dialog.showModal()
        dialog.querySelector<HTMLElement>('.dialog-scroll')?.focus()
      }
    } else if (dialog.open) {
      dialog.close()
    }
  }, [skillsOpen])

  useEffect(() => {
    const locked = Boolean(openProject || skillsOpen)
    document.documentElement.style.overflow = locked ? 'hidden' : ''
    document.body.style.overflow = locked ? 'hidden' : ''
  }, [openProject, skillsOpen])

  const visibleProjects = projects.filter(project => {
    if (!activeFilter) {
      return true
    }
    if (activeFilter.kind === 'type') {
      return project.types.includes(activeFilter.value)
    }
    return (
      project.languages.includes(activeFilter.value) ||
      project.stack.some(group => group.technologies.includes(activeFilter.value))
    )
  })
  const isTypeActive = (type: string) =>
    activeFilter?.kind === 'type' && activeFilter.value === type
  const isTechActive = (tech: string) =>
    activeFilter?.kind === 'stack' && activeFilter.value === tech

  const copyEmail = async () => {
    if (await copyToClipboard(email)) {
      setCopied(true)
    }
  }

  return (
    <div className="page">
      <Backdrop />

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
              Costruisco backend, API, client e automazione: dal database
              all’interfaccia.
            </p>
            <p className="lead-proof">
              Sei anni di codice: un client open source da 49.000 righe, un
              server che gira su un Raspberry in casa, tre mesi in RFI.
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
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <path d="M12 4v16M6 14l6 6 6-6" />
            </svg>
          </a>

          <div className="shape-stack">
            {sections.map(section => (
              <a
                className={`shape ${section.className}${activeSection === section.id ? ' is-active' : ''}`}
                href={section.href}
                aria-current={activeSection === section.id ? 'location' : undefined}
                key={section.id}
              >
                <span>{section.number}</span>
                <b>{section.label}</b>
              </a>
            ))}
          </div>

          <nav className="mobile-nav" aria-label="Sezioni">
            {sections.map(section => (
              <a
                className={`mobile-nav-item ${section.className}${activeSection === section.id ? ' is-active' : ''}`}
                href={section.href}
                aria-current={activeSection === section.id ? 'location' : undefined}
                key={section.id}
              >
                <i aria-hidden="true" />
                <span>{section.label}</span>
              </a>
            ))}
          </nav>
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
                Neolaureato in Informatica all’Università di Milano-Bicocca. In
                RFI ho lavorato su una piattaforma per la validazione di
                software safety-critical: import dei dati, sequenze di test e
                richieste in concorrenza.
              </p>
              <p>
                Mi interessano le fondamenta: API, concorrenza, persistenza,
                deploy, automazione e sicurezza. Ma giudico un progetto
                dall’uso: se è lento, confuso o poco sicuro, non è finito.
              </p>

              <div className="timeline">
                <div className="timeline-item">
                  <span className="timeline-year">2026 · 3 mesi</span>
                  <div>
                    <h3>
                      <span className="timeline-role">Tirocinante sviluppatore</span>{' '}
                      <span className="timeline-sep">·</span>{' '}
                      <span className="timeline-org">Rete Ferroviaria Italiana</span>
                    </h3>
                    <p>
                      Piattaforma safety-critical per la validazione di software
                      ferroviario. Import di archivi ZIP con Excel e CSV,
                      validazione e controllo di integrità, API REST in FastAPI
                      su SQLite, richieste gestite in concorrenza.
                    </p>
                  </div>
                </div>
                <div className="timeline-item">
                  <span className="timeline-year">2021–2026</span>
                  <div>
                    <h3>
                      <span className="timeline-role">Laurea triennale in Informatica</span>{' '}
                      <span className="timeline-sep">·</span>{' '}
                      <span className="timeline-org">Università di Milano-Bicocca</span>
                    </h3>
                    <p>
                      93/110 · Tesi:{' '}
                      <a
                        className="timeline-link"
                        href="https://github.com/TechAle/universita/blob/main/src/universita/tesi/Condello_Alessandro_Rel-Fin_LT_31-10-26.pdf"
                        target="_blank"
                        rel="noreferrer"
                      >
                        Continuous Integration Pipeline for Cyber-Physical
                        Systems
                      </a>
                    </p>
                  </div>
                </div>
                <div className="timeline-item">
                  <span className="timeline-year">2016–2021</span>
                  <div>
                    <h3>
                      <span className="timeline-role">Diploma in Informatica e Telecomunicazioni</span>{' '}
                      <span className="timeline-sep">·</span>{' '}
                      <span className="timeline-org">ITT “G. Fauser”, Novara</span>
                    </h3>
                    <p>100/100</p>
                  </div>
                </div>
              </div>

              <div className="skills-block">
                <span className="stack-label">Linguaggi</span>
                {skillsError ? (
                  <p className="skills-state">
                    Impossibile caricare le competenze.
                  </p>
                ) : skills === null ? (
                  <p className="skills-state">Caricamento competenze…</p>
                ) : favouriteSkills.length > 0 ? (
                  <div className="skill-ratings">
                    {favouriteSkills.map(skill => (
                      <SkillRow skill={skill} key={skill.slug} />
                    ))}
                  </div>
                ) : (
                  <p className="skills-state">Nessuna competenza preferita.</p>
                )}
                <button
                  className="skills-more"
                  type="button"
                  onClick={() => {
                    setSkillQuery('')
                    setSkillsOpen(true)
                  }}
                >
                  Controlla le altre competenze <span aria-hidden="true">→</span>
                </button>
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
                Progetti scelti per mostrare profondità, ampiezza e contesti
                diversi. Filtra per tipo o stack per vedere cosa cambia.
              </p>
            </div>
            <span className="project-count">
              {visibleProjects.length} {visibleProjects.length === 1 ? 'progetto' : 'progetti'}
            </span>
          </div>

          <div className="filters">
            <div className="filter-group" role="group" aria-label="Filtra i progetti per tipo">
              <span className="filter-label">Tipo</span>
              <div className="filter-pills">
                <button
                  className={`filter-pill${activeFilter === null ? ' is-active' : ''}`}
                  type="button"
                  aria-pressed={activeFilter === null}
                  onClick={() => setActiveFilter(null)}
                >
                  Tutti
                </button>
                {types.map(type => (
                  <button
                    className={`filter-pill${isTypeActive(type) ? ' is-active' : ''}`}
                    key={type}
                    type="button"
                    aria-pressed={isTypeActive(type)}
                    onClick={() => setActiveFilter({kind: 'type', value: type})}
                  >
                    {typeLabel(type)}
                  </button>
                ))}
              </div>
            </div>
            <div className="stack-toggle-row">
              <button
                className={`stack-toggle${activeFilter?.kind === 'stack' ? ' is-active' : ''}`}
                type="button"
                aria-expanded={stackFiltersOpen}
                aria-controls="stack-filters"
                onClick={() => setStackFiltersOpen(open => !open)}
              >
                {activeFilter?.kind === 'stack'
                  ? `Stack: ${activeFilter.value}`
                  : 'Filtra per stack'}
                <span aria-hidden="true">{stackFiltersOpen ? '−' : '+'}</span>
              </button>
            </div>
            {stackFiltersOpen ? (
              <div
                id="stack-filters"
                className="filter-group filter-group--stack"
                role="group"
                aria-label="Filtra i progetti per tecnologia"
              >
                <div className="stack-filter-head">
                <span className="filter-label">Stack</span>
                <button
                  className={`filter-pill${activeFilter === null ? ' is-active' : ''}`}
                  type="button"
                  aria-pressed={activeFilter === null}
                  onClick={() => setActiveFilter(null)}
                >
                  Tutti
                </button>
              </div>
              {stackGroups.map(group => (
                <div className="stack-filter-row" key={group.category}>
                  <span className="stack-filter-label">{typeLabel(group.category)}</span>
                  <div className="filter-pills">
                    {group.technologies.map(technology => (
                      <button
                        className={`filter-pill${isTechActive(technology) ? ' is-active' : ''}`}
                        key={technology}
                        type="button"
                        aria-pressed={isTechActive(technology)}
                        onClick={() => {
                          setActiveFilter({kind: 'stack', value: technology})
                          setStackFiltersOpen(false)
                        }}
                      >
                        {technology}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              </div>
            ) : null}
          </div>

          {projectsError ? (
            <p className="projects-state">Impossibile caricare i progetti.</p>
          ) : projects.length === 0 ? (
            <p className="projects-state">Caricamento progetti…</p>
          ) : (
            <div className="projects-grid">
              {projects.map((project, index) => {
                if (!visibleProjects.includes(project)) {
                  return null
                }
                const tone = projectTones[index % projectTones.length]
                return (
                  <article className={`project tone--${tone}`} key={project.id}>
                    <span className="project-rhombus" aria-hidden="true" />
                    <div className="project-top">
                      <span className="project-index">
                        {String(index + 1).padStart(2, '0')} / {project.name}
                      </span>
                      <div className="project-actions">
                        {project.languages.length > 0 ? (
                          <span className="project-languages">
                            {project.languages.map(language => (
                              <span className="project-tag" key={language}>
                                {language}
                              </span>
                            ))}
                          </span>
                        ) : null}
                        <button
                          className="project-link"
                          type="button"
                          aria-label={`Apri i dettagli di ${project.name}`}
                          aria-haspopup="dialog"
                          onClick={() => setOpenProject(project)}
                        >
                          Dettagli <span aria-hidden="true">↗</span>
                        </button>
                      </div>
                    </div>
                    <h3>{project.name}</h3>
                    <p className="project-subtitle">{project.tagline}</p>
                    {projectPeriod(project) ? (
                      <p className="project-period">{projectPeriod(project)}</p>
                    ) : null}
                    <p className="project-description">{project.description}</p>
                    <div className="project-tags">
                      {project.types.map(type => (
                        <span className="tag-chip" key={type}>
                          {typeLabel(type)}
                        </span>
                      ))}
                    </div>
                    <div className="project-foot">
                      <div className="project-stack">
                        {stackTechnologies(project).join(' · ')}
                      </div>
                      <span className="project-highlight">{project.highlight}</span>
                    </div>
                  </article>
                )
              })}
            </div>
          )}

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
              Cerco un ruolo da sviluppatore, con particolare attenzione a
              backend, dati e automazione. Scrivimi: rispondo volentieri.
            </p>
            <div className="contact-mail-row">
              <a
                className="contact-mail"
                href={`mailto:${email}`}
                onClick={() => {
                  void copyEmail()
                }}
              >
                <span className="contact-mail-text">{email}</span>
              </a>
              <button className="contact-copy" type="button" onClick={copyEmail}>
                {copied ? 'Copiato' : 'Copia'}
              </button>
            </div>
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
              <span>Cameri (NO), disponibile a Milano, Torino e in remoto.</span>
            </div>
          </div>
        </section>
      </main>

      <footer className="foot">
        <span>Alessandro Condello · aggiornato a dicembre 2026</span>
        <a href="#top">Torna su ↑</a>
      </footer>

      <dialog
        ref={dialogRef}
        className="project-dialog"
        aria-labelledby="project-dialog-title"
        onClose={() => setOpenProject(null)}
        onClick={event => {
          if (event.target === event.currentTarget) {
            dialogRef.current?.close()
          }
        }}
      >
        {openProject ? (
          <div className="dialog-shell">
            <header className="dialog-head">
              <p className="dialog-eyebrow">{openProject.languages.join(' · ')}</p>
              <button
                className="dialog-close"
                type="button"
                aria-label="Chiudi"
                onClick={() => dialogRef.current?.close()}
              >
                ×
              </button>
            </header>
            <div className="dialog-scroll" tabIndex={-1}>
              <h2 id="project-dialog-title">{openProject.name}</h2>
              <p className="dialog-tagline">{openProject.tagline}</p>
              {projectPeriod(openProject) ? (
                <p className="dialog-period">{projectPeriod(openProject)}</p>
              ) : null}
              <p className="dialog-description">{openProject.description}</p>
              {openProject.sections.map(section =>
                section.title ? null : (
                  <div className="dialog-intro" key={section.id}>
                    <Markdown text={section.markdown} />
                  </div>
                ),
              )}
              <a
                className="dialog-github"
                href={openProject.url}
                target="_blank"
                rel="noreferrer"
              >
                Apri su GitHub ↗
              </a>
              <div className="dialog-sections">
                {openProject.sections.map(section =>
                  section.title ? (
                    <section className="dialog-section" key={section.id}>
                      <h3>{section.title}</h3>
                      <Markdown text={section.markdown} />
                    </section>
                  ) : null,
                )}
              </div>
            </div>
          </div>
        ) : null}
      </dialog>

      <dialog
        ref={skillsDialogRef}
        className="project-dialog skills-dialog"
        aria-labelledby="skills-dialog-title"
        onClose={() => {
          setSkillsOpen(false)
          setSkillQuery('')
        }}
        onClick={event => {
          if (event.target === event.currentTarget) {
            skillsDialogRef.current?.close()
          }
        }}
      >
        {skillsOpen ? (
          <div className="dialog-shell">
            <header className="skills-dialog-head">
              <div className="skills-dialog-title-row">
                <h2 id="skills-dialog-title">Competenze.</h2>
                <button
                  className="dialog-close"
                  type="button"
                  aria-label="Chiudi"
                  onClick={() => skillsDialogRef.current?.close()}
                >
                  ×
                </button>
              </div>
              <p className="dialog-tagline">
                Le competenze che uso di più, e il resto dello stack.
              </p>
            </header>
            {skillsError ||
            skills === null ||
            ratedSkills.length + unratedSkills.length === 0 ? null : (
              <div className="skills-dialog-toolbar">
                <div className="skills-search">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    aria-hidden="true"
                  >
                    <circle cx="11" cy="11" r="7" />
                    <path d="m20 20-4-4" />
                  </svg>
                  <input
                    className="skills-search-input"
                    type="search"
                    value={skillQuery}
                    placeholder="Filtra per nome…"
                    aria-label="Filtra le competenze per nome"
                    autoComplete="off"
                    autoCapitalize="none"
                    enterKeyHint="search"
                    spellCheck={false}
                    onChange={event => setSkillQuery(event.target.value)}
                  />
                </div>
              </div>
            )}
            <div className="dialog-scroll skills-dialog-scroll" tabIndex={-1}>
              {skillsError ? (
                <p className="skills-state">
                  Impossibile caricare le competenze.
                </p>
              ) : skills === null ? (
                <p className="skills-state">Caricamento competenze…</p>
              ) : ratedSkills.length + unratedSkills.length === 0 ? (
                <p className="skills-state">Nessuna competenza disponibile.</p>
              ) : (
                <>
                  {visibleRatedSkills.length > 0 ? (
                    <div className="skills-dialog-list">
                      {visibleRatedSkills.map(skill => (
                        <SkillRow
                          skill={skill}
                          showDescription
                          key={skill.slug}
                        />
                      ))}
                    </div>
                  ) : null}
                  {visibleUnratedSkills.length > 0 ? (
                    <>
                      <p className="skills-dialog-title">Altre tecnologie</p>
                      <div className="dialog-tags">
                        {visibleUnratedSkills.map(skill => (
                          <span className="stack-chip" key={skill.slug}>
                            {skill.name}
                          </span>
                        ))}
                      </div>
                    </>
                  ) : null}
                  {visibleRatedSkills.length === 0 &&
                  visibleUnratedSkills.length === 0 ? (
                    <p className="skills-state">Nessuna competenza trovata.</p>
                  ) : null}
                </>
              )}
            </div>
          </div>
        ) : null}
      </dialog>
    </div>
  )
}

export default App
