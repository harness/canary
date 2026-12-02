export interface ComponentSection {
  id: string
  title: string
  body: string
}

export interface ComponentDoc {
  name: string
  intro: string
  sections: ComponentSection[]
}

export interface DesignSystemContent {
  package: string
  version: string
  components: Record<string, ComponentDoc>
}

const slugify = (title: string): string =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

export function parseComponentDoc(name: string, markdown: string): ComponentDoc {
  const introLines: string[] = []
  const sections: ComponentSection[] = []
  const usedIds = new Set<string>()
  let current: { title: string; lines: string[] } | null = null
  let inFence = false

  const flush = (): void => {
    if (!current) return
    const base = slugify(current.title) || 'section'
    let id = base
    for (let n = 2; usedIds.has(id); n++) id = `${base}-${n}`
    usedIds.add(id)
    sections.push({ id, title: current.title, body: current.lines.join('\n').trim() })
  }

  for (const line of markdown.split('\n')) {
    if (line.startsWith('```')) inFence = !inFence
    const heading = !inFence ? /^## (.+)$/.exec(line) : null
    if (heading) {
      flush()
      current = { title: heading[1].trim(), lines: [] }
      continue
    }
    if (current) current.lines.push(line)
    else introLines.push(line)
  }
  flush()

  return { name, intro: introLines.join('\n').trim(), sections }
}

export function findComponent(content: DesignSystemContent, name: string): ComponentDoc | undefined {
  const wanted = name.trim().toLowerCase()
  return Object.values(content.components).find(component => component.name.toLowerCase() === wanted)
}

export function listComponentNames(content: DesignSystemContent): string[] {
  return Object.values(content.components)
    .map(component => component.name)
    .sort()
}
