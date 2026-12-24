/**
 * Category Page
 * Shows list of posts filtered by category.
 */
import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Folder, Calendar, Clock, Eye, ArrowRight, ArrowLeft } from 'lucide-react';
import Layout from '../components/Layout.jsx';
import Sidebar from '../components/Sidebar.jsx';
import { getPosts, getCategories } from '../lib/api.js';

export default function CategoryPage() {
  const { slug } = useParams();
  const [posts, setPosts] = useState([]);
  const [category, setCategory] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function loadData() {
      setLoading(true);
      try {
        const [cats, postData] = await Promise.all([
          getCategories(),
          getPosts({ categorySlug: slug, limit: 12 }),
        ]);

        if (mounted) {
          const currentCat = cats.find((c) => c.slug === slug);
          setCategory(currentCat || { name: slug, description: '' });
          setPosts(postData.posts || []);
        }
      } catch (err) {
        console.error('Failed to load category posts:', err);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    loadData();
    return () => {
      mounted = false;
    };
  }, [slug]);

  return (
    <Layout>
      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <div className="flex-1 w-full space-y-6">
          {/* Header Banner */}
          <div className="bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-blue-600 mb-4"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to all categories</span>
            </Link>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                <Folder className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                  {category?.name}
                </h1>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
                  {category?.description || `Articles filed under ${category?.name}`}
                </p>
              </div>
            </div>
          </div>

          {/* Posts List */}
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((n) => (
                <div key={n} className="animate-pulse bg-slate-100 dark:bg-slate-800 h-36 rounded-xl" />
              ))}
            </div>
          ) : posts.length === 0 ? (
            <div className="text-center py-12 bg-white dark:bg-slate-900 rounded-xl border border-dashed border-slate-300 dark:border-slate-700">
              <p className="text-sm text-slate-500">No articles found in this category.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {posts.map((post) => (
                <article
                  key={post.id}
                  className="group bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 hover:shadow-md transition-all flex flex-col sm:flex-row gap-4"
                >
                  {post.cover_url && (
                    <Link
                      to={`/post/${post.slug}`}
                      className="sm:w-44 h-28 rounded-lg overflow-hidden shrink-0 block"
                    >
                      <img
                        src={post.cover_url}
                        alt={post.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    </Link>
                  )}
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-slate-400 mb-1.5">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(post.published_at || post.created_at).toLocaleDateString()}
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {post.reading_time || 5}m
                        </span>
                      </div>
                      <Link to={`/post/${post.slug}`}>
                        <h3 className="font-bold text-base sm:text-lg text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors">
                          {post.title}
                        </h3>
                      </Link>
                      <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-1">
                        {post.excerpt}
                      </p>
                    </div>
                    <div className="mt-3 flex justify-end">
                      <Link
                        to={`/post/${post.slug}`}
                        className="text-xs font-semibold text-blue-600 dark:text-blue-400 inline-flex items-center gap-1"
                      >
                        Read more &rarr;
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        <Sidebar activeCategory={slug} />
      </div>
    </Layout>
  );
}
