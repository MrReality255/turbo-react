import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';
import dts from 'vite-plugin-dts';

export default defineConfig({
  plugins: [
    react(),
    dts({
      insertTypesEntry: true,
      rollupTypes: true,
    }),
  ],
  build: {
    lib: {
      entry: resolve(__dirname, 'src/turbo-react/index.ts'),
      name: 'TurboReact',
      fileName: (format) => `index.${format}.js`,
    },
    cssCodeSplit: true,
    rollupOptions: {
      // Never bundle the forms lib: the app must share its layer / form
      // contexts with turbo-react (one layer stack, one useLayers).
      external: [
        'react',
        'react-dom',
        'react/jsx-runtime',
        '@mrreality255/turbo-react-forms',
      ],
      output: {
        globals: {
          react: 'React',
          'react-dom': 'ReactDOM',
          'react/jsx-runtime': 'ReactJSXRuntime',
          '@mrreality255/turbo-react-forms': 'TurboReactForms',
        },
      },
    },
  },
});
