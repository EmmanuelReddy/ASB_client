'use client';

import { useEffect, useRef, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import toast from 'react-hot-toast';
import api from '@/hooks/useapi';
import { PageShell } from '@/components/PageShell';
import { RoleGate } from '@/components/RoleGate';
import { useAuth } from '@/context/AuthContext';
import { formatDateTime } from '@/lib/format';

type Contact = {
  _id: string;
  name: string;
  email: string;
  role: string;
};

type Message = {
  _id?: string;
  sender: {
    _id: string;
    name: string;
    email: string;
    role: string;
  };
  receiver: {
    _id: string;
    name: string;
    email: string;
    role: string;
  };
  content: string;
  createdAt: string;
};

const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:8000';

export default function ChatPage() {
  const { user } = useAuth();
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [selectedUserId, setSelectedUserId] = useState<string>('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState('');
  const [loadingContacts, setLoadingContacts] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [unreadCounts, setUnreadCounts] = useState<Record<string, number>>({});
  const [lastMessageByUser, setLastMessageByUser] = useState<Record<string, string>>({});
  const socketRef = useRef<Socket | null>(null);
  const selectedUserRef = useRef('');
  const endOfMessagesRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    selectedUserRef.current = selectedUserId;
  }, [selectedUserId]);

  useEffect(() => {
    if (!user) {
      return;
    }

    const socket = io(socketUrl, { transports: ['websocket'] });
    socketRef.current = socket;

    socket.emit('join_room', user._id);
    socket.on('receive_message', (message: Message) => {
      const peerId = message.sender._id === user._id ? message.receiver._id : message.sender._id;
      setLastMessageByUser((current) => ({ ...current, [peerId]: message.content }));

      const isRelevant =
        message.sender._id === selectedUserRef.current || message.receiver._id === selectedUserRef.current;

      if (isRelevant) {
        setMessages((current) => [...current, message]);
      } else if (message.sender._id !== user._id) {
        setUnreadCounts((current) => ({
          ...current,
          [message.sender._id]: (current[message.sender._id] || 0) + 1,
        }));
      }
    });

    socket.on('message_error', (payload: { message: string }) => {
      toast.error(payload.message);
    });

    return () => {
      socket.disconnect();
    };
  }, [user]);

  useEffect(() => {
    const loadContacts = async () => {
      try {
        const { data } = await api.get('/messages/conversations');
        setContacts(data);
        if (data[0]) {
          setSelectedUserId((current) => current || data[0]._id);
        }
      } catch (error: any) {
        toast.error(error.response?.data?.message || 'Unable to load chat contacts');
      } finally {
        setLoadingContacts(false);
      }
    };

    loadContacts();
  }, []);

  useEffect(() => {
    if (!selectedUserId) {
      setMessages([]);
      return;
    }

    const loadMessages = async () => {
      setLoadingMessages(true);

      try {
        const { data } = await api.get(`/messages/${selectedUserId}`);
        setMessages(data);
        if (data.length) {
          setLastMessageByUser((current) => ({
            ...current,
            [selectedUserId]: data[data.length - 1].content,
          }));
        }
        setUnreadCounts((current) => ({ ...current, [selectedUserId]: 0 }));
      } catch (error: any) {
        toast.error(error.response?.data?.message || 'Unable to load messages');
      } finally {
        setLoadingMessages(false);
      }
    };

    loadMessages();
  }, [selectedUserId]);

  const sendMessage = () => {
    if (!user || !selectedUserId || !draft.trim()) {
      return;
    }

    socketRef.current?.emit('send_message', {
      sender: user._id,
      receiver: selectedUserId,
      content: draft.trim(),
    });

    setDraft('');
  };

  useEffect(() => {
    endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <RoleGate>
      <PageShell
        eyebrow="Realtime Chat"
        title="Conversations"
        description="Talk directly with your marketplace counterparties. Messages are stored in MongoDB and update live through Socket.IO."
      >
        <div className="grid gap-6 lg:grid-cols-[320px_1fr]">
          <aside className="overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-5 py-4">
              <h2 className="text-lg font-bold text-slate-900">Contacts</h2>
            </div>
            <div className="divide-y divide-slate-100">
              {loadingContacts ? (
                <p className="px-5 py-6 text-sm font-semibold text-slate-500">Loading contacts...</p>
              ) : contacts.length ? (
                contacts.map((contact) => (
                  <button
                    key={contact._id}
                    onClick={() => {
                      setSelectedUserId(contact._id);
                      setUnreadCounts((current) => ({ ...current, [contact._id]: 0 }));
                    }}
                    className={`block w-full px-5 py-4 text-left transition ${
                      selectedUserId === contact._id ? 'bg-blue-50' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-semibold text-slate-900">{contact.name}</p>
                        <p className="text-sm text-slate-500">{contact.email}</p>
                        <p className="mt-1 line-clamp-1 text-sm text-slate-400">
                          {lastMessageByUser[contact._id] || contact.role}
                        </p>
                      </div>
                      {!!unreadCounts[contact._id] && (
                        <span className="rounded-full bg-blue-600 px-2 py-1 text-xs font-bold text-white">
                          {unreadCounts[contact._id]}
                        </span>
                      )}
                    </div>
                  </button>
                ))
              ) : (
                <p className="px-5 py-6 text-sm font-semibold text-slate-500">
                  No chat contacts yet. Contacts appear after bookings or previous conversations.
                </p>
              )}
            </div>
          </aside>

          <section className="overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-5 py-4">
              <h2 className="text-lg font-bold text-slate-900">
                {contacts.find((contact) => contact._id === selectedUserId)?.name || 'Select a contact'}
              </h2>
            </div>

            <div className="flex min-h-[32rem] flex-col">
              <div className="flex-1 space-y-4 bg-slate-50 px-5 py-5">
                {loadingMessages ? (
                  <p className="text-sm font-semibold text-slate-500">Loading messages...</p>
                ) : messages.length ? (
                  messages.map((message, index) => {
                    const mine = message.sender._id === user?._id;

                    return (
                      <div key={`${message._id || message.createdAt}-${index}`} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-md rounded-3xl px-4 py-3 text-sm shadow-sm ${mine ? 'bg-slate-900 text-white' : 'bg-white text-slate-800'}`}>
                          <p>{message.content}</p>
                          <p className={`mt-2 text-xs ${mine ? 'text-slate-300' : 'text-slate-400'}`}>
                            {formatDateTime(message.createdAt)}
                          </p>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <p className="text-sm font-semibold text-slate-500">
                    No messages yet. Start the conversation from the composer below.
                  </p>
                )}
                <div ref={endOfMessagesRef} />
              </div>

              <div className="border-t border-slate-200 bg-white p-4">
                <div className="flex gap-3">
                  <input
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        sendMessage();
                      }
                    }}
                    disabled={!selectedUserId}
                    className="w-full rounded-full border border-slate-300 px-4 py-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-100"
                    placeholder={selectedUserId ? 'Type your message...' : 'Select a contact to start chatting'}
                  />
                  <button
                    onClick={sendMessage}
                    disabled={!selectedUserId || !draft.trim()}
                    className="rounded-full bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:bg-blue-300"
                  >
                    Send
                  </button>
                </div>
              </div>
            </div>
          </section>
        </div>
      </PageShell>
    </RoleGate>
  );
}
