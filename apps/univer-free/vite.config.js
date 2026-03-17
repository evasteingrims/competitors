import { defineConfig, loadEnv } from 'vite'

export default ({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const univerProUrl = env.VITE_UNIVER_PRO_URL || 'http://localhost:5174'

  return defineConfig({
    plugins: [
      {
        name: 'replace-univer-pro-url',
        transformIndexHtml(html) {
          return html.replace('__UNIVER_PRO_URL__', univerProUrl)
        }
      }
    ]
  })
}
