/**
 * About Page
 * Biography, engineering philosophy, and background of Khon Phinil.
 */
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Code,
  Cpu,
  Layers,
  Sparkles,
  ArrowRight,
  Github,
  Linkedin,
  Mail,
  Phone,
  MapPin,
} from 'lucide-react';
import Layout from '../components/Layout.jsx';
import { getSiteSettings } from '../lib/api.js';

export default function AboutPage() {
  const [settings, setSettings] = useState(null);

  useEffect(() => {
    getSiteSettings().then(setSettings);
  }, []);

  const profile = settings?.profile || {
    name: 'Khon Phinil',
    role: 'Second-Year Digital Economy Student',
    university: 'National University of Management',
    major: 'Digital Economy',
    year: 'Second-year student',
    location: 'Phnom Penh, Cambodia',
    email: 'pk3938600@gmail.com',
    phone: '+855 969787999',
    bio: 'Second-year Digital Economy student at the National University of Management in Phnom Penh. Passionate about web development, coding, digital business, and exploring modern technology solutions.',
    avatar_url: '/assets/aistudio/photo_2026-11-05_20-38-34_14972f98.jpg',
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-12">
        {/* Intro Hero */}
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-8 bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 rounded-3xl p-8 sm:p-12">
          <div className="shrink-0">
            <img
              src={profile.avatar_url || '/assets/aistudio/photo_2026-11-05_20-38-34_14972f98.jpg'}
              alt={profile.name}
              className="w-36 h-36 sm:w-44 sm:h-44 md:w-48 md:h-48 rounded-full object-cover object-top shadow-xl ring-4 ring-blue-500/25 border-4 border-white dark:border-slate-900"
            />
          </div>
          <div className="space-y-4 text-center sm:text-left flex-1">
            <span className="text-xs uppercase font-semibold tracking-wider text-blue-600 dark:text-blue-400">
              About the Author
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {profile.name}
            </h1>
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              {profile.role} • {profile.location}
            </p>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              {profile.bio}
            </p>

            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs pt-1">
              <a
                href={`mailto:${profile.email || 'pk3938600@gmail.com'}`}
                className="inline-flex items-center gap-1.5 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:underline font-medium"
              >
                <Mail className="w-3.5 h-3.5 shrink-0" />
                <span>{profile.email || 'pk3938600@gmail.com'}</span>
              </a>
              <a
                href={`tel:${(profile.phone || '+855969787999').replace(/[^0-9+]/g, '')}`}
                className="inline-flex items-center gap-1.5 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:underline font-medium"
              >
                <Phone className="w-3.5 h-3.5 shrink-0" />
                <span>{profile.phone || '+855 969787999'}</span>
              </a>
            </div>

            <div className="flex items-center justify-center sm:justify-start gap-3 pt-2">
              <Link
                to="/contact"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs"
              >
                <Mail className="w-3.5 h-3.5" />
                <span>Contact Page</span>
              </Link>
              <Link
                to="/cv"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-xl text-xs font-semibold"
              >
                <span>Read Full CV</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Why this blog exists */}
        <section className="space-y-4">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
            Why I Write This Blog
          </h2>
          <div className="text-sm text-slate-600 dark:text-slate-300 space-y-4 leading-relaxed">
            <p>
              As a second-year Digital Economy student at the National University of Management, I believe
              that understanding both the economic dynamics of digital platforms and the technical foundations
              of web development gives me a unique and comprehensive perspective.
            </p>
            <p>
              I created <b>Khon Phinil Blog</b> as a personal platform to document what I learn about web
              development, programming, and real problems encountered during my studies. Here, I write notes,
              break down coding challenges, and share insights about digital technologies and digital commerce.
            </p>
          </div>
        </section>

        {/* Core Principles */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-4">
              <Cpu className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base mb-2">
              Pragmatic Engineering
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Software is built for humans and businesses. Code simplicity and reliability always beat
              unnecessary architectural complexity.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-4">
              <Layers className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base mb-2">
              Performance by Default
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              From sub-10ms edge compute to index-backed Row Level Security, speed and user experience
              are first-class design criteria.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-4">
              <Code className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white text-base mb-2">
              Continuous Knowledge Sharing
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Writing down architectural decisions clarifies thought processes and empowers the wider
              developer community to ship faster.
            </p>
          </div>
        </section>
      </div>
    </Layout>
  );
}
