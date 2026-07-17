import { createServer } from 'node:http'
import { processLancamento } from './process.ts'

/**
 * Worker HTTP (Cloud Run). Invocado pelo Cloud Tasks com OIDC (o Cloud Run
 * valida o token; o serviço é privado --no-allow-unauthenticated).
 * POST /process { lancamentoId } → 200 ok | 5xx (Cloud Tasks retry).
 */
const PORT = Number(process.env.PORT ?? 8080)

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
      try {
        await processLancamento(id)
        res.writeHead(200)
        res.end('ok')
      } catch (e) {
        // TransientError → 5xx para o Cloud Tasks tentar de novo
        console.error('[process] transiente, devolvendo 503:', (e as Error).message)
        res.writeHead(503)
        res.end('retry')
      }
    })
    return
  }
  res.writeHead(404)
  res.end()
}).listen(PORT, () => console.log(`worker de lançamento ouvindo em :${PORT}`))
