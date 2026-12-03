"use client";
import { useMemo, useState } from 'react';
import Image from 'next/image';
import { Message, FileAttachment } from '@/lib/chat/types';
import { getSafeUrl } from '@/lib/security';

interface Props { 
  message: Message; 
  isOwn: boolean; 
  onReact?: (messageId: string, emoji: string) => void;
  onReply?: (message: Message) => void;
}

const QUICK_REACTIONS = ['❤️', '👍', '👎', '😂', '😮', '😢', '😡', '🔥'];

function linkify(text: string){
  const parts = text.split(/(https?:\/\/[^\s]+)/g);
  return parts.map((part, i) => {
    if (/^https?:\/\/[^\s]+$/.test(part)) {
      const safe = getSafeUrl(part);
      if (safe) {
        return (
          <a
            key={i}
            href={safe}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 dark:text-sky-300 underline break-all"
          >
            {part}
          </a>
        );
      }
    }
    return <span key={i}>{part}</span>;
  });
}

export default function MessageBubble({ message, isOwn, onReact, onReply }: Props) {
  const [hover, setHover] = useState<boolean>(false);
  const [showReactions, setShowReactions] = useState<boolean>(false);
  const timeText = useMemo(() => new Date(message.timestamp).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}), [message.timestamp]);
  const attachments = (message.attachments || []) as FileAttachment[];

  const handleReaction = (emoji: string) => {
    if (onReact) {
      onReact(message.id, emoji);
    }
    setShowReactions(false);
  };

  const handleReply = () => {
    if (onReply) {
      onReply(message);
    }
  };

  return (
    <div className={`flex ${isOwn?"justify-end":"justify-start"} relative`} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      <div className={`relative max-w-[85%] md:max-w-[78%] rounded-xl md:rounded-2xl px-3 md:px-4 py-2 md:py-3 text-sm md:text-base lg:text-lg shadow transition-all duration-200 ${
        isOwn 
          ? "bg-gradient-to-r from-green-500 to-green-600 text-white shadow-green-500/20" 
          : "bg-white/95 dark:bg-slate-800/90 text-slate-900 dark:text-slate-100 border border-slate-200/60 dark:border-slate-700/60 backdrop-blur-sm"
      }`}>
        
        {/* Reply indicator with theme-aware styling */}
        {message.replyTo && (
          <div className={`mb-2 p-2 rounded-lg border-l-2 transition-colors ${
            isOwn 
              ? 'bg-green-600/40 border-green-200/80' 
              : 'bg-slate-100/80 dark:bg-slate-700/60 border-slate-400/60 dark:border-slate-500/60'
          }`}>
            <div className={`text-xs font-medium ${isOwn ? 'text-green-100' : 'text-slate-600 dark:text-slate-300'} opacity-90`}>
              {message.replyTo.name}
            </div>
            <div className={`text-xs ${isOwn ? 'text-green-50' : 'text-slate-700 dark:text-slate-200'} opacity-80 truncate max-w-full`}>
              {message.replyTo.message}
            </div>
          </div>
        )}

        <div className={`flex items-center gap-2 mb-1 md:mb-2 text-[10px] md:text-xs lg:text-sm ${isOwn ? 'text-green-100' : 'text-slate-500 dark:text-slate-400'} opacity-80`}>
          {message.userAvatar && <span className="text-sm md:text-base">{message.userAvatar}</span>}
          <span className="font-medium">{message.name}</span>
          <span className="ml-auto">{timeText}</span>
        </div>
        
        {message.message && (
          <div className={`whitespace-pre-wrap break-words leading-relaxed text-sm md:text-base lg:text-lg ${isOwn ? 'text-white [&_a]:text-green-50' : 'text-slate-900 dark:text-slate-100'}`}>
            {linkify(message.message)}
          </div>
        )}
        
        {attachments.length > 0 && (
          <div className="mt-2 space-y-2">
            {attachments.map((att) => {
              const safeUrl = getSafeUrl(att.url);
              if (!safeUrl) return null;
              const isImage = att.type?.startsWith('image');
              const isVideo = att.type?.startsWith('video');
              const isAudio = att.type?.startsWith('audio') || message.type === 'voice';
              return (
                <div key={att.id || safeUrl} className={`overflow-hidden rounded-lg border ${
                  isOwn ? 'border-green-300/30' : 'border-slate-200/60 dark:border-slate-600/60'
                }`}>
                  {isImage ? (
                    <Image src={safeUrl} alt={att.name} width={600} height={400} unoptimized className="h-auto w-full object-cover" />
                  ) : isVideo ? (
                    <video src={safeUrl} controls className="w-full rounded-md" />
                  ) : isAudio ? (
                    <audio src={safeUrl} controls className="w-full" />
                  ) : (
                    <a href={safeUrl} target="_blank" rel="noopener noreferrer" className={`block p-3 underline break-all ${
                      isOwn ? 'text-green-50 hover:text-white' : 'text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300'
                    }`}>
                      {att.name} ({Math.round((att.size||0)/1024)} KB)
                    </a>
                  )}
                </div>
              );
            })}
          </div>
        )}
        
        {/* Reactions display with enhanced visibility */}
        {Object.entries(message.reactions || {}).some(([, users]) => users.length > 0) && (
          <div className="flex gap-1 mt-2 flex-wrap">
            {Object.entries(message.reactions)
              .filter(([, users]) => users.length > 0)
              .map(([emoji, users]) => (
              <button
                key={emoji}
                onClick={() => handleReaction(emoji)}
                className={`px-2 py-0.5 rounded-full text-xs transition-all duration-200 cursor-pointer hover:scale-105 ${
                  isOwn 
                    ? 'bg-green-400/30 hover:bg-green-400/50 text-green-50 border border-green-300/40' 
                    : 'bg-slate-200/70 hover:bg-slate-300/70 dark:bg-slate-700/70 dark:hover:bg-slate-600/70 text-slate-700 dark:text-slate-200 border border-slate-300/50 dark:border-slate-600/50'
                }`}
              >
                {emoji} {users.length}
              </button>
            ))}
          </div>
        )}

        {hover && (
          <div className={`absolute -bottom-4 right-0 text-[10px] select-none opacity-60 ${
            isOwn ? 'text-green-600' : 'text-slate-400 dark:text-slate-500'
          }`}>
            {message.id.slice(0,4)}
          </div>
        )}
      </div>

      {/* Action buttons with enhanced visibility - positioned on top */}
      {hover && (
        <div className={`absolute -top-8 ${isOwn ? 'right-2' : 'left-2'} flex items-center gap-1 z-10`}>
          <button
            onClick={() => setShowReactions(!showReactions)}
            className="p-1.5 rounded-full bg-white/95 dark:bg-slate-800/95 hover:bg-slate-50 dark:hover:bg-slate-700 shadow-lg transition-all duration-200 text-sm border border-slate-200/60 dark:border-slate-700/60 backdrop-blur-sm hover:scale-105"
            title="Add reaction"
          >
            😊
          </button>
          <button
            onClick={handleReply}
            className="p-1.5 rounded-full bg-white/95 dark:bg-slate-800/95 hover:bg-slate-50 dark:hover:bg-slate-700 shadow-lg transition-all duration-200 text-xs border border-slate-200/60 dark:border-slate-700/60 backdrop-blur-sm hover:scale-105"
            title="Reply to message"
          >
            ↩️
          </button>
        </div>
      )}

      {/* Reaction picker with enhanced styling - positioned above message */}
      {showReactions && (
        <div className={`absolute -top-16 ${isOwn ? 'right-2' : 'left-2'} bg-white/98 dark:bg-slate-800/98 border border-slate-200/80 dark:border-slate-700/80 shadow-xl rounded-lg p-2 flex gap-1 z-50 reaction-picker backdrop-blur-md`}>
          {QUICK_REACTIONS.map((emoji) => (
            <button
              key={emoji}
              onClick={() => handleReaction(emoji)}
              className="p-2 hover:bg-slate-100/80 dark:hover:bg-slate-700/60 rounded-md transition-colors duration-150 text-lg hover:scale-110"
              title={`React with ${emoji}`}
            >
              {emoji}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
