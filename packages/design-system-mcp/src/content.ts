export type Confidence = 'stable' | 'fallback' | 'unreviewed'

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

export interface DesignSystemContent {
  package: string
  version: string
  components: Record<string, ComponentDoc>
}

export function findComponent(content: DesignSystemContent, name: string): ComponentDoc | undefined {
  const wanted = name.trim().toLowerCase()
  const components = Object.values(content.components)
  return (
    components.find(component => component.name.toLowerCase() === wanted) ??
    components.find(component => component.aliases.some(alias => alias.toLowerCase() === wanted))
  )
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
