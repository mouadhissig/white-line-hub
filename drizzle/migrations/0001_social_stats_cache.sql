CREATE TABLE public.social_stats_cache (platform text PRIMARY KEY, stats jsonb NOT NULL, updated_at timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.social_stats_cache TO service_role;
ALTER TABLE public.social_stats_cache ENABLE ROW LEVEL SECURITY;
INSERT INTO public.social_stats_cache (platform, stats) VALUES ('instagram', '{"followers":293,"posts":3,"totalLikes":222}');