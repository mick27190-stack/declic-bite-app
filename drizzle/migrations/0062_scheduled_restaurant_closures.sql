ALTER TABLE public.restaurant_closures ADD COLUMN start_at timestamptz;
ALTER TABLE public.restaurant_closures ADD CONSTRAINT restaurant_closures_period_check CHECK (start_at IS NULL OR end_at IS NULL OR end_at > start_at);
CREATE OR REPLACE FUNCTION public.active_site_closure_type(_restaurant text) RETURNS text LANGUAGE sql STABLE SET search_path TO 'public' AS $$
 SELECT c.closure_type FROM public.restaurant_closures c WHERE c.is_active = true AND (c.start_at IS NULL OR c.start_at <= now()) AND (c.end_at IS NULL OR c.end_at > now()) AND (c.site = 'all' OR c.site = public.restaurant_to_site(_restaurant)) ORDER BY CASE WHEN c.closure_type = 'site' THEN 0 ELSE 1 END, c.created_at DESC LIMIT 1
$$;
CREATE OR REPLACE FUNCTION public.is_site_manually_closed(_restaurant text) RETURNS boolean LANGUAGE sql STABLE SET search_path TO 'public' AS $$
 SELECT public.active_site_closure_type(_restaurant) IS NOT NULL
$$;