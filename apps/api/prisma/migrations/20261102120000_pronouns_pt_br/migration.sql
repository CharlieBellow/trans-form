-- Sincroniza o histórico de migrations com o schema atual (mudanças aplicadas
-- antes via `db push`) e renomeia os pronomes NEUTRAL/PREFER_NOT_TO_SAY para
-- NEUTRO/PREFIRO_NAO_DIZER. Idempotente: roda tanto em banco novo quanto no
-- banco que já recebeu o `db push`, sem perder dados.

-- Remove o slug de pessoa
DROP INDEX IF EXISTS "people_slug_key";
ALTER TABLE "people" DROP COLUMN IF EXISTS "slug";

-- Cria ou renomeia o enum Pronouns
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'Pronouns') THEN
    CREATE TYPE "Pronouns" AS ENUM ('ELE_DELE', 'ELA_DELA', 'ELU_DELU', 'OUTROS', 'NEUTRO', 'PREFIRO_NAO_DIZER');
  ELSE
    IF EXISTS (
      SELECT 1 FROM pg_enum e JOIN pg_type t ON t.oid = e.enumtypid
      WHERE t.typname = 'Pronouns' AND e.enumlabel = 'NEUTRAL'
    ) THEN
      ALTER TYPE "Pronouns" RENAME VALUE 'NEUTRAL' TO 'NEUTRO';
    END IF;

    IF EXISTS (
      SELECT 1 FROM pg_enum e JOIN pg_type t ON t.oid = e.enumtypid
      WHERE t.typname = 'Pronouns' AND e.enumlabel = 'PREFER_NOT_TO_SAY'
    ) THEN
      ALTER TYPE "Pronouns" RENAME VALUE 'PREFER_NOT_TO_SAY' TO 'PREFIRO_NAO_DIZER';
    END IF;
  END IF;
END $$;

-- Converte people.pronouns de TEXT para "Pronouns"[]
DO $$
BEGIN
  IF (
    SELECT data_type FROM information_schema.columns
    WHERE table_schema = current_schema() AND table_name = 'people' AND column_name = 'pronouns'
  ) = 'text' THEN
    ALTER TABLE "people" ALTER COLUMN "pronouns" DROP NOT NULL;
    ALTER TABLE "people" ALTER COLUMN "pronouns" TYPE "Pronouns"[] USING ARRAY["pronouns"]::"Pronouns"[];
  END IF;
END $$;
