export interface Profile {
  id: string;
  username: string;
  fullName: string;
  avatarUrl: string | null;
}

export interface Message {
  id: string;
  senderId: string;
  recipientId: string;
  body: string;
  createdAt: string;
}

export interface MessagePage {
  /** Oldest first. */
  messages: Message[];
  /** Pass as `cursor` to load older messages; null when there are none. */
  nextCursor: string | null;
}
