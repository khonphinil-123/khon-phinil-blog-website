/**
 * API Data Access Layer
 * All database operations MUST go through this file - components never call supabase directly.
 * Handles both live Supabase backend and seamless local-storage fallback for immediate preview.
 */
import { supabase, isSupabaseConfigured } from './supabase.js';
import {
  INITIAL_CATEGORIES,
  INITIAL_TAGS,
  INITIAL_POSTS,
  INITIAL_COMMENTS,
  INITIAL_ADS,
  INITIAL_CV_SECTIONS,
  INITIAL_CV_ITEMS,
  INITIAL_SETTINGS,
} from './initialData.js';

// Local storage key prefix
const STORAGE_PREFIX = 'khon_phinil_blog_';

function getStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (err) {
    console.error(`Error reading ${key} from storage:`, err);
    return fallback;
  }
}

function setStorage(key, val) {
  try {
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(val));
  } catch (err) {
    console.error(`Error saving ${key} to storage:`, err);
  }
}

// Initialize local stores if empty or outdated
export function initLocalDatabase() {
  // Check if existing stored posts contain the new Digital Economy, Fintech, and Digital Skills articles
  const existingPosts = getStorage('posts', null);
  const hasNewArticles = existingPosts && Array.isArray(existingPosts) && existingPosts.some(
    (p) => p.slug === 'how-the-digital-economy-is-changing-our-daily-lives'
  );
  if (!existingPosts || !hasNewArticles) {
    setStorage('posts', INITIAL_POSTS);
    setStorage('categories', INITIAL_CATEGORIES);
    setStorage('tags', INITIAL_TAGS);
  }

  if (!getStorage('comments', null)) setStorage('comments', INITIAL_COMMENTS);
  if (!getStorage('ads', null)) setStorage('ads', INITIAL_ADS);

  // Check if existing stored CV items contain old fake experience or lack updated items (HAANG, Wat Phnom High School, Languages)
  const existingCvItems = getStorage('cv_items', null);
  const existingCvSections = getStorage('cv_sections', null);
  const hasLanguagesSection = existingCvSections && Array.isArray(existingCvSections) && existingCvSections.some(
    (sec) => sec.key === 'languages' || sec.title?.toLowerCase().includes('language')
  );
  const hasFrenchItem = existingCvItems && Array.isArray(existingCvItems) && existingCvItems.some(
    (item) => item.label && item.label.includes('French')
  );

  const needsCvUpdate = !existingCvItems || !Array.isArray(existingCvItems) ||
    !hasLanguagesSection ||
    !hasFrenchItem ||
    !existingCvItems.some((item) => item.label && item.label.includes('HAANG')) ||
    !existingCvItems.some((item) => item.label && item.label.includes('Wat Phnom High School')) ||
    existingCvItems.some((item) => (item.subtitle && item.subtitle.includes('Apex Tech')) || (item.label && item.label.includes('Senior Full Stack')));

  if (needsCvUpdate) {
    setStorage('cv_sections', INITIAL_CV_SECTIONS);
    setStorage('cv_items', INITIAL_CV_ITEMS);
  }

  // Check if existing stored settings contain old fake engineer tagline, outdated contact, or placeholder avatar
  const existingSettings = getStorage('settings', null);
  const hasOldSettings = !existingSettings || (
    existingSettings.profile?.role?.includes('Senior') ||
    existingSettings.profile?.role?.includes('Full Stack') ||
    existingSettings.profile?.email !== 'pk3938600@gmail.com' ||
    existingSettings.profile?.phone !== '+855 969787999' ||
    !existingSettings.profile?.avatar_url ||
    existingSettings.profile?.avatar_url?.includes('unsplash')
  );
  if (hasOldSettings) {
    setStorage('settings', INITIAL_SETTINGS);
  }

  if (!getStorage('media', null)) setStorage('media', []);
  if (!getStorage('subscribers', null)) setStorage('subscribers', []);
  if (!getStorage('contact_messages', null)) setStorage('contact_messages', []);
}

initLocalDatabase();


/* ==============================================================================
   POSTS
============================================================================== */

