/**
 * Initial Seed Data for Khon Phinil Blog
 * Used for instant preview and when running without Supabase credentials.
 */

export const INITIAL_CATEGORIES = [
  {
    id: 'cat-de',
    name: 'Digital Economy',
    slug: 'digital-economy',
    description: 'Articles and insights exploring how digital commerce, e-commerce, and digital platforms impact society.',
    created_at: '2026-01-10T08:00:00Z',
  },
  {
    id: 'cat-ft',
    name: 'Fintech',
    slug: 'fintech',
    description: 'Financial technology, digital wallets, mobile banking, and modern payment ecosystems.',
    created_at: '2026-01-10T08:00:00Z',
  },
  {
    id: 'cat-ds',
    name: 'Digital Skills',
    slug: 'digital-skills',
    description: 'Essential digital tools, web coding fundamentals, and university student development.',
    created_at: '2026-01-10T08:00:00Z',
  },
  {
    id: 'cat-1',
    name: 'Web Development',
    slug: 'web-development',
    description: 'Modern full-stack web engineering, frontend architectures, and UI patterns.',
    created_at: '2026-01-10T08:00:00Z',
  },
  {
    id: 'cat-2',
    name: 'React & JavaScript',
    slug: 'react-javascript',
    description: 'Deep dives into React, JavaScript runtime internals, state management, and modern toolchains.',
    created_at: '2026-01-10T08:00:00Z',
  },
  {
    id: 'cat-3',
    name: 'Backend & Cloud',
    slug: 'backend-cloud',
    description: 'Serverless computing, Cloudflare Workers, PostgreSQL, REST APIs, and microservices.',
    created_at: '2026-01-10T08:00:00Z',
  },
  {
    id: 'cat-4',
    name: 'DevOps & Tooling',
    slug: 'devops-tooling',
    description: 'CI/CD workflows, build tools, performance audits, and cloud infrastructure.',
    created_at: '2026-01-10T08:00:00Z',
  },
  {
    id: 'cat-5',
    name: 'Work & Career',
    slug: 'work-career',
    description: 'Real-world software engineering experiences, incident post-mortems, and engineering practices.',
    created_at: '2026-01-10T08:00:00Z',
  },
];

export const INITIAL_TAGS = [
  { id: 'tag-de', name: 'Digital Economy', slug: 'digital-economy' },
  { id: 'tag-ft', name: 'Fintech', slug: 'fintech' },
  { id: 'tag-skills', name: 'Digital Skills', slug: 'digital-skills' },
  { id: 'tag-ecommerce', name: 'E-Commerce', slug: 'e-commerce' },
  { id: 'tag-banking', name: 'Mobile Banking', slug: 'mobile-banking' },
  { id: 'tag-1', name: 'JavaScript', slug: 'javascript' },
  { id: 'tag-2', name: 'React', slug: 'react' },
  { id: 'tag-3', name: 'Supabase', slug: 'supabase' },
  { id: 'tag-4', name: 'PostgreSQL', slug: 'postgresql' },
  { id: 'tag-5', name: 'Cloudflare Workers', slug: 'cloudflare-workers' },
  { id: 'tag-6', name: 'Architecture', slug: 'architecture' },
  { id: 'tag-7', name: 'Security', slug: 'security' },
  { id: 'tag-8', name: 'Performance', slug: 'performance' },
];

export const INITIAL_PROFILE = {
  id: 'usr-admin-khon',
  email: 'pk3938600@gmail.com',
  phone: '+855 969787999',
  full_name: 'Khon Phinil',
  avatar_url: '/assets/aistudio/photo_2026-11-05_20-38-34_14972f98.jpg',
  bio: 'Second-year Digital Economy student at the National University of Management. Passionate about web development, coding, and digital business.',
  is_admin: true,
  created_at: '2026-01-01T00:00:00Z',
};

