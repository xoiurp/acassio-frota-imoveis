import { createServer } from 'node:http'
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'

/**
 * Worker HTTP (Cloud Run). Invocado pelo Cloud Tasks com OIDC (o Cloud Run
 * valida o token; o serviço é privado --no-allow-unauthenticated).
 * POST /process { lancamentoId } → 200 ok | 5xx (Cloud Tasks retry).
 */
const PORT = Number(process.env.PORT ?? 8080)

const JOB = fileURLToPath(new URL('./job.ts', import.meta.url))

/** Roda o job num processo filho (ver job.ts: memória do mupdf). */
function runJob(id: string): Promise<number> {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, ['--import', 'tsx', JOB, id], { stdio: 'inherit' })
    child.on('exit', (code) => resolve(code ?? 3))
    child.on('error', () => resolve(3))
  })
}

createServer((req, res) => {
  if (req.method === 'GET' && (req.url === '/health' || req.url === '/')) {
    res.writeHead(200, { 'Content-Type': 'text/plain' })
    res.end('ok')
    return
  }
  if (req.method === 'POST' && req.url === '/process') {
    let body = ''
    req.on('data', (c) => (body += c))
    req.on('end', async () => {
      let id: string | undefined
      try {
        id = JSON.parse(body).lancamentoId
      } catch {
        res.writeHead(400)
        res.end('json inválido')
        return
      }
      if (!id) {
        res.writeHead(400)
        res.end('lancamentoId obrigatório')
        return
      }
      // exit 3 = transiente → 503 para o Cloud Tasks tentar de novo
      const code = await runJob(id)
      res.writeHead(code === 0 ? 200 : 503)
      res.end(code === 0 ? 'ok' : 'retry')
    })
    return
  }
  res.writeHead(404)
  res.end()
}).listen(PORT, () => console.log(`worker de lançamento ouvindo em :${PORT}`))
