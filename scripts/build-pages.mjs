import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { resolve } from 'node:path'

const root = process.cwd()
const dist = resolve(root, 'dist')

rmSync(dist, { recursive: true, force: true })
mkdirSync(dist, { recursive: true })

// La landing de la fase 1 se copia tal cual: no se reescribe ni se rediseña.
for (const file of ['index.html', 'styles.css', 'script.js', 'README.md', 'PHASE2_SETUP.md']) {
  const source = resolve(root, file)
  if (existsSync(source)) cpSync(source, resolve(dist, file))
}
if (existsSync(resolve(root, 'assets'))) {
  cpSync(resolve(root, 'assets'), resolve(dist, 'assets'), { recursive: true })
}

const viteBin = resolve(root, 'node_modules/vite/bin/vite.js')
execFileSync(process.execPath, [viteBin, 'build', '--config', 'app/vite.config.ts'], {
  cwd: root,
  stdio: 'inherit',
})

console.log('Listo: landing en dist/ y app privada en dist/app/')
