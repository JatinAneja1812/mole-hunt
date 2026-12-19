import mqtt from 'mqtt'
import { BROKERS } from '../config.js'

export function openTransport({ topic, clientId, willPayload, onReady, onMessage, onFail, onLost }) {
  let idx = 0
  let client = null
  let ready = false
  let closed = false

  const publish = (obj) => {
    if (client && ready) client.publish(topic, JSON.stringify(obj))
  }

  function tryNext() {
    if (closed) return
    if (idx >= BROKERS.length) return onFail()

    const url = BROKERS[idx++]
    let dead = false
    const c = mqtt.connect(url, {
      clientId,
      reconnectPeriod: 0,
      connectTimeout: 8000,
      will: { topic, payload: JSON.stringify(willPayload), qos: 0 },
    })
    client = c

    c.on('connect', () =>
      c.subscribe(topic, (err) => {
        if (err) return onFail()
        ready = true
        onReady()
      }),
    )

    c.on('message', (_t, buf) => {
      try { onMessage(JSON.parse(buf.toString())) } catch { /* ignore bad packets */ }
    })

    const drop = () => {
      if (dead || closed) return
      dead = true
      if (ready) {
        ready = false
        return onLost()
      }
      c.end(true)
      tryNext()
    }
    c.on('error', drop)
    c.on('close', drop)
  }

  tryNext()

  return {
    publish,
    close() {
      closed = true
      client?.end()
    },
  }
}