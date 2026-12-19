import { openTransport } from "./transport.js";
import { MSG } from "./messages.js";
import {
  APP_ID,
  MAX_PLAYERS,
  HELLO_RETRY_MS,
  JOIN_TIMEOUT_MS,
} from "../config.js";

export const selfId =
  Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

export function makeCode() {
  const c = "ABCDEFGHJKMNPQRSTUVWXYZ";
  return Array.from(
    { length: 4 },
    () => c[Math.floor(Math.random() * c.length)],
  ).join("");
}

export function createSession({
  code,
  name,
  isHost,
  onLobby,
  onGame,
  onError,
}) {
  let players = isHost ? [{ id: selfId, name, seat: 1 }] : [];
  let hostId = isHost ? selfId : null;
  let joined = isHost;
  let retry = null;
  let giveUp = null;
  let transport = null;

  const send = (event, data, to = null) =>
    transport?.publish({ from: selfId, to, event, data });

  const pushLobby = () => {
    players.forEach((p, i) => (p.seat = i + 1));
    send(MSG.LOBBY, { players });
    onLobby(players);
  };

  const handlers = {
    [MSG.HELLO](data, id) {
      if (!isHost) return;
      const known = players.find((p) => p.id === id);
      if (!known && players.length >= MAX_PLAYERS)
        return send(MSG.LOBBY, { full: true }, id);
      if (!known)
        players.push({ id, name: String(data.name).slice(0, 14), seat: 0 });
      pushLobby();
    },
    [MSG.LOBBY](data, id) {
      if (isHost) return;
      clearInterval(retry);
      clearTimeout(giveUp);
      if (data.full) return onError("Room is full (max 6 players).");
      hostId = id;
      joined = true;
      players = data.players;
      onLobby(players);
    },
    [MSG.BYE](_data, id) {
      if (isHost) {
        players = players.filter((p) => p.id !== id);
        pushLobby();
      } else if (id === hostId) {
        onError("The host left the game.");
      }
    },
    [MSG.GAME](data, id) {
      onGame(data, id);
    },
  };

  function onReady() {
    if (isHost) return onLobby(players);
    send(MSG.HELLO, { name });
    retry = setInterval(
      () => (joined ? clearInterval(retry) : send(MSG.HELLO, { name })),
      HELLO_RETRY_MS,
    );
    giveUp = setTimeout(() => {
      clearInterval(retry);
      if (!joined)
        onError(
          "Couldn't find that room. Check the code and make sure the host has created it.",
        );
    }, JOIN_TIMEOUT_MS);
  }

  transport = openTransport({
    topic: `${APP_ID}/${code}`,
    clientId: "mh_" + selfId,
    willPayload: { from: selfId, to: null, event: MSG.BYE, data: {} },
    onReady,
    onMessage: (m) => {
      if (m.from === selfId) return;
      if (m.to && m.to !== selfId) return;
      handlers[m.event]?.(m.data, m.from);
    },
    onFail: () =>
      onError(
        "Could not reach the game server. Check your internet and try again.",
      ),
    onLost: () => onError("Lost connection to the game server."),
  });

  return {
    isHost,
    broadcast: (data) => send(MSG.GAME, data),
    sendTo: (id, data) => send(MSG.GAME, data, id),
    sendToHost: (data) => send(MSG.GAME, data, hostId),
    leave() {
      clearInterval(retry);
      clearTimeout(giveUp);
      send(MSG.BYE, {});
      transport?.close();
    },
  };
}
