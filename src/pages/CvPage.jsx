/**
 * CV Page
 * Renders Curriculum Vitae loaded dynamically from cv_sections + cv_items tables.
 */
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Download,
  Briefcase,
  GraduationCap,
  Code,
  FolderGit2,
  User,
  MapPin,
  Mail,
  Phone,
  Globe,
  ExternalLink,
  Edit,
  Printer,
} from 'lucide-react';
import Layout from '../components/Layout.jsx';
import { getCvData, getSiteSettings } from '../lib/api.js';
import { useAuth } from '../lib/AuthContext.jsx';

export default function CvPage() {
  const { isAdmin } = useAuth();
  const [sections, setSections] = useState([]);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function loadCv() {
      setLoading(true);
      try {
        const [cvData, sets] = await Promise.all([
          getCvData(false),
          getSiteSettings(),
        ]);
        if (mounted) {
          setSections(cvData || []);
          setSettings(sets || {});
        }
      } catch (err) {
        console.error('Failed to load CV:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    loadCv();
    return () => {
      mounted = false;
    };
  }, []);

  const getSectionIcon = (iconName) => {
    switch (iconName) {
      case 'briefcase':
        return <Briefcase className="w-5 h-5 text-blue-600 dark:text-blue-400" />;
      case 'code':
        return <Code className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />;
      case 'graduation-cap':
        return <GraduationCap className="w-5 h-5 text-purple-600 dark:text-purple-400" />;
      case 'folder-git-2':
        return <FolderGit2 className="w-5 h-5 text-amber-600 dark:text-amber-400" />;
      case 'globe':
        return <Globe className="w-5 h-5 text-sky-600 dark:text-sky-400" />;
      default:
        return <User className="w-5 h-5 text-slate-600 dark:text-slate-400" />;
    }
  };

  const profile = settings?.profile || {
    name: 'Khon Phinil',
    role: 'Second-Year Digital Economy Student',
    university: 'National University of Management',
    major: 'Digital Economy',
    year: 'Second-year student',
    location: 'Phnom Penh, Cambodia',
    email: 'pk3938600@gmail.com',
    phone: '+855 969787999',
    avatar_url: '/assets/aistudio/photo_2026-11-05_20-38-34_14972f98.jpg',
  };

  const cvPdfUrl = settings?.general?.cv_pdf_url;

  const handlePrint = () => {
    window.print();
  };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-8">
        {/* CV Actions Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 print:hidden">
          <div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-600" />
              Curriculum Vitae (CV)
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Data populated directly from cv_sections and cv_items database tables.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print CV</span>
            </button>

            {cvPdfUrl ? (
              <a
                href={cvPdfUrl}
                download
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-medium hover:bg-blue-700 shadow-xs"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download PDF</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-medium hover:bg-blue-700 shadow-xs"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Save as PDF</span>
              </button>
            )}

            {isAdmin && (
              <Link
                to="/admin/cv"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-medium hover:bg-emerald-700"
              >
                <Edit className="w-3.5 h-3.5" />
                <span>Edit CV</span>
              </Link>
            )}
          </div>
        </div>

        {/* Paper Document Container */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 sm:p-12 shadow-sm space-y-10">
          {/* Header Contact Info */}
          <div className="border-b border-slate-200 dark:border-slate-800 pb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {profile.name}
              </h2>
              <p className="text-base font-semibold text-blue-600 dark:text-blue-400 mt-1">
                {profile.role || 'Second-Year Digital Economy Student'}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                National University of Management • Digital Economy
              </p>
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400 mt-3">
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{profile.location || 'Phnom Penh, Cambodia'}</span>
                </span>
                <a
                  href={`mailto:${profile.email || 'pk3938600@gmail.com'}`}
                  className="flex items-center gap-1.5 text-blue-600 dark:text-blue-400 hover:underline hover:text-blue-700 transition-colors"
                >
                  <Mail className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                  <span>{profile.email || 'pk3938600@gmail.com'}</span>
                </a>
                <a
                  href={`tel:${(profile.phone || '+855969787999').replace(/[^0-9+]/g, '')}`}
                  className="flex items-center gap-1.5 text-blue-600 dark:text-blue-400 hover:underline hover:text-blue-700 transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                  <span>{profile.phone || '+855 969787999'}</span>
                </a>
              </div>
            </div>

            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden shadow-md shrink-0 border-4 border-white dark:border-slate-800 ring-4 ring-blue-500/20">
              <img
                src={
                  profile.avatar_url ||
                  '/assets/aistudio/photo_2026-11-05_20-38-34_14972f98.jpg'
                }
                alt={profile.name}
                className="w-full h-full object-cover object-top"
              />
            </div>
          </div>

          {/* Dynamic Sections */}
          {loading ? (
            <div className="space-y-8 animate-pulse">
              {[1, 2, 3].map((n) => (
                <div key={n} className="space-y-3">
                  <div className="h-6 bg-slate-200 dark:bg-slate-800 w-1/4 rounded" />
                  <div className="h-16 bg-slate-100 dark:bg-slate-800/60 rounded-xl" />
                </div>
              ))}
            </div>
          ) : (
            sections.map((section) => (
              <section key={section.id} className="space-y-4">
                <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100 dark:border-slate-800">
                  <div className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800">
                    {getSectionIcon(section.icon)}
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
                    {section.title}
                  </h3>
                </div>

                <div className="space-y-4 pl-2">
                  {section.items && section.items.length > 0 ? (
                    section.items.map((item) => (
                      <div
                        key={item.id}
                        className="p-4 rounded-xl bg-slate-50/70 dark:bg-slate-800/30 border border-slate-100 dark:border-slate-800/60 hover:border-slate-200 transition-colors"
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1.5">
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            {item.url ? (
                              <a
                                href={item.url}
                                target="_blank"
                                rel="noreferrer"
                                className="hover:text-blue-600 dark:hover:text-blue-400 inline-flex items-center gap-1.5 transition-colors"
                              >
                                <span>{item.label}</span>
                                <ExternalLink className="w-3.5 h-3.5 text-blue-500" />
                              </a>
                            ) : (
                              item.label
                            )}
                          </h4>
                          {item.subtitle && (
                            <span className="text-xs font-medium text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/40 px-2 py-0.5 rounded">
                              {item.subtitle}
                            </span>
                          )}
                        </div>
                        {item.value && (
                          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                            {item.value}
                          </p>
                        )}
                        {item.url && (
                          <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800/60">
                            <a
                              href={item.url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:underline"
                            >
                              <span>Project Website: {item.url}</span>
                              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                            </a>
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-slate-400 italic">No entries in this section yet.</p>
                  )}
                </div>
              </section>
            ))
          )}
        </div>
      </div>
    </Layout>
  );
}
