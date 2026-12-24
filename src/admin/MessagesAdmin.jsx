/**
 * MessagesAdmin Component
 * Inbox for contact inquiries received via contact_messages table.
 */
import React, { useEffect, useState } from 'react';
import { Mail, MailOpen, Trash2, CheckCircle, Clock } from 'lucide-react';
import AdminLayout from './AdminLayout.jsx';
import {
  getContactMessages,
  markContactMessageRead,
  deleteContactMessage,
} from '../lib/api.js';

export default function MessagesAdmin() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadMessages();
  }, []);

  async function loadMessages() {
    setLoading(true);
    try {
      const data = await getContactMessages();
      setMessages(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const handleMarkRead = async (id) => {
    await markContactMessageRead(id);
    loadMessages();
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Delete message from "${name}"?`)) {
      await deleteContactMessage(id);
      loadMessages();
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6 max-w-4xl mx-auto">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Visitor Inquiries & Messages
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Read and manage communications submitted from your blog contact form.
          </p>
        </div>

        <div className="space-y-3">
          {loading ? (
            <div className="p-8 text-center text-xs text-slate-400">Loading inbox...</div>
          ) : messages.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 p-12 text-center">
              <Mail className="w-8 h-8 text-slate-400 mx-auto mb-2" />
              <h3 className="font-bold text-sm text-slate-700 dark:text-slate-300">
                No messages yet
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                New contact inquiries will appear right here.
              </p>
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className={`p-5 rounded-2xl border transition-all ${
                  msg.is_read
                    ? 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
                    : 'bg-blue-50/50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900 shadow-xs'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-slate-900 dark:text-white">
                      {msg.name}
                    </span>
                    <a
                      href={`mailto:${msg.email}`}
                      className="text-xs text-blue-600 dark:text-blue-400 hover:underline font-mono"
                    >
                      {msg.email}
                    </a>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-slate-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(msg.created_at).toLocaleString()}
                    </span>
                    {!msg.is_read && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-600 text-white">
                        New
                      </span>
                    )}
                  </div>
                </div>

                <h4 className="font-semibold text-xs text-slate-800 dark:text-slate-200 mb-2">
                  Subject: {msg.subject || '(No subject)'}
                </h4>

                <p className="text-xs text-slate-600 dark:text-slate-300 whitespace-pre-wrap leading-relaxed bg-slate-50 dark:bg-slate-950/40 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                  {msg.message}
                </p>

                <div className="mt-3 flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  {!msg.is_read && (
                    <button
                      type="button"
                      onClick={() => handleMarkRead(msg.id)}
                      className="inline-flex items-center gap-1 px-3 py-1 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg text-xs font-semibold"
                    >
                      <MailOpen className="w-3.5 h-3.5" />
                      <span>Mark Read</span>
                    </button>
                  )}
                  <a
                    href={`mailto:${msg.email}?subject=Re: ${encodeURIComponent(msg.subject || 'Inquiry')}`}
                    className="inline-flex items-center gap-1 px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold"
                  >
                    Reply
                  </a>
                  <button
                    type="button"
                    onClick={() => handleDelete(msg.id, msg.name)}
                    className="p-1.5 text-rose-500 hover:text-rose-700 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
