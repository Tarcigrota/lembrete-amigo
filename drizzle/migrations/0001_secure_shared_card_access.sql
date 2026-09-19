DROP POLICY IF EXISTS "public shared cards" ON public.cards;
REVOKE SELECT ON public.cards FROM anon;