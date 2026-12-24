/**
 * Layout Component
 * Master layout for all public pages.
 * Handles top header ad, header, children, and footer.
 */
import React from 'react';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import AdSlot from './AdSlot.jsx';

export default function Layout({ children, showHeaderAd = true }) {
  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 transition-colors">
      <Header />

      {/* Top Header Ad Slot */}
      {showHeaderAd && (
        <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 pt-3">
          <AdSlot slot="header" />
        </div>
      )}

      {/* Main Page Content */}
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 py-8">
        {children}
      </main>

      <Footer />
    </div>
  );
}
