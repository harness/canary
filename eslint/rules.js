/**
 * Rules to adopt new design system
 *
 * class list will be updated once the
 * relevant class is completed removed from
 * tailwind-design-system.ts
 *
 */
function getClassNameRules() {
  // const classVariants = ['background']
  const deprecatedCnVariants = ['foreground', 'background']

  const deprecatedCnRules = deprecatedCnVariants.flatMap(variant => [
    {
      selector: `JSXAttribute[name.name='className'][value.value=/-cn-${variant}-/]`,
      message: `Use of '-cn-${variant}-' class is deprecated and not allowed. Use the variant directly now. Example: '${variant === 'background' ? 'bg-cn-1' : 'text-cn-1'}'`
    },
    {
      selector: `CallExpression[callee.name='cva'] > Literal[value=/-cn-${variant}-/]`,
      message: `Use of '-cn-${variant}-' class is deprecated and not allowed. Use the variant directly now. Example: '${variant === 'background' ? 'bg-cn-1' : 'text-cn-1'}'`
    },
    {
      selector: `CallExpression[callee.name='cn'] > Literal[value=/-cn-${variant}-/]`,
      message: `Use of '-cn-${variant}-' class is deprecated and not allowed. Use the variant directly now. Example: '${variant === 'background' ? 'bg-cn-1' : 'text-cn-1'}'`
    }
  ])

  // `foreground-4` is being merged into `foreground-3`. Kept in the type so
  // unmigrated consumers still compile, but new usage is blocked.
  const foreground4Message = "color='foreground-4' is deprecated and not allowed. Use 'foreground-3' instead."
  const deprecatedColorRules = [
    {
      selector: "JSXAttribute[name.name='color'][value.value='foreground-4']",
      message: foreground4Message
    },
    {
      selector: "JSXAttribute[name.name='color'] > JSXExpressionContainer > Literal[value='foreground-4']",
      message: foreground4Message
    }
  ]

  return [...deprecatedCnRules, ...deprecatedColorRules]
}

/**
 * The Button `plg` theme (`theme="plg"`) is for PLG / growth surfaces only.
 * Allowed locations are listed in `plgAllowedFiles` and re-enabled via an override in .eslintrc.js.
 * Note: only static usage is detectable. A theme passed through a variable is not caught.
 */
const plgAllowedFiles = [
  // The component, its tests and docs
  'packages/ui/src/components/button.tsx',
  'packages/ui/src/components/__tests__/button.test.tsx',
  'apps/portal/src/components/docs-page/playground/ButtonPlayground.tsx',
  // PLG / growth surfaces
  '**/growth/**/*.{ts,tsx}',
  '**/*.plg.{ts,tsx}'
]

function getPlgButtonRules() {
  const message =
    "Button theme 'plg' is only for PLG / growth surfaces. Use the default theme elsewhere. For a genuine PLG surface, place the file under a 'growth/' folder or name it '*.plg.tsx'."

  // Scoped to Button so Tag's own theme='plg' is not affected
  const button = "JSXOpeningElement[name.name='Button']"
  const attr = "JSXAttribute[name.name='theme']"

  return [
    { selector: `${button} > ${attr}[value.value='plg']`, message },
    { selector: `${button} > ${attr} > JSXExpressionContainer > Literal[value='plg']`, message },
    {
      selector: `${button} > ${attr} > JSXExpressionContainer > ConditionalExpression > Literal[value='plg']`,
      message
    },
    { selector: `JSXAttribute[name.name='className'][value.value=/cn-button-plg/]`, message }
  ]
}

module.exports = {
  classNameRules: getClassNameRules(),
  plgButtonRules: getPlgButtonRules(),
  plgAllowedFiles
}