export async function getPosts({
  categorySlug = null,
  tagSlug = null,
  search = '',
  page = 1,
  limit = 6,
  includeDrafts = false,
} = {}) {
  if (isSupabaseConfigured) {
    try {
      let query = supabase
        .from('posts')
        .select(`
          *,
          category:categories(id, name, slug),
          post_tags(tag:tags(id, name, slug))
        `, { count: 'exact' });

      if (!includeDrafts) {
        query = query.eq('status', 'published');
      }

      if (categorySlug) {
        const { data: cat } = await supabase
          .from('categories')
          .select('id')
          .eq('slug', categorySlug)
          .single();
        if (cat) query = query.eq('category_id', cat.id);
      }

      if (search && search.trim()) {
        query = query.ilike('title', `%${search.trim()}%`);
      }

      query = query
        .order('published_at', { ascending: false, nullsFirst: false })
        .range((page - 1) * limit, page * limit - 1);

      const { data, count, error } = await query;
      if (error) throw error;

      // Transform tags
      const posts = (data || []).map((p) => ({
        ...p,
        tags: p.post_tags?.map((pt) => pt.tag) || [],
      }));

      // Filter by tag if requested
      const filtered = tagSlug
        ? posts.filter((p) => p.tags.some((t) => t.slug === tagSlug))
        : posts;

      return {
        posts: filtered,
        total: count || filtered.length,
        page,
        totalPages: Math.ceil((count || filtered.length) / limit),
      };
    } catch (err) {
      console.warn('Supabase getPosts failed, using local fallback:', err);
    }
  }

  // Local fallback
  let allPosts = getStorage('posts', INITIAL_POSTS);
  const categories = getStorage('categories', INITIAL_CATEGORIES);

  if (!includeDrafts) {
    allPosts = allPosts.filter((p) => p.status === 'published');
  }

  if (categorySlug) {
    const cat = categories.find((c) => c.slug === categorySlug);
    if (cat) {
      allPosts = allPosts.filter((p) => p.category_id === cat.id);
    }
  }

  if (tagSlug) {
    allPosts = allPosts.filter((p) => p.tags?.some((t) => t.slug === tagSlug));
  }

  if (search && search.trim()) {
    const q = search.trim().toLowerCase();
    allPosts = allPosts.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        (p.excerpt && p.excerpt.toLowerCase().includes(q))
    );
  }

  // Sort newest published first
  allPosts.sort(
    (a, b) => new Date(b.published_at || b.created_at) - new Date(a.published_at || a.created_at)
  );

  const total = allPosts.length;
  const start = (page - 1) * limit;
  const paginated = allPosts.slice(start, start + limit);

  return {
    posts: paginated,
    total,
    page,
    totalPages: Math.ceil(total / limit) || 1,
  };
}

export async function getPostBySlug(slug) {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('posts')
        .select(`
          *,
          category:categories(id, name, slug),
          author:profiles(id, full_name, avatar_url, bio),
          post_tags(tag:tags(id, name, slug))
        `)
        .eq('slug', slug)
        .single();

      if (error) throw error;
      if (data) {
        return {
          ...data,
          tags: data.post_tags?.map((pt) => pt.tag) || [],
        };
      }
    } catch (err) {
      console.warn('Supabase getPostBySlug failed, using local fallback:', err);
    }
  }

  const posts = getStorage('posts', INITIAL_POSTS);
  const categories = getStorage('categories', INITIAL_CATEGORIES);
  const post = posts.find((p) => p.slug === slug);
  if (!post) return null;

  const category = categories.find((c) => c.id === post.category_id) || null;
  return {
    ...post,
    category,
    author: {
      id: 'usr-admin-khon',
      full_name: 'Khon Phinil',
      avatar_url: '/assets/aistudio/photo_2026-11-05_20-38-34_14972f98.jpg',
      bio: 'Second-year Digital Economy student at National University of Management. Passionate about web development, coding, and digital business.',
    },
  };
}

