import prettier from 'eslint-plugin-prettier';
import prettierConfig from 'eslint-config-prettier';
import n from 'eslint-plugin-n';

export default [
  {
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: {
        console: 'readonly',
        process: 'readonly',
        Buffer: 'readonly',
        __dirname: 'readonly',
        __filename: 'readonly',
      },
    },
    plugins: {
      prettier,
      n,
    },
    rules: {
      ...prettierConfig.rules,
      ...n.configs.recommended.rules,
      // Variable declarations
      'no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      'no-console': 'off',
      'prefer-const': 'error',
      'no-var': 'error',
      // Code style
      'prettier/prettier': 'error',
      'brace-style': ['error', '1tbs', { allowSingleLine: true }],
      'func-names': ['warn', 'as-needed'],
      // Naming conventions
      camelcase: [
        'error',
        {
          properties: 'always',
          ignoreDestructuring: false,
          ignoreImports: false,
          ignoreGlobals: false,
          allow: ['^UPPER_SNAKE_CASE$'],
        },
      ],
      'new-cap': [
        'error',
        {
          newIsCap: true,
          capIsNew: false,
          properties: true,
        },
      ],
      // Disable n plugin rules that conflict with workspace setup
      'n/no-missing-import': 'off',
      'n/no-unpublished-import': 'off',
      'n/no-extraneous-import': 'off',
      'n/no-process-exit': 'warn',
    },
  },
  {
    ignores: ['node_modules/**', 'dist/**', 'coverage/**'],
  },
];
