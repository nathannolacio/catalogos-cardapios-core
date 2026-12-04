import { put, del } from "@vercel/blob";

export const FOTO_TIPOS = ["image/jpeg", "image/png", "image/webp"];
export const FOTO_MAX_BYTES = 2 * 1024 * 1024; // ADR-008

/**
 * Production usa o store de prod (BLOB_READ_WRITE_TOKEN).
 * Preview e Development usam o store de dev (BLOB_DEV_READ_WRITE_TOKEN), se existir.
 */
function tokenBlob() {
  if (process.env.VERCEL_ENV === "production") return process.env.BLOB_READ_WRITE_TOKEN;
  return process.env.BLOB_DEV_READ_WRITE_TOKEN || process.env.BLOB_READ_WRITE_TOKEN;
}

/** Arquivo escolhido? (campo vazio do formulário vem como File de 0 bytes.) */
export function temFoto(foto: FormDataEntryValue | null | undefined): foto is File {
  return foto instanceof File && foto.size > 0;
}

/** Mensagem de erro se o arquivo não pode ser aceito (só jpeg/png/webp, até 2 MB); null se ok. */
export function erroDaFoto(foto: File): string | null {
  if (!FOTO_TIPOS.includes(foto.type)) return "A foto precisa ser JPG, PNG ou WebP.";
  if (foto.size > FOTO_MAX_BYTES) return "A foto pode ter no máximo 2 MB.";
  return null;
}

/** Sobe a foto para servicos/{tenantId}/. Sem arquivo: undefined. Valida tipo e tamanho; lança se inválida ou sem Blob. */
export async function enviarFoto(tenantId: string, foto: FormDataEntryValue | null) {
  if (!temFoto(foto)) return undefined;
  const erro = erroDaFoto(foto);
  if (erro) throw new Error(erro);
  const token = tokenBlob();
  if (!token) {
    throw new Error("Upload de fotos indisponível: falta configurar o Vercel Blob.");
  }
  const ext = foto.type === "image/webp" ? "webp" : foto.type === "image/png" ? "png" : "jpg";
  const blob = await put(`servicos/${tenantId}/${crypto.randomUUID()}.${ext}`, foto, {
    access: "public",
    contentType: foto.type,
    token,
  });
  return blob.url;
}

export async function apagarFotos(urls: (string | null | undefined)[]) {
  const validas = urls.filter((u): u is string => !!u && u.includes(".blob.vercel-storage.com"));
  const token = tokenBlob();
  if (!validas.length || !token) return;
  try {
    await del(validas, { token });
  } catch (e) {
    console.error("Falha ao apagar fotos do Blob", e);
  }
}
