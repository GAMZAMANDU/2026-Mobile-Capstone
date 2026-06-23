import { defineConfig } from 'orval';

export default defineConfig({
  pod: {
    input: {
      target: './lib/api/openapi.yaml',
    },
    output: {
      mode: 'tags-split',
      target: './lib/api/generated',
      client: 'react-query',
      override: {
        mutator: {
          path: './lib/api/mutator.ts',
          name: 'supabaseFetch',
        },
        query: {
          signal: true,
        },
      },
    },
  },
});
