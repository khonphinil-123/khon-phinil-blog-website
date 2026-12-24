/**
 * Home Page
 * Shows hero banner, featured post, latest articles with pagination,
 * and sidebar.
 */
import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Calendar,
  Clock,
  Eye,
  ArrowRight,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Bookmark,
} from 'lucide-react';
import Layout from '../components/Layout.jsx';
import Sidebar from '../components/Sidebar.jsx';
import { getPosts, getCategories } from '../lib/api.js';

export default function Home() {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = parseInt(searchParams.get('page') || '1', 10);

  const [posts, setPosts] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    let mounted = true;
    async function fetchHomePosts() {
      setLoading(true);
      try {
        const [postData, catData] = await Promise.all([
          getPosts({ page, limit: 5 }),
          getCategories(),
        ]);
        if (mounted) {
          setPosts(postData.posts || []);
          setTotal(postData.total || 0);
          setTotalPages(postData.totalPages || 1);
          setCategories(catData || []);
        }
      } catch (err) {
        console.error('Failed to load posts:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    fetchHomePosts();
    return () => {
      mounted = false;
    };
  }, [page]);

  const featuredPost = posts.find((p) => p.is_featured) || posts[0];
  const regularPosts = featuredPost
    ? posts.filter((p) => p.id !== featuredPost.id)
    : posts;

  const handlePageChange = (newPage) => {
    setSearchParams({ page: newPage.toString() });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getCategoryName = (catId) => {
    const cat = categories.find((c) => c.id === catId);
    return cat ? cat.name : 'Engineering';
  };

  return (
    <Layout>
      {/* Hero Welcome Banner */}
      <section className="mb-12 py-10 px-6 sm:px-10 rounded-2xl bg-linear-to-br from-blue-600 via-indigo-700 to-slate-900 text-white shadow-xl relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]" />
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="max-w-2xl text-center md:text-left order-2 md:order-1">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 backdrop-blur-xs text-xs font-medium mb-4 border border-white/20">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Digital Economy Student • Web Development & Tech Notes</span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
              Hi, I’m Khon Phinil.
            </h1>
            <p className="mt-4 text-base sm:text-lg text-blue-100 font-normal leading-relaxed">
              I am a second-year Digital Economy student at the National University of Management. I write articles
              about web development, coding, and real problems from my work and studies.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center md:justify-start gap-3">
              <a
                href="#articles"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-blue-700 font-semibold text-sm hover:bg-blue-50 transition-colors shadow-sm"
              >
                <span>Explore Articles</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <Link
                to="/cv"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm backdrop-blur-xs transition-colors border border-white/20"
              >
                <span>View Curriculum Vitae (CV)</span>
              </Link>
            </div>
          </div>

          <div className="shrink-0 order-1 md:order-2">
            <div className="w-32 h-32 sm:w-40 sm:h-40 lg:w-48 lg:h-48 rounded-full overflow-hidden border-4 border-white/40 shadow-2xl ring-8 ring-white/15">
              <img
                src="/assets/aistudio/photo_2026-11-05_20-38-34_14972f98.jpg"
                alt="Khon Phinil"
                className="w-full h-full object-cover object-top"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Main Grid: Articles + Sidebar */}
      <div id="articles" className="flex flex-col lg:flex-row gap-8 items-start">
        {/* Left Column: Post Feed */}
        <div className="flex-1 w-full space-y-8">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
            <div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                Latest Articles
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Articles on digital economy, fintech, digital skills, and web development
              </p>
            </div>
          </div>

          {loading ? (
            <div className="space-y-6">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="animate-pulse bg-slate-100 dark:bg-slate-800 rounded-xl h-48 p-6"
                />
              ))}
            </div>
          ) : posts.length === 0 ? (
            <div className="text-center py-16 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-dashed border-slate-300 dark:border-slate-700">
              <Bookmark className="w-10 h-10 text-slate-400 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-slate-700 dark:text-slate-300">
                No articles published yet
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Check back soon or create your first post in the Admin dashboard.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Featured Card if on page 1 */}
              {page === 1 && featuredPost && (
                <article className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all">
                  {featuredPost.cover_url && (
                    <Link to={`/post/${featuredPost.slug}`} className="block relative overflow-hidden h-64 sm:h-72">
                      <img
                        src={featuredPost.cover_url}
                        alt={featuredPost.title}
                        className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
                      />
                      <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-600 text-white text-xs font-semibold shadow-md">
                        <Sparkles className="w-3.5 h-3.5" />
                        Featured Story
                      </span>
                    </Link>
                  )}
                  <div className="p-6 sm:p-8">
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mb-3">
                      <span className="px-2.5 py-1 rounded-md bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 font-medium">
                        {featuredPost.category?.name || getCategoryName(featuredPost.category_id)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {new Date(featuredPost.published_at || featuredPost.created_at).toLocaleDateString(
                          'en-US',
                          { month: 'short', day: 'numeric', year: 'numeric' }
                        )}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {featuredPost.reading_time || 5} min read
                      </span>
                      <span className="flex items-center gap-1">
                        <Eye className="w-3.5 h-3.5" />
                        {featuredPost.views || 0} views
                      </span>
                    </div>

                    <Link to={`/post/${featuredPost.slug}`}>
                      <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                        {featuredPost.title}
                      </h3>
                    </Link>

                    <p className="mt-3 text-slate-600 dark:text-slate-300 text-sm sm:text-base line-clamp-3 leading-relaxed">
                      {featuredPost.excerpt}
                    </p>

                    <div className="mt-5 flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
                      <div className="flex flex-wrap gap-1.5">
                        {featuredPost.tags?.map((t) => (
                          <Link
                            key={t.id}
                            to={`/tag/${t.slug}`}
                            className="text-xs text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400"
                          >
                            #{t.name}
                          </Link>
                        ))}
                      </div>
                      <Link
                        to={`/post/${featuredPost.slug}`}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:gap-2 transition-all"
                      >
                        <span>Read More</span>
                        <ArrowRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </article>
              )}

              {/* Standard List */}
              {(page === 1 ? regularPosts : posts).map((post) => (
                <article
                  key={post.id}
                  className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden p-5 sm:p-6 shadow-xs hover:shadow-md transition-all flex flex-col sm:flex-row gap-5"
                >
                  {post.cover_url && (
                    <Link
                      to={`/post/${post.slug}`}
                      className="sm:w-52 h-40 shrink-0 rounded-lg overflow-hidden block bg-slate-100 dark:bg-slate-800"
                    >
                      <img
                        src={post.cover_url}
                        alt={post.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </Link>
                  )}
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mb-2">
                        <span className="font-medium text-blue-600 dark:text-blue-400">
                          {post.category?.name || getCategoryName(post.category_id)}
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {new Date(post.published_at || post.created_at).toLocaleDateString(
                            'en-US',
                            { month: 'short', day: 'numeric', year: 'numeric' }
                          )}
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {post.reading_time || 4} min
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Eye className="w-3.5 h-3.5" />
                          {post.views || 0}
                        </span>
                      </div>

                      <Link to={`/post/${post.slug}`}>
                        <h4 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                          {post.title}
                        </h4>
                      </Link>

                      <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                        {post.excerpt}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
                      <div className="flex flex-wrap gap-1.5">
                        {post.tags?.slice(0, 3).map((t) => (
                          <Link
                            key={t.id}
                            to={`/tag/${t.slug}`}
                            className="text-[11px] px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200"
                          >
                            #{t.name}
                          </Link>
                        ))}
                      </div>
                      <Link
                        to={`/post/${post.slug}`}
                        className="text-xs font-semibold text-blue-600 dark:text-blue-400 inline-flex items-center gap-1.5 group-hover:translate-x-1 transition-transform"
                      >
                        <span>Read More</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between pt-6 border-t border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onClick={() => handlePageChange(Math.max(1, page - 1))}
                disabled={page <= 1}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>

              <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                Page {page} of {totalPages}
              </span>

              <button
                type="button"
                onClick={() => handlePageChange(Math.min(totalPages, page + 1))}
                disabled={page >= totalPages}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Right Column: Sidebar */}
        <Sidebar />
      </div>
    </Layout>
  );
}
