import { useYamlEditorContext, YamlEditorContextProvider } from '@harnessio/yaml-editor/context'
import { parseYamlSafe, SelectorType, type ContainsPathSelector } from '@harnessio/yaml-editor/utils'

const selector: ContainsPathSelector = {
  type: SelectorType.ContainsPath,
  basePath: 'pipeline',
  paths: [/stages/]
}

export const parsed = parseYamlSafe<{ name: string }>('name: example')
export const pathSelector = selector
export const contextProvider = YamlEditorContextProvider
export const contextHook = useYamlEditorContext