export async function getPostById(id) {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('posts')
        .select(`*, post_tags(tag_id)`)
        .eq('id', id)
        .single();
      if (error) throw error;
      return {
        ...data,
        tag_ids: data.post_tags?.map((pt) => pt.tag_id) || [],
      };
    } catch (err) {
      console.warn('Supabase getPostById error:', err);
    }
  }

  const posts = getStorage('posts', INITIAL_POSTS);
  const post = posts.find((p) => p.id === id);
  if (!post) return null;
  return {
    ...post,
    tag_ids: post.tags?.map((t) => t.id) || [],
  };
}

export async function createPost(postData, tagIds = []) {
  const calculatedReadingTime = Math.max(
    1,
    Math.ceil((postData.content || '').split(/\s+/).filter(Boolean).length / 200)
  );

  const newPost = {
    ...postData,
    reading_time: calculatedReadingTime,
    views: 0,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
    published_at: postData.status === 'published' ? new Date().toISOString() : null,
  };

  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('posts')
        .insert([newPost])
        .select()
        .single();
      if (error) throw error;

      if (tagIds && tagIds.length > 0) {
        const rows = tagIds.map((tag_id) => ({ post_id: data.id, tag_id }));
        await supabase.from('post_tags').insert(rows);
      }
      return data;
    } catch (err) {
      console.warn('Supabase createPost error, using local fallback:', err);
    }
  }

  const posts = getStorage('posts', INITIAL_POSTS);
  const tags = getStorage('tags', INITIAL_TAGS);
  const assignedTags = tags.filter((t) => tagIds.includes(t.id));

  const localRecord = {
    ...newPost,
    id: 'post-' + Date.now(),
    tags: assignedTags,
  };

  posts.unshift(localRecord);
  setStorage('posts', posts);
  return localRecord;
}

export async function updatePost(id, postData, tagIds = null) {
  const calculatedReadingTime = postData.content
    ? Math.max(1, Math.ceil(postData.content.split(/\s+/).filter(Boolean).length / 200))
    : undefined;

  const updates = {
    ...postData,
    updated_at: new Date().toISOString(),
  };
  if (calculatedReadingTime) updates.reading_time = calculatedReadingTime;
  if (postData.status === 'published' && !postData.published_at) {
    updates.published_at = new Date().toISOString();
  }

  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('posts')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;

      if (tagIds !== null) {
        await supabase.from('post_tags').delete().eq('post_id', id);
        if (tagIds.length > 0) {
          const rows = tagIds.map((tag_id) => ({ post_id: id, tag_id }));
          await supabase.from('post_tags').insert(rows);
        }
      }
      return data;
    } catch (err) {
      console.warn('Supabase updatePost error:', err);
    }
  }

  const posts = getStorage('posts', INITIAL_POSTS);
  const tags = getStorage('tags', INITIAL_TAGS);
  const idx = posts.findIndex((p) => p.id === id);
  if (idx !== -1) {
    const existing = posts[idx];
    const assignedTags = tagIds !== null
      ? tags.filter((t) => tagIds.includes(t.id))
      : existing.tags;

    posts[idx] = {
      ...existing,
      ...updates,
      tags: assignedTags,
    };
    setStorage('posts', posts);
    return posts[idx];
  }
  return null;
}

export async function deletePost(id) {
  if (isSupabaseConfigured) {
    try {
      const { error } = await supabase.from('posts').delete().eq('id', id);
      if (error) throw error;
      return true;
    } catch (err) {
      console.warn('Supabase deletePost error:', err);
    }
  }

  let posts = getStorage('posts', INITIAL_POSTS);
  posts = posts.filter((p) => p.id !== id);
  setStorage('posts', posts);
  return true;
}

export async function incrementPostViews(postId) {
  if (isSupabaseConfigured) {
    try {
      await supabase.rpc('increment_post_views', { p_post_id: postId });
      return;
    } catch (err) {
      console.warn('increment_post_views RPC error, updating locally:', err);
    }
  }

  const posts = getStorage('posts', INITIAL_POSTS);
  const post = posts.find((p) => p.id === postId);
  if (post) {
    post.views = (post.views || 0) + 1;
    setStorage('posts', posts);
  }
}

/* ==============================================================================
   CATEGORIES & TAGS
============================================================================== */

