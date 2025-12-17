// Fixed: Removed missing vite/client type reference

declare namespace NodeJS {
  interface ProcessEnv {
    API_KEY: string;
  }
}