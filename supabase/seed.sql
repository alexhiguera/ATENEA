-- ATENEA — Datos de ejemplo (se aplican con `supabase db reset`).
-- Categorías por defecto basadas en la paleta sugerida del DESIGN_SYSTEM.

insert into public.categories (name, slug, color) values
  ('Herramientas IA', 'herramientas-ia', '#a78bfa'),
  ('Diseño & UI',     'diseno-ui',       '#2ee6d6'),
  ('Desarrollo',      'desarrollo',      '#3b82f6'),
  ('Seguridad',       'seguridad',       '#ff5d6c'),
  ('Recursos',        'recursos',        '#ffb13b')
on conflict (slug) do nothing;
