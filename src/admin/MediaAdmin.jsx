/**
 * MediaAdmin Component
 * Cloudflare R2 Media Storage Library:
 * Upload images and PDFs, copy public URLs, and manage files.
 */
import React, { useEffect, useState } from 'react';
import {
  Upload,
  Copy,
  Check,
  Trash2,
  FileText,
  Image as ImageIcon,
  CheckCircle2,
} from 'lucide-react';
import AdminLayout from './AdminLayout.jsx';
import { getMediaList, uploadFile, deleteMediaRecord } from '../lib/api.js';

export default function MediaAdmin() {
  const [mediaList, setMediaList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  useEffect(() => {
    loadMedia();
  }, []);

  async function loadMedia() {
    setLoading(true);
    try {
      const data = await getMediaList();
      setMediaList(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      await uploadFile(file);
      await loadMedia();
    } catch (err) {
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  const handleCopy = (url, id) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Delete media asset "${name}"?`)) {
      await deleteMediaRecord(id);
      loadMedia();
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Cloudflare R2 Media Library
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Store article covers, illustrations, and CV PDFs with fast edge CDN delivery.
            </p>
          </div>

          <label className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold cursor-pointer shadow-xs">
            <Upload className="w-4 h-4" />
            <span>{uploading ? 'Uploading to R2...' : 'Upload Media Asset'}</span>
            <input
              type="file"
              accept="image/*,application/pdf"
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
        </div>

        {/* Media Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {loading ? (
            <div className="col-span-full text-center py-12 text-slate-400 text-xs">
              Loading media library...
            </div>
          ) : mediaList.length === 0 ? (
            <div className="col-span-full bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 p-12 text-center">
              <ImageIcon className="w-10 h-10 text-slate-400 mx-auto mb-2" />
              <h3 className="font-bold text-sm text-slate-700 dark:text-slate-300">
                No media uploaded yet
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Upload images or CV documents using the button above.
              </p>
            </div>
          ) : (
            mediaList.map((item) => {
              const isPdf =
                item.mime_type?.includes('pdf') || item.file_name?.endsWith('.pdf');

              return (
                <div
                  key={item.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs flex flex-col justify-between group"
                >
                  <div className="h-36 bg-slate-100 dark:bg-slate-950 flex items-center justify-center overflow-hidden relative">
                    {isPdf ? (
                      <div className="flex flex-col items-center gap-1 text-slate-400">
                        <FileText className="w-10 h-10 text-red-500" />
                        <span className="text-[10px] font-mono">PDF Document</span>
                      </div>
                    ) : (
                      <img
                        src={item.public_url}
                        alt={item.alt_text || item.file_name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    )}
                  </div>

                  <div className="p-3 space-y-2">
                    <p className="text-xs font-bold text-slate-900 dark:text-white truncate" title={item.file_name}>
                      {item.file_name}
                    </p>
                    <div className="flex items-center justify-between text-[10px] text-slate-400">
                      <span>{(item.size_bytes / 1024).toFixed(0)} KB</span>
                      <span>{new Date(item.created_at).toLocaleDateString()}</span>
                    </div>

                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => handleCopy(item.public_url, item.id)}
                        className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 px-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-lg text-[11px] font-semibold text-slate-700 dark:text-slate-300 transition-colors"
                      >
                        {copiedId === item.id ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-600" />
                            <span className="text-emerald-600">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy URL</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(item.id, item.file_name)}
                        className="p-1.5 text-rose-500 hover:text-rose-700 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950"
                        title="Delete file"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
