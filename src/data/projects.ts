export type ProjectLayer = 'Interfaccia' | 'API' | 'Runtime' | 'Dati'
export type ProjectTone = 'peach' | 'lavender' | 'mint' | 'butter'

export interface Project {
  id: string
  title: string
  subtitle: string
  description: string
  stack: string[]
  layers: ProjectLayer[]
  href: string
  tag: string
  meta: string
  tone: ProjectTone
  metric?: string
}

export const projectLayers: ProjectLayer[] = [
  'Interfaccia',
  'API',
  'Runtime',
  'Dati',
]

export const projects: Project[] = [
  {
    id: 'rfi',
    title: 'RFI',
    subtitle: 'Safety-critical validation platform',
    description:
      'Piattaforma per la validazione di software ferroviario: gestione di artefatti, sequenze di test, import ZIP/Excel e concorrenza tra richieste.',
    stack: ['Python', 'FastAPI', 'SQLite'],
    layers: ['API', 'Dati'],
    href: 'https://github.com/TechAle/universita/tree/main/src/universita/tesi',
    tag: 'Safety-critical',
    meta: '2026 · RFI',
    tone: 'peach',
    metric: 'Tirocinio · Milano',
  },
  {
    id: 'home-server',
    title: 'Home Server',
    subtitle: 'Backend Node + client React Native',
    description:
      'Un sistema personale che collega API, servizi domestici e un client mobile/desktop: service discovery, scheduler, coda di download e player.',
    stack: ['TypeScript', 'Express', 'React Native'],
    layers: ['Interfaccia', 'API', 'Runtime', 'Dati'],
    href: 'https://github.com/TechAle/home-server',
    tag: 'Full-stack',
    meta: '2025–26 · progetto personale',
    tone: 'lavender',
    metric: 'Tutti i layer',
  },
  {
    id: 'gsplusplus',
    title: 'Gs++',
    subtitle: 'Client open source per Minecraft',
    description:
      'Circa 49.000 righe di Java, oltre 170 moduli e ~700 commit: event bus, rendering OpenGL/GLSL e packet interception via Mixin.',
    stack: ['Java', 'Gradle', 'OpenGL'],
    layers: ['Runtime'],
    href: 'https://github.com/TechAle/gsplusplus',
    tag: 'Open source',
    meta: '2020–21 · open source',
    tone: 'mint',
    metric: '49k LOC · 56★',
  },
  {
    id: 'mayke-it',
    title: 'Mayke It',
    subtitle: 'App per hackathon',
    description:
      'Storia interattiva e meccaniche di gioco, costruite come unico sviluppatore in un team di 4 con designer e story writer.',
    stack: ['JavaScript', 'jQuery', 'Bootstrap'],
    layers: ['Interfaccia'],
    href: 'https://github.com/TechAle/mayke-it-hackathon',
    tag: 'Hackathon',
    meta: '2024 · team of 4',
    tone: 'butter',
    metric: 'Motore a dialoghi JSON',
  },
]
