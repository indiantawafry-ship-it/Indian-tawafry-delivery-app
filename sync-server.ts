// Tiny shared-state server for the Indian Tawa Fry demo.
// Runs inside the Vite dev/preview server so every phone and PC on the same Wi-Fi
// sees the same orders, menu, delivery staff, pre-orders and settings — live.
//
//   GET  /api/itf/state   → { version, state }
//   GET  /api/itf/events  → Server-Sent Events stream of { version, origin, state }
//   POST /api/itf/ops     ← { origin, replace? , settings?, upsert?, remove? }
//
// Data is kept in .data/itf-shared.json so it survives a server restart.
import type { Connect, Plugin } from 'vite'
import fs from 'node:fs'
import path from 'node:path'
import type { IncomingMessage, ServerResponse } from 'node:http'

type Entity = { id: string } & Record<string, unknown>
type State = Record<string, unknown> & { orders?: Entity[]; menu?: Entity[]; riders?: Entity[]; preorders?: Entity[] }
type Ops = {
  origin?: string
  replace?: State
  settings?: unknown
  upsert?: Record<string, Entity[]>
  remove?: Record<string, string[]>
}

const COLLECTIONS = ['orders', 'menu', 'riders', 'preorders'] as const

const RANK: Record<string, number> = { placed: 0, preparing: 1, ready: 2, picked: 3, delivered: 4, cancelled: 4 }

// Two devices can change one order at the same time. An order only ever moves forward,
// and a customer can only cancel before the restaurant accepts.
function mergeOrder(old: Entity, next: Entity): Entity {
  const from = RANK[String(old.status)] ?? 0
  const to = RANK[String(next.status)] ?? 0
  const lateCancel = next.status === 'cancelled' && next.cancelReason === 'Cancelled by customer' && old.status !== 'placed'
  const keepOld = to < from
  const riderId = next.riderId || old.riderId
  if (lateCancel || (from === 4 && next.status !== old.status)) return old
  if (!keepOld) return { ...next, riderId, times: { ...(old.times as object), ...(next.times as object) } }
  return { ...next, riderId, status: old.status, cancelReason: old.cancelReason, times: { ...(next.times as object), ...(old.times as object) } }
}

export default function itfSyncServer(): Plugin {
  return {
    name: 'itf-sync-server',
    configureServer(server) {
      attach(server.middlewares)
    },
    configurePreviewServer(server) {
      attach(server.middlewares)
    },
  }
}

function attach(middlewares: Connect.Server) {
  const file = path.resolve('.data/itf-shared.json')
  let state: State | null = null
  let version = 0
  try {
    const saved = JSON.parse(fs.readFileSync(file, 'utf8'))
    state = saved.state
    version = saved.version || 0
  } catch {
    /* first run: the first client to connect seeds the state */
  }

  const clients = new Set<ServerResponse>()
  let saveTimer: ReturnType<typeof setTimeout> | undefined
  const save = () => {
    clearTimeout(saveTimer)
    saveTimer = setTimeout(() => {
      fs.mkdirSync(path.dirname(file), { recursive: true })
      fs.writeFileSync(file, JSON.stringify({ version, state }))
    }, 250)
  }
  const broadcast = (origin?: string) => {
    const msg = `data: ${JSON.stringify({ version, origin, state })}\n\n`
    for (const c of clients) c.write(msg)
  }

  const apply = (ops: Ops) => {
    if (ops.replace) {
      state = ops.replace
      return
    }
    if (!state) return
    if (ops.settings !== undefined) state.settings = ops.settings
    for (const key of COLLECTIONS) {
      const list = [...((state[key] as Entity[]) || [])]
      const remove = new Set(ops.remove?.[key] || [])
      const kept = remove.size ? list.filter((e) => !remove.has(e.id)) : list
      for (const item of ops.upsert?.[key] || []) {
        const i = kept.findIndex((e) => e.id === item.id)
        if (i >= 0) kept[i] = key === 'orders' ? mergeOrder(kept[i], item) : item
        else if (key === 'orders' || key === 'preorders') kept.unshift(item) // newest first
        else kept.push(item)
      }
      state[key] = kept
    }
  }

  const json = (res: ServerResponse, code: number, body: unknown) => {
    res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
    res.end(JSON.stringify(body))
  }

  middlewares.use('/api/itf', (req: IncomingMessage, res: ServerResponse) => {
    const url = (req.url || '/').split('?')[0]

    if (req.method === 'GET' && url === '/state') return json(res, 200, { version, state })

    if (req.method === 'GET' && url === '/events') {
      res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive' })
      res.write(`data: ${JSON.stringify({ version, state })}\n\n`)
      clients.add(res)
      const ping = setInterval(() => res.write(': ping\n\n'), 20000)
      req.on('close', () => {
        clearInterval(ping)
        clients.delete(res)
      })
      return
    }

    if (req.method === 'POST' && url === '/ops') {
      let body = ''
      req.on('data', (c) => (body += c))
      req.on('end', () => {
        try {
          const ops = JSON.parse(body) as Ops
          apply(ops)
          version++
          save()
          broadcast(ops.origin)
          json(res, 200, { version })
        } catch (e) {
          json(res, 400, { error: String(e) })
        }
      })
      return
    }

    json(res, 404, { error: 'not found' })
  })
}
