/**
 * PostsAdmin Component
 * Lists all posts (published and drafts), filters by status,
 * allows quick status toggle and deletion.
 */
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  PlusCircle,
  Search,
  Filter,
  Eye,
  Clock,
  Edit,
  Trash2,
  ExternalLink,
  CheckCircle,
} from 'lucide-react';
import AdminLayout from './AdminLayout.jsx';
import { getPosts, updatePost, deletePost } from '../lib/api.js';

export default function PostsAdmin() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all' | 'published' | 'draft'
  const [search, setSearch] = useState('');

  useEffect(() => {
    loadPosts();
  }, []);

  async function loadPosts() {
    setLoading(true);
    try {
      const res = await getPosts({ includeDrafts: true, limit: 100 });
      setPosts(res.posts || []);
    } catch (err) {
      console.error('Failed to load posts:', err);
    } finally {
      setLoading(false);
    }
  }

  const handleTogglePublish = async (post) => {
    const nextStatus = post.status === 'published' ? 'draft' : 'published';
    await updatePost(post.id, { status: nextStatus });
    loadPosts();
  };

  const handleDelete = async (id, title) => {
    if (window.confirm(`Are you sure you want to permanently delete "${title}"?`)) {
      await deletePost(id);
      loadPosts();
    }
  };

  const filteredPosts = posts.filter((p) => {
    if (filter === 'published' && p.status !== 'published') return false;
    if (filter === 'draft' && p.status !== 'draft') return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      return (
        p.title.toLowerCase().includes(q) ||
        (p.excerpt && p.excerpt.toLowerCase().includes(q))
      );
    }
    return true;
  });

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Article Management
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Create, edit, publish and manage your technical writings.
            </p>
          </div>

          <Link
            to="/admin/posts/new"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Write New Article</span>
          </Link>
        </div>

        {/* Filter bar */}
        <div className="flex flex-col sm:flex-row gap-3 bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="relative flex-1">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by title..."
              className="w-full pl-9 pr-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                filter === 'all'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
              }`}
            >
              All ({posts.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter('published')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                filter === 'published'
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
              }`}
            >
              Published ({posts.filter((p) => p.status === 'published').length})
            </button>
            <button
              type="button"
              onClick={() => setFilter('draft')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                filter === 'draft'
                  ? 'bg-amber-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
              }`}
            >
              Drafts ({posts.filter((p) => p.status === 'draft').length})
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 text-slate-400 font-semibold uppercase">
                  <th className="py-3.5 pl-4">Title & Slug</th>
                  <th className="py-3.5">Category</th>
                  <th className="py-3.5">Status</th>
                  <th className="py-3.5">Views</th>
                  <th className="py-3.5">Reading Time</th>
                  <th className="py-3.5">Date</th>
                  <th className="py-3.5 pr-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="text-center py-10 text-slate-400">
                      Loading articles...
                    </td>
                  </tr>
                ) : filteredPosts.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-12 text-slate-400">
                      No matching articles found.
                    </td>
                  </tr>
                ) : (
                  filteredPosts.map((post) => (
                    <tr
                      key={post.id}
                      className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-3 pl-4 max-w-sm">
                        <Link
                          to={`/admin/posts/edit/${post.id}`}
                          className="font-bold text-slate-900 dark:text-white hover:text-blue-600 hover:underline block truncate"
                        >
                          {post.title}
                        </Link>
                        <span className="text-[10px] text-slate-400 font-mono">
                          /post/{post.slug}
                        </span>
                      </td>
                      <td className="py-3 text-slate-600 dark:text-slate-300">
                        {post.category?.name || 'Unassigned'}
                      </td>
                      <td className="py-3">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            post.status === 'published'
                              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                              : 'bg-amber-100 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300'
                          }`}
                        >
                          {post.status}
                        </span>
                      </td>
                      <td className="py-3 text-slate-600 dark:text-slate-400">
                        {post.views || 0}
                      </td>
                      <td className="py-3 text-slate-600 dark:text-slate-400">
                        {post.reading_time || 5}m
                      </td>
                      <td className="py-3 text-slate-400">
                        {new Date(post.published_at || post.created_at).toLocaleDateString()}
                      </td>
                      <td className="py-3 pr-4 text-right space-x-2">
                        <button
                          type="button"
                          onClick={() => handleTogglePublish(post)}
                          className="px-2 py-1 rounded-md text-[11px] font-medium bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300"
                        >
                          {post.status === 'published' ? 'Unpublish' : 'Publish'}
                        </button>
                        <Link
                          to={`/admin/posts/edit/${post.id}`}
                          className="p-1 text-blue-600 hover:text-blue-700 inline-block align-middle"
                          title="Edit"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </Link>
                        {post.status === 'published' && (
                          <Link
                            to={`/post/${post.slug}`}
                            target="_blank"
                            rel="noreferrer"
                            className="p-1 text-slate-400 hover:text-blue-600 inline-block align-middle"
                            title="View public"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Link>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDelete(post.id, post.title)}
                          className="p-1 text-rose-500 hover:text-rose-700 inline-block align-middle"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
