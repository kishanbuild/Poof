import { useCallback, useEffect, useRef, useState } from "react";
import Peer, { type DataConnection } from "peerjs";
import {
  cleanName,
  cleanRoomCode,
  cleanText,
  createMessage,
  makeRoomCode,
  peerIdForRoom,
  type ChatMessage,
  type Envelope,
  type Member,
  type Reaction,
  type RoomMode,
  type RoomState,
  type SharedMedia,
  type Vibe,
  type WirePayload,
} from "../lib/roomTypes";

const initialState: RoomState = {
  phase: "idle",
  code: "",
  roomName: "",
  vibe: "lime",
  isHost: false,
  clientId: "",
  connection: "connecting",
  members: [],
  messages: [],
  typingNames: [],
  error: "",
  notice: "",
  closeReason: "",
};

const MAX_MEMBERS = 8;
const MAX_MESSAGES = 120;

function toWireMessage(message: ChatMessage): ChatMessage {
  if (message.media?.source !== "upload") return message;
  return { ...message, media: { ...message.media, url: "" } };
}

function revokeMessageMedia(messages: ChatMessage[]) {
  messages.forEach((message) => {
    const url = message.media?.url;
    if (message.media?.source === "upload" && url?.startsWith("blob:")) URL.revokeObjectURL(url);
  });
}

