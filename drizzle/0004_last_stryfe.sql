CREATE TYPE "public"."tipo_catalogo" AS ENUM('servicos', 'produtos');--> statement-breakpoint
ALTER TABLE "tenants" ADD COLUMN "tipo" "tipo_catalogo" DEFAULT 'servicos' NOT NULL;