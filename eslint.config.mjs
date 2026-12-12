import { defineConfig, globalIgnores } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTs from 'eslint-config-next/typescript'

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    // Defaults of eslint-config-next
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
    // Generated or third-party output
    '.velite/**',
    '.next-prod/**',
    'playwright-report/**',
    'test-results/**',
    '.lighthouseci/**',
    // Browser-injected audit script (plain JS, evaluated in the page by Playwright)
    'tests/e2e/support/*.js',
  ]),
])

export default eslintConfig
