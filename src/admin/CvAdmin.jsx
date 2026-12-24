/**
 * CvAdmin Component
 * Manage CV sections and items dynamically.
 */
import React, { useEffect, useState } from 'react';
import {
  UserCheck,
  Plus,
  Trash2,
  Edit,
  Eye,
  EyeOff,
  Check,
  X,
  ExternalLink,
} from 'lucide-react';
import AdminLayout from './AdminLayout.jsx';
import {
  getCvData,
  createCvSection,
  updateCvSection,
  deleteCvSection,
  createCvItem,
  updateCvItem,
  deleteCvItem,
} from '../lib/api.js';

export default function CvAdmin() {
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);

  // New section form
  const [newSecTitle, setNewSecTitle] = useState('');
  const [newSecKey, setNewSecKey] = useState('');
  const [newSecIcon, setNewSecIcon] = useState('briefcase');

  // New item modal
  const [activeSecId, setActiveSecId] = useState(null);
  const [itemLabel, setItemLabel] = useState('');
  const [itemSubtitle, setItemSubtitle] = useState('');
  const [itemValue, setItemValue] = useState('');
  const [itemUrl, setItemUrl] = useState('');

  useEffect(() => {
    loadCv();
  }, []);

  async function loadCv() {
    setLoading(true);
    try {
      const data = await getCvData(true);
      setSections(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const handleCreateSection = async (e) => {
    e.preventDefault();
    if (!newSecTitle.trim() || !newSecKey.trim()) return;
    await createCvSection({
      title: newSecTitle.trim(),
      key: newSecKey.trim(),
      icon: newSecIcon,
      position: sections.length + 1,
      is_visible: true,
    });
    setNewSecTitle('');
    setNewSecKey('');
    loadCv();
  };

  const handleToggleVisible = async (sec) => {
    await updateCvSection(sec.id, { is_visible: !sec.is_visible });
    loadCv();
  };

  const handleDeleteSection = async (id, title) => {
    if (window.confirm(`Delete section "${title}" and all its rows?`)) {
      await deleteCvSection(id);
      loadCv();
    }
  };

  const handleCreateItem = async (e) => {
    e.preventDefault();
    if (!activeSecId || !itemLabel.trim()) return;
    await createCvItem({
      section_id: activeSecId,
      label: itemLabel.trim(),
      subtitle: itemSubtitle.trim() || null,
      value: itemValue.trim() || null,
      url: itemUrl.trim() || null,
      position: 1,
    });
    setActiveSecId(null);
    setItemLabel('');
    setItemSubtitle('');
    setItemValue('');
    setItemUrl('');
    loadCv();
  };

  const handleDeleteItem = async (itemId) => {
    if (window.confirm('Delete this CV row?')) {
      await deleteCvItem(itemId);
      loadCv();
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-8 max-w-4xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Curriculum Vitae (CV) Editor
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Add and edit sections (Work Experience, Skills, Education) and detail rows.
            </p>
          </div>
        </div>

        {/* Create Section Widget */}
        <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
          <h3 className="font-bold text-xs uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Plus className="w-3.5 h-3.5" />
            Add New CV Section
          </h3>
          <form onSubmit={handleCreateSection} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <input
                type="text"
                required
                value={newSecTitle}
                onChange={(e) => {
                  setNewSecTitle(e.target.value);
                  setNewSecKey(e.target.value.toLowerCase().replace(/[^a-z0-9]/g, ''));
                }}
                placeholder="Section Title (e.g. Certifications)"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <input
                type="text"
                required
                value={newSecKey}
                onChange={(e) => setNewSecKey(e.target.value)}
                placeholder="Unique key (e.g. certs)"
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white font-mono"
              />
            </div>
            <div className="flex gap-2">
              <select
                value={newSecIcon}
                onChange={(e) => setNewSecIcon(e.target.value)}
                className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
              >
                <option value="briefcase">Briefcase (Jobs)</option>
                <option value="code">Code (Skills)</option>
                <option value="graduation-cap">Graduation (Education)</option>
                <option value="folder-git-2">Folder (Projects)</option>
                <option value="globe">Globe (Languages)</option>
                <option value="user">User (Summary)</option>
              </select>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shrink-0"
              >
                Add
              </button>
            </div>
          </form>
        </div>

        {/* Existing CV Sections and Items */}
        <div className="space-y-6">
          {sections.map((section) => (
            <div
              key={section.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-xs space-y-4"
            >
              {/* Section Header */}
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-base text-slate-900 dark:text-white">
                    {section.title}
                  </h3>
                  <span className="text-[10px] font-mono text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
                    key: {section.key}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleVisible(section)}
                    className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-white"
                    title={section.is_visible ? 'Visible on CV page' : 'Hidden from CV page'}
                  >
                    {section.is_visible ? (
                      <Eye className="w-4 h-4 text-emerald-500" />
                    ) : (
                      <EyeOff className="w-4 h-4 text-slate-400" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveSecId(section.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 rounded-lg text-xs font-semibold hover:bg-blue-100"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Item</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteSection(section.id, section.title)}
                    className="p-1 text-rose-500 hover:text-rose-700"
                    title="Delete section"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Items List */}
              <div className="space-y-2">
                {section.items && section.items.length > 0 ? (
                  section.items.map((it) => (
                    <div
                      key={it.id}
                      className="p-3 bg-slate-50 dark:bg-slate-950/50 rounded-xl border border-slate-100 dark:border-slate-800 flex items-start justify-between gap-3 text-xs"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                          <span>{it.label}</span>
                          {it.subtitle && (
                            <span className="text-blue-600 dark:text-blue-400 font-normal">
                              ({it.subtitle})
                            </span>
                          )}
                        </div>
                        {it.value && (
                          <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                            {it.value}
                          </p>
                        )}
                        {it.url && (
                          <a
                            href={it.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 text-[11px] text-blue-600 dark:text-blue-400 hover:underline pt-0.5"
                          >
                            <span>Link: {it.url}</span>
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDeleteItem(it.id)}
                        className="p-1 text-rose-400 hover:text-rose-600 shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-400 italic">No items yet in this section.</p>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Modal: Add Row to Section */}
        {activeSecId && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
            <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
                <h3 className="font-bold text-base text-slate-900 dark:text-white">
                  Add Item to Section
                </h3>
                <button
                  type="button"
                  onClick={() => setActiveSecId(null)}
                  className="p-1 text-slate-400"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleCreateItem} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Item Title / Label *
                  </label>
                  <input
                    type="text"
                    required
                    value={itemLabel}
                    onChange={(e) => setItemLabel(e.target.value)}
                    placeholder="e.g. Digital Business Coursework or Web Project"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Subtitle (Institution, Course, or Date)
                  </label>
                  <input
                    type="text"
                    value={itemSubtitle}
                    onChange={(e) => setItemSubtitle(e.target.value)}
                    placeholder="e.g. National University of Management • Year 2"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Value / Detail Description
                  </label>
                  <textarea
                    rows={3}
                    value={itemValue}
                    onChange={(e) => setItemValue(e.target.value)}
                    placeholder="Describe duties, technologies, accomplishments or scope..."
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    External Link (Optional)
                  </label>
                  <input
                    type="url"
                    value={itemUrl}
                    onChange={(e) => setItemUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setActiveSecId(null)}
                    className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-lg"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold"
                  >
                    Save Row
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
