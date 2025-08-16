export interface User { id: string; name: string; isTyping?: boolean; avatar?: string }
export interface FileAttachment { id: string; name: string; size: number; type: string; url: string; thumbnail?: string; uploadedBy?: string; uploadedAt?: Date }
export interface Message { id: string; roomId: string; message: string; name: string; userId: string; timestamp: Date; reactions: { [emoji: string]: string[] }; edited?: boolean; editedAt?: Date; replyTo?: { messageId: string; message: string; name: string }; type?: 'text'|'file'|'voice'|'image'|'video'; attachments?: FileAttachment[]; userAvatar?: string }
export interface RoomUser extends User { isTyping: boolean }
export type WebSocketMessageType = 'join' | 'chat' | 'typing' | 'recording' | 'reaction' | 'editMessage' | 'deleteMessage' | 'roomData' | 'userJoined' | 'userLeft' | 'userTyping' | 'userRecording' | 'reactionUpdate' | 'messageUpdated' | 'messageDeleted' | 'voiceMessage' | 'fileMessage'
export interface WebSocketMessage { type: WebSocketMessageType; payload: any }
