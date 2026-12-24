/**
 * Search Page
 * Search articles by title and keywords.
 */
import React, { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, Calendar, Clock, ArrowRight } from 'lucide-react';
import Layout from '../components/Layout.jsx';
import Sidebar from '../components/Sidebar.jsx';
import { getPosts } from '../lib/api.js';

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [searchTerm, setSearchTerm] = useState(query);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setSearchTerm(query);
    async function executeSearch() {
      if (!query.trim()) {
        setPosts([]);
        return;
      }
      setLoading(true);
      try {
        const res = await getPosts({ search: query, limit: 20 });
        setPosts(res.posts || []);
      } catch (err) {
        console.error('Search error:', err);
      } finally {
        setLoading(false);
      }
    }
    executeSearch();
  }, [query]);

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      setSearchParams({ q: searchTerm.trim() });
    }
  };

  return (
    <Layout>
      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <div className="flex-1 w-full space-y-6">
          {/* Search Box Card */}
          <div className="bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white mb-4">
              Search Technical Articles
            </h1>
            <form onSubmit={handleFormSubmit} className="relative">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by keywords, framework, concept (e.g. Cloudflare, React, RLS)..."
                className="w-full pl-11 pr-24 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-blue-500 text-sm shadow-xs"
              />
              <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-3.5" />
              <button
                type="submit"
                className="absolute right-2 top-2 px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-xs"
              >
                Search
              </button>
            </form>

            {query && (
              <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
                Found <b>{posts.length}</b> result{posts.length === 1 ? '' : 's'} for "
                <span className="text-blue-600 dark:text-blue-400 font-medium">{query}</span>"
              </p>
            )}
          </div>

          {/* Results */}
          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((n) => (
                <div key={n} className="animate-pulse bg-slate-100 dark:bg-slate-800 h-32 rounded-xl" />
              ))}
            </div>
          ) : query && posts.length === 0 ? (
            <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-xl border border-dashed border-slate-300 dark:border-slate-700">
              <Search className="w-10 h-10 text-slate-400 mx-auto mb-2" />
              <h3 className="font-bold text-slate-700 dark:text-slate-300">
                No matching articles
              </h3>
              <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                Try searching with different keywords like <i>React</i>, <i>PostgreSQL</i>, <i>Edge</i>, or <i>Cloudflare</i>.
              </p>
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
                        <span className="font-medium text-blue-600 dark:text-blue-400">
                          {post.category?.name || 'General'}
                        </span>
                        <span>•</span>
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
                        <span>Read More</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        <Sidebar />
      </div>
    </Layout>
  );
}
