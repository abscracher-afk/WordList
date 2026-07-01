import React, { useState, useEffect } from 'react';
import { 
  Users, X, Globe, Plus, MessageSquare, Paperclip 
} from 'lucide-react';
import { ListDoc } from '../types';

interface ChatPanelProps {
  isChatSidebarOpen: boolean;
  setIsChatSidebarOpen: (open: boolean) => void;
  store: {
    roomSessionId: string;
    currentUser: string;
    currentUserAvatar?: string;
    roomCollaborators: Array<{ username: string; avatarColor?: string }>;
    roomChats: Array<{
      id: string;
      sender: string;
      time: string;
      text: string;
      attachment?: { name: string; items: any[]; notes?: string };
    }>;
    docs: ListDoc[];
    createRoom: () => void;
    joinRoom: (id: string) => void;
    sendRoomChat: (text: string, attachment?: any) => void;
  };
  onLoadAttachment: (attachment: { name: string; items: any[]; notes?: string }) => void;
}

export default function ChatPanel({
  isChatSidebarOpen,
  setIsChatSidebarOpen,
  store,
  onLoadAttachment
}: ChatPanelProps) {
  const [roomKeyInput, setRoomKeyInput] = useState<string>('');
  const [attachedDocToChat, setAttachedDocToChat] = useState<ListDoc | null>(null);
  const [showAttachDocumentMenu, setShowAttachDocumentMenu] = useState<boolean>(false);

  // Auto scroll chat to bottom when messages change or panel opens
  useEffect(() => {
    if (isChatSidebarOpen) {
      setTimeout(() => {
        const container = document.getElementById('collab-chat-messages');
        if (container) {
          container.scrollTop = container.scrollHeight;
        }
      }, 100);
    }
  }, [isChatSidebarOpen, store.roomChats]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    const textVal = roomKeyInput.trim();
    if (!textVal && !attachedDocToChat) return;

    // Send collaboration chat message
    const msgText = textVal || `Shared checklist: "${attachedDocToChat?.name}"`;
    const payload = attachedDocToChat ? { name: attachedDocToChat.name, items: attachedDocToChat.items } : undefined;
    
    store.sendRoomChat(msgText, payload);
    setRoomKeyInput('');
    setAttachedDocToChat(null);
  };

  return (
    <div 
      className={`fixed bottom-[72px] right-4 w-[330px] h-[520px] bg-white dark:bg-neutral-950 flex flex-col rounded-2xl shadow-2xl border border-neutral-250 dark:border-neutral-800 z-[45] transition-all duration-200 origin-bottom-right ${
        isChatSidebarOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-95 pointer-events-none'
      }`}
      id="workspace-collab-chat-sidebar"
    >
      {/* Live Sync Room Header */}
      <div className="p-3 bg-neutral-100 dark:bg-neutral-900 border-b border-neutral-200 dark:border-neutral-850 flex items-center justify-between shrink-0 font-bold rounded-t-2xl">
        <div className="flex items-center space-x-1.5 min-w-0">
          <Users className="w-4 h-4 text-indigo-650 dark:text-indigo-400 font-bold shrink-0" />
          <span className="font-extrabold text-[11px] text-neutral-800 dark:text-neutral-200 uppercase tracking-wider">
            {store.roomSessionId ? 'Real-time Sync Room' : 'Live Sync Room'}
          </span>
        </div>
        <div className="flex items-center space-x-1 shrink-0">
          {store.roomSessionId && (
            <button
              type="button"
              onClick={() => store.joinRoom('')}
              className="text-[9px] bg-neutral-200 hover:bg-neutral-300 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-red-655 dark:text-red-400 rounded font-black uppercase tracking-wider px-2 py-1 transition-all cursor-pointer"
              title="Exit collaboration room"
            >
              Exit
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsChatSidebarOpen(false)}
            className="p-1 hover:bg-neutral-200 dark:hover:bg-neutral-850 rounded text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 transition-colors cursor-pointer"
            title="Close Chat window"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {!store.roomSessionId ? (
        /* CTA & Forms to join or create sync room */
        <div className="flex-1 overflow-y-auto p-4 flex flex-col justify-between" id="room-cta-panel">
          <div className="space-y-4">
            <div className="text-center py-6 bg-neutral-50 dark:bg-neutral-900/40 rounded-2xl border border-neutral-100 dark:border-neutral-850 p-4">
              <div className="w-10 h-10 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-full flex items-center justify-center mx-auto mb-3 shadow-3xs">
                <Globe className="w-5 h-5 animate-pulse" />
              </div>
              <h4 className="text-xs font-black text-neutral-800 dark:text-neutral-150">Instant Cross-Tab Link</h4>
              <p className="text-[10.5px] text-neutral-450 dark:text-neutral-555 mt-1 leading-normal">
                Create group keys to link checklists with friends instantly. Tasks sync checkbox updates on check!
              </p>
            </div>

            <div className="space-y-2.5">
              <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest block font-mono">Join an Existing Room</span>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  placeholder="Enter Room Key"
                  value={roomKeyInput}
                  onChange={(e) => setRoomKeyInput(e.target.value.toUpperCase())}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && roomKeyInput.trim()) {
                      store.joinRoom(roomKeyInput);
                      setRoomKeyInput('');
                    }
                  }}
                  className="flex-1 px-3 py-1.5 bg-white dark:bg-neutral-950 border border-neutral-250 dark:border-neutral-850 rounded-xl text-xs text-neutral-850 dark:text-neutral-200 focus:outline-none focus:ring-1 focus:ring-indigo-500/30 font-semibold"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (roomKeyInput.trim()) {
                      store.joinRoom(roomKeyInput);
                      setRoomKeyInput('');
                    }
                  }}
                  className="bg-indigo-600 hover:bg-indigo-750 text-white font-black text-[10px] px-3.5 rounded-xl uppercase tracking-wider shrink-0 active:scale-95 transition-all cursor-pointer"
                >
                  Join
                </button>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-dashed border-neutral-200 dark:border-neutral-800">
            <button
              type="button"
              onClick={() => store.createRoom()}
              className="w-full bg-blue-600 hover:bg-blue-750 text-white font-bold h-9 rounded-xl text-[10.5px] uppercase tracking-wider flex items-center justify-center space-x-1.5 transition-colors shadow-3xs active:scale-98 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Collaborative Room</span>
            </button>
            <span className="text-[8.5px] text-neutral-450 dark:text-neutral-555 text-center block mt-2 leading-relaxed">
              A unique session key will be generated for dual-tab synchronization.
            </span>
          </div>
        </div>
      ) : (
        /* Active Room Content list & chat */
        <div className="flex-1 flex flex-col min-h-0 bg-white dark:bg-neutral-950">
          
          {/* Active Connection belt */}
          <div className="p-2.5 bg-neutral-50 dark:bg-neutral-900/60 border-b border-neutral-200 dark:border-neutral-855 shrink-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-1.5">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span className="text-[9.5px] uppercase font-mono font-bold text-neutral-500 dark:text-neutral-400">
                  Active Room Connect:
                </span>
              </div>
              <span className="font-mono bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-400 text-[10px] px-2 py-0.5 rounded font-black border border-indigo-200/40 shadow-3xs">
                {store.roomSessionId}
              </span>
            </div>

            {/* List other group accounts active */}
            <div className="mt-2 space-y-1">
              <span className="text-[9px] text-neutral-405 font-extrabold uppercase block font-mono">
                Collaborating Teammates:
              </span>
              <div className="flex flex-wrap gap-1.5 pt-1">
                <div className="flex items-center space-x-1 bg-indigo-500/5 border border-indigo-150/30 rounded-full py-0.5 px-2">
                  <div className={`w-3.5 h-3.5 rounded-full ${store.currentUserAvatar || 'bg-blue-600'} text-white font-extrabold flex items-center justify-center text-[7px] shrink-0`}>
                    {store.currentUser.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-[9px] font-bold text-indigo-700 dark:text-indigo-400">
                    @{store.currentUser}
                  </span>
                </div>

                {store.roomCollaborators.filter(c => c.username.toLowerCase() !== store.currentUser.toLowerCase()).map((c, i) => (
                  <div key={i} className="flex items-center space-x-1 bg-neutral-100 dark:bg-neutral-900 border border-neutral-200/40 dark:border-neutral-805 rounded-full py-0.5 px-2 animate-in fade-in">
                    <div className={`w-3.5 h-3.5 rounded-full ${c.avatarColor || 'bg-neutral-550'} text-white font-extrabold flex items-center justify-center text-[7px] shrink-0`}>
                      {c.username.charAt(0).toUpperCase()}
                    </div>
                    <span className="text-[9px] font-semibold text-neutral-700 dark:text-neutral-350">
                      @{c.username}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Chat messages */}
          <div className="flex-1 overflow-y-auto p-3 space-y-3" id="collab-chat-messages">
            {store.roomChats.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-4">
                <MessageSquare className="w-6 h-6 text-neutral-300 dark:text-neutral-800 mb-1 shrink-0" />
                <span className="text-[9.5px] font-bold text-neutral-400">No room updates</span>
                <p className="text-[9px] text-neutral-450 mt-1 max-w-[170px] leading-relaxed">
                  Send chat messages or checklists below to interact live!
                </p>
              </div>
            ) : (
              store.roomChats.map((c) => (
                <div key={c.id} className="space-y-0.5 text-left">
                  <div className="flex items-center space-x-1 text-[9.5px] text-neutral-500">
                    <span className="font-extrabold text-neutral-800 dark:text-neutral-200">@{c.sender}</span>
                    <span className="font-mono text-[8px] opacity-60 ml-auto">{c.time}</span>
                  </div>
                  <div className="bg-neutral-50 dark:bg-neutral-900/40 p-2 rounded-xl border border-neutral-150/40 dark:border-neutral-800/40 text-[11px] text-neutral-700 dark:text-neutral-350">
                    <div>{c.text}</div>
                    {c.attachment && (
                      <div className="mt-2 p-1.5 bg-indigo-500/5 hover:bg-indigo-550/10 border border-indigo-200/50 dark:border-indigo-900/20 rounded-lg flex items-center justify-between gap-1.5">
                        <div className="min-w-0">
                          <div className="text-[8px] font-bold font-mono tracking-wide text-indigo-650 dark:text-indigo-400">SHARED CHECKLIST</div>
                          <div className="text-[10px] font-extrabold text-neutral-850 dark:text-neutral-100 truncate">{c.attachment.name}</div>
                          <div className="text-[8px] text-neutral-500">{c.attachment.items?.length || 0} items</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => onLoadAttachment(c.attachment!)}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white rounded font-bold py-1 px-2 text-[8px] uppercase tracking-wider transition-all cursor-pointer"
                        >
                          Import
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Attached document label strip */}
          {attachedDocToChat && (
            <div className="px-3 py-1.5 bg-indigo-50 dark:bg-indigo-950/40 border-t border-neutral-200 dark:border-neutral-850 flex items-center justify-between gap-1.5 overflow-hidden shrink-0 animate-in slide-in-from-bottom-2 duration-100">
              <span className="text-[10px] text-indigo-700 dark:text-indigo-400 font-extrabold truncate flex items-center gap-1">
                <Paperclip className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                <span className="truncate">Attaching: {attachedDocToChat.name}</span>
              </span>
              <button
                type="button"
                onClick={() => setAttachedDocToChat(null)}
                className="text-neutral-400 hover:text-red-500 font-bold text-xs px-1 cursor-pointer"
              >
                ×
              </button>
            </div>
          )}

          {/* Input form submitter for sync room */}
          <form
            onSubmit={handleSendMessage}
            className="p-3 border-t border-neutral-200 dark:border-neutral-850 bg-neutral-50 dark:bg-neutral-900 flex items-center gap-1.5 shrink-0"
          >
            <input
              type="text"
              placeholder="Type or send active checklists..."
              value={roomKeyInput}
              onChange={(e) => setRoomKeyInput(e.target.value)}
              className="flex-1 min-w-0 px-3 py-1.5 bg-white dark:bg-neutral-950 border border-neutral-250 dark:border-neutral-850 rounded-xl text-xs text-neutral-850 dark:text-neutral-200 focus:outline-none focus:ring-1 focus:ring-indigo-550/30"
            />
            
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() => setShowAttachDocumentMenu(!showAttachDocumentMenu)}
                className={`p-1.5 rounded-xl border transition-all cursor-pointer ${
                  attachedDocToChat
                    ? 'bg-indigo-650 border-indigo-750 text-white'
                    : 'bg-white hover:bg-neutral-100 dark:bg-neutral-950 border-neutral-250 dark:border-neutral-800 text-neutral-550'
                }`}
                title="Attach active checklist"
              >
                <Paperclip className="w-3.5 h-3.5" />
              </button>

              {showAttachDocumentMenu && (
                <div className="absolute bottom-full mb-2 right-0 w-52 bg-white dark:bg-neutral-950 border border-neutral-250 dark:border-neutral-855 rounded-2xl shadow-xl z-50 p-2 max-h-48 overflow-y-auto flex flex-col gap-1 animate-in fade-in zoom-in-95 text-left">
                  <span className="text-[9px] uppercase tracking-wider font-extrabold text-neutral-400 px-2 py-1 select-none font-mono">Select List to Attach</span>
                  {store.docs.length === 0 ? (
                    <span className="text-[9px] text-neutral-550 p-2 italic text-center">No lists in workspace</span>
                  ) : (
                    store.docs.map(d => (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => {
                          setAttachedDocToChat(d);
                          setShowAttachDocumentMenu(false);
                        }}
                        className="text-left py-1.5 px-2 hover:bg-neutral-100 dark:hover:bg-neutral-900 rounded-lg text-[10.5px] text-neutral-700 dark:text-neutral-350 truncate font-semibold cursor-pointer"
                      >
                        {d.name || 'Untitled List'}
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            <button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[10px] px-3.5 py-1.5 rounded-xl uppercase tracking-wider transition-colors shrink-0 cursor-pointer"
            >
              Send
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
