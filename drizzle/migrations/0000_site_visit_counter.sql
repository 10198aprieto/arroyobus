CREATE TABLE IF NOT EXISTS public.site_visit_stats (id int PRIMARY KEY DEFAULT 1 CHECK (id = 1), total bigint NOT NULL DEFAULT 0, updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.site_visit_stats TO anon, authenticated;
GRANT ALL ON public.site_visit_stats TO service_role;
ALTER TABLE public.site_visit_stats ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Lectura pública del contador" ON public.site_visit_stats;
CREATE POLICY "Lectura pública del contador" ON public.site_visit_stats FOR SELECT TO anon, authenticated USING (true);
INSERT INTO public.site_visit_stats (id, total) VALUES (1, 3939) ON CONFLICT (id) DO NOTHING;
CREATE OR REPLACE FUNCTION public.increment_site_visits() RETURNS bigint LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  UPDATE public.site_visit_stats SET total = total + 1, updated_at = now() WHERE id = 1 RETURNING total;
$$;
REVOKE ALL ON FUNCTION public.increment_site_visits() FROM public;
GRANT EXECUTE ON FUNCTION public.increment_site_visits() TO anon, authenticated;