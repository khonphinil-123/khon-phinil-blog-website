/**
 * AdsAdmin Component
 * Full management of advertisements:
 * Slots: header, sidebar_top, sidebar_bottom, in_article, below_post, footer
 * Types: 'image' or 'script' (raw HTML/JS)
 * Tracking: Impressions & Clicks
 * Schedule: Starts At & Ends At
 */
import React, { useEffect, useState } from 'react';
import {
  Megaphone,
  PlusCircle,
  Eye,
  MousePointer,
  Trash2,
  Edit,
  Upload,
  CheckCircle2,
  X,
  Calendar,
} from 'lucide-react';
import AdminLayout from './AdminLayout.jsx';
import { getAllAds, createAd, updateAd, deleteAd, uploadFile } from '../lib/api.js';

const SLOTS = [
  { id: 'header', label: 'Header (Top Banner)' },
  { id: 'sidebar_top', label: 'Sidebar Top (300x250)' },
  { id: 'sidebar_bottom', label: 'Sidebar Bottom' },
  { id: 'in_article', label: 'In-Article (Mid Content)' },
  { id: 'below_post', label: 'Below Post' },
  { id: 'footer', label: 'Footer (Bottom Banner)' },
];

export default function AdsAdmin() {
  const [ads, setAds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSlot, setSelectedSlot] = useState('all');

  // Modal editor
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAdId, setEditingAdId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    slot: 'header',
    ad_type: 'image',
    image_url: '',
    link_url: '',
    script_code: '',
    width: '',
    height: '',
    position: 1,
    is_active: true,
    starts_at: '',
    ends_at: '',
  });
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    loadAds();
  }, []);

  async function loadAds() {
    setLoading(true);
    try {
      const data = await getAllAds();
      setAds(data || []);
    } catch (err) {
      console.error('Failed to load ads:', err);
    } finally {
      setLoading(false);
    }
  }

  const openNewAdModal = () => {
    setEditingAdId(null);
    setFormData({
      name: '',
      slot: 'header',
      ad_type: 'image',
      image_url: '',
      link_url: '',
      script_code: '',
      width: '728',
      height: '90',
      position: 1,
      is_active: true,
      starts_at: '',
      ends_at: '',
    });
    setIsModalOpen(true);
  };

  const openEditModal = (ad) => {
    setEditingAdId(ad.id);
    setFormData({
      name: ad.name || '',
      slot: ad.slot || 'header',
      ad_type: ad.ad_type || 'image',
      image_url: ad.image_url || '',
      link_url: ad.link_url || '',
      script_code: ad.script_code || '',
      width: ad.width || '',
      height: ad.height || '',
      position: ad.position || 1,
      is_active: Boolean(ad.is_active),
      starts_at: ad.starts_at ? ad.starts_at.slice(0, 10) : '',
      ends_at: ad.ends_at ? ad.ends_at.slice(0, 10) : '',
    });
    setIsModalOpen(true);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadFile(file);
      if (res?.public_url) {
        setFormData((prev) => ({ ...prev, image_url: res.public_url }));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      ...formData,
      width: formData.width ? parseInt(formData.width, 10) : null,
      height: formData.height ? parseInt(formData.height, 10) : null,
      position: parseInt(formData.position, 10) || 1,
      starts_at: formData.starts_at ? new Date(formData.starts_at).toISOString() : null,
      ends_at: formData.ends_at ? new Date(formData.ends_at).toISOString() : null,
    };

    if (editingAdId) {
      await updateAd(editingAdId, payload);
    } else {
      await createAd(payload);
    }
    setIsModalOpen(false);
    loadAds();
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Delete advertisement "${name}"?`)) {
      await deleteAd(id);
      loadAds();
    }
  };

  const handleToggleActive = async (ad) => {
    await updateAd(ad.id, { is_active: !ad.is_active });
    loadAds();
  };

  const filteredAds =
    selectedSlot === 'all' ? ads : ads.filter((a) => a.slot === selectedSlot);

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Advertisement Campaigns
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Configure image banners or Google AdSense script ads across all site slots.
            </p>
          </div>

          <button
            type="button"
            onClick={openNewAdModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Create New Ad</span>
          </button>
        </div>

        {/* Slot Filter Tabs */}
        <div className="flex flex-wrap gap-1.5 bg-white dark:bg-slate-900 p-2 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <button
            type="button"
            onClick={() => setSelectedSlot('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              selectedSlot === 'all'
                ? 'bg-blue-600 text-white'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            All Slots ({ads.length})
          </button>
          {SLOTS.map((s) => {
            const count = ads.filter((a) => a.slot === s.id).length;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setSelectedSlot(s.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  selectedSlot === s.id
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {s.label} ({count})
              </button>
            );
          })}
        </div>

        {/* Table of Ads */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 text-slate-400 font-semibold uppercase">
                  <th className="py-3.5 pl-4">Name & Slot</th>
                  <th className="py-3.5">Type</th>
                  <th className="py-3.5">Status</th>
                  <th className="py-3.5">Impressions</th>
                  <th className="py-3.5">Clicks</th>
                  <th className="py-3.5">CTR</th>
                  <th className="py-3.5 pr-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="text-center py-8 text-slate-400">
                      Loading ads...
                    </td>
                  </tr>
                ) : filteredAds.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-10 text-slate-400">
                      No advertisements in this slot.
                    </td>
                  </tr>
                ) : (
                  filteredAds.map((ad) => {
                    const ctr =
                      ad.impressions > 0
                        ? ((ad.clicks / ad.impressions) * 100).toFixed(1) + '%'
                        : '0.0%';

                    return (
                      <tr key={ad.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                        <td className="py-3.5 pl-4">
                          <p className="font-bold text-slate-900 dark:text-white">
                            {ad.name}
                          </p>
                          <span className="text-[10px] text-blue-600 dark:text-blue-400 font-mono">
                            slot: {ad.slot}
                          </span>
                        </td>
                        <td className="py-3.5">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                              ad.ad_type === 'image'
                                ? 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300'
                                : 'bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300'
                            }`}
                          >
                            {ad.ad_type}
                          </span>
                        </td>
                        <td className="py-3.5">
                          <button
                            type="button"
                            onClick={() => handleToggleActive(ad)}
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              ad.is_active
                                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60'
                                : 'bg-slate-200 text-slate-600 dark:bg-slate-800'
                            }`}
                          >
                            {ad.is_active ? 'Active' : 'Paused'}
                          </button>
                        </td>
                        <td className="py-3.5 text-slate-600 dark:text-slate-300">
                          {ad.impressions || 0}
                        </td>
                        <td className="py-3.5 text-slate-600 dark:text-slate-300">
                          {ad.clicks || 0}
                        </td>
                        <td className="py-3.5 text-slate-600 dark:text-slate-300 font-mono">
                          {ctr}
                        </td>
                        <td className="py-3.5 pr-4 text-right space-x-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(ad)}
                            className="p-1 text-blue-600 hover:text-blue-800"
                            title="Edit"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(ad.id, ad.name)}
                            className="p-1 text-rose-500 hover:text-rose-700"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Modal: Create / Edit Ad */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
            <div
              className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl p-6 space-y-4 max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
                <h3 className="font-bold text-base text-slate-900 dark:text-white">
                  {editingAdId ? 'Edit Advertisement' : 'Create Advertisement'}
                </h3>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="p-1 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleFormSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Ad Name / Label *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g., Cloudflare Workers Promo"
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Placement Slot
                    </label>
                    <select
                      value={formData.slot}
                      onChange={(e) => setFormData({ ...formData, slot: e.target.value })}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
                    >
                      {SLOTS.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Ad Type
                    </label>
                    <select
                      value={formData.ad_type}
                      onChange={(e) => setFormData({ ...formData, ad_type: e.target.value })}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
                    >
                      <option value="image">Image Banner (Clicks tracked)</option>
                      <option value="script">Raw HTML / JavaScript (Google AdSense)</option>
                    </select>
                  </div>
                </div>

                {formData.ad_type === 'image' ? (
                  <>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Banner Image URL (or upload to R2)
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="url"
                          value={formData.image_url}
                          onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                          placeholder="https://..."
                          className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
                        />
                        <label className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-blue-600 text-white text-xs font-semibold cursor-pointer hover:bg-blue-700 shrink-0">
                          <Upload className="w-3.5 h-3.5" />
                          <span>{uploading ? '...' : 'Upload'}</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageUpload}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Click Destination URL
                      </label>
                      <input
                        type="url"
                        value={formData.link_url}
                        onChange={(e) => setFormData({ ...formData, link_url: e.target.value })}
                        placeholder="https://example.com/promo"
                        className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
                      />
                    </div>
                  </>
                ) : (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Script / HTML Snippet (Google AdSense / Custom)
                    </label>
                    <textarea
                      rows={5}
                      value={formData.script_code}
                      onChange={(e) => setFormData({ ...formData, script_code: e.target.value })}
                      placeholder="<script async src='https://pagead2.googlesyndication.com/...'></script>"
                      className="w-full p-2.5 font-mono text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
                    />
                    <p className="text-[10px] text-slate-400 mt-1">
                      Scripts are safely appended via document.createElement('script') to run properly.
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Starts At (Optional)
                    </label>
                    <input
                      type="date"
                      value={formData.starts_at}
                      onChange={(e) => setFormData({ ...formData, starts_at: e.target.value })}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Ends At (Optional)
                    </label>
                    <input
                      type="date"
                      value={formData.ends_at}
                      onChange={(e) => setFormData({ ...formData, ends_at: e.target.value })}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <input
                    type="checkbox"
                    id="ad-is-active"
                    checked={formData.is_active}
                    onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                    className="rounded text-blue-600"
                  />
                  <label htmlFor="ad-is-active" className="text-xs font-semibold text-slate-700 dark:text-slate-300 cursor-pointer">
                    Enable advertisement immediately
                  </label>
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t border-slate-200 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-xs"
                  >
                    {editingAdId ? 'Update Ad' : 'Save Ad'}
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