export async function getCategories() {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('name');
      if (error) throw error;
      return data || [];
    } catch (err) {
      console.warn('Supabase getCategories error:', err);
    }
  }
  return getStorage('categories', INITIAL_CATEGORIES);
}

export async function createCategory(catData) {
  const newCat = {
    ...catData,
    created_at: new Date().toISOString(),
  };

  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('categories')
        .insert([newCat])
        .select()
        .single();
      if (error) throw error;
      return data;
    } catch (err) {
      console.warn('Supabase createCategory error:', err);
    }
  }

  const list = getStorage('categories', INITIAL_CATEGORIES);
  const localRecord = { ...newCat, id: 'cat-' + Date.now() };
  list.push(localRecord);
  setStorage('categories', list);
  return localRecord;
}

export async function updateCategory(id, catData) {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('categories')
        .update(catData)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    } catch (err) {
      console.warn('Supabase updateCategory error:', err);
    }
  }

  const list = getStorage('categories', INITIAL_CATEGORIES);
  const idx = list.findIndex((c) => c.id === id);
  if (idx !== -1) {
    list[idx] = { ...list[idx], ...catData };
    setStorage('categories', list);
    return list[idx];
  }
  return null;
}

export async function deleteCategory(id) {
  if (isSupabaseConfigured) {
    try {
      const { error } = await supabase.from('categories').delete().eq('id', id);
      if (error) throw error;
      return true;
    } catch (err) {
      console.warn('Supabase deleteCategory error:', err);
    }
  }

  let list = getStorage('categories', INITIAL_CATEGORIES);
  list = list.filter((c) => c.id !== id);
  setStorage('categories', list);
  return true;
}

export async function getTags() {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase.from('tags').select('*').order('name');
      if (error) throw error;
      return data || [];
    } catch (err) {
      console.warn('Supabase getTags error:', err);
    }
  }
  return getStorage('tags', INITIAL_TAGS);
}

export async function createTag(tagData) {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase.from('tags').insert([tagData]).select().single();
      if (error) throw error;
      return data;
    } catch (err) {
      console.warn('Supabase createTag error:', err);
    }
  }
  const tags = getStorage('tags', INITIAL_TAGS);
  const local = { ...tagData, id: 'tag-' + Date.now() };
  tags.push(local);
  setStorage('tags', tags);
  return local;
}

/* ==============================================================================
   COMMENTS
============================================================================== */

export async function getComments(postId, includePending = false) {
  if (isSupabaseConfigured) {
    try {
      let q = supabase
        .from('comments')
        .select('*')
        .eq('post_id', postId);
      if (!includePending) {
        q = q.eq('is_approved', true);
      }
      const { data, error } = await q.order('created_at', { ascending: true });
      if (error) throw error;
      return data || [];
    } catch (err) {
      console.warn('Supabase getComments error:', err);
    }
  }

  const all = getStorage('comments', INITIAL_COMMENTS);
  return all
    .filter((c) => c.post_id === postId && (includePending || c.is_approved))
    .sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
}

export async function getAllComments() {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('comments')
        .select('*, post:posts(id, title, slug)')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data || [];
    } catch (err) {
      console.warn('Supabase getAllComments error:', err);
    }
  }

  const comments = getStorage('comments', INITIAL_COMMENTS);
  const posts = getStorage('posts', INITIAL_POSTS);
  return comments.map((c) => ({
    ...c,
    post: posts.find((p) => p.id === c.post_id) || { id: c.post_id, title: 'Unknown Post', slug: '' },
  })).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
}

export async function createComment({ postId, parentId = null, authorName, authorEmail, content }) {
  const comment = {
    post_id: postId,
    parent_id: parentId,
    author_name: authorName,
    author_email: authorEmail,
    content,
    is_approved: false, // Security rule: comments always pending
    created_at: new Date().toISOString(),
  };

  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase.from('comments').insert([comment]).select().single();
      if (error) throw error;
      return data;
    } catch (err) {
      console.warn('Supabase createComment error:', err);
    }
  }

  const comments = getStorage('comments', INITIAL_COMMENTS);
  const local = { ...comment, id: 'comm-' + Date.now() };
  comments.push(local);
  setStorage('comments', comments);
  return local;
}

