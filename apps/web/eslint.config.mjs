import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // animate-ui's components, copied in by the shadcn CLI, mirror controlled
  // props into state inside effects by design. The rule stays on for ours.
  {
    files: ['components/animate-ui/**'],
    rules: { 'react-hooks/set-state-in-effect': 'off' },
  },
  // React Bits components, copied from its registry, mirror the latest props
  // into a ref during render so their animation loops read fresh values
  // without restarting, and draw plain <img> elements for caller-given media.
  {
    files: ['components/react-bits/**'],
    rules: {
      'react-hooks/refs': 'off',
      '@next/next/no-img-element': 'off',
      // DomeGallery and Masonry as published: gesture handlers typed `any`,
      // a random rotation seeded during render, and state synced in effects.
      '@typescript-eslint/no-explicit-any': 'off',
      'prefer-const': 'off',
      'react-hooks/purity': 'off',
      'react-hooks/set-state-in-effect': 'off',
      'react-hooks/preserve-manual-memoization': 'off',
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
  ]),
]);

export default eslintConfig;
