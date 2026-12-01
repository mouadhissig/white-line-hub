CREATE TABLE public.clinical_cases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  scenario text NOT NULL,
  vitals text,
  options text[] NOT NULL,
  correct_index int NOT NULL,
  explanation text NOT NULL,
  reveal_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.clinical_cases TO service_role;
ALTER TABLE public.clinical_cases ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.case_votes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  case_id uuid NOT NULL REFERENCES public.clinical_cases(id) ON DELETE CASCADE,
  option_index int NOT NULL,
  device_id text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (case_id, device_id)
);
GRANT ALL ON public.case_votes TO service_role;
ALTER TABLE public.case_votes ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.chronicles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  content text NOT NULL,
  category text NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  likes int NOT NULL DEFAULT 0,
  device_id text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.chronicles TO service_role;
ALTER TABLE public.chronicles ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.chronicle_likes (
  chronicle_id uuid NOT NULL REFERENCES public.chronicles(id) ON DELETE CASCADE,
  device_id text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (chronicle_id, device_id)
);
GRANT ALL ON public.chronicle_likes TO service_role;
ALTER TABLE public.chronicle_likes ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.get_active_case(p_device_id text)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE c record; v_counts jsonb; v_mine int; v_revealed boolean;
BEGIN
  SELECT * INTO c FROM clinical_cases ORDER BY created_at DESC LIMIT 1;
  IF NOT FOUND THEN RETURN NULL; END IF;
  v_revealed := now() >= c.reveal_at;
  SELECT coalesce(jsonb_agg(jsonb_build_object('option', i - 1, 'total',
    (SELECT count(*) FROM case_votes v WHERE v.case_id = c.id AND v.option_index = i - 1)) ORDER BY i), '[]'::jsonb)
    INTO v_counts FROM generate_series(1, array_length(c.options, 1)) i;
  SELECT option_index INTO v_mine FROM case_votes WHERE case_id = c.id AND device_id = p_device_id;
  RETURN jsonb_build_object('id', c.id, 'title', c.title, 'scenario', c.scenario, 'vitals', c.vitals,
    'options', to_jsonb(c.options), 'reveal_at', c.reveal_at, 'revealed', v_revealed,
    'correct_index', CASE WHEN v_revealed THEN c.correct_index END,
    'explanation', CASE WHEN v_revealed THEN c.explanation END,
    'counts', v_counts, 'my_vote', v_mine);
END $$;

