"use client";
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import MessageBubble from '@/components/chat/MessageBubble';
import RoomJoinPrompt from '@/components/chat/RoomJoinPrompt';
import { Message, RoomUser, WebSocketMessage } from '@/lib/chat/types';
import { vibeThemes } from '@/lib/chat/theme';
import { MAX_UPLOAD_BYTES } from '@/lib/security';
import { Paperclip, Share2, ArrowLeft, Mic, MicOff, Smile, Send } from 'lucide-react';
import { getUserSession } from '@/lib/session';
import React from 'react';

// Emoji categories for the picker
const EMOJI_CATEGORIES = {
  "Smileys & People": [
    '😀','😃','😄','😁','😆','😅','😂','🤣','😊','😇',
    '🙂','🙃','😉','😌','😍','🥰','😘','😗','😙','😚',
    '😋','😛','😝','😜','🤪','🤨','🧐','🤓','😎','🤩','🥳',
    '😏','😒','😞','😔','😟','😕','🙁','☹️','😣','😖',
    '😫','😩','🥺','😢','😭','😤','😠','😡','🤬','🤯',
    '😳','🥵','🥶','😱','😨','😰','😥','😓','🤗','🤔',
    '🤭','🤫','🤥','😶','😐','😑','😬','🙄','😯','😦',
    '😧','😮','😲','🥱','😴','🤤','😪','😵','🤐','🥴',
    '🤢','🤮','🤧','😷','🤒','🤕','🤑','🤠','😈','👿',
    '👹','👺','🤡','💩','👻','💀','☠️','👽','👾','🤖',
    '🙋','🙆','🙅','🙇','🤦','🤷','💁','🙍','🙎'
  ],
  "Animals & Nature": [
    '🐶','🐱','🐭','🐹','🐰','🦊','🐻','🐼','🐻‍❄️','🐨',
    '🐯','🦁','🐮','🐷','🐸','🐵','🙈','🙉','🙊','🐒',
    '🐔','🐧','🐦','🐤','🐣','🐥','🦆','🦅','🦉','🦇',
    '🐺','🐗','🐴','🦄','🐝','🐛','🦋','🐌','🐞','🐜',
    '🪲','🪳','🪰','🪱','🦂','🦟','🦠','🐢','🐍','🦎',
    '🐙','🦑','🦐','🦞','🦀','🐡','🐠','🐟','🐬','🐳',
    '🐋','🦈','🐊','🐅','🐆','🦓','🦍','🦧','🐘','🦛',
    '🦏','🐪','🐫','🦒','🐃','🐂','🐄','🐎','🐖','🐏',
    '🐑','🦙','🐐','🦌','🐕','🐩','🐈','🐓','🦃','🦤',
    '🦚','🦜','🦢','🦩','🕊️','🐇','🦝','🦨','🦡','🦦',
    '🦥','🐁','🐀','🐿️','🦔','🌵','🎄','🌲','🌳','🌴',
    '🌱','🌿','☘️','🍀','🎍','🪴','🌵','🌾','🌺','🌸',
    '🌼','🌻','🌷','🌹','🥀','🌖','🌗','🌘','🌑','🌒',
    '🌓','🌔','🌕','🌙','🌎','🌍','🌏','⭐','🌟','✨',
    '⚡','☀️','🌤️','⛅','🌦️','🌧️','⛈️','🌩️','🌨️','❄️',
    '☃️','⛄','🌬️','💨','🌪️','🌫️','🌈','💧','💦','☔'
  ],
  "Food & Drink": [
    '🍏','🍎','🍐','🍊','🍋','🍌','🍉','🍇','🍓','🫐',
    '🍈','🍒','🍑','🥭','🍍','🥥','🥝','🍅','🍆','🥑',
    '🥦','🥬','🥒','🌶️','🌽','🥕','🧄','🧅','🥔','🍠',
    '🥐','🥯','🍞','🥖','🥨','🧀','🥚','🍳','🥞','🧇',
    '🥓','🥩','🍗','🍖','🌭','🍔','🍟','🍕','🥪','🥙',
    '🧆','🌮','🌯','🥗','🥘','🫕','🍲','🍛','🍣','🍱',
    '🥟','🍤','🍙','🍚','🍘','🍥','🥠','🥮','🍢','🍡',
    '🍧','🍨','🍦','🥧','🧁','🍰','🎂','🍮','🍭','🍬',
    '🍫','🍿','🍩','🍪','🥛','🍼','☕','🍵','🫖','🍶',
    '🍺','🍻','🥂','🍷','🥃','🍸','🍹','🧉','🧊'
  ],
  "Activities": [
    '⚽','🏀','🏈','⚾','🥎','🎾','🏐','🏉','🥏','🎱',
    '🪀','🏓','🏸','🏒','🏑','🥍','🏏','🪃','🥅','⛳',
    '🏹','🎣','🤿','🥊','🥋','🎽','🛹','🛼','🛷','⛸️',
    '🥌','🎿','⛷️','🏂','🪂','🏋️','🤼','🤸','⛹️','🤺',
    '🤾','🏌️','🏇','🧘','🏄','🏊','🤽','🚣','🧗','🚵',
    '🚴','🪁','🎯','🎳','🎮','🎰','🎲','🧩','♟️','🃏',
    '🀄','🎴','🎭','🎨','🎤','🎧','🎼','🎹','🥁','🎷',
    '🎺','🪕','🎸','🎻','🎬','🎥','🎦','🎪','🎟️','🎫',
    '🎢','🎡','🎠','🎆','🎇','🎉','🎊','🎈','🎂','🎄',
    '🎋','🎍','🎎','🎏','🎐','🎑','🧧'
  ],
  "Travel & Places": [
    '🚗','🚕','🚙','🚌','🚎','🏎️','🚓','🚑','🚒','🚐',
    '🛻','🚚','🚛','🚜','🦯','🦽','🦼','🛴','🚲','🛵',
    '🏍️','🛺','🚨','🚔','🚍','🚘','🚖','🚡','🚠','🚟',
    '🚃','🚋','🚞','🚝','🚄','🚅','🚈','🚂','🚆','🚇',
    '🚊','🚉','✈️','🛫','🛬','🛩️','💺','🛰️','🚀','🛸',
    '🚁','⛵','🚤','🛥️','🛳️','⛴️','🚢','⚓','🪝','⛽',
    '🚧','🚦','🚥','🚏','🗺️','🗿','🗽','🗼','🏰','🏯',
    '🏟️','🎡','🎢','🎠','⛲','⛱️','🏖️','🏝️','🏜️','🌋',
    '⛰️','🏔️','🗻','🏕️','⛺','🛖','🏠','🏡','🏘️','🏚️',
    '🏗️','🏭','🏢','🏬','🏣','🏤','🏥','🏦','🏨','🏪',
    '🏫','🏩','💒','🏛️','⛪','🕌','🛕','🕍','🕋','⛩️',
    '🛤️','🛣️'
  ],
  "Objects": [
    '⌚','📱','💻','⌨️','🖥️','🖨️','🖱️','🖲️','💽','💾',
    '💿','📀','📼','📷','📸','📹','🎥','📞','☎️','📟',
    '📠','📺','📻','🎙️','🎚️','🎛️','🧭','⏱️','⏲️','⏰',
    '🕰️','⌛','⏳','📡','🔋','🔌','💡','🔦','🕯️','🪔',
    '🧯','🛢️','💸','💵','💴','💶','💷','💰','🪙','💳',
    '🧾','💎','⚖️','🧰','🪛','🔧','🔨','⚒️','🛠️','🪓',
    '⛏️','🔩','⚙️','🪤','🧱','⛓️','🧲','🔫','💣','🧨',
    '🪓','🔪','🗡️','⚔️','🛡️','🚬','⚰️','⚱️','🏺','🔮',
    '📿','🧿','💈','⚗️','🔭','🔬','🕳️','🩹','🩺','💊',
    '💉','🩸','🧬','🦠','🧪','🧫','🧹','🧺','🧻','🚽',
    '🚿','🛁','🛀','🪒','🧼','🪥','🧽','🧴','🛎️','🔑',
    '🗝️','🚪','🪑','🛋️','🛏️','🛌','🧸','🖼️','🪞','🪟',
    '🛍️','🛒','🎁','🎈','📦','📫','📮','📬','📭','📪',
    '📩','✉️','📧','📨','📯','📜','📃','📄','📑','📊',
    '📈','📉','📆','📅','🗑️'
  ],
  "Symbols": [
    '❤️','🧡','💛','💚','💙','💜','🤍','🖤','🤎','💔',
    '❣️','💕','💞','💓','💗','💖','💘','💝','💟','💌',
    '♠️','♣️','♥️','♦️','♟️','🃏','🎴','🔞','🚭','☢️',
    '☣️','⚠️','🚸','⛔','🚫','🚳','🚭','🚯','🚱','🚷',
    '📵','🔞','☮️','✝️','☪️','🕉️','☸️','✡️','🔯','🕎',
    '☯️','♈','♉','♊','♋','♌','♍','♎','♏','♐','♑',
    '♒','♓','⛎','🔀','🔁','🔂','▶️','⏩','⏭️','⏯️',
    '◀️','⏪','⏮️','🔼','⏫','🔽','⏬','⏸️','⏹️','⏺️',
    '⏏️','🎦','🔅','🔆','📶','📳','📴','♻️','⚜️','🔱',
    '📛','🔰','⭕','✅','☑️','✔️','❌','❎','➕','➖',
    '➗','➰','➿','➙','➡️','⬅️','⬆️','⬇️','↔️','↕️',
    '🔀','🔁','🔂','🔄','🔃','🔙','🔚','🔛','🔜','🔝',
    '🛑','☑️'
  ],
  "Flags": [
    '🏳️','🏴','🏁','🚩','🏳️‍🌈','🏳️‍⚧️',
    '🇮🇳','🇺🇸','🇬🇧','🇯🇵','🇰🇷','🇫🇷','🇩🇪','🇮🇹','🇨🇦','🇧🇷',
    '🇨🇳','🇷🇺','🇪🇸','🇲🇽','🇦🇺','🇦🇷','🇿🇦','🇳🇿','🇸🇪','🇳🇴'
  ]
};

