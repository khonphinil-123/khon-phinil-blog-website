/**
 * PostEditor Component
 * Full-featured post creation and editing suite:
 * - Markdown or HTML format with live preview
 * - Auto-slug generation from title
 * - Live reading time calculation
 * - R2 cover image uploader
 * - Category and tag selectors
 * - Publish / draft workflow
 */
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import {
  Save,
  ArrowLeft,
  Image as ImageIcon,
  Clock,
  Sparkles,
  Eye,
  FileCode,
  CheckCircle2,
  AlertCircle,
  Upload,
} from 'lucide-react';
import AdminLayout from './AdminLayout.jsx';
import {
  getPostById,
  createPost,
  updatePost,
  getCategories,
  getTags,
  uploadFile,
} from '../lib/api.js';

export default function PostEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const [categories, setCategories] = useState([]);
  const [tags, setTags] = useState([]);
  const [selectedTagIds, setSelectedTagIds] = useState([]);

  // Form states
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [autoSlug, setAutoSlug] = useState(true);
  const [categoryId, setCategoryId] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [contentFormat, setContentFormat] = useState('markdown'); // 'markdown' | 'html'
  const [coverUrl, setCoverUrl] = useState('');
  const [status, setStatus] = useState('draft'); // 'draft' | 'published'
  const [isFeatured, setIsFeatured] = useState(false);

  // Editor UI mode
  const [previewTab, setPreviewTab] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [toast, setToast] = useState(null);

  // Auto calculate reading time
  const readingTime = Math.max(
    1,
    Math.ceil(content.split(/\s+/).filter(Boolean).length / 200)
  );

  useEffect(() => {
    async function initEditor() {
      setLoading(true);
      try {
        const [cats, tgs] = await Promise.all([getCategories(), getTags()]);
        setCategories(cats || []);
        setTags(tgs || []);
        if (cats?.length > 0 && !categoryId) {
          setCategoryId(cats[0].id);
        }

        if (isEditing) {
          const post = await getPostById(id);
          if (post) {
            setTitle(post.title || '');
            setSlug(post.slug || '');
            setAutoSlug(false);
            setCategoryId(post.category_id || (cats[0] ? cats[0].id : ''));
            setExcerpt(post.excerpt || '');
            setContent(post.content || '');
            setContentFormat(post.content_format || 'markdown');
            setCoverUrl(post.cover_url || '');
            setStatus(post.status || 'draft');
            setIsFeatured(Boolean(post.is_featured));
            setSelectedTagIds(post.tag_ids || post.tags?.map((t) => t.id) || []);
          }
        }
      } catch (err) {
        console.error('Failed to initialize editor:', err);
      } finally {
        setLoading(false);
      }
    }
    initEditor();
  }, [id, isEditing]);

  const handleTitleChange = (e) => {
    const val = e.target.value;
    setTitle(val);
    if (autoSlug) {
      const generated = val
        .toLowerCase()
        .replace(/[^a-z0-9\s-]/g, '')
        .trim()
        .replace(/\s+/g, '-');
      setSlug(generated);
    }
  };

  const handleTagToggle = (tagId) => {
    setSelectedTagIds((prev) =>
      prev.includes(tagId) ? prev.filter((x) => x !== tagId) : [...prev, tagId]
    );
  };

  const handleCoverUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const result = await uploadFile(file);
      if (result?.public_url) {
        setCoverUrl(result.public_url);
        setToast({ type: 'success', text: 'Cover image uploaded successfully!' });
      }
    } catch (err) {
      console.error('Upload error:', err);
      setToast({ type: 'error', text: 'Failed to upload cover image.' });
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!title.trim() || !slug.trim()) {
      setToast({ type: 'error', text: 'Title and slug are required.' });
      return;
    }

    setSaving(true);
    setToast(null);

    const postPayload = {
      title: title.trim(),
      slug: slug.trim(),
      category_id: categoryId || null,
      excerpt: excerpt.trim(),
      content: content,
      content_format: contentFormat,
      cover_url: coverUrl.trim() || null,
      status,
      is_featured: isFeatured,
      reading_time: readingTime,
    };

    try {
      if (isEditing) {
        await updatePost(id, postPayload, selectedTagIds);
        setToast({ type: 'success', text: 'Article updated successfully!' });
      } else {
        const created = await createPost(postPayload, selectedTagIds);
        setToast({ type: 'success', text: 'Article created successfully!' });
        setTimeout(() => navigate(`/admin/posts/edit/${created.id}`), 700);
      }
    } catch (err) {
      console.error('Save error:', err);
      setToast({ type: 'error', text: 'Failed to save article.' });
    } finally {
      setSaving(false);
    }
  };

  const renderCleanPreview = () => {
    try {
      const rawHtml =
        contentFormat === 'html' ? content : marked.parse(content || '');
      return DOMPurify.sanitize(rawHtml);
    } catch (err) {
      return DOMPurify.sanitize(content || '');
    }
  };

  return (
    <AdminLayout>
      <form onSubmit={handleSave} className="space-y-6 max-w-5xl mx-auto">
        {/* Top actions bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <Link
              to="/admin/posts"
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-white"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                {isEditing ? 'Edit Technical Article' : 'Compose New Article'}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {isEditing ? `Editing slug: /post/${slug}` : 'Draft your engineering post'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPreviewTab(!previewTab)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                previewTab
                  ? 'bg-blue-50 dark:bg-blue-950/40 text-blue-600 border-blue-200 dark:border-blue-800'
                  : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              <Eye className="w-4 h-4" />
              <span>{previewTab ? 'Return to Editor' : 'Live Preview'}</span>
            </button>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving...' : status === 'published' ? 'Publish Article' : 'Save Draft'}</span>
            </button>
          </div>
        </div>

        {/* Toast alerts */}
        {toast && (
          <div
            className={`p-3 rounded-xl border text-xs flex items-center gap-2 ${
              toast.type === 'success'
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-300'
            }`}
          >
            {toast.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span>{toast.text}</span>
          </div>
        )}

        {/* Live Preview Mode or Editor Inputs */}
        {previewTab ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 shadow-xs space-y-6">
            <div className="border-b border-slate-100 dark:border-slate-800 pb-4">
              <span className="text-xs px-2.5 py-1 rounded bg-blue-50 dark:bg-blue-950 text-blue-600 font-semibold uppercase">
                Preview Mode
              </span>
              <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white mt-2">
                {title || 'Untitled Article'}
              </h2>
              {coverUrl && (
                <img
                  src={coverUrl}
                  alt="Cover"
                  className="w-full max-h-72 object-cover rounded-xl mt-4"
                />
              )}
              {excerpt && (
                <p className="mt-3 text-sm italic text-slate-500">{excerpt}</p>
              )}
            </div>

            <div
              className="prose-content text-slate-800 dark:text-slate-200"
              dangerouslySetInnerHTML={{ __html: renderCleanPreview() }}
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 2 columns: Main writing area */}
            <div className="lg:col-span-2 space-y-4">
              {/* Title Input */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Article Title *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={handleTitleChange}
                  placeholder="e.g., Solving Database Connection Pooling Limits in Serverless"
                  className="w-full px-3.5 py-2.5 text-base font-bold rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Slug Input */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    URL Slug *
                  </label>
                  <label className="text-[11px] text-slate-500 flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={autoSlug}
                      onChange={(e) => setAutoSlug(e.target.checked)}
                      className="rounded text-blue-600"
                    />
                    <span>Auto-generate from title</span>
                  </label>
                </div>
                <div className="flex items-center">
                  <span className="text-xs text-slate-400 bg-slate-100 dark:bg-slate-800 px-3 py-2 rounded-l-lg border border-r-0 border-slate-300 dark:border-slate-700">
                    /post/
                  </span>
                  <input
                    type="text"
                    required
                    value={slug}
                    onChange={(e) => {
                      setAutoSlug(false);
                      setSlug(e.target.value);
                    }}
                    placeholder="my-article-slug"
                    className="flex-1 px-3 py-2 text-xs font-mono rounded-r-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Excerpt */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Summary / Excerpt
                </label>
                <textarea
                  rows={2}
                  value={excerpt}
                  onChange={(e) => setExcerpt(e.target.value)}
                  placeholder="Short engaging summary shown in home feed and SEO cards..."
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Main Content Area */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Article Body Content
                  </label>
                  <div className="flex items-center gap-3 text-xs">
                    <span className="flex items-center gap-1 text-slate-500 text-[11px]">
                      <Clock className="w-3.5 h-3.5 text-blue-500" />
                      ~{readingTime} min read
                    </span>
                    <div className="flex rounded-md bg-slate-100 dark:bg-slate-800 p-0.5">
                      <button
                        type="button"
                        onClick={() => setContentFormat('markdown')}
                        className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                          contentFormat === 'markdown'
                            ? 'bg-blue-600 text-white'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        Markdown
                      </button>
                      <button
                        type="button"
                        onClick={() => setContentFormat('html')}
                        className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                          contentFormat === 'html'
                            ? 'bg-blue-600 text-white'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        HTML
                      </button>
                    </div>
                  </div>
                </div>

                <textarea
                  required
                  rows={18}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Write your technical markdown here (headers ##, code blocks ```javascript, quotes, lists)..."
                  className="w-full p-3 font-mono text-xs leading-relaxed rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            {/* Right column: Publishing meta & R2 Cover upload */}
            <div className="space-y-4">
              {/* Publication Settings */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs space-y-4">
                <h3 className="font-bold text-xs uppercase tracking-wider text-slate-400">
                  Publishing
                </h3>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
                  >
                    <option value="draft">Draft (Hidden from public)</option>
                    <option value="published">Published (Live on site)</option>
                  </select>
                </div>

                <div className="pt-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isFeatured}
                      onChange={(e) => setIsFeatured(e.target.checked)}
                      className="rounded text-blue-600"
                    />
                    <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                      Feature on Home Header
                    </span>
                  </label>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Category
                  </label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Cover Image & Cloudflare R2 Upload */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs space-y-3">
                <h3 className="font-bold text-xs uppercase tracking-wider text-slate-400">
                  Cover Image (Cloudflare R2)
                </h3>

                {coverUrl ? (
                  <div className="relative rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700 group">
                    <img
                      src={coverUrl}
                      alt="Cover"
                      className="w-full h-32 object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => setCoverUrl('')}
                      className="absolute top-2 right-2 px-2 py-1 bg-black/70 text-white rounded text-[10px] font-semibold opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="border border-dashed border-slate-300 dark:border-slate-700 rounded-lg p-4 text-center">
                    <ImageIcon className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                    <p className="text-[11px] text-slate-500 mb-3">
                      Upload banner image or paste public URL
                    </p>
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold cursor-pointer hover:bg-blue-700 shadow-xs">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{uploadingImage ? 'Uploading to R2...' : 'Upload Image'}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleCoverUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-medium text-slate-500 mb-1">
                    Or Image URL:
                  </label>
                  <input
                    type="url"
                    value={coverUrl}
                    onChange={(e) => setCoverUrl(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              {/* Tags Selector */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-xs space-y-3">
                <h3 className="font-bold text-xs uppercase tracking-wider text-slate-400">
                  Tags
                </h3>
                <div className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto">
                  {tags.map((tag) => {
                    const isSelected = selectedTagIds.includes(tag.id);
                    return (
                      <button
                        type="button"
                        key={tag.id}
                        onClick={() => handleTagToggle(tag.id)}
                        className={`text-xs px-2.5 py-1 rounded-md transition-colors ${
                          isSelected
                            ? 'bg-blue-600 text-white font-medium shadow-xs'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200'
                        }`}
                      >
                        #{tag.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </form>
    </AdminLayout>
  );
}