export const INITIAL_POSTS = [
  {
    id: 'post-de-1',
    author_id: 'usr-admin-khon',
    category_id: 'cat-de',
    title: 'How the Digital Economy Is Changing Our Daily Lives',
    slug: 'how-the-digital-economy-is-changing-our-daily-lives',
    excerpt: 'The digital economy has become an important part of our everyday lives. Today, people use technology to communicate, shop, study, work, and make payments. Many activities that once required visiting a physical place can now be done online.',
    content_format: 'markdown',
    cover_url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80',
    status: 'published',
    is_featured: true,
    views: 340,
    reading_time: 3,
    published_at: '2026-11-04T10:00:00Z',
    created_at: '2026-11-04T09:00:00Z',
    updated_at: '2026-11-04T10:00:00Z',
    tags: [
      { id: 'tag-de', name: 'Digital Economy', slug: 'digital-economy' },
      { id: 'tag-ecommerce', name: 'E-Commerce', slug: 'e-commerce' },
    ],
    content: `The digital economy has become an important part of our everyday lives. Today, people use technology to communicate, shop, study, work, and make payments. Many activities that once required visiting a physical place can now be done online.

### Modern Everyday Activities

One example is online shopping. Customers can browse products, compare prices, and order items using their smartphones. Digital payment services also make transactions faster and more convenient.

### New Opportunities for Businesses and Students

The digital economy creates new opportunities for businesses and individuals. Small businesses can reach more customers through online platforms, while students can access learning materials and develop new digital skills.

### Challenges in the Digital Age

However, there are also challenges, such as online scams, data privacy, and unequal access to technology.

### Conclusion

In conclusion, the digital economy is changing how people live and work. Understanding these changes can help us prepare for a more digital future.
`,
  },
  {
    id: 'post-ft-1',
    author_id: 'usr-admin-khon',
    category_id: 'cat-ft',
    title: 'The Role of Fintech in Modern Society',
    slug: 'the-role-of-fintech-in-modern-society',
    excerpt: 'Financial technology, commonly known as Fintech, refers to the use of technology to improve financial services. It has changed the way people manage and transfer money.',
    content_format: 'markdown',
    cover_url: 'https://images.unsplash.com/photo-1559526324-4b87b5e36e44?auto=format&fit=crop&w=1200&q=80',
    status: 'published',
    is_featured: false,
    views: 285,
    reading_time: 3,
    published_at: '2026-11-03T14:00:00Z',
    created_at: '2026-11-03T13:30:00Z',
    updated_at: '2026-11-03T14:00:00Z',
    tags: [
      { id: 'tag-ft', name: 'Fintech', slug: 'fintech' },
      { id: 'tag-banking', name: 'Mobile Banking', slug: 'mobile-banking' },
    ],
    content: `Financial technology, commonly known as Fintech, refers to the use of technology to improve financial services. It has changed the way people manage and transfer money.

### Mobile Banking & Digital Wallets

Today, people can use mobile banking applications and digital wallets to transfer money, pay bills, and make purchases without visiting a bank. These services save time and make financial transactions more convenient.

### Supporting Small Businesses

Fintech also supports businesses. For example, small businesses can accept digital payments and manage their financial activities more easily.

### Security and Awareness

However, users should be careful about online security. Protecting passwords, personal information, and banking accounts is important when using digital financial services.

### Conclusion

Overall, Fintech plays an important role in modern society by making financial services more accessible and convenient.
`,
  },
  {
    id: 'post-ds-1',
    author_id: 'usr-admin-khon',
    category_id: 'cat-ds',
    title: 'Why Digital Skills Are Important for University Students',
    slug: 'why-digital-skills-are-important-for-university-students',
    excerpt: 'Technology is developing quickly, and digital skills are becoming increasingly important for university students to learn, communicate, solve problems, and prepare for future careers.',
    content_format: 'markdown',
    cover_url: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1200&q=80',
    status: 'published',
    is_featured: false,
    views: 210,
    reading_time: 3,
    published_at: '2026-11-02T09:00:00Z',
    created_at: '2026-11-02T08:30:00Z',
    updated_at: '2026-11-02T09:00:00Z',
    tags: [
      { id: 'tag-skills', name: 'Digital Skills', slug: 'digital-skills' },
      { id: 'tag-de', name: 'Digital Economy', slug: 'digital-economy' },
    ],
    content: `Technology is developing quickly, and digital skills are becoming increasingly important for university students. These skills help students learn, communicate, solve problems, and prepare for future careers.

### Useful Digital Skills

Some useful digital skills include using online tools, understanding digital platforms, working with data, and learning basic coding. Students do not need to become experts immediately. They can develop these skills through practice and experience.

### Academic Projects and Collaboration

Digital skills are also useful for university projects. Students can use technology to research information, prepare presentations, work with classmates, and present their ideas.

### Evaluating Information & Responsible Use

However, students should also learn how to evaluate online information and use technology responsibly.

### Conclusion

In conclusion, developing digital skills can help university students become more confident and prepared for future opportunities.
`,
  },
  {
    id: 'post-1',
    author_id: 'usr-admin-khon',
    category_id: 'cat-3',
    title: 'Building Scalable Serverless APIs with Cloudflare Workers and PostgreSQL',
    slug: 'building-scalable-serverless-apis-cloudflare-workers',
    excerpt: 'How we shifted from high-latency cold starts to sub-15ms edge compute by coupling Cloudflare Workers with connection-pooled PostgreSQL.',
    content_format: 'markdown',
    cover_url: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=80',
    status: 'published',
    is_featured: false,
    views: 1420,
    reading_time: 7,
    published_at: '2026-10-24T10:00:00Z',
    created_at: '2026-10-24T09:00:00Z',
    updated_at: '2026-10-25T14:30:00Z',
    tags: [
      { id: 'tag-5', name: 'Cloudflare Workers', slug: 'cloudflare-workers' },
      { id: 'tag-4', name: 'PostgreSQL', slug: 'postgresql' },
      { id: 'tag-6', name: 'Architecture', slug: 'architecture' },
    ],
    content: `Serverless architecture has transformed how we ship software, but connecting edge runtimes to traditional relational databases was historically tricky due to TCP handshake latency and max connection limits.

In this article, I want to walk through our real-world migration to **Cloudflare Workers** combined with **Supabase PostgreSQL connection pooling (PgBouncer / Supavisor)**.

## The Problem: The Edge-to-Database Bottleneck

When executing thousands of ephemeral isolates across hundreds of global edge data centers:
1. **Connection Exhaustion:** Each isolate spawning its own raw PostgreSQL connection quickly overwhelms PostgreSQL's max client limits.
2. **Cold-Start Penalties:** Traditional containers take 500ms–2000ms to boot up and establish TLS.

\`\`\`javascript
// Bad: Creating direct TCP pool connections on each edge request
const client = new Client({ connectionString: env.DATABASE_URL });
await client.connect(); // Exhausts pool in seconds
\`\`\`

## The Architecture Solution

We restructured the architecture around three core principles:
- **Global Edge Compute:** Using Cloudflare Worker isolates (boot time < 5ms).
- **Sessionless Connection Pooling:** Routing database queries through transactional connection poolers with prepared statement caching.
- **Strict Row Level Security (RLS):** Offloading tenant authorization directly to the database layer.

\`\`\`typescript
export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url);
    if (pathname === '/api/stats') {
      const stats = await getMetricsFromPooledDb(env);
      return Response.json(stats, {
        headers: { 'Cache-Control': 'public, max-age=60, s-maxage=300' }
      });
    }
    return new Response('Not Found', { status: 404 });
  }
};
\`\`\`

## Results & Production Benchmark

After deploying to production:
- **P95 Latency:** Dropped from 340ms to 28ms for read endpoints.
- **Resource Usage:** Zero server idle costs during off-peak hours.
- **Reliability:** 99.99% uptime with zero connection pool saturation errors.

Always test connection pooling under burst loads before flipping DNS in production!
`,
  },
  {
    id: 'post-2',
    author_id: 'usr-admin-khon',
    category_id: 'cat-2',
    title: 'Demystifying React 19 Concurrent Rendering and Compiler Optimizations',
    slug: 'demystifying-react-19-concurrent-rendering',
    excerpt: 'An in-depth breakdown of React 19 automatic memoization, compiler hooks, and practical performance benchmarks from our enterprise frontend.',
    content_format: 'markdown',
    cover_url: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&w=1200&q=80',
    status: 'published',
    is_featured: false,
    views: 890,
    reading_time: 5,
    published_at: '2026-10-18T14:00:00Z',
    created_at: '2026-10-18T12:00:00Z',
    updated_at: '2026-10-19T08:15:00Z',
    tags: [
      { id: 'tag-1', name: 'JavaScript', slug: 'javascript' },
      { id: 'tag-2', name: 'React', slug: 'react' },
      { id: 'tag-8', name: 'Performance', slug: 'performance' },
    ],
    content: `React 19 brings some of the most anticipated updates to modern web engineering. Gone are the days of littering your components with \`useMemo\` and \`useCallback\` everywhere.

## Why Manual Memoization Was Broken

Engineers spent thousands of hours debugging stale closures and memoization dependencies:

\`\`\`jsx
// The old manual way:
const expensiveCalculation = useMemo(() => {
  return computeMatrix(data, filter);
}, [data, filter]);
\`\`\`

With the React Compiler, the compiler understands pure JavaScript semantics and automatically creates granular dependency memoization at build time.

## Key Changes in Action

1. **Actions and \`useActionState\`**: Form actions are now native first-class citizens.
2. **Resource Loading**: Automatic deduplication of stylesheets, fonts, and scripts.
3. **Ref as a Prop**: No more clumsy \`forwardRef\` wrappers.

Modern React is simpler, faster, and much cleaner to read and maintain!
`,
  },
  {
    id: 'post-3',
    author_id: 'usr-admin-khon',
    category_id: 'cat-1',
    title: 'Hardening Row Level Security (RLS) in Supabase: Mistakes I Learned in Production',
    slug: 'hardening-row-level-security-supabase',
    excerpt: 'Row Level Security is remarkably powerful, but a subtle misstep in policy design can silently expose sensitive data or kill query performance.',
    content_format: 'markdown',
    cover_url: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80',
    status: 'published',
    is_featured: true,
    views: 2150,
    reading_time: 8,
    published_at: '2026-10-05T09:30:00Z',
    created_at: '2026-10-05T08:00:00Z',
    updated_at: '2026-10-06T11:00:00Z',
    tags: [
      { id: 'tag-3', name: 'Supabase', slug: 'supabase' },
      { id: 'tag-4', name: 'PostgreSQL', slug: 'postgresql' },
      { id: 'tag-7', name: 'Security', slug: 'security' },
    ],
    content: `When architecting multi-tenant databases with Supabase, Row Level Security (RLS) is your primary line of defense. However, simply checking "Enable RLS" isn't enough.

Here are the crucial lessons I learned while securing production systems serving hundreds of thousands of requests.

### Lesson 1: Beware Recursive is_admin() Checks

If your security definer function queries a table that itself has an RLS policy calling that function, you can trigger infinite recursion or severe query degradation.

Always use:
\`\`\`sql
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
set search_path = public
as $$
  select coalesce(
    (select is_admin from public.profiles where id = auth.uid()),
    false
  );
$$;
\`\`\`

### Lesson 2: Indexes on Policy Columns are Mandatory

If your policy uses \`auth.uid() = author_id\` or \`is_approved = true\`, you MUST create indexes on those columns:

\`\`\`sql
create index idx_posts_author_id on public.posts(author_id);
create index idx_comments_is_approved on public.comments(is_approved);
\`\`\`

Without indexes, PostgreSQL performs sequential scans across entire tables for every single query!
`,
  },
  {
    id: 'post-4',
    author_id: 'usr-admin-khon',
    category_id: 'cat-5',
    title: 'A Senior Engineer’s Playbook for Handling Production Outages with Confidence',
    slug: 'senior-engineers-playbook-production-outages',
    excerpt: 'What to do in the first 10 minutes of a Sev-1 incident, how to communicate with stakeholders, and how to conduct blame-free post-mortems.',
    content_format: 'markdown',
    cover_url: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80',
    status: 'published',
    is_featured: false,
    views: 670,
    reading_time: 6,
    published_at: '2026-09-22T16:00:00Z',
    created_at: '2026-09-22T15:00:00Z',
    updated_at: '2026-09-23T10:00:00Z',
    tags: [
      { id: 'tag-6', name: 'Architecture', slug: 'architecture' },
    ],
    content: `When PagerDuty goes off at 2:00 AM, adrenaline spikes. Without a systematic protocol, engineers tend to panic, scramble, and make rash configuration changes that escalate the downtime.

Here is the structured 4-step emergency protocol I rely on.

### 1. Stop the Bleeding Before Finding the Root Cause
Mitigation comes first; forensic investigation comes second.
- Can we revert the latest release commit?
- Can we shed load via rate limiting or cache stale responses?
- Can we disable degraded non-critical background queues?

### 2. Designate an Incident Commander
One engineer leads communication while technical specialists debug the logs.

### 3. Clear Status Page Updates
Keep messages factual and calm. Avoid jargon:
> *"We are observing elevated error rates on checkout. Our engineering team is actively rolling back the latest configuration update. Next update in 15 minutes."*

### 4. Blameless Retrospectives
The goal of a post-mortem is to identify systemic vulnerabilities in processes, automation, and alerting—never to assign personal blame.
`,
  },
];

