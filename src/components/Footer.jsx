/**
 * Footer Component
 * Newsletter subscription form, author links, quick navigation,
 * and database status badge.
 */
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, CheckCircle2, AlertCircle, Github, Linkedin, Twitter, ArrowRight } from 'lucide-react';
import { subscribeNewsletter } from '../lib/api.js';
import { useAuth } from '../lib/AuthContext.jsx';
import AdSlot from './AdSlot.jsx';

export default function Footer() {
  const { isUsingSupabase, isAdmin, toggleDemoAdmin } = useAuth();
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState(null); // 'success' | 'error' | null
  const [loading, setLoading] = useState(false);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email || !email.includes('@')) return;
    setLoading(true);
    setStatus(null);
    try {
      await subscribeNewsletter(email);
      setStatus('success');
      setEmail('');
    } catch (err) {
      console.error(err);
      setStatus('error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <footer className="mt-20 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 transition-colors">
      {/* Footer Ad Slot */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6">
        <AdSlot slot="footer" />
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* About / Brand column */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-sm">
                KP
              </div>
              <span className="font-bold text-slate-900 dark:text-white text-lg">
                Khon Phinil Blog
              </span>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md leading-relaxed">
              A personal blog exploring web development, coding, digital economy, and lessons learned
              from my studies and projects.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
                title="GitHub"
              >
                <Github className="w-4 h-4" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
                title="LinkedIn"
              >
                <Linkedin className="w-4 h-4" />
              </a>
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
                title="Twitter"
              >
                <Twitter className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-4">
              Explore
            </h4>
            <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link to="/" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  Home & Articles
                </Link>
              </li>
              <li>
                <Link to="/cv" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  Curriculum Vitae (CV)
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  About Khon Phinil
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  Get in Touch
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  Admin Console
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter Box */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-4">
              Stay Updated
            </h4>
            <p className="text-xs text-slate-600 dark:text-slate-400 mb-3">
              Get notified whenever I publish a new article or technical breakdown. No spam.
            </p>
            <form onSubmit={handleSubscribe} className="space-y-2">
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@email.com"
                  required
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-1.5 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-medium transition-colors disabled:opacity-50"
              >
                <span>{loading ? 'Subscribing...' : 'Subscribe to Newsletter'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
            {status === 'success' && (
              <div className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 mt-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Thank you! You are subscribed.</span>
              </div>
            )}
            {status === 'error' && (
              <div className="flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400 mt-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>Could not subscribe. Please try again.</span>
              </div>
            )}
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <div>
            © {new Date().getFullYear()} Khon Phinil. Powered by React, Supabase & Cloudflare.
          </div>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-[11px]">
              <span
                className={`w-2 h-2 rounded-full ${
                  isUsingSupabase ? 'bg-emerald-500 animate-pulse' : 'bg-blue-500'
                }`}
              />
              {isUsingSupabase ? 'Supabase Connected' : 'Local Preview Store Active'}
            </span>
            <button
              type="button"
              onClick={toggleDemoAdmin}
              className="text-[11px] underline hover:text-slate-900 dark:hover:text-white"
              title="Click to toggle admin permission for instant testing in preview"
            >
              {isAdmin ? 'Admin Mode (Active)' : 'Enable Admin Mode'}
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
