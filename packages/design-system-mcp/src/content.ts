export type Confidence = 'stable' | 'guided' | 'fallback' | 'unreviewed'

export type GuidelineKind = 'rules' | 'foundation' | 'pattern'

export interface ComponentSection {
  id: string
  title: string
  body: string
}

export interface ComponentDoc {
  name: string
  summary: string
  confidence: Confidence
  aliases: string[]
  intro: string
  sections: ComponentSection[]
}

export interface GuidelineDoc {
  id: string
  kind: GuidelineKind
  title: string
  summary: string
  body: string
}

export interface DesignSystemContent {
  package: string
  version: string
  components: Record<string, ComponentDoc>
  guidelines: Record<string, GuidelineDoc>
}

const lookupCache = new WeakMap<DesignSystemContent, Map<string, ComponentDoc>>()

function lookupFor(content: DesignSystemContent): Map<string, ComponentDoc> {
  const cached = lookupCache.get(content)
  if (cached) return cached
  const components = Object.values(content.components)
  const lookup = new Map<string, ComponentDoc>()
  for (const component of components) {
    for (const alias of component.aliases) {
      const key = alias.toLowerCase()
      if (!lookup.has(key)) lookup.set(key, component)
    }
  }
  for (const component of components) lookup.set(component.name.toLowerCase(), component)
  lookupCache.set(content, lookup)
  return lookup
}

export function findComponent(content: DesignSystemContent, name: string): ComponentDoc | undefined {
  return lookupFor(content).get(name.trim().toLowerCase())
}

export function searchComponents(content: DesignSystemContent, query?: string): ComponentDoc[] {
  const wanted = query?.trim().toLowerCase()
  return Object.values(content.components)
    .filter(
      component =>
        !wanted ||
        component.name.toLowerCase().includes(wanted) ||
        component.summary.toLowerCase().includes(wanted) ||
        component.aliases.some(alias => alias.toLowerCase().includes(wanted))
    )
    .sort((left, right) => left.name.localeCompare(right.name))
}
