// ESLint flat config (Next.js 16: `next lint` was removed; use the ESLint CLI).

import { defineConfig, globalIgnores } from 'eslint/config'

const { default: nextVitals } = await import('eslint-config-next/core-web-vitals')
const { default: nextTs } = await import('eslint-config-next/typescript')

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // divida conhecida: correcao depende de autorizacao (fora da Fase 0.1).
    // Escopo restrito a estes 2 arquivos; qualquer violacao nova continua como erro.
    files: ['components/shell/MobileNav.tsx', 'lib/useForcedState.ts'],
    rules: { 'react-hooks/set-state-in-effect': 'warn' },
  },
  globalIgnores(['.local/**', '.next/**', 'out/**', 'build/**', 'next-env.d.ts']),
])

export default eslintConfig
