/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Backend URL in production, e.g. https://api.example.com/api. Defaults to /api (Vite proxy). */
  readonly VITE_API_URL?: string;
}
