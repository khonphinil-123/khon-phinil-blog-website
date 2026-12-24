/**
 * Sidebar Component
 * Author profile card, category filter links, tag clouds, search input,
 * and ad slots (sidebar_top, sidebar_bottom).
 */
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Folder,
  Tag as TagIcon,
  Search,
  ExternalLink,
  MapPin,
  Briefcase,
  Github,
  Linkedin,
} from 'lucide-react';
import { getCategories, getTags, getPosts, getSiteSettings } from '../lib/api.js';
import AdSlot from './AdSlot.jsx';

export default function Sidebar({ activeCategory = null, activeTag = null }) {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [settings, setSettings] = useState(null);
  const [searchInput, setSearchInput] = useState('');

  useEffect(() => {
    let mounted = true;
    async function loadData() {
      try {
        const [cats, tgs, sets] = await Promise.all([
          getCategories(),
          getTags(),
          getSiteSettings(),
        ]);
        if (mounted) {
          setCategories(cats || []);
          setTags(tgs || []);
          setSettings(sets || {});
        }
      } catch (err) {
        console.error('Failed to load sidebar data:', err);
      }
    }
    loadData();
    return () => {
      mounted = false;
    };
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchInput.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchInput.trim())}`);
      setSearchInput('');
    }
  };

  const profile = settings?.profile || {
    name: 'Khon Phinil',
    role: 'Second-Year Digital Economy Student',
    university: 'National University of Management',
    location: 'Phnom Penh, Cambodia',
    bio: 'Second-year Digital Economy student at the National University of Management in Phnom Penh. Passionate about web development, coding, and digital business.',
    avatar_url: '/assets/aistudio/photo_2026-11-05_20-38-34_14972f98.jpg',
  };

  return (
    <aside className="w-full lg:w-80 space-y-6">
      {/* Search Widget */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-3">
          Search Articles
        </h3>
        <form onSubmit={handleSearchSubmit} className="relative">
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search keywords..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
          />
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
        </form>
      </div>

      {/* Author Profile Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs text-center">
        <div className="relative inline-block mb-3">
          <img
            src={
              profile.avatar_url ||
              '/assets/aistudio/photo_2026-11-05_20-38-34_14972f98.jpg'
            }
            alt={profile.name}
            className="w-20 h-20 rounded-full mx-auto object-cover object-top ring-3 ring-blue-500/20 border-2 border-white dark:border-slate-800 shadow-sm"
          />
          <span className="absolute bottom-1 right-1 w-4 h-4 bg-emerald-500 border-2 border-white dark:border-slate-900 rounded-full" />
        </div>
        <h3 className="font-bold text-base text-slate-900 dark:text-white">
          {profile.name}
        </h3>
        <div className="flex items-center justify-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mt-1 mb-3">
          <Briefcase className="w-3.5 h-3.5" />
          <span>{profile.role || 'Second-Year Digital Economy Student'}</span>
        </div>
        <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-3 mb-4 leading-relaxed">
          {profile.bio}
        </p>

        <div className="flex items-center justify-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <Link
            to="/cv"
            className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 hover:bg-blue-100 transition-colors"
          >
            <span>View CV</span>
            <ExternalLink className="w-3 h-3" />
          </Link>
          <Link
            to="/about"
            className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            About
          </Link>
          <Link
            to="/contact"
            className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
          >
            Contact
          </Link>
        </div>
      </div>

      {/* Ad: sidebar_top */}
      <AdSlot slot="sidebar_top" />

      {/* Categories Widget */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1.5">
            <Folder className="w-3.5 h-3.5" />
            Categories
          </h3>
          <span className="text-xs text-slate-400 font-mono">{categories.length}</span>
        </div>
        <ul className="space-y-1">
          {categories.map((cat) => {
            const isSelected = activeCategory === cat.slug;
            return (
              <li key={cat.id}>
                <Link
                  to={`/category/${cat.slug}`}
                  className={`flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${
                    isSelected
                      ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-medium'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <span className="truncate">{cat.name}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Tags Cloud */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1.5 mb-3">
          <TagIcon className="w-3.5 h-3.5" />
          Tags
        </h3>
        <div className="flex flex-wrap gap-1.5">
          {tags.map((tag) => {
            const isSelected = activeTag === tag.slug;
            return (
              <Link
                key={tag.id}
                to={`/tag/${tag.slug}`}
                className={`text-xs px-2.5 py-1 rounded-md transition-colors ${
                  isSelected
                    ? 'bg-blue-600 text-white font-medium'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                #{tag.name}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Ad: sidebar_bottom */}
      <AdSlot slot="sidebar_bottom" />
    </aside>
  );
}
