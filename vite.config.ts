/*import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  base: '/despliegue-peluqueria/',
  plugins: [react()],
});  */

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/despliegue-peluqueria/' : '/',
  plugins: [react()],
}))




