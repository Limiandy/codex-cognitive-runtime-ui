import { defineConfig, loadEnv, type PluginOption } from 'vite'
import vue from '@vitejs/plugin-vue'
import jsx from '@vitejs/plugin-vue-jsx'
import vueDevTools from 'vite-plugin-vue-devtools'
import simpleHtmlPlugin from 'vite-plugin-simple-html'
import { createSvgIconsPlugin } from 'vite-plugin-svg-icons'
import autoprefixer from 'autoprefixer'
import cssnano from 'cssnano'
import postcssPresetEnv from 'postcss-preset-env'
import postcssNormalize from 'postcss-normalize'
import fs from 'fs'
import path from 'path'
import rawJSPlugin from './vite/plugins/rawJSPlugin'

function readLocalSupabaseEnv() {
  const envPath = path.resolve(process.cwd(), 'docker/supabase/.env.local')
  if (!fs.existsSync(envPath)) return {}

  return Object.fromEntries(
    fs
      .readFileSync(envPath, 'utf-8')
      .split('\n')
      .filter(Boolean)
      .map((line) => line.split(/=(.*)/s).filter(Boolean))
      .map(([key, value]) => [key, value]),
  )
}

export default defineConfig(({ mode, command }) => {
  const env = loadEnv(mode, process.cwd())
  const supabaseEnv = readLocalSupabaseEnv()
  const supabaseUrl = supabaseEnv.SUPABASE_PUBLIC_URL || 'http://localhost:54321'
  const supabaseAnonKey = supabaseEnv.ANON_KEY

  console.log('[ENV]', env)
  console.log('[COMMAND]', command)

  const plugins: PluginOption[] = [
    vue({
      template: {
        compilerOptions: {
          isCustomElement: (tag) => tag.endsWith('-color-picker'),
        },
      },
    }),
    jsx(),
    rawJSPlugin(),
    createSvgIconsPlugin({
      iconDirs: [path.resolve(process.cwd(), 'src/common/icons')],
      symbolId: 'icon-[dir]-[name]',
      inject: 'body-last',
      customDomId: '__svg__icons__dom__',
    }),
    simpleHtmlPlugin({
      inject: {
        data: {
          title: 'Codex Cognitive Runtime UI',
        },
      },
    }),
    vueDevTools(),
  ]

  return {
    base: '/',
    plugins,
    css: {
      preprocessorOptions: {
        less: {
          javascriptEnabled: true,
          modifyVars: {},
          math: 'always',
        },
      },
      postcss: {
        plugins: [
          autoprefixer(),
          cssnano({ preset: 'default' }),
          postcssNormalize({
            forceImport: true,
          }),
          postcssPresetEnv({
            stage: 3,
            autoprefixer: { grid: true },
            features: {
              'nesting-rules': true,
            },
          }),
        ] as any,
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(process.cwd(), 'src'),
      },
    },
    server: {
      proxy: {
        '/community/nursing': {
          target: 'http://172.25.211.48:9210',
          changeOrigin: true,
        },
        '/publish_content': {
          target: 'http://172.25.211.48:8891',
          changeOrigin: true,
        },
        '/supabase/rest': {
          target: supabaseUrl,
          changeOrigin: true,
          rewrite: (url: string) => url.replace(/^\/supabase\/rest/, '/rest/v1'),
          configure: (proxy: any) => {
            proxy.on('proxyReq', (proxyReq: any) => {
              if (!supabaseAnonKey) return
              proxyReq.setHeader('apikey', supabaseAnonKey)
              proxyReq.setHeader('Authorization', `Bearer ${supabaseAnonKey}`)
            })
          },
        },
      },
    },
  }
})
