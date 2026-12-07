-- ============================================================================
-- MIGRATION V13: Menu Review 11 (A/W 2026, go-live 21/10/2026)
-- Poke House Arena — Apply in Supabase SQL Editor
--
-- O QUE FAZ:
-- O Slop Clock online sorteia as receitas da tabela arena_recipes (servidor).
-- Sem esta migração, o modo online continua a sortear receitas que saíram
-- do menu (Hummus & Avo, Exotic Salmon, Grilled Halloumi, Lime & Mango Shrimp)
-- e a The Caesar antiga.
--
-- COMO:
-- 1. A tabela passa a chamar-se arena_recipes_catalog e ganha a coluna is_active.
--    (As receitas antigas não são apagadas: arena_round_challenges tem FK para
--    elas e o histórico das rondas mantém-se.)
-- 2. É criada uma VIEW arena_recipes só com as receitas ativas. As funções RPC
--    existentes (get_or_create_active_challenge / submit_slop_clock_bowl_completion)
--    continuam a ler "arena_recipes" e passam automaticamente a ver só o menu atual.
-- 3. Atualiza a The Caesar (SB-TC-02), cria Roasted Pumpkin & Feta e Super Protein,
--    e desativa as 4 receitas eliminadas.
--
-- Pode ser corrida mais do que uma vez sem problemas.
-- ============================================================================

BEGIN;

-- 1. Renomear a tabela para catálogo (só na primeira execução)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'arena_recipes' AND table_type = 'BASE TABLE'
  ) THEN
    ALTER TABLE public.arena_recipes RENAME TO arena_recipes_catalog;
  END IF;
END $$;

ALTER TABLE public.arena_recipes_catalog
  ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE;

ALTER TABLE public.arena_recipes_catalog
  ADD COLUMN IF NOT EXISTS menu_review TEXT;

-- 2. View com o menu ativo (mesmo nome que as funções já usam)
CREATE OR REPLACE VIEW public.arena_recipes AS
  SELECT id, name, category, variants, created_at
  FROM public.arena_recipes_catalog
  WHERE is_active;

GRANT SELECT ON public.arena_recipes TO anon, authenticated;

-- 3. Receitas eliminadas no MR11
UPDATE public.arena_recipes_catalog
SET is_active = FALSE
WHERE id IN ('hummus_avo', 'exotic_salmon', 'grilled_halloumi', 'lime_mango_shrimp');

-- 4. Receitas novas / alteradas no MR11
INSERT INTO public.arena_recipes_catalog (id, name, category, variants, is_active, menu_review) VALUES
(
  'roasted_pumpkin_feta', 'Roasted Pumpkin & Feta 🎃', 'HOUSE',
  '{
    "Regular": {
      "base": ["Espelta", "Espelta"],
      "sauce_base": ["Não leva"],
      "greens": ["Couve-Flor Temperada", "Abóbora Assada", "Abacate", "Azeitonas"],
      "protein": ["Feta", "Feta"],
      "sauce_final": ["Azeite de Limão"],
      "crispy": ["Nozes com Mel"],
      "sesame": ["Não"]
    },
    "Large": {
      "base": ["Espelta", "Espelta", "Espelta"],
      "sauce_base": ["Não leva"],
      "greens": ["Couve-Flor Temperada", "Abóbora Assada", "Abóbora Assada", "Abacate", "Azeitonas"],
      "protein": ["Feta", "Feta", "Feta"],
      "sauce_final": ["Azeite de Limão"],
      "crispy": ["Nozes com Mel"],
      "sesame": ["Não"]
    }
  }'::jsonb,
  TRUE, 'MR11'
),
(
  'the_caesar', 'The Caesar 🥗', 'GREEN',
  '{
    "Regular": {
      "base": ["Alface", "Alface", "Alface"],
      "sauce_base": ["Azeite"],
      "greens": ["Abacate", "Tomate Cherry", "Tomate Cherry", "Grana Padano"],
      "protein": ["Frango", "Frango", "Frango"],
      "sauce_final": ["Creamy Caesar"],
      "crispy": ["Cebola Crocante", "Lima"],
      "sesame": ["Não"]
    }
  }'::jsonb,
  TRUE, 'MR11'
),
(
  'super_protein', 'Super Protein 💪', 'GREEN',
  '{
    "Regular": {
      "base": ["Quinoa", "Espinafres", "Espinafres"],
      "sauce_base": ["Azeite de Limão"],
      "greens": ["Abacate", "Edamame", "Tomate Cherry", "Grana Padano"],
      "protein": ["Frango Teriyaki", "Frango Teriyaki", "Frango Teriyaki"],
      "sauce_final": ["Não leva"],
      "crispy": ["Amêndoa"],
      "sesame": ["Sim"]
    }
  }'::jsonb,
  TRUE, 'MR11'
)
ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  category = EXCLUDED.category,
  variants = EXCLUDED.variants,
  is_active = EXCLUDED.is_active,
  menu_review = EXCLUDED.menu_review;

-- 5. Fechar desafios ainda ativos de receitas que saíram do menu
UPDATE public.arena_round_challenges
SET challenge_status = 'invalidated'
WHERE challenge_status = 'active'
  AND recipe_id IN ('hummus_avo', 'exotic_salmon', 'grilled_halloumi', 'lime_mango_shrimp');

COMMIT;

-- Verificação rápida (deve listar 10 receitas: 8 HOUSE + 2 GREEN):
-- SELECT id, name, category FROM public.arena_recipes ORDER BY category, name;