export async function approveComment(id) {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('comments')
        .update({ is_approved: true })
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    } catch (err) {
      console.warn('Supabase approveComment error:', err);
    }
  }

  const comments = getStorage('comments', INITIAL_COMMENTS);
  const c = comments.find((x) => x.id === id);
  if (c) {
    c.is_approved = true;
    setStorage('comments', comments);
  }
  return c;
}

export async function deleteComment(id) {
  if (isSupabaseConfigured) {
    try {
      const { error } = await supabase.from('comments').delete().eq('id', id);
      if (error) throw error;
      return true;
    } catch (err) {
      console.warn('Supabase deleteComment error:', err);
    }
  }

  let comments = getStorage('comments', INITIAL_COMMENTS);
  comments = comments.filter((c) => c.id !== id);
  setStorage('comments', comments);
  return true;
}

/* ==============================================================================
   ADVERTISEMENTS
============================================================================== */

export async function getAdsBySlot(slot) {
  const now = new Date().toISOString();

  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('ads')
        .select('*')
        .eq('slot', slot)
        .eq('is_active', true)
        .or(`starts_at.is.null,starts_at.lte.${now}`)
        .or(`ends_at.is.null,ends_at.gte.${now}`)
        .order('position', { ascending: true });

      if (error) throw error;
      return data || [];
    } catch (err) {
      console.warn('Supabase getAdsBySlot error:', err);
    }
  }

  const ads = getStorage('ads', INITIAL_ADS);
  return ads.filter((ad) => {
    if (ad.slot !== slot || !ad.is_active) return false;
    const s = ad.starts_at ? new Date(ad.starts_at) : null;
    const e = ad.ends_at ? new Date(ad.ends_at) : null;
    const nowDate = new Date();
    if (s && s > nowDate) return false;
    if (e && e < nowDate) return false;
    return true;
  }).sort((a, b) => (a.position || 0) - (b.position || 0));
}

export async function getAllAds() {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('ads')
        .select('*')
        .order('slot')
        .order('position');
      if (error) throw error;
      return data || [];
    } catch (err) {
      console.warn('Supabase getAllAds error:', err);
    }
  }
  return getStorage('ads', INITIAL_ADS);
}

export async function createAd(adData) {
  const newAd = {
    ...adData,
    impressions: 0,
    clicks: 0,
  };

  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase.from('ads').insert([newAd]).select().single();
      if (error) throw error;
      return data;
    } catch (err) {
      console.warn('Supabase createAd error:', err);
    }
  }

  const ads = getStorage('ads', INITIAL_ADS);
  const local = { ...newAd, id: 'ad-' + Date.now() };
  ads.push(local);
  setStorage('ads', ads);
  return local;
}

export async function updateAd(id, adData) {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('ads')
        .update(adData)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    } catch (err) {
      console.warn('Supabase updateAd error:', err);
    }
  }

  const ads = getStorage('ads', INITIAL_ADS);
  const idx = ads.findIndex((a) => a.id === id);
  if (idx !== -1) {
    ads[idx] = { ...ads[idx], ...adData };
    setStorage('ads', ads);
    return ads[idx];
  }
  return null;
}

export async function deleteAd(id) {
  if (isSupabaseConfigured) {
    try {
      const { error } = await supabase.from('ads').delete().eq('id', id);
      if (error) throw error;
      return true;
    } catch (err) {
      console.warn('Supabase deleteAd error:', err);
    }
  }

  let ads = getStorage('ads', INITIAL_ADS);
  ads = ads.filter((a) => a.id !== id);
  setStorage('ads', ads);
  return true;
}

export async function recordAdImpression(adId) {
  if (isSupabaseConfigured) {
    try {
      await supabase.rpc('record_ad_impression', { p_ad_id: adId });
      return;
    } catch (err) {
      console.warn('record_ad_impression RPC error:', err);
    }
  }

  const ads = getStorage('ads', INITIAL_ADS);
  const ad = ads.find((a) => a.id === adId);
  if (ad) {
    ad.impressions = (ad.impressions || 0) + 1;
    setStorage('ads', ads);
  }
}

