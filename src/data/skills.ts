const skillsUrl = 'https://raspale.duckdns.org/skills'

export type Skill = {
  slug: string
  name: string
  score: number | null
  favourite: boolean
  description: string
}

type ApiSkill = {
  name?: unknown
  score?: unknown
  favourite?: unknown
  description?: unknown
}

function normalizeScore(value: unknown): number | null {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return null
  }
  if (value < 1 || value > 5) {
    return null
  }
  return Math.round(value * 2) / 2
}

export async function fetchSkills(signal?: AbortSignal): Promise<Skill[]> {
  const response = await fetch(skillsUrl, {signal, cache: 'no-cache'})
  if (!response.ok) {
    throw new Error(`Skills request failed: ${response.status}`)
  }
  const data: unknown = await response.json()
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('Invalid skills response')
  }
  return Object.entries(data as Record<string, ApiSkill>)
    .map(([slug, raw]) => {
      const skill = raw && typeof raw === 'object' ? raw : {}
      return {
        slug,
        name:
          typeof skill.name === 'string' && skill.name.trim()
            ? skill.name.trim()
            : slug,
        score: normalizeScore(skill.score),
        favourite: skill.favourite === true,
        description:
          typeof skill.description === 'string' ? skill.description.trim() : '',
      }
    })
    .sort((a, b) => a.name.localeCompare(b.name, 'it', {sensitivity: 'base'}))
}