export const INITIAL_COMMENTS = [
  {
    id: 'comm-1',
    post_id: 'post-1',
    parent_id: null,
    author_name: 'David Chen',
    author_email: 'david.chen@example.com',
    content: 'Fantastic article Khon! The tip on connection pooling with prepared statement caching saved our backend team hours of troubleshooting.',
    is_approved: true,
    created_at: '2026-10-25T11:20:00Z',
  },
  {
    id: 'comm-2',
    post_id: 'post-1',
    parent_id: 'comm-1',
    author_name: 'Khon Phinil',
    author_email: 'pk3938600@gmail.com',
    content: 'Thanks David! Really glad it helped. Make sure to monitor connection hold duration as well when scaling up.',
    is_approved: true,
    created_at: '2026-10-25T12:05:00Z',
  },
  {
    id: 'comm-3',
    post_id: 'post-3',
    parent_id: null,
    author_name: 'Sarah Miller',
    author_email: 'sarah.m@example.com',
    content: 'The recursion issue with is_admin() caught me off guard on my first Supabase app. Great explanation of why security definer functions need search_path set!',
    is_approved: true,
    created_at: '2026-10-06T14:10:00Z',
  },
  {
    id: 'comm-4',
    post_id: 'post-2',
    parent_id: null,
    author_name: 'Alex Rivera',
    author_email: 'alex.dev@example.com',
    content: 'Pending approval review test: Could you elaborate on how React Compiler handles third-party library components?',
    is_approved: false,
    created_at: '2026-11-01T09:00:00Z',
  },
];

