// Servidor de produção sem dependências: serve ./dist e repassa /rfb-api/* à API da Receita.
import { createServer } from 'node:http'
import { request as httpsRequest } from 'node:https'
import { readFile, stat } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'

const ORIGIN = new URL('https://piloto-cbs.tributos.gov.br')
const BASE_PATH = '/servico/calculadora-consumo/api'
const PREFIX = '/rfb-api'
const DIST = join(fileURLToPath(new URL('.', import.meta.url)), 'dist')
const PORT = Number(process.env.PORT ?? 8080)
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.json': 'application/json', '.ico': 'image/x-icon' }

function proxy(req, res) {
  const path = BASE_PATH + req.url.slice(PREFIX.length)
  const headers = { 'content-type': req.headers['content-type'] ?? 'application/json', accept: 'application/json', host: ORIGIN.host }
  const up = httpsRequest({ host: ORIGIN.host, path, method: req.method, headers }, (r) => {
    res.writeHead(r.statusCode ?? 502, r.headers)
    r.pipe(res)
  })
  up.setTimeout(30000, () => up.destroy(new Error('timeout')))
  up.on('error', (e) => { if (!res.headersSent) res.writeHead(502, { 'content-type': 'application/json' }); res.end(JSON.stringify({ title: 'Falha ao contatar a API da Receita', detail: e.message })) })
  req.pipe(up)
}

createServer(async (req, res) => {
  if (req.url.startsWith(PREFIX + '/')) return proxy(req, res)
  const urlPath = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname))
  let file = join(DIST, urlPath)
  if (!file.startsWith(DIST)) { res.writeHead(403); return res.end() }
  try { if ((await stat(file)).isDirectory()) file = join(file, 'index.html') } catch { file = join(DIST, 'index.html') }
  try {
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' })
    res.end(await readFile(file))
  } catch { res.writeHead(404); res.end('Não encontrado. Rode "npm run build" antes.') }
}).listen(PORT, () => console.log(`http://localhost:${PORT}`))
