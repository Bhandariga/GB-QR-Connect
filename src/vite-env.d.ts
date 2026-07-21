/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_INITIAL_ADMIN_USERNAME?: string;
  readonly VITE_INITIAL_ADMIN_PASSWORD?: string;
  readonly VITE_APP_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
