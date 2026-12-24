/**
 * Khon Phinil Blog - Application Root
 * Configures React Router v6, AuthProvider, and route structure.
 */
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './lib/AuthContext.jsx';

// Public Pages
import Home from './pages/Home.jsx';
import PostDetail from './pages/PostDetail.jsx';
import CategoryPage from './pages/CategoryPage.jsx';
import TagPage from './pages/TagPage.jsx';
import SearchPage from './pages/SearchPage.jsx';
import CvPage from './pages/CvPage.jsx';
import AboutPage from './pages/AboutPage.jsx';
import ContactPage from './pages/ContactPage.jsx';

// Admin Pages
import Login from './admin/Login.jsx';
import RequireAdmin from './admin/RequireAdmin.jsx';
import Dashboard from './admin/Dashboard.jsx';
import PostsAdmin from './admin/PostsAdmin.jsx';
import PostEditor from './admin/PostEditor.jsx';
import CategoriesAdmin from './admin/CategoriesAdmin.jsx';
import CommentsAdmin from './admin/CommentsAdmin.jsx';
import AdsAdmin from './admin/AdsAdmin.jsx';
import MediaAdmin from './admin/MediaAdmin.jsx';
import CvAdmin from './admin/CvAdmin.jsx';
import MessagesAdmin from './admin/MessagesAdmin.jsx';
import SettingsAdmin from './admin/SettingsAdmin.jsx';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/post/:slug" element={<PostDetail />} />
          <Route path="/category/:slug" element={<CategoryPage />} />
          <Route path="/tag/:slug" element={<TagPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/cv" element={<CvPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />

          {/* Authentication */}
          <Route path="/login" element={<Login />} />

          {/* Admin Protected Routes */}
          <Route
            path="/admin"
            element={
              <RequireAdmin>
                <Dashboard />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/posts"
            element={
              <RequireAdmin>
                <PostsAdmin />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/posts/new"
            element={
              <RequireAdmin>
                <PostEditor />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/posts/edit/:id"
            element={
              <RequireAdmin>
                <PostEditor />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/categories"
            element={
              <RequireAdmin>
                <CategoriesAdmin />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/comments"
            element={
              <RequireAdmin>
                <CommentsAdmin />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/ads"
            element={
              <RequireAdmin>
                <AdsAdmin />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/media"
            element={
              <RequireAdmin>
                <MediaAdmin />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/cv"
            element={
              <RequireAdmin>
                <CvAdmin />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/messages"
            element={
              <RequireAdmin>
                <MessagesAdmin />
              </RequireAdmin>
            }
          />
          <Route
            path="/admin/settings"
            element={
              <RequireAdmin>
                <SettingsAdmin />
              </RequireAdmin>
            }
          />

          {/* Catch-all 404 */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
