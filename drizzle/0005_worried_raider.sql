CREATE TYPE "public"."atacado_modo" AS ENUM('nao', 'quantidade', 'valor');--> statement-breakpoint
CREATE TABLE "formas_venda" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"tenant_id" uuid NOT NULL,
	"servico_id" uuid NOT NULL,
	"nome" text NOT NULL,
	"detalhe" text,
	"preco_centavos" integer,
	"atacado_centavos" integer,
	"atacado_qtd" integer,
	"ordem" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "tenants" ADD COLUMN "atacado_modo" "atacado_modo" DEFAULT 'nao' NOT NULL;--> statement-breakpoint
ALTER TABLE "tenants" ADD COLUMN "atacado_valor_centavos" integer;--> statement-breakpoint
ALTER TABLE "tenants" ADD COLUMN "pedido_minimo_centavos" integer;--> statement-breakpoint
ALTER TABLE "formas_venda" ADD CONSTRAINT "formas_venda_tenant_id_tenants_id_fk" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "formas_venda" ADD CONSTRAINT "formas_venda_servico_id_servicos_id_fk" FOREIGN KEY ("servico_id") REFERENCES "public"."servicos"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "formas_venda_tenant_servico_ordem_idx" ON "formas_venda" USING btree ("tenant_id","servico_id","ordem");--> statement-breakpoint
INSERT INTO "formas_venda" ("tenant_id", "servico_id", "nome", "preco_centavos", "ordem")
SELECT s."tenant_id", s."id", 'Unidade', s."preco_centavos", 0
FROM "servicos" s
JOIN "tenants" t ON t."id" = s."tenant_id"
WHERE t."tipo" = 'produtos'
  AND NOT EXISTS (SELECT 1 FROM "formas_venda" f WHERE f."servico_id" = s."id");
