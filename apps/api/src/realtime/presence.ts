export class Presence {
  private readonly sockets = new Map<string, Set<string>>();

  add(userId: string, socketId: string) {
    const ids = this.sockets.get(userId) ?? new Set<string>();
    this.sockets.set(userId, ids.add(socketId));
  }

  remove(userId: string, socketId: string) {
    const ids = this.sockets.get(userId);
    ids?.delete(socketId);
    if (ids?.size === 0) this.sockets.delete(userId);
  }

  onlineUserIds() {
    return [...this.sockets.keys()];
  }
}
