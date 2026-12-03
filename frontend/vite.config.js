import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Dentro de Docker/Kubernetes el frontend habla con el servicio `backend`;
// con `npm run dev` en local se usa localhost. Se sobreescribe con la
// variable de entorno API_PROXY_TARGET.
const apiProxyTarget = process.env.API_PROXY_TARGET || 'http://localhost:5000'

export default defineConfig({
  plugins: [react()],
  server: {
    host: "0.0.0.0",
    // El DNS del ELB cambia cada vez que se recrea el Service. En un servidor
    // de desarrollo se acepta cualquier host; en produccion no se usaria Vite.
    allowedHosts: true,
    proxy: {
      // El navegador pide /api/... al mismo origen (el frontend) y Vite
      // reenvia la peticion al backend. Asi no hay CORS ni URLs fijas.
      '/api': {
        target: apiProxyTarget,
        changeOrigin: true,
      },
    },
  }
})
