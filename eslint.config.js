import js from '@eslint/js'
import ts from 'typescript-eslint'
import globals from 'globals'
import hooks from 'eslint-plugin-react-hooks'

export default ts.config(
  { ignores: ['dist/**', 'test-results/**', '.vercel/**'] },
  js.configs.recommended,
  ts.configs.recommended,
  {
    files: ['src/**/*.{ts,tsx}'],
    languageOptions: { globals: globals.browser },
    plugins: { 'react-hooks': hooks },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
    },
  },
  { files: ['*.js', '*.ts', 'tests/**/*'], languageOptions: { globals: globals.node } },
  {
    files: ['tests/**/*.cjs'],
    languageOptions: { globals: globals.browser },
    rules: { '@typescript-eslint/no-require-imports': 'off' },
  },
)
