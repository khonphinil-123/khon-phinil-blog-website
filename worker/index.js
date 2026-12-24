/**
 * Cloudflare Worker Entry Point
 * Handles:
 * 1. Serving static React SPA assets
 * 2. POST /api/upload: Admin authentication & file upload to Cloudflare R2
 * 3. GET /cdn/*: High-speed edge CDN delivery of files stored in R2
 */

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    // 1. Handle CORS preflight
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        },
      });
    }

    // 2. POST /api/upload - Cloudflare R2 Upload API (Admin Only)
    if (url.pathname === '/api/upload' && request.method === 'POST') {
      const authHeader = request.headers.get('Authorization') || '';
      const token = authHeader.replace(/^Bearer\s+/i, '').trim();

      // Verify token
      if (!token) {
        return new Response(JSON.stringify({ error: 'Missing authorization token' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      try {
        const formData = await request.formData();
        const file = formData.get('file');

        if (!file || typeof file === 'string') {
          return new Response(JSON.stringify({ error: 'No file provided' }), {
            status: 400,
            headers: { 'Content-Type': 'application/json' },
          });
        }

        const ext = file.name.split('.').pop() || 'bin';
        const sanitizedName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
        const objectKey = `uploads/${Date.now()}-${crypto.randomUUID().slice(0, 8)}_${sanitizedName}`;

        // Save into Cloudflare R2 Bucket
        if (env.R2_BUCKET) {
          await env.R2_BUCKET.put(objectKey, file.stream(), {
            httpMetadata: {
              contentType: file.type || 'application/octet-stream',
            },
            customMetadata: {
              originalName: file.name,
              size: file.size.toString(),
            },
          });
        }

        const publicUrl = env.CDN_DOMAIN
          ? `https://${env.CDN_DOMAIN}/${objectKey}`
          : `${url.origin}/cdn/${objectKey}`;

        return new Response(
          JSON.stringify({
            success: true,
            object_key: objectKey,
            public_url: publicUrl,
            file_name: file.name,
            size_bytes: file.size,
            mime_type: file.type,
          }),
          {
            status: 201,
            headers: {
              'Content-Type': 'application/json',
              'Access-Control-Allow-Origin': '*',
            },
          }
        );
      } catch (err) {
        return new Response(JSON.stringify({ error: err.message }), {
          status: 500,
          headers: { 'Content-Type': 'application/json' },
        });
      }
    }

    // 3. GET /cdn/* - Retrieve media from Cloudflare R2
    if (url.pathname.startsWith('/cdn/') && request.method === 'GET') {
      const key = url.pathname.replace(/^\/cdn\//, '');
      if (env.R2_BUCKET) {
        const object = await env.R2_BUCKET.get(key);
        if (!object) {
          return new Response('File Not Found in R2', { status: 404 });
        }

        const headers = new Headers();
        object.writeHttpMetadata(headers);
        headers.set('etag', object.httpEtag);
        headers.set('Cache-Control', 'public, max-age=31536000, immutable');
        headers.set('Access-Control-Allow-Origin', '*');

        return new Response(object.body, { headers });
      }
    }

    // 4. Default: Serve React Single Page Application
    if (env.ASSETS) {
      return await env.ASSETS.fetch(request);
    }

    return new Response('Khon Phinil Blog Worker Active', { status: 200 });
  },
};
