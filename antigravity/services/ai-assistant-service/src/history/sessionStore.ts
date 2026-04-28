/**
 * In-memory session store with 24-hour TTL
 * Maps sessionId → conversation history
 */

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface Session {
  messages: ChatMessage[];
  lastActivity: Date;
}

const SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

const sessions = new Map<string, Session>();

// Cleanup expired sessions every hour
setInterval(() => {
  const now = Date.now();
  for (const [id, session] of sessions) {
    if (now - session.lastActivity.getTime() > SESSION_TTL_MS) {
      sessions.delete(id);
    }
  }
}, 60 * 60 * 1000);

export function getOrCreateSession(sessionId: string): ChatMessage[] {
  let session = sessions.get(sessionId);
  if (!session) {
    session = { messages: [], lastActivity: new Date() };
    sessions.set(sessionId, session);
  }
  session.lastActivity = new Date();
  return session.messages;
}

export function appendMessage(sessionId: string, message: ChatMessage): void {
  const messages = getOrCreateSession(sessionId);
  messages.push(message);
}

export function getHistory(sessionId: string): ChatMessage[] {
  return sessions.get(sessionId)?.messages ?? [];
}

export function clearSession(sessionId: string): void {
  sessions.delete(sessionId);
}
