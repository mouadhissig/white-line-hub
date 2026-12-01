import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

async function loadLastStats() {
  try {
    const { data } = await db.from("social_stats_cache").select("stats").eq("platform", "instagram").maybeSingle();
    return data?.stats ?? fallbackStats;
  } catch { return fallbackStats; }
}

async function saveLastStats(stats: any) {
  try { await db.from("social_stats_cache").upsert({ platform: "instagram", stats, updated_at: new Date().toISOString() }); } catch (_) { /* ignore */ }
}

// Allowed origins for CORS
const allowedOrigins = [
  "https://whitelineissig.me",
  "https://www.whitelineissig.me",
  "https://whiteline.live",
  "https://www.whiteline.live",
  "http://localhost:8080",
  "http://localhost:5173",
  "http://localhost:3000",
];

function isAllowedOrigin(origin: string): boolean {
  if (!origin) return false;
  if (allowedOrigins.includes(origin)) return true;

  try {
    const { hostname } = new URL(origin);
    return (
      hostname.endsWith(".lovableproject.com") ||
      hostname.endsWith(".lovable.app") ||
      hostname.endsWith(".netlify.app")
    );
  } catch {
    return false;
  }
}

function getCorsHeaders(req: Request): Record<string, string> {
  const origin = req.headers.get("Origin") || "";
  const allowOrigin = isAllowedOrigin(origin) ? origin : allowedOrigins[0];

  return {
    "Access-Control-Allow-Origin": allowOrigin,
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Credentials": "true",
    Vary: "Origin",
  };
}

// Simple in-memory cache
let cachedData: { stats: any; timestamp: number } | null = null;
const CACHE_TTL = 10 * 60 * 1000; // 10 minutes cache (RapidAPI has rate limits)

// Simple rate limiting
const requestCounts = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT = 20;
const RATE_WINDOW = 60 * 1000;

function getRateLimitKey(req: Request): string {
  return req.headers.get('x-forwarded-for') || 
         req.headers.get('cf-connecting-ip') || 
         'unknown';
}

function isRateLimited(key: string): boolean {
  const now = Date.now();
  const record = requestCounts.get(key);
  
  if (!record || now > record.resetTime) {
    requestCounts.set(key, { count: 1, resetTime: now + RATE_WINDOW });
    return false;
  }
  
  if (record.count >= RATE_LIMIT) {
    return true;
  }
  
  record.count++;
  return false;
}

// Default fallback stats
// Unknown values are shown as "—" on the site instead of made-up numbers
const fallbackStats = { followers: null, posts: null, totalLikes: null };

serve(async (req) => {
  const corsHeaders = getCorsHeaders(req);

  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const clientKey = getRateLimitKey(req);
    if (isRateLimited(clientKey)) {
      console.log('Rate limit exceeded for client');
      return new Response(
        JSON.stringify({ error: 'Too many requests', stats: fallbackStats }),
        { 
          status: 429, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json', 'Retry-After': '60' } 
        }
      );
    }

    const now = Date.now();
    if (cachedData && (now - cachedData.timestamp) < CACHE_TTL) {
      console.log('Returning cached stats');
      return new Response(
        JSON.stringify({ stats: cachedData.stats }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const rapidApiKey = Deno.env.get('RAPIDAPI_KEY');
    const rapidApiHost = Deno.env.get('RAPIDAPI_INSTAGRAM_HOST');
    const instagramUsername = 'whiteline_issig'; // Your Instagram username

    if (!rapidApiKey) {
      console.log('API credentials not configured, returning placeholder data');
      return new Response(
        JSON.stringify({ stats: fallbackStats, isPlaceholder: true }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Fetching Instagram stats...');
    const host = 'instagram-statistics-api.p.rapidapi.com';
    const userInfoResponse = await fetch(
      `https://${host}/community?url=${encodeURIComponent('https://www.instagram.com/' + instagramUsername + '/')}`,
      { headers: { 'x-rapidapi-key': rapidApiKey, 'x-rapidapi-host': host } }
    );
    if (!userInfoResponse.ok) {
      console.error('API error:', userInfoResponse.status, (await userInfoResponse.text()).slice(0, 300));
      return new Response(JSON.stringify({ stats: await loadLastStats(), stale: true }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }
    const userData = await userInfoResponse.json();
    console.log('Successfully fetched stats');

    const stats = extractStats(userData);

    // Update cache
    cachedData = { stats, timestamp: now };
    if (stats.followers !== null) await saveLastStats(stats);

    return new Response(
      JSON.stringify({ stats }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error fetching stats:', error);
    return new Response(
      JSON.stringify({ stats: await loadLastStats(), stale: true }),
      { 
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    );
  }
});

function extractStats(userData: any): { followers: number | null; posts: number | null; totalLikes: number | null } {
  const d = userData?.data || userData || {};
  const num = (v: unknown) => (typeof v === 'number' && isFinite(v) ? v : null);
  const followers = num(d.usersCount) ?? num(d.followers) ?? null;
  const list = Array.isArray(d.lastPosts) ? d.lastPosts : [];
  const posts = num(d.postsCount) ?? num(d.mediaCount) ?? (list.length ? list.length : null);
  let likes = 0, found = false;
  for (const p of list) {
    const l = num(p?.likes) ?? num(p?.likesCount) ?? num(p?.like_count);
    if (l !== null) { likes += l; found = true; }
  }
  return { followers, posts, totalLikes: found ? likes : null };
}