export async function recordAdClick(adId) {
  if (isSupabaseConfigured) {
    try {
      await supabase.rpc('record_ad_click', { p_ad_id: adId });
      return;
    } catch (err) {
      console.warn('record_ad_click RPC error:', err);
    }
  }

  const ads = getStorage('ads', INITIAL_ADS);
  const ad = ads.find((a) => a.id === adId);
  if (ad) {
    ad.clicks = (ad.clicks || 0) + 1;
    setStorage('ads', ads);
  }
}

/* ==============================================================================
   CV SECTIONS & ITEMS
============================================================================== */

export async function getCvData(includeHidden = false) {
  if (isSupabaseConfigured) {
    try {
      let q = supabase.from('cv_sections').select('*, items:cv_items(*)');
      if (!includeHidden) {
        q = q.eq('is_visible', true);
      }
      const { data, error } = await q.order('position', { ascending: true });
      if (error) throw error;

      return (data || []).map((sec) => ({
        ...sec,
        items: (sec.items || []).sort((a, b) => a.position - b.position),
      }));
    } catch (err) {
      console.warn('Supabase getCvData error:', err);
    }
  }

  const sections = getStorage('cv_sections', INITIAL_CV_SECTIONS);
  const items = getStorage('cv_items', INITIAL_CV_ITEMS);

  return sections
    .filter((sec) => includeHidden || sec.is_visible)
    .sort((a, b) => a.position - b.position)
    .map((sec) => ({
      ...sec,
      items: items
        .filter((it) => it.section_id === sec.id)
        .sort((a, b) => a.position - b.position),
    }));
}

export async function createCvSection(sectionData) {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase.from('cv_sections').insert([sectionData]).select().single();
      if (error) throw error;
      return data;
    } catch (err) {
      console.warn('Supabase createCvSection error:', err);
    }
  }

  const list = getStorage('cv_sections', INITIAL_CV_SECTIONS);
  const local = { ...sectionData, id: 'cv-sec-' + Date.now() };
  list.push(local);
  setStorage('cv_sections', list);
  return local;
}

export async function updateCvSection(id, sectionData) {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase.from('cv_sections').update(sectionData).eq('id', id).select().single();
      if (error) throw error;
      return data;
    } catch (err) {
      console.warn('Supabase updateCvSection error:', err);
    }
  }

  const list = getStorage('cv_sections', INITIAL_CV_SECTIONS);
  const idx = list.findIndex((s) => s.id === id);
  if (idx !== -1) {
    list[idx] = { ...list[idx], ...sectionData };
    setStorage('cv_sections', list);
    return list[idx];
  }
  return null;
}

export async function deleteCvSection(id) {
  if (isSupabaseConfigured) {
    try {
      const { error } = await supabase.from('cv_sections').delete().eq('id', id);
      if (error) throw error;
      return true;
    } catch (err) {
      console.warn('Supabase deleteCvSection error:', err);
    }
  }

  let sections = getStorage('cv_sections', INITIAL_CV_SECTIONS);
  let items = getStorage('cv_items', INITIAL_CV_ITEMS);
  sections = sections.filter((s) => s.id !== id);
  items = items.filter((it) => it.section_id !== id);
  setStorage('cv_sections', sections);
  setStorage('cv_items', items);
  return true;
}

export async function createCvItem(itemData) {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase.from('cv_items').insert([itemData]).select().single();
      if (error) throw error;
      return data;
    } catch (err) {
      console.warn('Supabase createCvItem error:', err);
    }
  }

  const items = getStorage('cv_items', INITIAL_CV_ITEMS);
  const local = { ...itemData, id: 'cv-it-' + Date.now() };
  items.push(local);
  setStorage('cv_items', items);
  return local;
}

