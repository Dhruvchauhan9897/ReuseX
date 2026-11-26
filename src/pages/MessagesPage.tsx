import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Send } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import {
  fetchConversationMessages,
  fetchUserConversations,
  sendChatMessage,
} from '../services/marketplaceService';
import type { ChatMessage, Conversation } from '../types/marketplace';

export const MessagesPage: React.FC = () => {
  const { firebaseUser, profile, signInWithGoogle } = useAuth();
  const { socket } = useSocket();
  const [searchParams] = useSearchParams();

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConv, setActiveConv] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState('');

  useEffect(() => {
    if (!firebaseUser) return;
    fetchUserConversations(firebaseUser.uid).then((convs) => {
      setConversations(convs);
      const paramId = searchParams.get('conv');
      if (paramId) {
        const match = convs.find((c) => c.conversationId === paramId);
        if (match) setActiveConv(match);
      } else if (convs.length > 0 && !activeConv) {
        setActiveConv(convs[0]);
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [firebaseUser]);

  useEffect(() => {
    if (!activeConv) return;
    fetchConversationMessages(activeConv.conversationId).then(setMessages);
    socket?.emit('join:conversation', activeConv.conversationId);

    const onMessageNew = (msg: ChatMessage & { conversationId?: string }) => {
      if (msg.conversationId && msg.conversationId !== activeConv.conversationId) return;
      setMessages((prev) => {
        if (prev.some((m) => m.messageId === msg.messageId)) return prev;
        return [...prev, msg];
      });
    };

    socket?.on('message:new', onMessageNew);
    return () => {
      socket?.emit('leave:conversation', activeConv.conversationId);
      socket?.off('message:new', onMessageNew);
    };
  }, [activeConv, socket]);

  if (!firebaseUser || !profile) {
    return (
      <div className="max-w-lg mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold">Messages & Buyer-Seller Chat</h1>
        <button type="button" onClick={signInWithGoogle} className="px-6 py-2.5 bg-[#14532D] text-white text-sm rounded-lg">
          Sign in to Chat
        </button>
      </div>
    );
  }

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeConv || !draft.trim()) return;
    const text = draft.trim();
    setDraft('');
    const saved = await sendChatMessage({
      conversationId: activeConv.conversationId,
      senderUid: firebaseUser.uid,
      senderName: profile.displayName,
      text,
    });
    setMessages((prev) => (prev.some((m) => m.messageId === saved.messageId) ? prev : [...prev, saved]));
    const recipientUid =
      activeConv.buyerUid === firebaseUser.uid ? activeConv.sellerUid : activeConv.buyerUid;
    socket?.emit('message:send', {
      conversationId: activeConv.conversationId,
      messageId: saved.messageId,
      senderUid: firebaseUser.uid,
      senderName: profile.displayName,
      recipientUid,
      text,
      createdAt: new Date().toISOString(),
    });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <h1 className="font-display text-3xl font-bold text-[#1A1D1B]">Messages</h1>
      <div className="grid grid-cols-1 md:grid-cols-12 bg-white border border-[#E4E2DC] rounded-xl overflow-hidden min-h-[520px]">
        <aside className="md:col-span-4 border-b md:border-b-0 md:border-r border-[#E4E2DC] divide-y divide-[#F3F2EE]">
          {conversations.length === 0 ? (
            <div className="p-6 text-sm text-[#5C635E]">
              No conversations yet. Click “Message Seller” on any product page to start chatting.
            </div>
          ) : (
            conversations.map((c) => (
              <button
                key={c.conversationId}
                type="button"
                onClick={() => setActiveConv(c)}
                className={`w-full text-left p-4 hover:bg-[#FAF9F6] transition-colors ${
                  activeConv?.conversationId === c.conversationId ? 'bg-[#F3F2EE]' : ''
                }`}
              >
                <p className="font-mono text-[11px] text-[#14532D]">{c.productId}</p>
                <p className="text-sm font-semibold text-[#1A1D1B] truncate">{c.productTitle}</p>
                <p className="text-xs text-[#5C635E] truncate mt-1">{c.lastMessage}</p>
              </button>
            ))
          )}
        </aside>

        <div className="md:col-span-8 flex flex-col">
          {!activeConv ? (
            <div className="flex-1 flex items-center justify-center text-sm text-[#5C635E]">
              Select a conversation to view messages.
            </div>
          ) : (
            <>
              <div className="px-5 py-3.5 border-b border-[#E4E2DC] bg-[#FAF9F6]">
                <p className="font-mono text-xs text-[#14532D]">{activeConv.productId}</p>
                <p className="text-sm font-semibold text-[#1A1D1B]">{activeConv.productTitle}</p>
              </div>
              <div className="flex-1 p-5 space-y-3 overflow-y-auto max-h-[380px]">
                {messages.map((m) => {
                  const mine = m.senderUid === firebaseUser.uid;
                  return (
                    <div key={m.messageId} className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}>
                      <span className="text-[11px] text-[#5C635E] mb-1">{m.senderName}</span>
                      <div
                        className={`max-w-sm px-4 py-2.5 rounded-xl text-sm ${
                          mine ? 'bg-[#14532D] text-white' : 'bg-[#F3F2EE] text-[#1A1D1B]'
                        }`}
                      >
                        {m.text}
                      </div>
                    </div>
                  );
                })}
              </div>
              <form onSubmit={handleSend} className="p-4 border-t border-[#E4E2DC] flex gap-2">
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Write a message about condition, pickup, or repair..."
                  className="flex-1 px-3.5 py-2 text-sm border border-[#E4E2DC] rounded-lg"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#14532D] text-white text-sm font-medium rounded-lg inline-flex items-center gap-1.5"
                >
                  <Send className="w-4 h-4" />
                  <span>Send</span>
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