export const INITIAL_ADS = [
  {
    id: 'ad-1',
    name: 'Full-Stack Cloud Hosting Promo',
    slot: 'header',
    ad_type: 'image',
    image_url: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=1200&h=120&q=80',
    link_url: 'https://cloudflare.com',
    script_code: null,
    width: 1200,
    height: 90,
    position: 1,
    is_active: true,
    starts_at: null,
    ends_at: null,
    impressions: 342,
    clicks: 29,
  },
  {
    id: 'ad-2',
    name: 'Dev Tools & Monitoring Banner',
    slot: 'sidebar_top',
    ad_type: 'image',
    image_url: 'https://images.unsplash.com/photo-1618401471353-b98afee0b2eb?auto=format&fit=crop&w=600&h=400&q=80',
    link_url: 'https://supabase.com',
    script_code: null,
    width: 300,
    height: 250,
    position: 1,
    is_active: true,
    starts_at: null,
    ends_at: null,
    impressions: 512,
    clicks: 44,
  },
  {
    id: 'ad-3',
    name: 'In-Article Tech Sponsor',
    slot: 'in_article',
    ad_type: 'image',
    image_url: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1200&h=200&q=80',
    link_url: 'https://github.com',
    script_code: null,
    width: 728,
    height: 90,
    position: 1,
    is_active: true,
    starts_at: null,
    ends_at: null,
    impressions: 210,
    clicks: 18,
  },
  {
    id: 'ad-4',
    name: 'Interactive Partner Script Ad',
    slot: 'sidebar_bottom',
    ad_type: 'script',
    image_url: null,
    link_url: null,
    script_code: `<div style="padding:16px;background:linear-gradient(135deg,#1e293b,#0f172a);border-radius:10px;border:1px solid #334155;color:#f8fafc;text-align:center;">
  <span style="font-size:11px;text-transform:uppercase;letter-spacing:1px;color:#94a3b8;display:block;margin-bottom:6px;">Sponsored Dev Tool</span>
  <h4 style="font-weight:700;font-size:15px;margin-bottom:6px;color:#60a5fa;">Next-Gen Cloud IDE</h4>
  <p style="font-size:12px;color:#cbd5e1;margin-bottom:12px;">Ship full-stack applications straight from your browser with instant zero-config sandboxes.</p>
  <a href="https://github.com" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:6px 14px;background:#3b82f6;color:#ffffff;font-size:12px;font-weight:600;border-radius:6px;text-decoration:none;">Try Free &rarr;</a>
</div>`,
    width: 300,
    height: 250,
    position: 2,
    is_active: true,
    starts_at: null,
    ends_at: null,
    impressions: 180,
    clicks: 12,
  },
];

