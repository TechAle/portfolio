const projectsUrl = 'https://raspale.duckdns.org/projects'

export type Project = {
  id: string
  name: string
  tagline: string
  description: string
  highlight: string
  stack: string[]
  types: string[]
  priority: number
  status: string
  url: string
  languages: string[]
}

type ApiProject = Omit<Project, 'languages'> & {
  language?: string | null
  languages?: string[]
}

type ProjectsResponse = {
  projects?: ApiProject[]
}

export async function fetchProjects(signal?: AbortSignal): Promise<Project[]> {
  const response = await fetch(projectsUrl, {signal})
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