export async function updateCvItem(id, itemData) {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase.from('cv_items').update(itemData).eq('id', id).select().single();
      if (error) throw error;
      return data;
    } catch (err) {
      console.warn('Supabase updateCvItem error:', err);
    }
  }

  const items = getStorage('cv_items', INITIAL_CV_ITEMS);
  const idx = items.findIndex((it) => it.id === id);
  if (idx !== -1) {
    items[idx] = { ...items[idx], ...itemData };
    setStorage('cv_items', items);
    return items[idx];
  }
  return null;
}

export async function deleteCvItem(id) {
  if (isSupabaseConfigured) {
    try {
      const { error } = await supabase.from('cv_items').delete().eq('id', id);
      if (error) throw error;
      return true;
    } catch (err) {
      console.warn('Supabase deleteCvItem error:', err);
    }
  }

  let items = getStorage('cv_items', INITIAL_CV_ITEMS);
  items = items.filter((it) => it.id !== id);
  setStorage('cv_items', items);
  return true;
}

/* ==============================================================================
   MEDIA (Cloudflare R2 metadata)
============================================================================== */

export async function getMediaList() {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase.from('media').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      return data || [];
    } catch (err) {
      console.warn('Supabase getMediaList error:', err);
    }
  }
  return getStorage('media', []);
}

export async function createMediaRecord(mediaData) {
  const newMedia = {
    ...mediaData,
    created_at: new Date().toISOString(),
  };

  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase.from('media').insert([newMedia]).select().single();
      if (error) throw error;
      return data;
    } catch (err) {
      console.warn('Supabase createMediaRecord error:', err);
    }
  }

  const list = getStorage('media', []);
  const local = { ...newMedia, id: 'med-' + Date.now() };
  list.unshift(local);
  setStorage('media', list);
  return local;
}

export async function deleteMediaRecord(id) {
  if (isSupabaseConfigured) {
    try {
      const { error } = await supabase.from('media').delete().eq('id', id);
      if (error) throw error;
      return true;
    } catch (err) {
      console.warn('Supabase deleteMediaRecord error:', err);
    }
  }

  let list = getStorage('media', []);
  list = list.filter((m) => m.id !== id);
  setStorage('media', list);
  return true;
}

/* ==============================================================================
   SITE SETTINGS
============================================================================== */

export async function getSiteSettings() {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase.from('site_settings').select('*');
      if (error) throw error;
      if (data && data.length > 0) {
        const settings = {};
        data.forEach((row) => {
          settings[row.key] = row.value;
        });
        return { ...INITIAL_SETTINGS, ...settings };
      }
    } catch (err) {
      console.warn('Supabase getSiteSettings error:', err);
    }
  }

  return getStorage('settings', INITIAL_SETTINGS);
}

export async function updateSiteSettings(key, value) {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase
        .from('site_settings')
        .upsert({ key, value, updated_at: new Date().toISOString() })
        .select()
        .single();
      if (error) throw error;
      return data;
    } catch (err) {
      console.warn('Supabase updateSiteSettings error:', err);
    }
  }

  const current = getStorage('settings', INITIAL_SETTINGS);
  current[key] = value;
  setStorage('settings', current);
  return current;
}

/* ==============================================================================
   SUBSCRIBERS & CONTACT MESSAGES
============================================================================== */

export async function subscribeNewsletter(email) {
  const cleanEmail = email.trim().toLowerCase();
  const newSub = {
    email: cleanEmail,
    is_active: true,
    created_at: new Date().toISOString(),
  };

  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase.from('subscribers').insert([newSub]).select().single();
      if (error) throw error;
      return data;
    } catch (err) {
      console.warn('Supabase subscribeNewsletter error:', err);
    }
  }

  const subs = getStorage('subscribers', []);
  if (!subs.some((s) => s.email === cleanEmail)) {
    const local = { ...newSub, id: 'sub-' + Date.now() };
    subs.push(local);
    setStorage('subscribers', subs);
  }
  return true;
}

export async function getSubscribers() {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase.from('subscribers').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      return data || [];
    } catch (err) {
      console.warn('Supabase getSubscribers error:', err);
    }
  }
  return getStorage('subscribers', []);
}