export const INITIAL_CV_SECTIONS = [
  {
    id: 'cv-sec-1',
    key: 'summary',
    title: 'About Me',
    icon: 'user',
    position: 1,
    is_visible: true,
  },
  {
    id: 'cv-sec-2',
    key: 'education',
    title: 'Education',
    icon: 'graduation-cap',
    position: 2,
    is_visible: true,
  },
  {
    id: 'cv-sec-3',
    key: 'interests',
    title: 'Academic & Digital Interests',
    icon: 'code',
    position: 3,
    is_visible: true,
  },
  {
    id: 'cv-sec-4',
    key: 'projects',
    title: 'Projects & Academic Activities',
    icon: 'folder-git-2',
    position: 4,
    is_visible: true,
  },
  {
    id: 'cv-sec-5',
    key: 'skills',
    title: 'Skills & Tools',
    icon: 'code',
    position: 5,
    is_visible: true,
  },
  {
    id: 'cv-sec-6',
    key: 'languages',
    title: 'Languages',
    icon: 'globe',
    position: 6,
    is_visible: true,
  },
];

export const INITIAL_CV_ITEMS = [
  {
    id: 'cv-it-1',
    section_id: 'cv-sec-1',
    label: 'Khon Phinil',
    value: 'Hello! I am Khon Phinil, a second-year student majoring in Digital Economy at the National University of Management in Phnom Penh. I am interested in learning about digital business, technology, coding, and web development. This personal blog documents what I learn and explore as a student.',
    subtitle: 'Second-Year Student • Digital Economy',
    url: '',
    position: 1,
  },
  {
    id: 'cv-it-edu-1',
    section_id: 'cv-sec-2',
    label: 'National University of Management (NUM)',
    value: 'Currently studying Bachelor of Digital Economy as a second-year university student.',
    subtitle: 'Degree: Bachelor of Digital Economy • Status: Second-Year Student',
    url: 'https://num.edu.kh',
    position: 1,
  },
  {
    id: 'cv-it-edu-2',
    section_id: 'cv-sec-2',
    label: 'Wat Phnom High School',
    value: 'Completed upper secondary education and successfully passed the national High School Diploma (Baccalaureate Examination).',
    subtitle: 'Qualification: High School Diploma (Baccalaureate Examination) • Period: 2022–2025',
    url: '',
    position: 2,
  },
  {
    id: 'cv-it-edu-3',
    section_id: 'cv-sec-2',
    label: 'Wat Phnom High School',
    value: 'Completed lower secondary education and obtained the Lower Secondary Education Certificate.',
    subtitle: 'Qualification: Lower Secondary Education Certificate • Period: 2019–2022',
    url: '',
    position: 3,
  },
  {
    id: 'cv-it-int-1',
    section_id: 'cv-sec-3',
    label: 'Digital Business & E-Commerce',
    value: 'Interested in learning about digital businesses, e-commerce, online marketplaces, digital payments, and financial technology.',
    subtitle: 'Academic Interest',
    url: '',
    position: 1,
  },
  {
    id: 'cv-it-int-2',
    section_id: 'cv-sec-3',
    label: 'Web Development & Coding',
    value: 'Interested in learning about coding, web development, and how digital technologies are used to create useful websites and applications.',
    subtitle: 'Technical Interest',
    url: '',
    position: 2,
  },
  {
    id: 'cv-it-proj-haang',
    section_id: 'cv-sec-4',
    label: 'HAANG – Smart POS & Inventory Management',
    value: 'HAANG is a digital platform designed to help Cambodian small and medium-sized businesses manage sales and inventory more efficiently through smart POS technology.',
    subtitle: 'University Academic Project',
    url: 'https://haang.camboverse.world/',
    position: 1,
  },
  {
    id: 'cv-it-5',
    section_id: 'cv-sec-4',
    label: 'Personal Tech & Study Blog',
    value: 'Built and maintaining this personal blog and CV website using React and web tools to write about coding lessons, problem-solving from my studies, and topics in digital economics.',
    subtitle: 'Independent Project • 2026',
    url: '',
    position: 2,
  },
  {
    id: 'cv-it-6',
    section_id: 'cv-sec-4',
    label: 'University Presentations & Group Activities',
    value: 'Participating in university coursework, group presentations, and discussions on digital economic development and business technology.',
    subtitle: 'Coursework • National University of Management',
    url: '',
    position: 3,
  },
  {
    id: 'cv-it-7',
    section_id: 'cv-sec-5',
    label: 'Productivity & Office Tools',
    value: 'Microsoft Word, Microsoft Excel, PowerPoint, Google Workspace, digital presentations, and online research.',
    subtitle: 'Office & Study Tools',
    url: '',
    position: 1,
  },
  {
    id: 'cv-it-8',
    section_id: 'cv-sec-5',
    label: 'Web & Programming Fundamentals',
    value: 'HTML5, CSS3, JavaScript basics, React fundamentals, Tailwind CSS, and Markdown.',
    subtitle: 'Learning & Practicing',
    url: '',
    position: 2,
  },
  {
    id: 'cv-it-lang-1',
    section_id: 'cv-sec-6',
    label: 'Khmer',
    value: 'Native proficiency in speaking, reading, and writing.',
    subtitle: 'Native',
    url: '',
    position: 1,
  },
  {
    id: 'cv-it-lang-2',
    section_id: 'cv-sec-6',
    label: 'English',
    value: 'Intermediate proficiency for academic study, research, and technical reading.',
    subtitle: 'Intermediate',
    url: '',
    position: 2,
  },
  {
    id: 'cv-it-lang-3',
    section_id: 'cv-sec-6',
    label: 'French',
    value: 'Beginner foundational knowledge.',
    subtitle: 'Beginner',
    url: '',
    position: 3,
  },
];

export const INITIAL_SETTINGS = {
  general: {
    title: 'Khon Phinil',
    tagline: 'Second-Year Digital Economy Student • Tech & Web Notes',
    description: 'Personal technology blog by Khon Phinil, second-year Digital Economy student at National University of Management.',
    footer_text: '© 2026 Khon Phinil. All rights reserved.',
    cv_pdf_url: '',
  },
  profile: {
    name: 'Khon Phinil',
    role: 'Second-Year Digital Economy Student',
    university: 'National University of Management',
    major: 'Digital Economy',
    year: 'Second-year student',
    location: 'Phnom Penh, Cambodia',
    email: 'pk3938600@gmail.com',
    phone: '+855 969787999',
    github: 'https://github.com',
    linkedin: 'https://linkedin.com',
    twitter: 'https://x.com',
    bio: 'Second-year Digital Economy student at the National University of Management in Phnom Penh. Passionate about web development, coding, digital business, and technology.',
    avatar_url: '/assets/aistudio/photo_2026-11-05_20-38-34_14972f98.jpg',
  },
};

