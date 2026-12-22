import { TOKEN_STORAGE_KEY } from './axiosClient';

const FRAME_SEPARATOR = '\u001e';

function getHubUrl() {
  const configured = import.meta.env.VITE_REALTIME_HUB_URL;
  if (configured) return configured;

  const apiUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5077/api';
  return apiUrl.replace(/^http/i, 'ws').replace(/\/api\/?$/, '/hubs/realtime');
}

function unwrap(message) {
  const value = Array.isArray(message) ? message[0] : message;
  if (value?.order) return value.order;
  if (value?.data && typeof value.data === 'object') return value.data;
  if (value?.orderId && !value.id) return { ...value, id: value.orderId };
  return value;
}

function eventName(method = '') {
  const normalized = method.toLowerCase();
  if (normalized.includes('message') || normalized.includes('chat')) return 'nhaminh:chat-message';
  if (normalized.includes('neworder') || normalized.includes('ordercreated') || normalized.includes('orderplaced')) return 'nhaminh:order-created';
  if (normalized.includes('order') && (normalized.includes('status') || normalized.includes('updated') || normalized.includes('changed'))) return 'nhaminh:order-updated';
  return null;
}

export class RealtimeClient {
  constructor() {
    this.socket = null;
    this.listeners = new Set();
    this.reconnectTimer = null;
    this.stopped = true;
    this.retry = 0;
    this.invocationId = 0;
    this.pendingConversations = new Set();
  }

  onEvent(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  emit(name, detail) {
    this.listeners.forEach((listener) => listener(name, detail));
    window.dispatchEvent(new CustomEvent(name, { detail }));
  }

  invoke(target, ...args) {
    if (this.socket?.readyState !== WebSocket.OPEN) return false;
    this.socket.send(JSON.stringify({
      type: 1,
      invocationId: String(++this.invocationId),
      target,
      arguments: args,
    }) + FRAME_SEPARATOR);
    return true;
  }

  joinConversation(conversationId) {
    if (conversationId == null) return false;
    this.pendingConversations.add(String(conversationId));
    return this.invoke('JoinConversation', Number(conversationId));
  }

  start() {
    if (this.socket || !localStorage.getItem(TOKEN_STORAGE_KEY)) return;
    this.stopped = false;
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    const url = new URL(getHubUrl(), window.location.origin);
    url.searchParams.set('access_token', token);

    try {
      this.socket = new WebSocket(url.toString());
    } catch {
      this.scheduleReconnect();
      return;
    }

    this.socket.onopen = () => {
      this.retry = 0;
      this.socket.send(`{"protocol":"json","version":1}${FRAME_SEPARATOR}`);
      this.pendingConversations.forEach((conversationId) => this.invoke('JoinConversation', Number(conversationId)));
      this.emit('nhaminh:realtime-status', { connected: true });
    };
    this.socket.onmessage = ({ data }) => {
      String(data).split(FRAME_SEPARATOR).filter(Boolean).forEach((frame) => {
        try {
          const message = JSON.parse(frame);
          if (message.type !== 1) return;
          const name = eventName(message.target || message.method);
          if (name) this.emit(name, unwrap(message.arguments || message.args));
        } catch {
          // Ignore malformed frames so a single server message cannot break the stream.
        }
      });
    };
    this.socket.onerror = () => this.emit('nhaminh:realtime-status', { connected: false });
    this.socket.onclose = () => {
      this.socket = null;
      this.emit('nhaminh:realtime-status', { connected: false });
      this.scheduleReconnect();
    };
  }

  scheduleReconnect() {
    if (this.stopped || this.reconnectTimer) return;
    const delay = Math.min(30000, 1000 * 2 ** this.retry++);
    this.reconnectTimer = window.setTimeout(() => {
      this.reconnectTimer = null;
      this.start();
    }, delay);
  }

  stop() {
    this.stopped = true;
    if (this.reconnectTimer) window.clearTimeout(this.reconnectTimer);
    this.reconnectTimer = null;
    this.socket?.close();
    this.socket = null;
  }
}

export const realtimeClient = new RealtimeClient();
