CREATE OR REPLACE FUNCTION public.get_site_visits() RETURNS bigint LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT total FROM public.site_visit_stats WHERE id = 1;
$$;
REVOKE ALL ON FUNCTION public.get_site_visits() FROM public;
GRANT EXECUTE ON FUNCTION public.get_site_visits() TO anon, authenticated;
DROP POLICY IF EXISTS "Lectura pública del contador" ON public.site_visit_stats;
REVOKE SELECT ON public.site_visit_stats FROM anon, authenticated;