CREATE OR REPLACE FUNCTION public.vote_case(p_case_id uuid, p_option int, p_device_id text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE c record;
BEGIN
  IF p_device_id IS NULL OR length(p_device_id) < 8 OR length(p_device_id) > 100 THEN
    RETURN jsonb_build_object('error', 'Appareil invalide.');
  END IF;
  SELECT * INTO c FROM clinical_cases WHERE id = p_case_id;
  IF NOT FOUND THEN RETURN jsonb_build_object('error', 'Cas introuvable.'); END IF;
  IF now() >= c.reveal_at THEN RETURN jsonb_build_object('error', 'Les votes sont clos.'); END IF;
  IF p_option < 0 OR p_option >= array_length(c.options, 1) THEN
    RETURN jsonb_build_object('error', 'Choix invalide.');
  END IF;
  INSERT INTO case_votes (case_id, option_index, device_id) VALUES (p_case_id, p_option, p_device_id)
  ON CONFLICT (case_id, device_id) DO NOTHING;
  RETURN jsonb_build_object('success', true);
END $$;

CREATE OR REPLACE FUNCTION public.get_chronicles(p_device_id text)
RETURNS TABLE(id uuid, content text, category text, likes int, created_at timestamptz, liked boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT ch.id, ch.content, ch.category, ch.likes, ch.created_at,
    EXISTS (SELECT 1 FROM chronicle_likes l WHERE l.chronicle_id = ch.id AND l.device_id = p_device_id)
  FROM chronicles ch WHERE ch.status = 'approved' ORDER BY ch.created_at DESC LIMIT 100;
$$;

CREATE OR REPLACE FUNCTION public.submit_chronicle(p_content text, p_category text, p_device_id text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_text text := btrim(coalesce(p_content, ''));
BEGIN
  IF length(v_text) < 20 OR length(v_text) > 600 THEN
    RETURN jsonb_build_object('error', 'Votre histoire doit faire entre 20 et 600 caractères.');
  END IF;
  IF p_category NOT IN ('PremiereGarde', 'FousRires', 'ConseilsDeStage', 'MomentTouchant') THEN
    RETURN jsonb_build_object('error', 'Catégorie invalide.');
  END IF;
  IF p_device_id IS NULL OR length(p_device_id) < 8 OR length(p_device_id) > 100 THEN
    RETURN jsonb_build_object('error', 'Appareil invalide.');
  END IF;
  IF (SELECT count(*) FROM chronicles WHERE device_id = p_device_id AND created_at > now() - interval '1 day') >= 3 THEN
    RETURN jsonb_build_object('error', 'Limite atteinte : 3 histoires par jour maximum.');
  END IF;
  INSERT INTO chronicles (content, category, device_id) VALUES (v_text, p_category, p_device_id);
  RETURN jsonb_build_object('success', true);
END $$;

CREATE OR REPLACE FUNCTION public.like_chronicle(p_chronicle_id uuid, p_device_id text)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_rows int;
BEGIN
  IF p_device_id IS NULL OR length(p_device_id) < 8 OR length(p_device_id) > 100 THEN
    RETURN jsonb_build_object('error', 'Appareil invalide.');
  END IF;
  IF NOT EXISTS (SELECT 1 FROM chronicles WHERE id = p_chronicle_id AND status = 'approved') THEN
    RETURN jsonb_build_object('error', 'Histoire introuvable.');
  END IF;
  INSERT INTO chronicle_likes (chronicle_id, device_id) VALUES (p_chronicle_id, p_device_id) ON CONFLICT DO NOTHING;
  GET DIAGNOSTICS v_rows = ROW_COUNT;
  IF v_rows > 0 THEN UPDATE chronicles SET likes = likes + 1 WHERE id = p_chronicle_id; END IF;
  RETURN jsonb_build_object('success', true);
END $$;

REVOKE ALL ON FUNCTION public.get_active_case(text), public.vote_case(uuid, int, text), public.get_chronicles(text),
  public.submit_chronicle(text, text, text), public.like_chronicle(uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_active_case(text), public.vote_case(uuid, int, text), public.get_chronicles(text),
  public.submit_chronicle(text, text, text), public.like_chronicle(uuid, text) TO anon, authenticated;

INSERT INTO public.clinical_cases (title, scenario, vitals, options, correct_index, explanation, reveal_at) VALUES (
  'Douleur thoracique aux urgences',
  'Monsieur K., 58 ans, fumeur et diabétique, arrive aux urgences avec une douleur thoracique rétrosternale constrictive irradiant vers le bras gauche et la mâchoire, depuis 40 minutes, accompagnée de sueurs et de nausées.',
  'TA 150/95 mmHg · FC 102 bpm · SpO2 94 % · FR 22/min · Glycémie 1,80 g/L',
  ARRAY['Crise d''angoisse', 'Syndrome coronarien aigu (infarctus)', 'Reflux gastro-œsophagien', 'Pneumothorax'],
  1,
  'Il s''agit d''un syndrome coronarien aigu jusqu''à preuve du contraire : douleur constrictive irradiante, sueurs, terrain à risque (tabac, diabète). Rôle infirmier : alerter immédiatement le médecin, ECG 12 dérivations en moins de 10 minutes, installer le patient au repos en position demi-assise, poser une voie veineuse, surveiller les constantes et la douleur, préparer le bilan (troponine) et le traitement prescrit.',
  date_trunc('day', now()) + interval '7 days' + interval '18 hours'
);