export async function sendContactMessage({ name, email, subject, message }) {
  const newMsg = {
    name,
    email,
    subject: subject || 'New contact inquiry',
    message,
    is_read: false,
    created_at: new Date().toISOString(),
  };

  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase.from('contact_messages').insert([newMsg]).select().single();
      if (error) throw error;
      return data;
    } catch (err) {
      console.warn('Supabase sendContactMessage error:', err);
    }
  }

  const msgs = getStorage('contact_messages', []);
  const local = { ...newMsg, id: 'msg-' + Date.now() };
  msgs.unshift(local);
  setStorage('contact_messages', msgs);
  return local;
}

export async function getContactMessages() {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase.from('contact_messages').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      return data || [];
    } catch (err) {
      console.warn('Supabase getContactMessages error:', err);
    }
  }
  return getStorage('contact_messages', []);
}

export async function markContactMessageRead(id) {
  if (isSupabaseConfigured) {
    try {
      await supabase.from('contact_messages').update({ is_read: true }).eq('id', id);
      return true;
    } catch (err) {
      console.warn('Supabase markContactMessageRead error:', err);
    }
  }
  const msgs = getStorage('contact_messages', []);
  const m = msgs.find((x) => x.id === id);
  if (m) {
    m.is_read = true;
    setStorage('contact_messages', msgs);
  }
  return true;
}

export async function deleteContactMessage(id) {
  if (isSupabaseConfigured) {
    try {
      await supabase.from('contact_messages').delete().eq('id', id);
      return true;
    } catch (err) {
      console.warn('Supabase deleteContactMessage error:', err);
    }
  }
  let msgs = getStorage('contact_messages', []);
  msgs = msgs.filter((m) => m.id !== id);
  setStorage('contact_messages', msgs);
  return true;
}

/* ==============================================================================
   ADMIN STATS
============================================================================== */

export async function getAdminStats() {
  const posts = getStorage('posts', INITIAL_POSTS);
  const comments = getStorage('comments', INITIAL_COMMENTS);
  const ads = getStorage('ads', INITIAL_ADS);
  const subs = getStorage('subscribers', []);
  const msgs = getStorage('contact_messages', []);

  return {
    totalPosts: posts.length,
    publishedPosts: posts.filter((p) => p.status === 'published').length,
    draftPosts: posts.filter((p) => p.status === 'draft').length,
    pendingComments: comments.filter((c) => !c.is_approved).length,
    totalComments: comments.length,
    activeAds: ads.filter((a) => a.is_active).length,
    subscribersCount: subs.length,
    unreadMessages: msgs.filter((m) => !m.is_read).length,
    totalViews: posts.reduce((acc, p) => acc + (p.views || 0), 0),
  };
}

/* ==============================================================================
   CLOUDFLARE R2 UPLOAD API
   Rule: Upload file go through POST /api/upload in Worker (check admin token)
============================================================================== */

export async function uploadFile(file, adminToken = 'demo-token') {
  const formData = new FormData();
  formData.append('file', file);

  try {
    const res = await fetch('/api/upload', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${adminToken}`,
      },
      body: formData,
    });

    if (res.ok) {
      const data = await res.json();
      // Record media in database
      await createMediaRecord({
        object_key: data.object_key || data.fileName || file.name,
        public_url: data.public_url || data.url,
        file_name: file.name,
        mime_type: file.type || 'application/octet-stream',
        size_bytes: file.size,
        alt_text: file.name,
      });
      return data;
    }
  } catch (err) {
    console.warn('Worker upload failed or not available in dev, converting to data URL:', err);
  }

  // Fallback in dev/browser: Data URL simulation so user can immediately preview uploads!
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = async () => {
      const resultUrl = reader.result;
      const mediaRecord = await createMediaRecord({
        object_key: `uploads/${Date.now()}-${file.name}`,
        public_url: resultUrl,
        file_name: file.name,
        mime_type: file.type || 'application/octet-stream',
        size_bytes: file.size,
        alt_text: file.name,
      });
      resolve({
        success: true,
        public_url: resultUrl,
        object_key: mediaRecord.object_key,
        file_name: file.name,
      });
    };
    reader.readAsDataURL(file);
  });
}
