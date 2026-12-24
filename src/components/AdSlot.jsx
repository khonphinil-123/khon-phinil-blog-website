/**
 * AdSlot Component
 * Renders advertisement by slot name ('header', 'sidebar_top', 'sidebar_bottom', 'in_article', 'below_post', 'footer').
 * Supports:
 * - 'image': clickable <img> with impression & click tracking
 * - 'script': executes raw HTML and creates actual <script> elements via document.createElement('script')
 */
import React, { useEffect, useState, useRef } from 'react';
import { getAdsBySlot, recordAdImpression, recordAdClick } from '../lib/api.js';

export default function AdSlot({ slot, className = '' }) {
  const [ads, setAds] = useState([]);
  const [loading, setLoading] = useState(true);
  const scriptContainerRef = useRef(null);

  useEffect(() => {
    let isMounted = true;
    async function fetchAds() {
      try {
        const data = await getAdsBySlot(slot);
        if (isMounted) {
          setAds(data || []);
          if (data && data.length > 0) {
            // Record impression for each active ad shown
            data.forEach((ad) => recordAdImpression(ad.id));
          }
        }
      } catch (err) {
        console.error(`Failed to load ads for slot ${slot}:`, err);
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    fetchAds();
    return () => {
      isMounted = false;
    };
  }, [slot]);

  // Execute scripts if ad_type === 'script'
  useEffect(() => {
    if (!scriptContainerRef.current) return;
    const container = scriptContainerRef.current;

    // For any script ad, carefully parse and run scripts via document.createElement('script')
    ads.forEach((ad) => {
      if (ad.ad_type === 'script' && ad.script_code) {
        // Clear previous children
        const slotEl = container.querySelector(`[data-ad-id="${ad.id}"]`);
        if (!slotEl) return;
        slotEl.innerHTML = '';

        // Temporary parser
        const temp = document.createElement('div');
        temp.innerHTML = ad.script_code;

        // Move non-script elements
        const nodes = Array.from(temp.childNodes);
        nodes.forEach((node) => {
          if (node.tagName === 'SCRIPT') {
            const script = document.createElement('script');
            Array.from(node.attributes).forEach((attr) => {
              script.setAttribute(attr.name, attr.value);
            });
            script.text = node.innerHTML;
            slotEl.appendChild(script);
          } else {
            slotEl.appendChild(node.cloneNode(true));
          }
        });
      }
    });
  }, [ads]);

  if (loading || !ads || ads.length === 0) return null;

  return (
    <div
      ref={scriptContainerRef}
      className={`ad-slot my-4 overflow-hidden rounded-lg ${className}`}
      data-slot={slot}
    >
      <div className="text-[10px] uppercase font-semibold text-slate-400 dark:text-slate-500 tracking-wider mb-1 text-center">
        Advertisement
      </div>
      {ads.map((ad) => (
        <div key={ad.id} className="ad-item flex justify-center items-center my-2">
          {ad.ad_type === 'image' && ad.image_url ? (
            <a
              href={ad.link_url || '#'}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => recordAdClick(ad.id)}
              className="inline-block transition-transform hover:scale-[1.01] duration-150"
            >
              <img
                src={ad.image_url}
                alt={ad.name || 'Advertisement'}
                style={{
                  maxWidth: '100%',
                  width: ad.width ? `${ad.width}px` : 'auto',
                  maxHeight: ad.height ? `${ad.height}px` : 'auto',
                }}
                className="rounded-md object-cover shadow-sm border border-slate-200 dark:border-slate-800"
              />
            </a>
          ) : (
            <div data-ad-id={ad.id} className="w-full text-center">
              {/* Script HTML content gets mounted here via useEffect */}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