export function usePoofRoom() {
  const [state, setState] = useState<RoomState>(initialState);
  const stateRef = useRef(state);
  const peerRef = useRef<Peer | null>(null);
  const connectionsRef = useRef(new Map<string, DataConnection>());
  const guestConnectionRef = useRef<DataConnection | null>(null);
  const channelRef = useRef<BroadcastChannel | null>(null);
  const clientIdRef = useRef("");
  const nameRef = useRef("");
  const isHostRef = useRef(false);
  const joinPathRef = useRef<"none" | "probing" | "local" | "p2p">("none");
  const intentionalCloseRef = useRef(false);
  const mountedRef = useRef(true);
  const membersRef = useRef<Member[]>([]);
  const messagesRef = useRef<ChatMessage[]>([]);
  const timersRef = useRef<number[]>([]);
  const typingTimersRef = useRef(new Map<string, number>());

  const updateState = useCallback((patch: Partial<RoomState>) => {
    if (!mountedRef.current) return;
    const next = { ...stateRef.current, ...patch };
    stateRef.current = next;
    setState(next);
  }, []);

  const commitMembers = useCallback((members: Member[]) => {
    membersRef.current = members;
    updateState({ members });
  }, [updateState]);

  const commitMessages = useCallback((messages: ChatMessage[]) => {
    const limited = messages.slice(-MAX_MESSAGES);
    const retained = new Set(limited.map((message) => message.id));
    revokeMessageMedia(messagesRef.current.filter((message) => !retained.has(message.id)));
    messagesRef.current = limited;
    updateState({ messages: limited });
  }, [updateState]);

  const addTimer = useCallback((callback: () => void, delay: number) => {
    const timer = window.setTimeout(callback, delay);
    timersRef.current.push(timer);
    return timer;
  }, []);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach(window.clearTimeout);
    timersRef.current = [];
    typingTimersRef.current.forEach(window.clearTimeout);
    typingTimersRef.current.clear();
  }, []);

  const cleanupTransport = useCallback((flush = false) => {
    clearTimers();
    channelRef.current?.close();
    channelRef.current = null;
    connectionsRef.current.forEach((connection) => connection.close({ flush }));
    connectionsRef.current.clear();
    guestConnectionRef.current?.close({ flush });
    guestConnectionRef.current = null;
    const peer = peerRef.current;
    peerRef.current = null;
    if (peer && !peer.destroyed) {
      if (flush) {
        peer.disconnect();
        window.setTimeout(() => { if (!peer.destroyed) peer.destroy(); }, 1500);
      } else {
        peer.destroy();
      }
    }
    joinPathRef.current = "none";
  }, [clearTimers]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      intentionalCloseRef.current = true;
      cleanupTransport();
      revokeMessageMedia(messagesRef.current);
      messagesRef.current = [];
    };
  }, [cleanupTransport]);

  const removeTyping = useCallback((name: string) => {
    const next = stateRef.current.typingNames.filter((item) => item !== name);
    updateState({ typingNames: next });
    const timer = typingTimersRef.current.get(name);
    if (timer) window.clearTimeout(timer);
    typingTimersRef.current.delete(name);
  }, [updateState]);

  const showTyping = useCallback((name: string, active: boolean) => {
    if (!name || name === nameRef.current) return;
    if (!active) {
      removeTyping(name);
      return;
    }
    const names = stateRef.current.typingNames;
    updateState({ typingNames: names.includes(name) ? names : [...names, name].slice(-3) });
    const previous = typingTimersRef.current.get(name);
    if (previous) window.clearTimeout(previous);
    typingTimersRef.current.set(name, window.setTimeout(() => removeTyping(name), 2800));
  }, [removeTyping, updateState]);

  const upsertMessage = useCallback((incoming: ChatMessage) => {
    const messages = messagesRef.current;
    const index = messages.findIndex((message) => message.id === incoming.id);
    let normalized = incoming;
    if (incoming.media?.source === "upload" && incoming.media.data instanceof Blob) {
      const previousUrl = index >= 0 ? messages[index].media?.url : "";
      const url = previousUrl?.startsWith("blob:")
        ? previousUrl
        : incoming.media.url.startsWith("blob:")
          ? incoming.media.url
          : URL.createObjectURL(incoming.media.data);
      normalized = { ...incoming, media: { ...incoming.media, url } };
    }
    if (index === -1) commitMessages([...messages, normalized]);
    else {
      const next = [...messages];
      next[index] = normalized;
      commitMessages(next);
    }
  }, [commitMessages]);

  const broadcast = useCallback((payload: WirePayload) => {
    const outgoing: WirePayload = payload.type === "message" ? { type: "message", message: toWireMessage(payload.message) } : payload;
    connectionsRef.current.forEach((connection) => {
      if (connection.open) connection.send(outgoing);
    });
    if (channelRef.current && isHostRef.current) channelRef.current.postMessage(outgoing);
  }, []);

  const finishWipe = useCallback((name: string) => {
    if (stateRef.current.phase === "closed") return;
    intentionalCloseRef.current = true;
    if (isHostRef.current) broadcast({ type: "wipe", name });
    cleanupTransport(true);
    membersRef.current = [];
    revokeMessageMedia(messagesRef.current);
    messagesRef.current = [];
    updateState({
      phase: "closed",
      members: [],
      messages: [],
      typingNames: [],
      connection: "connecting",
      closeReason: `${name || "Someone"} left. Every message and attachment was wiped for everyone.`,
      notice: "",
      error: "",
    });
  }, [broadcast, cleanupTransport, updateState]);

  const failRoom = useCallback((message: string) => {
    intentionalCloseRef.current = true;
    cleanupTransport();
    membersRef.current = [];
    revokeMessageMedia(messagesRef.current);
    messagesRef.current = [];
    updateState({ phase: "error", error: message, members: [], messages: [], typingNames: [] });
  }, [cleanupTransport, updateState]);

  const hostReceive = useCallback((payload: Envelope, memberId: string) => {
    const member = membersRef.current.find((item) => item.id === memberId);
    if (payload.type === "message") {
      const cleanMessage: ChatMessage = {
        ...payload.message,
        senderId: memberId,
        senderName: member?.name || payload.message.senderName.slice(0, 20),
        text: cleanText(payload.message.text),
        reactions: payload.message.reactions || [],
      };
      if (!cleanMessage.text && !cleanMessage.media) return;
      upsertMessage(cleanMessage);
      broadcast({ type: "message", message: cleanMessage });
      return;
    }
    if (payload.type === "typing") {
      showTyping(member?.name || payload.name, payload.active);
      broadcast({ type: "typing", name: member?.name || payload.name, active: payload.active });
      return;
    }
    if (payload.type === "reaction") {
      const message = messagesRef.current.find((item) => item.id === payload.messageId);
      if (!message) return;
      const reactions: Reaction[] = message.reactions.map((reaction) => ({
        ...reaction,
        memberIds: reaction.memberIds.filter((id) => id !== memberId),
      })).filter((reaction) => reaction.memberIds.length > 0);
      const existing = reactions.find((reaction) => reaction.label === payload.label);
      const hadReaction = message.reactions.some((reaction) => reaction.label === payload.label && reaction.memberIds.includes(memberId));
      if (existing && !hadReaction) existing.memberIds.push(memberId);
      else if (!existing && !hadReaction) reactions.push({ label: payload.label, memberIds: [memberId] });
      const updated = { ...message, reactions };
      upsertMessage(updated);
      broadcast({ type: "reaction-update", messageId: message.id, reactions });
      return;
    }
    if (payload.type === "wipe") finishWipe(member?.name || payload.name);
  }, [broadcast, finishWipe, showTyping, upsertMessage]);

  const guestReceive = useCallback((payload: WirePayload) => {
    if (payload.type === "snapshot") {
      if (joinPathRef.current === "p2p" && peerRef.current?.id) {
        const assignedSelf = payload.members.find((member) => member.id === peerRef.current?.id);
        if (assignedSelf) clientIdRef.current = assignedSelf.id;
      }
      membersRef.current = payload.members;
      revokeMessageMedia(messagesRef.current);
      messagesRef.current = [];
      payload.messages.forEach(upsertMessage);
      updateState({
        phase: "active",
        code: payload.code,
        roomName: payload.roomName,
        vibe: payload.vibe,
        clientId: clientIdRef.current,
        members: payload.members,
        messages: messagesRef.current,
        connection: joinPathRef.current === "local" ? "local" : "p2p",
        error: "",
        notice: "",
      });
      return;
    }
    if (payload.type === "roster") {
      commitMembers(payload.members);
      return;
    }
    if (payload.type === "message") {
      upsertMessage(payload.message);
      return;
    }
    if (payload.type === "reaction-update") {
      const message = messagesRef.current.find((item) => item.id === payload.messageId);
      if (message) upsertMessage({ ...message, reactions: payload.reactions });
      return;
    }
    if (payload.type === "typing") {
      showTyping(payload.name, payload.active);
      return;
    }
    if (payload.type === "wipe") {
      finishWipe(payload.name);
      return;
    }
    if (payload.type === "reject") failRoom(payload.reason);
  }, [commitMembers, failRoom, finishWipe, showTyping, updateState, upsertMessage]);

  const removeMember = useCallback((memberId: string) => {
    const next = membersRef.current.filter((member) => member.id !== memberId);
    if (next.length === membersRef.current.length) return;
    commitMembers(next);
    broadcast({ type: "roster", members: next });
  }, [broadcast, commitMembers]);

  const snapshot = useCallback((): Omit<Extract<WirePayload, { type: "snapshot" }>, "type"> => ({
    code: stateRef.current.code,
    roomName: stateRef.current.roomName,
    vibe: stateRef.current.vibe,
    members: membersRef.current,
    messages: messagesRef.current.map(toWireMessage),
  }), []);

  const attachHostPeerConnection = useCallback((connection: DataConnection) => {
    connection.on("open", () => {
      if (membersRef.current.length >= MAX_MEMBERS) {
        connection.send({ type: "reject", reason: "That room is full. POOF rooms keep it cozy at 8 people." } satisfies WirePayload);
        addTimer(() => connection.close(), 100);
        return;
      }
      const memberId = connection.peer;
      const name = cleanName(String(connection.metadata?.name || "Mystery guest")) || "Mystery guest";
      connectionsRef.current.set(memberId, connection);
      const members = [...membersRef.current.filter((member) => member.id !== memberId), { id: memberId, name }];
      commitMembers(members);
      connection.send({ type: "snapshot", ...snapshot() } satisfies WirePayload);
      broadcast({ type: "roster", members });
    });
    connection.on("data", (data) => hostReceive(data as Envelope, connection.peer));
    connection.on("close", () => {
      connectionsRef.current.delete(connection.peer);
      removeMember(connection.peer);
    });
    connection.on("error", () => {
      connectionsRef.current.delete(connection.peer);
      removeMember(connection.peer);
    });
  }, [addTimer, broadcast, commitMembers, hostReceive, removeMember, snapshot]);

  const openHostChannel = useCallback((code: string) => {
    if (!("BroadcastChannel" in window)) return;
    const channel = new BroadcastChannel(`poof-live-${code}`);
    channelRef.current = channel;
    channel.onmessage = (event: MessageEvent<Envelope>) => {
      const payload = event.data;
      const from = payload.from;
      if (!from) return;
      if (payload.type === "probe") {
        if (membersRef.current.length >= MAX_MEMBERS) {
          channel.postMessage({ type: "reject", to: from, reason: "That room is full. POOF rooms keep it cozy at 8 people." });
          return;
        }
        const name = cleanName(payload.name) || "Mystery guest";
        const members = [...membersRef.current.filter((member) => member.id !== from), { id: from, name }];
        commitMembers(members);
        channel.postMessage({ type: "snapshot", to: from, ...snapshot() });
        broadcast({ type: "roster", members });
        return;
      }
      if (payload.type === "wipe" || payload.type === "message" || payload.type === "typing" || payload.type === "reaction") {
        hostReceive(payload, from);
      }
    };
  }, [broadcast, commitMembers, hostReceive, snapshot]);

  const createRoom = useCallback((name: string, roomName: string, vibe: Vibe) => {
    cleanupTransport();
    intentionalCloseRef.current = false;
    const code = makeRoomCode();
    const cleanMemberName = cleanName(name) || "Anonymous";
    const clientId = `local-${crypto.randomUUID()}`;
    clientIdRef.current = clientId;
    nameRef.current = cleanMemberName;
    isHostRef.current = true;
    const host: Member = { id: clientId, name: cleanMemberName, isHost: true };
    membersRef.current = [host];
    messagesRef.current = [];
    stateRef.current = {
      ...initialState,
      phase: "active",
      code,
      roomName: roomName.trim().slice(0, 32) || "No context club",
      vibe,
      isHost: true,
      clientId,
      connection: "local",
      members: [host],
      notice: "This-device invites are ready. Connecting online invites…",
    };
    setState(stateRef.current);
    openHostChannel(code);

    try {
      const peer = new Peer(peerIdForRoom(code), { debug: 0 });
      peerRef.current = peer;
      peer.on("open", () => updateState({ connection: "p2p", notice: "" }));
      peer.on("connection", attachHostPeerConnection);
      peer.on("disconnected", () => {
        if (stateRef.current.phase === "active") updateState({ notice: "Online invites paused. People already connected can keep chatting." });
      });
      peer.on("error", (error) => {
        if (error.type === "unavailable-id") {
          failRoom("That random room code collided with a live one. Hit create again for a fresh code.");
        } else if (stateRef.current.phase === "active") {
          updateState({ connection: "local", notice: "Online invites are unavailable right now. Open POOF in another tab on this browser to chat locally." });
        }
      });
    } catch {
      updateState({ notice: "WebRTC is unavailable in this browser. Same-browser tab chat is still ready." });
    }
  }, [attachHostPeerConnection, cleanupTransport, failRoom, openHostChannel, updateState]);

  const startPeerJoin = useCallback((code: string) => {
    joinPathRef.current = "p2p";
    channelRef.current?.close();
    channelRef.current = null;
    updateState({ notice: "Looking for the live room…" });
    try {
      const peer = new Peer({ debug: 0 });
      peerRef.current = peer;
      const connectionTimeout = addTimer(() => {
        if (stateRef.current.phase === "connecting") failRoom("The room did not answer. Check the code, ask the host to stay online, and try again.");
      }, 14000);
      peer.on("open", () => {
        const connection = peer.connect(peerIdForRoom(code), {
          reliable: true,
          metadata: { name: nameRef.current },
        });
        guestConnectionRef.current = connection;
        connection.on("open", () => {
          window.clearTimeout(connectionTimeout);
          updateState({ notice: "Connected directly. Waiting for the room…" });
        });
        connection.on("data", (data) => guestReceive(data as WirePayload));
        connection.on("close", () => {
          if (!intentionalCloseRef.current && stateRef.current.phase !== "error") {
            intentionalCloseRef.current = true;
            revokeMessageMedia(messagesRef.current);
            messagesRef.current = [];
            membersRef.current = [];
            updateState({
              phase: "closed",
              messages: [],
              members: [],
              typingNames: [],
              closeReason: "The host disconnected. Your local copy of the chat has been erased.",
            });
            cleanupTransport();
          }
        });
        connection.on("error", () => {
          if (stateRef.current.phase === "connecting") failRoom("A direct connection could not be made. Your network may block WebRTC; try another network.");
        });
      });
      peer.on("error", (error) => {
        if (stateRef.current.phase !== "active") {
          if (error.type === "peer-unavailable") failRoom("No live room has that code. Check every character and make sure the host is still inside.");
          else failRoom("POOF could not reach the room service. Check your connection and try again.");
        }
      });
    } catch {
      failRoom("This browser does not support the direct chat connection. Try a current version of Chrome, Safari, Firefox, or Edge.");
    }
  }, [addTimer, cleanupTransport, failRoom, guestReceive, updateState]);

  const joinRoom = useCallback((name: string, codeValue: string) => {
    cleanupTransport();
    const code = cleanRoomCode(codeValue);
    if (code.length !== 6) {
      updateState({ phase: "error", error: "Room codes have 6 letters or numbers. Try something like K7M-P2Q." });
      return;
    }
    intentionalCloseRef.current = false;
    isHostRef.current = false;
    nameRef.current = cleanName(name) || "Anonymous";
    clientIdRef.current = `local-${crypto.randomUUID()}`;
    membersRef.current = [];
    messagesRef.current = [];
    stateRef.current = {
      ...initialState,
      phase: "connecting",
      code,
      isHost: false,
      clientId: clientIdRef.current,
      connection: "connecting",
      notice: "Checking for a room on this device…",
    };
    setState(stateRef.current);

    if (!("BroadcastChannel" in window)) {
      startPeerJoin(code);
      return;
    }
    joinPathRef.current = "probing";
    const channel = new BroadcastChannel(`poof-live-${code}`);
    channelRef.current = channel;
    channel.onmessage = (event: MessageEvent<Envelope & { to?: string }>) => {
      const payload = event.data;
      if (payload.to && payload.to !== clientIdRef.current) return;
      if (joinPathRef.current === "probing" && payload.type === "snapshot") {
        joinPathRef.current = "local";
        peerRef.current?.destroy();
        peerRef.current = null;
      }
      if (joinPathRef.current === "local") guestReceive(payload);
    };
    channel.postMessage({ type: "probe", from: clientIdRef.current, name: nameRef.current });
    addTimer(() => {
      if (joinPathRef.current === "probing") startPeerJoin(code);
    }, 750);
  }, [addTimer, cleanupTransport, guestReceive, startPeerJoin, updateState]);

  const start = useCallback((mode: RoomMode, name: string, code: string, roomName: string, vibe: Vibe) => {
    if (mode === "create") createRoom(name, roomName, vibe);
    else joinRoom(name, code);
  }, [createRoom, joinRoom]);

  const sendWire = useCallback((payload: WirePayload) => {
    if (isHostRef.current) return;
    if (joinPathRef.current === "local" && channelRef.current) {
      channelRef.current.postMessage({ ...payload, from: clientIdRef.current });
    } else if (guestConnectionRef.current?.open) {
      guestConnectionRef.current.send(payload);
    }
  }, []);

  const sendMessage = useCallback((text: string, media?: SharedMedia) => {
    const clean = cleanText(text);
    if ((!clean && !media) || stateRef.current.phase !== "active") return false;
    const message = createMessage(clientIdRef.current, nameRef.current, clean, media);
    if (isHostRef.current) {
      upsertMessage(message);
      broadcast({ type: "message", message });
    } else {
      if (joinPathRef.current === "none" || joinPathRef.current === "probing") return false;
      sendWire({ type: "message", message: toWireMessage(message) });
    }
    return true;
  }, [broadcast, sendWire, upsertMessage]);

  const reactToMessage = useCallback((messageId: string, label: Reaction["label"]) => {
    if (isHostRef.current) hostReceive({ type: "reaction", messageId, label }, clientIdRef.current);
    else sendWire({ type: "reaction", messageId, label });
  }, [hostReceive, sendWire]);

  const sendTyping = useCallback((active: boolean) => {
    if (stateRef.current.phase !== "active") return;
    if (isHostRef.current) broadcast({ type: "typing", name: nameRef.current, active });
    else sendWire({ type: "typing", name: nameRef.current, active });
  }, [broadcast, sendWire]);

  useEffect(() => {
    const wipeOnExit = () => {
      if (stateRef.current.phase !== "active") return;
      if (isHostRef.current) broadcast({ type: "wipe", name: nameRef.current });
      else sendWire({ type: "wipe", name: nameRef.current });
    };
    window.addEventListener("pagehide", wipeOnExit);
    return () => window.removeEventListener("pagehide", wipeOnExit);
  }, [broadcast, sendWire]);

  const leaveAndWipe = useCallback(() => {
    if (stateRef.current.phase === "closed") return;
    if (!isHostRef.current) sendWire({ type: "wipe", name: nameRef.current });
    finishWipe(nameRef.current);
  }, [finishWipe, sendWire]);

  const cancel = useCallback(() => {
    intentionalCloseRef.current = true;
    cleanupTransport();
    membersRef.current = [];
    revokeMessageMedia(messagesRef.current);
    messagesRef.current = [];
    stateRef.current = initialState;
    setState(initialState);
  }, [cleanupTransport]);

  return {
    state,
    start,
    sendMessage,
    reactToMessage,
    sendTyping,
    leaveAndWipe,
    cancel,
  };
}
