CREATE TABLE public.wrapped_counts (
  kind text NOT NULL,
  key text NOT NULL,
  day date NOT NULL DEFAULT (now() AT TIME ZONE 'Europe/Madrid')::date,
  n bigint NOT NULL DEFAULT 0,
  PRIMARY KEY (kind, key, day)
);
GRANT ALL ON public.wrapped_counts TO service_role;
ALTER TABLE public.wrapped_counts ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.track_wrapped_event(_kind text, _key text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF _kind NOT IN ('visit','device','section','stop','line') THEN RETURN; END IF;
  IF _key IS NULL OR length(_key) = 0 OR length(_key) > 80 OR _key !~ '^[A-Za-z0-9_./-]+$' THEN RETURN; END IF;
  INSERT INTO public.wrapped_counts(kind, key, n) VALUES (_kind, _key, 1)
  ON CONFLICT (kind, key, day) DO UPDATE SET n = wrapped_counts.n + 1;
END $$;

CREATE OR REPLACE FUNCTION public.get_wrapped_stats(_from date, _to date)
RETURNS TABLE(kind text, key text, total bigint, first_day date, last_day date)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT kind, key, sum(n)::bigint, min(day), max(day) FROM public.wrapped_counts
  WHERE day BETWEEN _from AND _to GROUP BY kind, key
$$;

REVOKE ALL ON FUNCTION public.track_wrapped_event(text,text) FROM public;
REVOKE ALL ON FUNCTION public.get_wrapped_stats(date,date) FROM public;
GRANT EXECUTE ON FUNCTION public.track_wrapped_event(text,text) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.get_wrapped_stats(date,date) TO anon, authenticated, service_role;