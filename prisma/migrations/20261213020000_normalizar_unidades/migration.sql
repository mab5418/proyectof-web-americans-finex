-- Normaliza las unidades existentes a las opciones exactas del catálogo:
-- Pza, rollo, caja, docena, unidad.

UPDATE "Producto"
SET "unidadMedida" = CASE
  WHEN lower("unidadMedida") LIKE 'pza%' OR lower("unidadMedida") LIKE 'piez%' THEN 'Pza'
  WHEN lower("unidadMedida") LIKE 'rollo%' THEN 'rollo'
  WHEN lower("unidadMedida") LIKE 'caja%' THEN 'caja'
  WHEN lower("unidadMedida") LIKE 'docena%' THEN 'docena'
  ELSE 'unidad'
END;
