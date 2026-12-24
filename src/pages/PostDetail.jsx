/**
 * Post Detail Page
 * Renders full article with Markdown / HTML parsing via marked + DOMPurify,
 * view count incrementation, in-article and below-post ads, author bio,
 * and moderated comment submission form.
 */
import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import {
  Calendar,
  Clock,
  Eye,
  Share2,
  Bookmark,
  MessageSquare,
  CheckCircle2,
  AlertCircle,
  Send,
  User,
  ArrowLeft,
} from 'lucide-react';
import Layout from '../components/Layout.jsx';
import Sidebar from '../components/Sidebar.jsx';
import AdSlot from '../components/AdSlot.jsx';
import {
  getPostBySlug,
  incrementPostViews,
  getComments,
  createComment,
} from '../lib/api.js';

export default function PostDetail() {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [comments, setComments] = useState([]);
  const [commentName, setCommentName] = useState('');
  const [commentEmail, setCommentEmail] = useState('');
  const [commentContent, setCommentContent] = useState('');
  const [commentStatus, setCommentStatus] = useState(null); // 'submitted' | 'error' | null
  const [submittingComment, setSubmittingComment] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function loadPostData() {
      setLoading(true);
      try {
        const data = await getPostBySlug(slug);
        if (mounted && data) {
          setPost(data);
          // Increment views
          incrementPostViews(data.id);
          // Fetch approved comments
          const comms = await getComments(data.id);
          if (mounted) setComments(comms || []);
        }
      } catch (err) {
        console.error('Error fetching post:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    loadPostData();
    return () => {
      mounted = false;
    };
  }, [slug]);

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!commentName || !commentEmail || !commentContent || !post) return;
    setSubmittingComment(true);
    setCommentStatus(null);
    try {
      await createComment({
        postId: post.id,
        authorName: commentName,
        authorEmail: commentEmail,
        content: commentContent,
      });
      setCommentStatus('submitted');
      setCommentName('');
      setCommentEmail('');
      setCommentContent('');
    } catch (err) {
      console.error('Failed to submit comment:', err);
      setCommentStatus('error');
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="max-w-4xl mx-auto py-12 animate-pulse space-y-6">
          <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded-md w-3/4" />
          <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-md w-1/3" />
          <div className="h-72 bg-slate-200 dark:bg-slate-800 rounded-xl" />
          <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-md" />
          <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded-md w-5/6" />
        </div>
      </Layout>
    );
  }

  if (!post) {
    return (
      <Layout>
        <div className="text-center py-20">
          <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200">
            Article Not Found
          </h2>
          <p className="text-sm text-slate-500 mt-2 mb-6">
            The article you are looking for may have been moved or unpublished.
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>
        </div>
      </Layout>
    );
  }

  // Parse and sanitize content
  const renderCleanContent = () => {
    if (!post.content) return '';
    try {
      const rawHtml =
        post.content_format === 'html'
          ? post.content
          : marked.parse(post.content);

      // DOMPurify prevents XSS attacks
      return DOMPurify.sanitize(rawHtml);
    } catch (err) {
      console.error('Failed to parse markdown:', err);
      return DOMPurify.sanitize(post.content);
    }
  };

  return (
    <Layout>
      <div className="flex flex-col lg:flex-row gap-8 items-start">
        {/* Article Column */}
        <article className="flex-1 w-full max-w-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-10 shadow-xs">
          {/* Breadcrumb / Back Link */}
          <div className="mb-6 flex items-center justify-between">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-blue-600 dark:hover:text-blue-400"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Articles</span>
            </Link>
            {post.category && (
              <Link
                to={`/category/${post.category.slug}`}
                className="text-xs px-2.5 py-1 rounded-md bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-medium"
              >
                {post.category.name}
              </Link>
            )}
          </div>

          {/* Title */}
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight mb-4">
            {post.title}
          </h1>

          {/* Metadata bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 py-3 border-y border-slate-100 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 mb-6">
            <div className="flex flex-wrap items-center gap-3">
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" />
                {new Date(post.published_at || post.created_at).toLocaleDateString('en-US', {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                })}
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {post.reading_time || 5} min read
              </span>
              <span>•</span>
              <span className="flex items-center gap-1">
                <Eye className="w-3.5 h-3.5" />
                {post.views || 0} views
              </span>
            </div>

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 transition-colors"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>{copiedLink ? 'Link Copied!' : 'Share'}</span>
            </button>
          </div>

          {/* Cover image */}
          {post.cover_url && (
            <div className="mb-8 rounded-xl overflow-hidden shadow-sm">
              <img
                src={post.cover_url}
                alt={post.title}
                className="w-full max-h-[420px] object-cover"
              />
            </div>
          )}

          {/* Excerpt Lead */}
          {post.excerpt && (
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 italic font-medium mb-8 pb-6 border-b border-slate-100 dark:border-slate-800">
              "{post.excerpt}"
            </p>
          )}

          {/* In-Article Advertisement Slot */}
          <AdSlot slot="in_article" />

          {/* Main Article Body (DOMPurified XSS Safe) */}
          <div
            className="prose-content text-slate-800 dark:text-slate-200"
            dangerouslySetInnerHTML={{ __html: renderCleanContent() }}
          />

          {/* Below-Post Advertisement Slot */}
          <AdSlot slot="below_post" />

          {/* Tags */}
          {post.tags && post.tags.length > 0 && (
            <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase text-slate-400 dark:text-slate-500 mr-2">
                Tags:
              </span>
              {post.tags.map((t) => (
                <Link
                  key={t.id}
                  to={`/tag/${t.slug}`}
                  className="text-xs px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-blue-950/40 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                >
                  #{t.name}
                </Link>
              ))}
            </div>
          )}

          {/* Author Box */}
          <div className="mt-10 p-6 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row items-center sm:items-start gap-4">
            <img
              src={
                post.author?.avatar_url ||
                '/assets/aistudio/photo_2026-11-05_20-38-34_14972f98.jpg'
              }
              alt="Khon Phinil"
              className="w-16 h-16 rounded-full object-cover object-top ring-2 ring-blue-500/20 border-2 border-white dark:border-slate-800 shadow-xs"
            />
            <div className="text-center sm:text-left">
              <span className="text-xs uppercase font-semibold text-blue-600 dark:text-blue-400">
                Author
              </span>
              <h4 className="text-base font-bold text-slate-900 dark:text-white">
                {post.author?.full_name || 'Khon Phinil'}
              </h4>
              <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {post.author?.bio ||
                  'Second-year Digital Economy student at National University of Management. Passionate about web development, coding, and digital business.'}
              </p>
              <div className="mt-3">
                <Link
                  to="/cv"
                  className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline"
                >
                  View Khon Phinil's CV & Studies &rarr;
                </Link>
              </div>
            </div>
          </div>

          {/* Comments Section */}
          <section className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2 mb-6">
              <MessageSquare className="w-5 h-5 text-blue-600 dark:text-blue-400" />
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">
                Comments ({comments.length})
              </h3>
            </div>

            {/* List of Approved Comments */}
            {comments.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400 italic mb-8">
                No comments yet. Be the first to share your perspective!
              </p>
            ) : (
              <div className="space-y-4 mb-8">
                {comments.map((comment) => (
                  <div
                    key={comment.id}
                    className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-7 h-7 rounded-full bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-300 flex items-center justify-center font-bold text-xs">
                          {comment.author_name.charAt(0).toUpperCase()}
                        </div>
                        <span className="font-semibold text-sm text-slate-900 dark:text-white">
                          {comment.author_name}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-400">
                        {new Date(comment.created_at).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed pl-9">
                      {comment.content}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* Comment Form */}
            <div className="bg-slate-50 dark:bg-slate-800/30 rounded-xl p-5 border border-slate-200 dark:border-slate-800">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white mb-1">
                Leave a Comment
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                Your email will remain private. Comments are reviewed before being published.
              </p>

              {commentStatus === 'submitted' && (
                <div className="mb-4 p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                  <span>
                    Thank you! Your comment has been submitted and will appear once approved by the admin.
                  </span>
                </div>
              )}

              {commentStatus === 'error' && (
                <div className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-xs text-red-800 dark:text-red-300 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                  <span>Failed to submit comment. Please check your fields and try again.</span>
                </div>
              )}

              <form onSubmit={handleCommentSubmit} className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Your Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={commentName}
                      onChange={(e) => setCommentName(e.target.value)}
                      placeholder="Jane Doe"
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={commentEmail}
                      onChange={(e) => setCommentEmail(e.target.value)}
                      placeholder="jane@example.com"
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                    Comment *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={commentContent}
                    onChange={(e) => setCommentContent(e.target.value)}
                    placeholder="Share your thoughts, questions, or feedback on this post..."
                    className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submittingComment}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-medium transition-colors disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{submittingComment ? 'Submitting...' : 'Post Comment'}</span>
                </button>
              </form>
            </div>
          </section>
        </article>

        {/* Right Sidebar */}
        <Sidebar activeCategory={post.category?.slug} />
      </div>
    </Layout>
  );
}
