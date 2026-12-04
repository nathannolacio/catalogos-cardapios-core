CREATE TYPE "public"."aceite_origem" AS ENUM('marcado', 'lembrado');--> statement-breakpoint
ALTER TABLE "solicitacoes" ADD COLUMN "aceite_origem" "aceite_origem" DEFAULT 'marcado' NOT NULL;--> statement-breakpoint
ALTER TABLE "solicitacoes" ADD COLUMN "chave_envio" text;--> statement-breakpoint
CREATE UNIQUE INDEX "solicitacoes_tenant_chave_uq" ON "solicitacoes" USING btree ("tenant_id","chave_envio");