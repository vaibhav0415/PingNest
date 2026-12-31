export const SOCKET_EVENTS = {
  MESSAGE_NEW: 'message:new',
  PRESENCE_UPDATE: 'presence:update',
  /** Client sends { to }, server relays { from }. */
  TYPING: 'typing',
} as const;
