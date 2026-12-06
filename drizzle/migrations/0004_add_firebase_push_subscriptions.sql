CREATE TABLE public.fcm_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  token text NOT NULL UNIQUE,
  stop_ids text[] NOT NULL DEFAULT '{}',
  notify_alerts boolean NOT NULL DEFAULT true,
  notify_arrivals boolean NOT NULL DEFAULT true,
  arrival_minutes integer NOT NULL DEFAULT 5 CHECK (arrival_minutes BETWEEN 1 AND 30),
  notified jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT ALL ON public.fcm_subscriptions TO service_role;
ALTER TABLE public.fcm_subscriptions ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.upsert_fcm_subscription(_token text, _stop_ids text[], _alerts boolean, _arrivals boolean)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF char_length(_token) < 20 OR char_length(_token) > 4096 THEN
    RAISE EXCEPTION 'Invalid Firebase registration token';
  END IF;

  INSERT INTO public.fcm_subscriptions(token, stop_ids, notify_alerts, notify_arrivals)
  VALUES (_token, coalesce(_stop_ids[1:20], '{}'), _alerts, _arrivals)
  ON CONFLICT (token) DO UPDATE SET
    stop_ids = excluded.stop_ids,
    notify_alerts = excluded.notify_alerts,
    notify_arrivals = excluded.notify_arrivals,
    updated_at = now();
END;
$$;

CREATE OR REPLACE FUNCTION public.delete_fcm_subscription(_token text)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  DELETE FROM public.fcm_subscriptions WHERE token = _token;
$$;

REVOKE EXECUTE ON FUNCTION public.upsert_fcm_subscription(text,text[],boolean,boolean) FROM public, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.delete_fcm_subscription(text) FROM public, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.upsert_fcm_subscription(text,text[],boolean,boolean) TO service_role;
GRANT EXECUTE ON FUNCTION public.delete_fcm_subscription(text) TO service_role;