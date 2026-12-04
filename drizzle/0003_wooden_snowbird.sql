ALTER TABLE "convites" RENAME COLUMN "token" TO "token_hash";--> statement-breakpoint
ALTER TABLE "convites" DROP CONSTRAINT "convites_token_unique";--> statement-breakpoint
ALTER TABLE "convites" ADD CONSTRAINT "convites_token_hash_unique" UNIQUE("token_hash");--> statement-breakpoint
-- Convites em aberto continuam valendo: troca o token pelo seu SHA-256 (hex).
UPDATE "convites" SET "token_hash" = encode(sha256(convert_to("token_hash", 'UTF8')), 'hex');
