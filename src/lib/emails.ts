export type ModeloEmail = { assunto: string; html: string; texto: string };

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function html(o: { titulo: string; corpo: string[]; botao?: { texto: string; link: string }; rodape: string[] }) {
  const p = (t: string, estilo: string) => `<p style="margin:14px 0 0;${estilo}">${esc(t)}</p>`;
  return `<!doctype html><html lang="pt-BR"><body style="margin:0;background:#F6F6F7;font-family:Inter,Arial,sans-serif;color:#18181B">
<div style="max-width:520px;margin:0 auto;padding:24px"><div style="background:#FFFFFF;border:1px solid #EBEBED;border-radius:16px;padding:28px 24px 32px">
<p style="margin:0;font-size:20px;line-height:1.3;font-weight:700">${esc(o.titulo)}</p>
${o.corpo.map((t) => p(t, "font-size:15px;line-height:1.6;color:#3F3F46")).join("\n")}
${o.botao ? `<p style="margin:22px 0 0"><a href="${esc(o.botao.link)}" style="display:inline-block;padding:14px 22px;border-radius:12px;background:#18181B;color:#FFFFFF;font-size:15px;font-weight:600;text-decoration:none">${esc(o.botao.texto)}</a></p>
<p style="margin:14px 0 0;font-size:12px;color:#71717A;word-break:break-all">Se o botão não abrir, copie este link: ${esc(o.botao.link)}</p>` : ""}
${o.rodape.map((t) => p(t, "font-size:13px;line-height:1.55;color:#71717A")).join("\n")}
</div></div></body></html>`;
}

function texto(o: { titulo: string; corpo: string[]; link?: string; rodape: string[] }) {
  return [o.titulo, ...o.corpo, ...(o.link ? [o.link] : []), ...o.rodape].join("\n\n");
}

const DUVIDAS = "Dúvidas? É só responder este e-mail.";

function validade(d: Date) {
  return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "America/Sao_Paulo" });
}

export function convite(p: { negocio: string; link: string; validoAte: Date }): ModeloEmail {
  const titulo = "Seu site está no ar";
  const corpo = [
    `Olá! O site do ${p.negocio} foi publicado.`,
    "Agora você mesma cuida dos serviços, preços, fotos e contatos pelo painel. Crie sua senha para começar.",
  ];
  const rodape = [`O link vale por 7 dias e só uma vez (até ${validade(p.validoAte)}).`, DUVIDAS];
  return {
    assunto: `Seu painel do ${p.negocio} está pronto`,
    html: html({ titulo, corpo, botao: { texto: "Criar minha senha", link: p.link }, rodape }),
    texto: texto({ titulo, corpo, link: p.link, rodape }),
  };
}

export function redefinirSenha(p: { link: string; negocio?: string }): ModeloEmail {
  const titulo = "Crie uma senha nova";
  const corpo = [
    `Recebemos um pedido para redefinir a senha do ${p.negocio ? `painel do ${p.negocio}` : "seu painel"}.`,
    "Se foi você, use o botão abaixo.",
  ];
  const rodape = [
    "O link vale por 1 hora e só uma vez.",
    "Se não foi você, ignore este e-mail: sua senha continua a mesma.",
    DUVIDAS,
  ];
  return {
    assunto: "Redefinir sua senha",
    html: html({ titulo, corpo, botao: { texto: "Redefinir senha", link: p.link }, rodape }),
    texto: texto({ titulo, corpo, link: p.link, rodape }),
  };
}

export function trocaDeEmail(p: { negocio: string; emailNovo: string }): ModeloEmail {
  const titulo = "O e-mail de acesso mudou";
  const corpo = [
    `O login do painel do ${p.negocio} agora é feito com o e-mail ${p.emailNovo}, a pedido seu ao suporte.`,
    "Sua senha continua a mesma.",
  ];
  const rodape = ["Não pediu essa troca? Responda este e-mail agora para falar com o suporte.", DUVIDAS];
  return {
    assunto: "Seu e-mail de acesso mudou",
    html: html({ titulo, corpo, rodape }),
    texto: texto({ titulo, corpo, rodape }),
  };
}
