import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],

  // Habilitar acesso pela rede local para testar em
  // dispositivos móveis conectados na mesma Wi-Fi.
  // Para AR funcionar corretamente, é necessário HTTPS.
  // Veja as instruções no README para gerar certificados locais.
  server: {
    host: true,
    allowedHosts: [
      'sd0bdvx1-5173.brs.devtunnels.ms',
      'sd0bdvx1-5175.brs.devtunnels.ms',
    ],
  },
})
