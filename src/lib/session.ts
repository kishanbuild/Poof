/**
 * Secure session storage utilities for chat room user data
 * Handles storing and retrieving user credentials without exposing them in URLs
 */

export interface UserSession {
  name: string;
  avatar: string;
  vibe: string;
  roomId: string;
}

const SESSION_KEY = 'viberoom-chat-session';
const USERNAME_KEY = 'viberoom-username';
const AVATAR_KEY = 'viberoom-avatar';

/**
 * Save user session data for the current chat room
 */
export function saveUserSession(data: UserSession): void {
  if (typeof window === 'undefined') return;
  
  try {
    // Store the complete session data
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(data));
    
    // Also persist username and avatar in localStorage for convenience across sessions
    localStorage.setItem(USERNAME_KEY, data.name);
    localStorage.setItem(AVATAR_KEY, data.avatar);
  } catch (error) {
    console.warn('Failed to save user session:', error);
  }
}

/**
 * Retrieve user session data for the current chat room
 */
export function getUserSession(): UserSession | null {
  if (typeof window === 'undefined') return null;
  
  try {
    const sessionData = sessionStorage.getItem(SESSION_KEY);
    if (!sessionData) return null;
    
    const parsed = JSON.parse(sessionData) as UserSession;
    
    // Validate that required fields exist
    if (!parsed.name || !parsed.avatar || !parsed.vibe || !parsed.roomId) {
      return null;
    }
    
    return parsed;
  } catch (error) {
    console.warn('Failed to retrieve user session:', error);
    return null;
  }
}

/**
 * Clear the current user session
 */
export function clearUserSession(): void {
  if (typeof window === 'undefined') return;
  
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch (error) {
    console.warn('Failed to clear user session:', error);
  }
}

/**
 * Get previously saved username and avatar from localStorage (persistent across sessions)
 */
export function getSavedUserPreferences(): { name: string; avatar: string } {
  if (typeof window === 'undefined') return { name: '', avatar: '😊' };
  
  try {
    const savedName = localStorage.getItem(USERNAME_KEY) || '';
    const savedAvatar = localStorage.getItem(AVATAR_KEY) || '😊';
    
    return { name: savedName, avatar: savedAvatar };
  } catch (error) {
    console.warn('Failed to get saved user preferences:', error);
    return { name: '', avatar: '😊' };
  }
}

/**
 * Check if user has a valid session for a specific room
 */
export function isValidSessionForRoom(roomId: string): boolean {
  const session = getUserSession();
  if (!session) return false;
  
  // If session exists but roomId doesn't match, update it to current room
  // This handles cases where user visits room URL directly or switches rooms
  if (session.roomId !== roomId) {
    const updatedSession = { ...session, roomId };
    saveUserSession(updatedSession);
    return true;
  }
  
  return session !== null && session.roomId === roomId;
}

/**
 * Create a clean room URL without query parameters
 */
export function createRoomUrl(roomId: string): string {
  return `/chat/room/${roomId}`;
}
