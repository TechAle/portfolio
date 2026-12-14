const projectsUrl = 'https://raspale.duckdns.org/projects'

export type ProjectSection = {
  id: string
  title: string | null
  markdown: string
}

export type StackCategory = {
  category: string
  technologies: string[]
}

export type Project = {
  id: string
  name: string
  tagline: string
  description: string
  highlight: string
  stack: StackCategory[]
  types: string[]
  priority: number
  status: string
  url: string
  languages: string[]
  start_date: string | null
  end_date: string | null
  sections: ProjectSection[]
}

type ApiProject = Omit<Project, 'languages'> & {
  language?: string | null
  languages?: string[]
}

type ProjectsResponse = {
  projects?: ApiProject[]
}

export async function fetchProjects(signal?: AbortSignal): Promise<Project[]> {
  const response = await fetch(projectsUrl, {signal, cache: 'no-cache'})
  if (!response.ok) {
    throw new Error(`Projects request failed: ${response.status}`)
  }
  const data = (await response.json()) as ProjectsResponse
  return (data.projects ?? [])
    .map(project => ({
      ...project,
      languages: project.languages ?? (project.language ? [project.language] : []),
    }))
    .sort((a, b) => a.priority - b.priority)
}
