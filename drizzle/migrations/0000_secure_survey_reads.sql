DROP POLICY IF EXISTS "Public can read submissions for counts" ON public.survey_submissions;
REVOKE SELECT ON public.survey_submissions FROM anon, authenticated;

CREATE OR REPLACE FUNCTION public.get_atelier_counts()
RETURNS TABLE(atelier text, total bigint)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT atelier, count(*) FROM public.survey_submissions
  WHERE atelier IS NOT NULL GROUP BY atelier
$$;
GRANT EXECUTE ON FUNCTION public.get_atelier_counts() TO anon, authenticated;

DROP POLICY IF EXISTS "Public can read settings" ON public.survey_settings;
CREATE POLICY "Public can read capacity settings" ON public.survey_settings
  FOR SELECT USING (key LIKE 'atelier\_cap%');