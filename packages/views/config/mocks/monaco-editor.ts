// Mock for monaco-editor - used in vitest to avoid loading Monaco in jsdom

export const MarkerSeverity = {
  Hint: 1,
  Info: 2,
  Warning: 4,
  Error: 8
}

export const editor = {
  create: () => ({
    dispose: () => {},
    getValue: () => '',
    setValue: () => {},
    onDidChangeModelContent: () => ({ dispose: () => {} }),
    getModel: () => null,
    layout: () => {}
  }),
  defineTheme: () => {},
  setTheme: () => {},
  createModel: () => ({}),
  setModelLanguage: () => {},
  getModels: () => []
}

export const languages = {
  register: () => {},
  setMonarchTokensProvider: () => {},
  setLanguageConfiguration: () => {},
  registerCompletionItemProvider: () => ({ dispose: () => {} }),
  registerHoverProvider: () => ({ dispose: () => {} }),
  registerDocumentFormattingEditProvider: () => ({ dispose: () => {} }),
  getLanguages: () => []
}

export const Uri = {
  parse: (uri: string) => ({ toString: () => uri }),
  file: (path: string) => ({ toString: () => path })
}

export const ILanguageFeaturesService = {}
export const OutlineModel = class {}
export const StandaloneServices = { get: () => ({}) }

export default {
  editor,
  languages,
  MarkerSeverity,
  Uri,
  ILanguageFeaturesService,
  OutlineModel,
  StandaloneServices
}
