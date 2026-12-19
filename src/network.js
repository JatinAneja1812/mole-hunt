import mqtt from 'mqtt'

const BROKERS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt']
const APP = 'mole-hunt-jatin18-yash09-v1'

export const MAX_PLAYERS = 6
export const selfId = Math.random().toString(36).slice(2, 10) + Date.now().toString(36)

export function makeCode() {
  const c = 'ABCDEFGHJKMNPQRSTUVWXYZ'
  return Array.from({ length: 4 }, () => c[Math.floor(Math.random() * c.length)]).join('')
}

export function createNet({ code, name, isHost, onLobby, onMessage, onError }) {
  const topic = `${APP}/${code}`
  let client = null
  let ready = false
  let closed = false
  let brokerIdx = 0
  let players = isHost ? [{ id: selfId, name, seat: 1 }] : []
  let hostId = isHost ? selfId : null
  let joined = isHost
  let retry = null
  let giveUp = null

  const send = (event, data, to = null) => {
    if (!client || !ready) return
    client.publish(topic, JSON.stringify({ from: selfId, to, event, data }))
  }

  const pushLobby = () => {
    players.forEach((p, i) => (p.seat = i + 1))
    send('lobby', { players })
    onLobby(players)
  }

  const handlers = {
    hello(data, id) {
      if (!isHost) return
      const known = players.find((p) => p.id === id)
      if (!known && players.length >= MAX_PLAYERS) return send('lobby', { full: true }, id)
      if (!known) players.push({ id, name: String(data.name).slice(0, 14), seat: 0 })
      pushLobby()
    },
    lobby(data, id) {
      if (isHost) return
      clearInterval(retry)
      clearTimeout(giveUp)
      if (data.full) return onError('Room is full (max 6 players).')
      hostId = id
      joined = true
      players = data.players
      onLobby(players)
    },
    bye(data, id) {
      if (isHost) {
        players = players.filter((p) => p.id !== id)
        pushLobby()
      } else if (id === hostId) {
        onError('The host left the game.')
      }
    },
    msg(data, id) {
      onMessage(data, id)
    },
  }

  function connect() {
    if (closed) return
    if (brokerIdx >= BROKERS.length) return onError('Could not reach the game server. Check your internet and try again.')
    const url = BROKERS[brokerIdx++]
    console.log('CONNECTING', url)
    const c = mqtt.connect(url, {
      clientId: 'mh_' + selfId,
      reconnectPeriod: 0,
      connectTimeout: 8000,
      will: { topic, payload: JSON.stringify({ from: selfId, to: null, event: 'bye', data: {} }), qos: 0 },
    })
    client = c

    c.on('connect', () => {
      c.subscribe(topic, (err) => {
        if (err) return onError('Could not join the room channel.')
        ready = true
        console.log('CONNECTED', url)
        if (isHost) {
          onLobby(players)
        } else {
          send('hello', { name })
          retry = setInterval(() => (joined ? clearInterval(retry) : send('hello', { name })), 2000)
          giveUp = setTimeout(() => {
            clearInterval(retry)
            if (!joined) onError("Couldn't find that room. Check the code and make sure the host has created it.")
          }, 15000)
        }
      })
    })

    c.on('message', (t, buf) => {
      let m
      try { m = JSON.parse(buf.toString()) } catch { return }
      if (m.from === selfId) return
      if (m.to && m.to !== selfId) return
      handlers[m.event]?.(m.data, m.from)
    })

    const fail = () => {
      if (ready || closed) {
        if (ready && !closed) onError('Lost connection to the game server.')
        return
      }
      c.end(true)
      connect()
    }
    c.on('error', fail)
    c.on('close', fail)
  }

  connect()

  return {
    isHost,
    getPlayers: () => players,
    broadcast: (data) => send('msg', data),
    sendTo: (id, data) => send('msg', data, id),
    leave: () => {
      closed = true
      clearInterval(retry)
      clearTimeout(giveUp)
      send('bye', {})
      client?.end()
    },
  }
}