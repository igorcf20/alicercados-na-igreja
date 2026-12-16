// Converte a Bíblia Livre (formato VPL do eBible.org) em um JSON por livro.
// Uso: node scripts/gerar-biblia.mjs caminho/para/porbr2018_vpl.txt
// Fonte: https://ebible.org/Scriptures/porbr2018_vpl.zip (licença CC BY 3.0 BR)
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const origem = process.argv[2]
if (!origem) {
  console.error('Informe o caminho do arquivo porbr2018_vpl.txt')
  process.exit(1)
}

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..')
const destino = join(raiz, 'public', 'biblia')
mkdirSync(destino, { recursive: true })

const livros = new Map()
for (const linha of readFileSync(origem, 'utf8').split(/\r?\n/)) {
  const m = linha.match(/^(\w+) (\d+):(\d+) (.*)$/)
  if (!m) continue
  const [, codigo, cap, ver, texto] = m
  if (!livros.has(codigo)) livros.set(codigo, [])
  const capitulos = livros.get(codigo)
  const c = Number(cap) - 1
  capitulos[c] ??= []
  capitulos[c][Number(ver) - 1] = texto.trim()
}

let versiculos = 0
const resumo = []
for (const [codigo, capitulos] of livros) {
  for (const cap of capitulos) {
    for (let i = 0; i < cap.length; i++) cap[i] ??= ''
    versiculos += cap.length
  }
  writeFileSync(join(destino, `${codigo.toLowerCase()}.json`), JSON.stringify(capitulos))
  resumo.push(`${codigo}:${capitulos.length}`)
}

console.log(`${livros.size} livros, ${versiculos} versículos`)
console.log(resumo.join(' '))