export default function RoomPage({ params }: { params: Promise<{ roomId: string }> }) {
  const { roomId } = React.use(params);
  const router = useRouter();
  
  const [socket, setSocket] = useState<WebSocket | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [users, setUsers] = useState<RoomUser[]>([]);
  const [roster, setRoster] = useState<{id: string; name: string; avatar?: string; online: boolean; isTyping?: boolean; isRecording?: boolean; lastActivity?: string}[]>([]);
  const [currentRoomVibe, setCurrentRoomVibe] = useState<string>('💬');
  const [soundEnabled] = useState<boolean>(true);
  const [notificationsEnabled] = useState<boolean>(true);
  const [currentUserId, setCurrentUserId] = useState('');
  const [text, setText] = useState('');
  const [replyingTo, setReplyingTo] = useState<Message | null>(null);
  const [recording, setRecording] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showMobileUserList, setShowMobileUserList] = useState(false);
  const [isCurrentUserTyping, setIsCurrentUserTyping] = useState(false);
  const [sessionReady, setSessionReady] = useState(false);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const emojiPickerRef = useRef<HTMLDivElement | null>(null);
  const currentUserIdRef = useRef('');
  const currentRoomVibeRef = useRef('💬');

  useEffect(() => {
    currentUserIdRef.current = currentUserId;
  }, [currentUserId]);

  useEffect(() => {
    currentRoomVibeRef.current = currentRoomVibe;
  }, [currentRoomVibe]);

  const userSession = getUserSession();
  
  // Set up vibe from session when available
  React.useEffect(() => {
    if (userSession?.vibe) {
      setCurrentRoomVibe(userSession.vibe);
    }
  }, [userSession?.vibe]);

  // Auto-scroll to bottom when messages change
  useEffect(() => { 
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); 
  }, [messages]);
  
  // Close emoji picker when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (emojiPickerRef.current && !emojiPickerRef.current.contains(event.target as Node)) {
        setShowEmojiPicker(false);
      }
    }
    
    if (showEmojiPicker) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showEmojiPicker]);
  
  // Keep tab-scoped session intact across reloads (sessionStorage auto-clears when tab closes)
  
  // Main WebSocket connection useEffect
  useEffect(() => {
    let cancelled = false;
    let ws: WebSocket | null = null;
    
    async function init() {
      try {
        // Load persisted messages first (only once, not in polling)
        const res = await fetch(`/api/chat/messages?roomCode=${roomId}&limit=100`);
        if (res.ok) {
          const data = await res.json();
          if (!cancelled) {
            const initial: Message[] = (data.messages || []).map((m: any) => ({ 
              id: m.id, 
              userId: m.userId, 
              name: m.userName || m.name, 
              message: m.body || m.message, 
              timestamp: new Date(m.createdAt || m.timestamp), 
              reactions: m.reactions || {}, 
              userAvatar: m.userAvatar 
            }));
            const uniqueMessages = initial.filter((msg, index, arr) => 
              arr.findIndex(m => m.id === msg.id) === index
            );
            setMessages(uniqueMessages);
          }
        }
      } catch (e) { 
        console.error('Failed to fetch initial messages:', e);
      }
      
      if (cancelled) return;
      
      // Only connect to WebSocket if we have a valid session
      const session = getUserSession();
      if (!session) {
        console.log('No session found, skipping WebSocket connection');
        return;
      }
      
      const isLocalHost =
        typeof window !== 'undefined' &&
        (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
      const envWsUrl = process.env.NEXT_PUBLIC_WS_URL?.trim();
      const wsUrl = isLocalHost
        ? envWsUrl && /^wss?:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(envWsUrl)
          ? envWsUrl
          : `ws://${window.location.hostname}:5051`
        : envWsUrl || 'ws://localhost:5051';
      console.log("🔌 Connecting to WebSocket:", wsUrl);
      
      try {
        ws = new WebSocket(wsUrl);
        
        ws.onopen = () => {
          console.log("✅ WebSocket connected successfully");
          if (ws && session) {
            console.log("📤 Sending join message:", { roomId, name: session.name, avatar: session.avatar, roomVibe: session.vibe });
            ws.send(JSON.stringify({ type: 'join', payload: { roomId, name: session.name, avatar: session.avatar, roomVibe: session.vibe } }));
            
            // Show welcome message
            toast.success(`Welcome to room ${roomId}! 🎉`, { 
              icon: session.vibe || '💬',
              duration: 3000 
            });
          }
        };
        
        ws.onerror = (error) => {
          console.error("❌ WebSocket error:", error);
        };
        
        ws.onclose = (event) => {
          console.log('🔌 WebSocket connection closed:', event.code, event.reason);
          setSocket(null);
        };
        
        ws.onmessage = (ev: MessageEvent) => {
          try {
            const data: WebSocketMessage = JSON.parse(ev.data as string);
            console.log("📨 Received WebSocket message:", data.type);
            
            switch (data.type) {
              case 'roomData':
                const roomMessages = (data.payload.messages as any[]).map(msg => ({ 
                  ...msg, 
                  timestamp: new Date(msg.timestamp),
                  roomId: roomId
                })) as any;
                
                setMessages(prev => {
                  const combined = [...prev, ...roomMessages];
                  const uniqueMessages = combined.filter((msg, index, arr) => 
                    arr.findIndex(m => m.id === msg.id) === index
                  );
                  return uniqueMessages;
                });
                
                setUsers(data.payload.users as RoomUser[]);
                const userId = data.payload.yourUserId as string;
                console.log(`🆔 Setting currentUserId to: ${userId}`);
                setCurrentUserId(userId);
                if (data.payload.roomVibe) {
                  setCurrentRoomVibe(data.payload.roomVibe as string);
                }
                setRoster((data.payload.users as any[]).map(u => ({ 
                  id: u.id, 
                  name: u.name, 
                  avatar: u.avatar, 
                  online: true, 
                  isTyping: u.isTyping || false,
                  isRecording: u.isRecording || false,
                  lastActivity: 'Online'
                })));
                console.log(`👥 Roster updated with ${(data.payload.users as any[]).length} users:`, data.payload.users);
                break;
                
              case 'chat': {
                const newMessage: any = { 
                  ...data.payload, 
                  timestamp: new Date(data.payload.timestamp || new Date()),
                  roomId: roomId
                };
                console.log("📨 Adding new message to UI:", newMessage);
                setMessages(prev => {
                  const messageExists = prev.some(msg => 
                    msg.id === newMessage.id || 
                    (msg.message === newMessage.message && 
                     msg.userId === newMessage.userId && 
                     Math.abs(new Date(msg.timestamp).getTime() - new Date(newMessage.timestamp).getTime()) < 1000)
                  );
                  
                  if (messageExists) {
                    return prev;
                  }
                  
                  return [...prev, newMessage] as any;
                });
                
                // Show notification for new messages from others (no sound for messages)
                if (notificationsEnabled && data.payload.userId !== currentUserIdRef.current) {
                  showMessageNotification(data.payload.name, data.payload.message, roomId);
                }
                break; 
              }
              
              case 'userJoined':
                setUsers(data.payload.users as RoomUser[]);
                if (data.payload.roomVibe && data.payload.roomVibe !== currentRoomVibeRef.current) {
                  setCurrentRoomVibe(data.payload.roomVibe as string);
                }
                toast.success(`${data.payload.user.name} joined the room`, { icon: '👋' });
                
                if (soundEnabled) playJoinSound();
                if (notificationsEnabled) {
                  showUserJoinedNotification(data.payload.user.name, roomId);
                }
                
                const joinedUser = data.payload.user;
                setRoster(prev => {
                  const idx = prev.findIndex(x => x.id === joinedUser.id);
                  const copy = [...prev];
                  if (idx > -1) {
                    copy[idx] = { 
                      ...copy[idx], 
                      name: joinedUser.name || copy[idx].name, 
                      online: true,
                      isTyping: false,
                      isRecording: false,
                      lastActivity: 'Online'
                    };
                  } else {
                    copy.push({ 
                      id: joinedUser.id, 
                      name: joinedUser.name || 'User', 
                      avatar: joinedUser.avatar, 
                      online: true,
                      isTyping: false,
                      isRecording: false,
                      lastActivity: 'Online'
                    });
                  }
                  return copy;
                });
                break;
                
              case 'userLeft':
                setUsers(data.payload.users as RoomUser[]);
                toast.info(`${data.payload.user.name} left the room`, { icon: '👋' });
                
                if (soundEnabled) playLeaveSound();
                if (notificationsEnabled) {
                  showUserLeftNotification(data.payload.user.name, roomId);
                }
                
                const leftUser = data.payload.user;
                setRoster(prev => prev.map(x => x.id === leftUser.id ? { 
                  ...x, 
                  online: false, 
                  isTyping: false, 
                  isRecording: false,
                  lastActivity: 'Offline' 
                } : x));
                break;
                
              case 'userTyping':
                setUsers(prev => prev.map(user => 
                  user.id === data.payload.userId 
                    ? { ...user, isTyping: data.payload.isTyping } 
                    : user
                ));
                
                // Update roster with typing indicator
                setRoster(prev => prev.map(user => 
                  user.id === data.payload.userId 
                    ? { 
                        ...user, 
                        isTyping: data.payload.isTyping,
                        lastActivity: data.payload.isTyping ? 'Typing...' : 'Online'
                      } 
                    : user
                ));
                break;
                
              case 'userRecording':
                // Handle recording indicator
                setRoster(prev => prev.map(user => 
                  user.id === data.payload.userId 
                    ? { 
                        ...user, 
                        isRecording: data.payload.isRecording,
                        lastActivity: data.payload.isRecording ? 'Recording voice...' : 'Online'
                      } 
                    : user
                ));
                break;

              // Handle incoming typing/recording messages from other users
              case 'typing':
                console.log(`📨 Received typing indicator from user ${data.payload.userId}: ${data.payload.isTyping ? 'started' : 'stopped'} typing`);
                if (data.payload.userId !== currentUserIdRef.current) {
                  setRoster(prev => prev.map(user => 
                    user.id === data.payload.userId 
                      ? { 
                          ...user, 
                          isTyping: data.payload.isTyping,
                          lastActivity: data.payload.isTyping ? 'Typing...' : 'Online'
                        } 
                      : user
                  ));
                }
                break;

              case 'recording':
                console.log(`📨 Received recording indicator from user ${data.payload.userId}: ${data.payload.isRecording ? 'started' : 'stopped'} recording`);
                if (data.payload.userId !== currentUserIdRef.current) {
                  setRoster(prev => prev.map(user => 
                    user.id === data.payload.userId 
                      ? { 
                          ...user, 
                          isRecording: data.payload.isRecording,
                          lastActivity: data.payload.isRecording ? 'Voice Recording...' : 'Online'
                        } 
                      : user
                  ));
                }
                break;
                
              case 'reactionUpdate':
                setMessages(prev => prev.map(msg => 
                  msg.id === data.payload.messageId 
                    ? { ...msg, reactions: data.payload.reactions } 
                    : msg
                ) as any);
                break;
                
              case 'reaction':
                if (data.payload.messageId && data.payload.emoji) {
                  setMessages(prev => prev.map(msg => {
                    if (msg.id === data.payload.messageId) {
                      const reactions = { ...msg.reactions };
                      const emoji = data.payload.emoji;
                      const userId = data.payload.userId;
                      
                      if (!reactions[emoji]) {
                        reactions[emoji] = [];
                      }
                      
                      // Toggle reaction
                      if (reactions[emoji].includes(userId)) {
                        reactions[emoji] = reactions[emoji].filter(id => id !== userId);
                        if (reactions[emoji].length === 0) {
                          delete reactions[emoji];
                        }
                      } else {
                        reactions[emoji].push(userId);
                      }
                      
                      return { ...msg, reactions };
                    }
                    return msg;
                  }) as any);
                }
                break;
                
              case 'messageUpdated':
                setMessages(prev => prev.map(msg => 
                  msg.id === data.payload.id 
                    ? { 
                        ...data.payload, 
                        timestamp: new Date(data.payload.timestamp),
                        editedAt: data.payload.editedAt ? new Date(data.payload.editedAt) : undefined,
                        roomId: roomId 
                      } 
                    : msg
                ) as any);
                break;
                
              case 'messageDeleted':
                setMessages(prev => prev.filter(msg => msg.id !== data.payload.messageId) as any);
                break;
            }
          } catch (e) { 
            console.error('WebSocket message error:', e); 
          }
        };
        
        setSocket(ws);
      } catch (error) {
        console.error('❌ Failed to create WebSocket connection:', error);
        toast.error('Failed to connect to chat server');
      }
    }
    
    init();
    
    return () => { 
      cancelled = true; 
      if (ws && ws.readyState === WebSocket.OPEN) {
        try { 
          ws.close(); 
        } catch (e) {
          console.log("Error closing WebSocket:", e);
        }
      }
      setSocket(null);
      
      // Cleanup typing timeout
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, [roomId, notificationsEnabled, soundEnabled]);
  
  // Show rejoin interface if no valid session for this room
  const currentUserSession = getUserSession();
  const hasValidSession = currentUserSession && currentUserSession.roomId === roomId;
  
  if (!hasValidSession && !sessionReady) {
    return <RoomJoinPrompt roomId={roomId} onJoinSuccess={() => setSessionReady(true)} />;
  }
  
  const { name, avatar } = currentUserSession || userSession || { name: 'Anonymous', avatar: '😊' };

  // Sound utility functions - Nostalgic chat room vibes
  function playJoinSound() {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator1 = audioContext.createOscillator();
      const oscillator2 = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      // Create a classic "ding dong" doorbell sound for joins
      oscillator1.connect(gainNode);
      oscillator2.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      // First note (higher)
      oscillator1.frequency.setValueAtTime(800, audioContext.currentTime);
      oscillator1.start(audioContext.currentTime);
      oscillator1.stop(audioContext.currentTime + 0.2);
      
      // Second note (lower) - classic doorbell interval
      oscillator2.frequency.setValueAtTime(600, audioContext.currentTime + 0.15);
      oscillator2.start(audioContext.currentTime + 0.15);
      oscillator2.stop(audioContext.currentTime + 0.4);
      
      // Nostalgic bell-like envelope
      gainNode.gain.setValueAtTime(0, audioContext.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.15, audioContext.currentTime + 0.02);
      gainNode.gain.exponentialRampToValueAtTime(0.05, audioContext.currentTime + 0.2);
      gainNode.gain.linearRampToValueAtTime(0.12, audioContext.currentTime + 0.17);
      gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.5);
      
    } catch (e) {
      console.log('Could not play join sound:', e);
    }
  }

  function playLeaveSound() {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();
      
      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);
      
      // Classic "goodbye" sound - descending nostalgic tone like old Windows logout
      oscillator.frequency.setValueAtTime(600, audioContext.currentTime);
      oscillator.frequency.exponentialRampToValueAtTime(400, audioContext.currentTime + 0.3);
      oscillator.frequency.exponentialRampToValueAtTime(300, audioContext.currentTime + 0.6);
      
      // Nostalgic fade-out envelope
      gainNode.gain.setValueAtTime(0, audioContext.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.12, audioContext.currentTime + 0.05);
      gainNode.gain.exponentialRampToValueAtTime(0.08, audioContext.currentTime + 0.3);
      gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.8);
      
      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + 0.8);
      
    } catch (e) {
      console.log('Could not play leave sound:', e);
    }
  }

  // Notification utility functions
  function showMessageNotification(senderName: string, message: string, rId: string) {
    if (typeof window === 'undefined' || typeof Notification === 'undefined') return;
    if (Notification.permission === 'granted') {
      new Notification(`${senderName} in room ${rId}`, { body: message });
    }
  }

  function showUserJoinedNotification(userName: string, rId: string) {
    if (typeof window === 'undefined' || typeof Notification === 'undefined') return;
    if (Notification.permission === 'granted') {
      new Notification(`${userName} joined`, { body: `Room ${rId}` });
    }
  }

  function showUserLeftNotification(userName: string, rId: string) {
    if (typeof window === 'undefined' || typeof Notification === 'undefined') return;
    if (Notification.permission === 'granted') {
      new Notification(`${userName} left`, { body: `Room ${rId}` });
    }
  }

  // File upload functionality
  async function uploadFile(file: File) {
    if (!socket) {
      toast.error('Connect to the room before uploading files');
      return;
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      toast.error('File exceeds the 10 MB upload limit');
      return;
    }
    
    const form = new FormData();
    form.append('roomCode', roomId);
    form.append('userId', currentUserId || 'anon');
    form.append('userName', name);
    form.append('userAvatar', avatar);
    form.append('file', file);
    
    try {
      const res = await fetch('/api/chat/upload', { method: 'POST', body: form });
      if (res.ok) {
        const data = await res.json();
        const attachment = data.attachment || (data.message?.attachments?.[0]);
        if (attachment) {
          socket.send(JSON.stringify({ type: 'file', payload: { attachment } }));
        }
      } else {
        const err = await res.json().catch(() => null);
        toast.error(err?.error || 'Failed to upload file');
      }
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Failed to upload file');
    }
  }

  async function onPickFile(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files ? Array.from(e.target.files) : [];
    for (const f of files) {
      await uploadFile(f);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  }

  // Voice recording functionality
  async function startVoice() {
    if (recording) return;
    
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      recordedChunksRef.current = [];
      
      rec.ondataavailable = (e) => {
        if (e.data.size > 0) recordedChunksRef.current.push(e.data);
      };
      
      rec.onstop = async () => {
        const blob = new Blob(recordedChunksRef.current, { type: 'audio/webm' });
        const file = new File([blob], `voice-${Date.now()}.webm`, { type: 'audio/webm' });
        await uploadFile(file);
        stream.getTracks().forEach(t => t.stop());
        
        // Send recording stopped indicator
        sendRecordingIndicator(false);
      };
      
      mediaRecorderRef.current = rec;
      rec.start();
      setRecording(true);
      
      // Send recording started indicator
      sendRecordingIndicator(true);
      
      toast.success('Recording started...', { icon: '🎤' });
    } catch (error) {
      console.error('Failed to start recording:', error);
      toast.error('Failed to start recording. Please check microphone permissions.');
    }
  }

  function stopVoice() {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      setRecording(false);
      toast.success('Voice message sent!', { icon: '✅' });
    }
  }

  function sendRecordingIndicator(isRecording: boolean) {
    if (!socket || socket.readyState !== WebSocket.OPEN) return;
    if (!currentUserId) {
      console.warn('⚠️ Cannot send recording indicator: currentUserId not set');
      return;
    }
    
    console.log(`🎤 Sending recording indicator: ${isRecording ? 'started' : 'stopped'} recording for user ${currentUserId}`);
    
    socket.send(JSON.stringify({ 
      type: 'recording', 
      payload: { 
        isRecording, 
        userId: currentUserId,
        name 
      } 
    }));
    
    // Also update local roster immediately for better UX
    setRoster(prev => prev.map(user => 
      user.id === currentUserId 
        ? { 
            ...user, 
            isRecording: isRecording,
            lastActivity: isRecording ? 'Voice Recording...' : 'Online'
          } 
        : user
    ));
  }

  // Drag and drop functionality
  function onDragOver(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(true);
  }

  function onDragLeave(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
  }

  async function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    
    const dt = e.dataTransfer;
    if (dt.files && dt.files.length > 0) {
      for (const f of Array.from(dt.files)) {
        await uploadFile(f);
      }
      return;
    }
    
    const droppedText = dt.getData('text') || dt.getData('text/plain') || '';
    if (droppedText.trim() && socket) {
      socket.send(JSON.stringify({ 
        type: 'chat', 
        payload: { message: droppedText.trim(), name } 
      }));
    }
  }

  // Utility functions for enhanced features
  function handleReaction(messageId: string, emoji: string) {
    if (!socket || socket.readyState !== WebSocket.OPEN) return;
    socket.send(JSON.stringify({ 
      type: 'reaction', 
      payload: { messageId, emoji, userId: currentUserId, name } 
    }));
  }

  function handleReply(message: Message) {
    setReplyingTo(message);
    const textarea = document.querySelector('textarea[placeholder*="message"]') as HTMLTextAreaElement;
    if (textarea) textarea.focus();
  }

  function cancelReply() {
    setReplyingTo(null);
  }

  // Emoji picker functionality
  function insertEmoji(emoji: string) {
    setText(prev => prev + emoji);
    setShowEmojiPicker(false);
    
    // Focus back to textarea
    const textarea = document.querySelector('textarea[placeholder*="message"]') as HTMLTextAreaElement;
    if (textarea) {
      textarea.focus();
      // Move cursor to end
      setTimeout(() => {
        textarea.setSelectionRange(textarea.value.length, textarea.value.length);
      }, 10);
    }
  }

  // Typing indicator functions
  function sendTypingIndicator(isTyping: boolean) {
    if (!socket || socket.readyState !== WebSocket.OPEN) return;
    if (!currentUserId) {
      console.warn('⚠️ Cannot send typing indicator: currentUserId not set');
      return;
    }
    
    console.log(`🔄 Sending typing indicator: ${isTyping ? 'started' : 'stopped'} typing for user ${currentUserId}`);
    
    socket.send(JSON.stringify({ 
      type: 'typing', 
      payload: { 
        isTyping, 
        userId: currentUserId,
        name 
      } 
    }));
    
    // Also update local roster immediately for better UX
    setRoster(prev => prev.map(user => 
      user.id === currentUserId 
        ? { 
            ...user, 
            isTyping: isTyping,
            lastActivity: isTyping ? 'Typing...' : 'Online'
          } 
        : user
    ));
  }

  function handleTypingStart() {
    if (!isCurrentUserTyping) {
      setIsCurrentUserTyping(true);
      sendTypingIndicator(true);
    }
    
    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    
    // Set new timeout to stop typing indicator
    typingTimeoutRef.current = setTimeout(() => {
      setIsCurrentUserTyping(false);
      sendTypingIndicator(false);
    }, 3000); // Stop typing indicator after 3 seconds of inactivity
  }

  function handleTypingStop() {
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    
    if (isCurrentUserTyping) {
      setIsCurrentUserTyping(false);
      sendTypingIndicator(false);
    }
  }

  async function send() {
    if (!socket || socket.readyState !== WebSocket.OPEN) {
      console.log("❌ Send failed - WebSocket not ready. State:", socket?.readyState);
      toast.error("Connection not ready. Please wait a moment and try again.");
      return;
    }
    
    if (!text.trim()) {
      console.log("❌ Send failed: empty message");
      return;
    }
    
    const messagePayload: any = { 
      message: text.trim(), 
      name 
    };
    
    if (replyingTo) {
      messagePayload.replyTo = {
        messageId: replyingTo.id,
        message: replyingTo.message,
        name: replyingTo.name
      };
    }
    
    try {
      console.log("📤 Sending message:", messagePayload);
      socket.send(JSON.stringify({ type: 'chat', payload: messagePayload }));
      setText('');
      setReplyingTo(null);
      
      // Stop typing indicator when message is sent
      handleTypingStop();
    } catch (error) {
      console.error("❌ Failed to send message:", error);
      toast.error("Failed to send message. Please try again.");
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    } else if (e.key === 'Escape' && replyingTo) {
      cancelReply();
    } else {
      // Any other key press indicates typing
      handleTypingStart();
    }
  }

  function handleTextChange(e: React.ChangeEvent<HTMLTextAreaElement>) {
    setText(e.target.value);
    
    // Trigger typing indicator when user types
    if (e.target.value.length > 0) {
      handleTypingStart();
    } else {
      handleTypingStop();
    }
  }

  const theme = vibeThemes[currentRoomVibe] || vibeThemes['💬'];

  return (
    <div className={`flex h-[100dvh] bg-background vibe-container ${theme.gradientClass}`}>
      <div 
        aria-hidden
        className={`absolute inset-0 -z-10 bg-no-repeat bg-[length:42%] bg-[right_-80px_bottom_-80px] opacity-20 wallpaper-fade-in vibe-wallpaper ${theme.backgroundAnimation || theme.animationClass || ''}`}
        style={{ backgroundImage: theme.wallpaper }} 
      />
      
      {/* Desktop/Tablet sidebar - hidden only on mobile */}
      <aside className="hidden sm:flex w-80 lg:w-96 flex-col border-r bg-card/80 backdrop-blur-sm glass-card">
        <div className="border-b p-4" style={{ borderColor: `${theme.accent}20` }}>
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <span className="text-3xl">{currentRoomVibe}</span>
              <h2 className="text-xl font-bold">Room {roomId.slice(0, 8)}</h2>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">Connected via WebSocket</p>
        </div>
        
        {/* Roster section */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          <div className="text-sm font-medium text-muted-foreground mb-3">Room Members ({roster.length})</div>
          {roster
            .slice()
            .sort((a, b) => {
              // Sort by activity: typing/recording > online > offline
              if (a.isTyping || a.isRecording) return -1;
              if (b.isTyping || b.isRecording) return 1;
              return Number(b.online) - Number(a.online);
            })
            .map(m => (
              <div 
                key={m.id} 
                className="flex items-center gap-3 p-2 rounded-xl transition-all hover:bg-accent/10"
              >
                {/* Activity indicator with animation */}
                <div className="relative flex-shrink-0">
                  <span className={`inline-block size-2 rounded-full ${
                    m.isTyping ? 'bg-blue-500 animate-pulse' :
                    m.isRecording ? 'bg-red-500 animate-pulse' :
                    m.online ? 'bg-green-500' : 'bg-gray-400'
                  }`} />
                  {/* Activity icon overlay */}
                  {m.isTyping && (
                    <span className="absolute -top-1 -right-1 text-[8px]">✏️</span>
                  )}
                  {m.isRecording && (
                    <span className="absolute -top-1 -right-1 text-[8px]">🎤</span>
                  )}
                </div>
                
                <span className="text-xl">{m.avatar || '😊'}</span>
                <div className="flex-1 min-w-0">
                  <div className="font-medium truncate">{m.name}</div>
                  <div className={`text-xs transition-colors ${
                    m.isTyping ? 'text-blue-600 dark:text-blue-400 animate-pulse' :
                    m.isRecording ? 'text-red-600 dark:text-red-400 animate-pulse' :
                    'text-muted-foreground'
                  }`}>
                    {m.isTyping ? 'Typing...' :
                     m.isRecording ? 'Recording voice...' :
                     m.lastActivity || (m.online ? 'Online' : 'Offline')}
                  </div>
                </div>
              </div>
            ))}
        </div>
      </aside>

      {/* Mobile User List Overlay */}
      {showMobileUserList && (
        <div className="md:hidden fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-background rounded-xl border shadow-xl w-full max-w-sm max-h-[70vh] overflow-hidden">
            <div className="p-4 border-b flex items-center justify-between">
              <h3 className="font-semibold">Room Members ({roster.length})</h3>
              <button
                onClick={() => setShowMobileUserList(false)}
                className="text-xl hover:bg-accent/20 rounded-full p-1"
                title="Close"
              >
                ×
              </button>
            </div>
            <div className="overflow-y-auto max-h-96 p-4 space-y-3">
              {roster
                .slice()
                .sort((a, b) => {
                  // Sort by activity: typing/recording > online > offline
                  if (a.isTyping || a.isRecording) return -1;
                  if (b.isTyping || b.isRecording) return 1;
                  return Number(b.online) - Number(a.online);
                })
                .map(m => (
                  <div 
                    key={m.id} 
                    className="flex items-center gap-3 p-3 rounded-xl bg-accent/5 hover:bg-accent/10 transition-all"
                  >
                    {/* Activity indicator with animation */}
                    <div className="relative flex-shrink-0">
                      <span className={`inline-block size-3 rounded-full ${
                        m.isTyping ? 'bg-blue-500 animate-pulse' :
                        m.isRecording ? 'bg-red-500 animate-pulse' :
                        m.online ? 'bg-green-500' : 'bg-gray-400'
                      }`} />
                      {/* Activity icon overlay */}
                      {m.isTyping && (
                        <span className="absolute -top-1 -right-1 text-[10px]">✏️</span>
                      )}
                      {m.isRecording && (
                        <span className="absolute -top-1 -right-1 text-[10px]">🎤</span>
                      )}
                    </div>
                    
                    <span className="text-2xl">{m.avatar || '😊'}</span>
                    <div className="flex-1 min-w-0">
                      <div className="font-medium truncate">{m.name}</div>
                      <div className={`text-sm transition-colors ${
                        m.isTyping ? 'text-blue-600 dark:text-blue-400 animate-pulse' :
                        m.isRecording ? 'text-red-600 dark:text-red-400 animate-pulse' :
                        'text-muted-foreground'
                      }`}>
                        {m.isTyping ? 'Typing...' :
                         m.isRecording ? 'Recording voice...' :
                         m.lastActivity || (m.online ? 'Online' : 'Offline')}
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0 relative">
        <header className="p-3 md:p-4 border-b flex items-center gap-2 md:gap-3 backdrop-blur-sm glass-card sticky top-0 z-20 md:relative"
                style={{ backgroundColor: `${theme.accent}10`, borderColor: `${theme.accent}20` }}>
          <div className="rounded-full bg-green-500/80 size-8 flex items-center justify-center text-white text-sm">{avatar}</div>
          <div className="flex-1 min-w-0">
            <div className="font-semibold tracking-tight truncate text-sm md:text-base">{name}</div>
            <div className="text-[10px] md:text-[11px] text-muted-foreground">Room {roomId} · {socket ? 'connected' : 'disconnected'}</div>
          </div>
          
          {/* Mobile user indicators - show active users inline */}
          <div className="sm:hidden flex items-center gap-1 max-w-[40%] overflow-hidden">
            {roster
              .filter(u => u.isTyping || u.isRecording)
              .slice(0, 3) // Show max 3 active users
              .map(u => (
                <div key={u.id} className="flex items-center gap-1 bg-black/10 dark:bg-white/10 rounded-full px-2 py-1">
                  <span className={`inline-block size-1.5 rounded-full ${
                    u.isTyping ? 'bg-blue-500 animate-pulse' : 'bg-red-500 animate-pulse'
                  }`} />
                  <span className="text-[8px]">
                    {u.isTyping ? '✏️' : '🎤'}
                  </span>
                  <span className="text-[10px] font-medium truncate max-w-[4rem]">{u.name}</span>
                </div>
              ))
            }
            {/* Button to show all users on mobile */}
            <button
              onClick={() => setShowMobileUserList(true)}
              className="bg-black/10 dark:bg-white/10 rounded-full px-2 py-1 text-[10px] font-medium"
              title="View all users"
            >
              {roster.length} 👥
            </button>
          </div>
          
          <div className="flex items-center gap-1 md:gap-2">
            {/* Share button - hidden on small mobile, shown on larger screens */}
            <button
              onClick={async () => {
                try {
                  const roomUrl = `${window.location.origin}/chat/create?join=${roomId}`;
                  await navigator.clipboard.writeText(roomUrl);
                  toast.success('Room link copied to clipboard!', { icon: '🔗' });
                } catch (error) {
                  toast.error('Failed to copy room link', { icon: '❌' });
                  console.error('Failed to copy to clipboard:', error);
                }
              }}
              className="hidden sm:flex text-xs md:text-sm px-2 md:px-3 py-1 md:py-1.5 rounded-full bg-accent/20 hover:bg-accent/30 text-accent-foreground transition-colors items-center gap-1"
              title="Share room link"
            >
              <Share2 className="h-3 w-3 md:h-4 md:w-4" />
              <span className="hidden md:inline">Share Room</span>
            </button>
            {/* Mobile share button - icon only */}
            <button
              onClick={async () => {
                try {
                  const roomUrl = `${window.location.origin}/chat/create?join=${roomId}`;
                  await navigator.clipboard.writeText(roomUrl);
                  toast.success('Room link copied!', { icon: '🔗' });
                } catch (error) {
                  toast.error('Failed to copy room link', { icon: '❌' });
                  console.error('Failed to copy to clipboard:', error);
                }
              }}
              className="sm:hidden p-2 rounded-full bg-accent/20 hover:bg-accent/30 text-accent-foreground transition-colors"
              title="Share room link"
            >
              <Share2 className="h-4 w-4" />
            </button>
            <button
              onClick={() => router.push('/')}
              className="text-xs md:text-sm px-2 md:px-3 py-1 md:py-1.5 rounded-full bg-red-500/20 hover:bg-red-500/30 text-red-600 dark:text-red-400 transition-colors flex items-center gap-1"
              title="Leave room"
            >
              <ArrowLeft className="h-3 w-3 md:h-4 md:w-4" />
              <span className="hidden sm:inline">Leave</span>
              <span className="hidden md:inline">Room</span>
            </button>
          </div>
        </header>

        <main 
          className={`flex-1 overflow-y-auto p-2 md:p-3 space-y-2 bg-gradient-to-b from-background to-background/60 chat-scroll md:mb-0 mb-28 ${dragOver ? "ring-2 ring-green-500/70" : ""}`}
          onDragOver={onDragOver}
          onDragLeave={onDragLeave}
          onDrop={onDrop}
        >
          {messages.length === 0 && (
            <div className="text-center text-muted-foreground py-4 md:py-8">
              <div className="text-4xl md:text-6xl mb-3 md:mb-4">{currentRoomVibe}</div>
              <div className="text-xl md:text-2xl lg:text-3xl font-semibold mb-3 md:mb-4">Welcome to Room {roomId}!</div>
              <p className="text-base md:text-lg lg:text-xl mb-4 md:mb-6 px-4">No messages yet. Be the first to break the ice! 🚀</p>
              <div className="text-xs md:text-sm lg:text-base opacity-75 space-y-1 md:space-y-2 px-4">
                <p>💬 Type a message below</p>
                <p>📎 Drag & drop files to share</p>
                <p>🎤 Hold voice button to record</p>
                <p>😊 React to messages with emojis</p>
              </div>
            </div>
          )}
          {messages.map((m: Message) => (
            <div key={m.id} className="message-container pt-10 first:pt-4">
              <MessageBubble 
                message={m} 
                isOwn={m.userId === currentUserId}
                onReact={handleReaction}
                onReply={handleReply}
              />
            </div>
          ))}
          
          {/* Typing indicators */}
          {users.filter(u => u.isTyping && u.id !== currentUserId).map(user => (
            <div key={`typing-${user.id}`} className="message-container pt-4">
              <div className="flex justify-start">
                <div className="relative max-w-[85%] md:max-w-[78%] rounded-xl md:rounded-2xl px-3 md:px-4 py-2 md:py-3 bg-white/95 dark:bg-slate-800/90 text-slate-900 dark:text-slate-100 border border-slate-200/60 dark:border-slate-700/60 backdrop-blur-sm">
                  <div className="flex items-center gap-2 mb-1 text-[10px] md:text-xs opacity-80">
                    <span className="text-sm md:text-base">{user.avatar || '😊'}</span>
                    <span className="font-medium">{user.name}</span>
                    <span className="text-blue-600 dark:text-blue-400">is typing...</span>
                  </div>
                  <div className="flex gap-1">
                    <span className="animate-bounce text-slate-400" style={{ animationDelay: '0ms' }}>●</span>
                    <span className="animate-bounce text-slate-400" style={{ animationDelay: '150ms' }}>●</span>
                    <span className="animate-bounce text-slate-400" style={{ animationDelay: '300ms' }}>●</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
          
          <div ref={bottomRef} />
        </main>
        
        <div className="p-2 md:p-3 border-t backdrop-blur-sm glass-card md:static fixed bottom-0 left-0 right-0 z-20" style={{ backgroundColor: `${theme.accent}10`, borderColor: `${theme.accent}20` }}>
          {/* Reply preview */}
          {replyingTo && (
            <div className="mb-2 md:mb-3 p-2 md:p-3 bg-background/60 rounded-lg border-l-4 border-accent reply-preview">
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-medium text-muted-foreground mb-1">
                    Replying to {replyingTo.name}
                  </div>
                  <div className="text-sm truncate">{replyingTo.message}</div>
                </div>
                <button
                  onClick={cancelReply}
                  className="ml-2 p-1 hover:bg-background/40 rounded-full transition-colors"
                  title="Cancel reply"
                >
                  ❌
                </button>
              </div>
            </div>
          )}
          
          <div className="flex items-end gap-1 md:gap-2">
            {/* Emoji button - positioned outside and left of input */}
            <button
              type="button"
              onClick={() => setShowEmojiPicker(!showEmojiPicker)}
              className={`rounded-full p-2 md:p-3 transition-colors flex-shrink-0 ${
                showEmojiPicker 
                  ? 'bg-accent/30' 
                  : 'bg-accent/20 hover:bg-accent/30'
              }`}
              title="Add emoji"
            >
              <Smile className="h-5 w-5 md:h-6 md:w-6" />
            </button>
            
            <div className="flex-1 rounded-xl md:rounded-2xl border bg-background/90 backdrop-blur px-3 md:px-4 py-2 md:py-3 relative" style={{ borderColor: `${theme.accent}30` }}>
              <textarea
                value={text}
                onChange={handleTextChange}
                onKeyDown={handleKeyDown}
                placeholder={replyingTo ? `Reply to ${replyingTo.name}...` : "Type a message..."}
                rows={1}
                className="w-full resize-none bg-transparent outline-none focus:outline-none focus:ring-0 leading-6 max-h-32 md:max-h-44 text-sm md:text-base lg:text-lg placeholder:text-sm md:placeholder:text-base lg:placeholder:text-lg"
              />
              
              {/* Emoji Picker - positioned above the emoji button with mobile adjustments */}
              {showEmojiPicker && (
                <div 
                  ref={emojiPickerRef}
                  className="absolute bottom-full left-0 mb-2 w-72 md:w-80 max-h-64 md:max-h-80 bg-background/98 backdrop-blur-md border border-border rounded-lg md:rounded-xl shadow-xl overflow-hidden z-50"
                >
                  <div className="p-2 md:p-3 border-b border-border bg-background/50">
                    <h3 className="text-xs md:text-sm font-semibold text-foreground">Choose an emoji</h3>
                  </div>
                  <div className="overflow-y-auto max-h-56 md:max-h-64 p-2 md:p-3">
                    {Object.entries(EMOJI_CATEGORIES).map(([category, emojis]) => (
                      <div key={category} className="mb-3 md:mb-4">
                        <div className="text-xs font-semibold text-muted-foreground mb-1 md:mb-2 px-1 uppercase tracking-wide">
                          {category}
                        </div>
                        <div className="grid grid-cols-8 gap-1">
                          {emojis.map((emoji) => (
                            <button
                              key={emoji}
                              onClick={() => insertEmoji(emoji)}
                              className="p-1.5 md:p-2 rounded-md md:rounded-lg hover:bg-accent/20 transition-all duration-150 text-lg md:text-xl hover:scale-110 active:scale-95"
                              title={`Add ${emoji}`}
                            >
                              {emoji}
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            
            {/* File attachment button */}
            <button
              type="button"
              aria-label="Attach file"
              title="Attach file"
              onClick={() => fileInputRef.current?.click()}
              className="rounded-full p-2 md:p-3 bg-accent/20 hover:bg-accent/30 transition-colors flex-shrink-0"
            >
              <Paperclip className="h-5 w-5 md:h-6 md:w-6" />
            </button>
            
            {/* Send message button */}
            <button
              type="button"
              aria-label="Send message"
              title="Send message"
              disabled={!text.trim()}
              onClick={send}
              className="rounded-full p-2 md:p-3 text-white transition-all flex-shrink-0 disabled:opacity-40 hover:opacity-90"
              style={{ backgroundColor: theme.accent }}
            >
              <Send className="h-5 w-5 md:h-6 md:w-6" />
            </button>

            {/* Voice message button */}
            <button
              type="button"
              aria-label={recording ? "Stop recording" : "Voice note"}
              title={recording ? "Stop recording" : "Voice note"}
              onClick={recording ? stopVoice : startVoice}
              className={`rounded-full p-2 md:p-3 text-white transition-all flex-shrink-0 ${
                recording 
                  ? "bg-red-500 hover:bg-red-600 animate-pulse" 
                  : "hover:opacity-80"
              }`}
              style={!recording ? { backgroundColor: theme.accent } : undefined}
            >
              {recording ? <MicOff className="h-5 w-5 md:h-6 md:w-6" /> : <Mic className="h-5 w-5 md:h-6 md:w-6" />}
            </button>
            
            {/* Hidden file input */}
            <input
              ref={fileInputRef}
              onChange={onPickFile}
              type="file"
              multiple
              hidden
              accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.txt"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
