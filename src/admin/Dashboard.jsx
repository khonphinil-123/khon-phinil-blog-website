/**
 * Admin Dashboard Page
 * Overview metrics (posts, drafts, pending comments, active ads),
 * quick action buttons, and moderation tables.
 */
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  FileEdit,
  MessageSquare,
  Megaphone,
  Eye,
  Users,
  Mail,
  PlusCircle,
  CheckCircle,
  Trash2,
  ExternalLink,
  Clock,
  ArrowRight,
} from 'lucide-react';
import AdminLayout from './AdminLayout.jsx';
import {
  getAdminStats,
  getPosts,
  getAllComments,
  approveComment,
  deleteComment,
  updatePost,
} from '../lib/api.js';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [recentPosts, setRecentPosts] = useState([]);
  const [pendingComments, setPendingComments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  async function loadDashboardData() {
    setLoading(true);
    try {
      const [st, postData, comments] = await Promise.all([
        getAdminStats(),
        getPosts({ limit: 5, includeDrafts: true }),
        getAllComments(),
      ]);

      setStats(st);
      setRecentPosts(postData.posts || []);
      setPendingComments(comments.filter((c) => !c.is_approved));
    } catch (err) {
      console.error('Failed to load dashboard:', err);
    } finally {
      setLoading(false);
    }
  }

  const handleTogglePublish = async (post) => {
    const nextStatus = post.status === 'published' ? 'draft' : 'published';
    await updatePost(post.id, { status: nextStatus });
    loadDashboardData();
  };

  const handleApproveComment = async (id) => {
    await approveComment(id);
    loadDashboardData();
  };

  const handleDeleteComment = async (id) => {
    if (window.confirm('Delete this comment permanently?')) {
      await deleteComment(id);
      loadDashboardData();
    }
  };

  return (
    <AdminLayout>
      <div className="space-y-8">
        {/* Page Title & Quick Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Blog Dashboard
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Welcome back, Khon Phinil. Here is your blog's current status and activity.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/admin/posts/new"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Write Article</span>
            </Link>
            <Link
              to="/admin/ads"
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold hover:bg-slate-50"
            >
              <Megaphone className="w-4 h-4" />
              <span>Manage Ads</span>
            </Link>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-[11px] font-semibold uppercase">Published</span>
              <FileText className="w-4 h-4 text-emerald-500" />
            </div>
            <div className="text-2xl font-bold text-slate-900 dark:text-white">
              {stats?.publishedPosts || 0}
            </div>
            <p className="text-[10px] text-slate-400 mt-1">Live articles</p>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-[11px] font-semibold uppercase">Drafts</span>
              <FileEdit className="w-4 h-4 text-amber-500" />
            </div>
            <div className="text-2xl font-bold text-slate-900 dark:text-white">
              {stats?.draftPosts || 0}
            </div>
            <p className="text-[10px] text-slate-400 mt-1">Unpublished</p>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-[11px] font-semibold uppercase">Pending</span>
              <MessageSquare className="w-4 h-4 text-rose-500" />
            </div>
            <div className="text-2xl font-bold text-rose-600 dark:text-rose-400">
              {stats?.pendingComments || 0}
            </div>
            <p className="text-[10px] text-slate-400 mt-1">Waiting approval</p>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-[11px] font-semibold uppercase">Active Ads</span>
              <Megaphone className="w-4 h-4 text-blue-500" />
            </div>
            <div className="text-2xl font-bold text-slate-900 dark:text-white">
              {stats?.activeAds || 0}
            </div>
            <p className="text-[10px] text-slate-400 mt-1">Across all slots</p>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-[11px] font-semibold uppercase">Total Views</span>
              <Eye className="w-4 h-4 text-purple-500" />
            </div>
            <div className="text-2xl font-bold text-slate-900 dark:text-white">
              {stats?.totalViews?.toLocaleString() || 0}
            </div>
            <p className="text-[10px] text-slate-400 mt-1">Article impressions</p>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs">
            <div className="flex items-center justify-between text-slate-400 mb-2">
              <span className="text-[11px] font-semibold uppercase">Subscribers</span>
              <Users className="w-4 h-4 text-indigo-500" />
            </div>
            <div className="text-2xl font-bold text-slate-900 dark:text-white">
              {stats?.subscribersCount || 0}
            </div>
            <p className="text-[10px] text-slate-400 mt-1">Newsletter readers</p>
          </div>
        </div>

        {/* Pending Comments Alert Section */}
        {pendingComments.length > 0 && (
          <div className="bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-amber-900 dark:text-amber-200 text-sm flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-amber-600" />
                Comments Awaiting Moderation ({pendingComments.length})
              </h3>
              <Link
                to="/admin/comments"
                className="text-xs font-semibold text-amber-800 dark:text-amber-300 underline"
              >
                View all comments
              </Link>
            </div>

            <div className="space-y-2">
              {pendingComments.slice(0, 3).map((comm) => (
                <div
                  key={comm.id}
                  className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-amber-200/60 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 dark:text-white">
                        {comm.author_name}
                      </span>
                      <span className="text-slate-400">({comm.author_email})</span>
                      <span className="text-slate-400">• on "{comm.post?.title || 'Article'}"</span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300 italic">
                      "{comm.content}"
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleApproveComment(comm.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-600 text-white rounded-md text-[11px] font-semibold hover:bg-emerald-700"
                    >
                      <CheckCircle className="w-3 h-3" />
                      <span>Approve</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteComment(comm.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-rose-600 text-white rounded-md text-[11px] font-semibold hover:bg-rose-700"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Reject</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Recent Posts Table */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-base text-slate-900 dark:text-white">
              Recent Articles
            </h3>
            <Link
              to="/admin/posts"
              className="text-xs font-semibold text-blue-600 dark:text-blue-400 inline-flex items-center gap-1 hover:underline"
            >
              <span>Manage all ({stats?.totalPosts || 0})</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-semibold uppercase">
                  <th className="pb-3 pl-2">Title</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3">Views</th>
                  <th className="pb-3">Reading Time</th>
                  <th className="pb-3">Published Date</th>
                  <th className="pb-3 pr-2 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {recentPosts.map((post) => (
                  <tr key={post.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3 pl-2 font-medium text-slate-900 dark:text-white max-w-xs truncate">
                      <Link
                        to={`/admin/posts/edit/${post.id}`}
                        className="hover:text-blue-600 hover:underline"
                      >
                        {post.title}
                      </Link>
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
                    <td className="py-3 text-slate-600 dark:text-slate-400">{post.views || 0}</td>
                    <td className="py-3 text-slate-600 dark:text-slate-400">
                      {post.reading_time || 5} min
                    </td>
                    <td className="py-3 text-slate-500">
                      {new Date(post.published_at || post.created_at).toLocaleDateString()}
                    </td>
                    <td className="py-3 pr-2 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => handleTogglePublish(post)}
                        className="text-[11px] underline text-slate-500 hover:text-slate-900 dark:hover:text-white"
                      >
                        {post.status === 'published' ? 'Unpublish' : 'Publish'}
                      </button>
                      <Link
                        to={`/admin/posts/edit/${post.id}`}
                        className="text-[11px] font-semibold text-blue-600 hover:underline"
                      >
                        Edit
                      </Link>
                      {post.status === 'published' && (
                        <Link
                          to={`/post/${post.slug}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[11px] text-slate-400 hover:text-blue-600"
                        >
                          View &rarr;
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
