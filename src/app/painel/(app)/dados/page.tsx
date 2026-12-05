import { exigirCliente } from "@/lib/cliente";
import { config, urlDoSite } from "@/lib/config";
import { vocabulario } from "@/lib/vocabulario";
import { precoParaInput } from "@/lib/formato";
import { DadosForm } from "./dados-form";
import { RegrasVenda } from "./regras-venda";

const PLANOS = { start: "Start", pro: "Pro" } as const;
const STATUS = { previa: "Em prévia", ativo: "Ativo", suspenso: "Suspenso" } as const;

/** 5531987654321 -> (31) 98765-4321. Outro formato: devolve como está. */
function formatarWhatsapp(v: string | null) {
  if (!v) return "";
  const m = /^55(\d{2})(9\d{4})(\d{4})$/.exec(v);
  return m ? `(${m[1]}) ${m[2]}-${m[3]}` : v;
}

export default async function Pagina() {
  const { tenant, sessao, somenteLeitura } = await exigirCliente();
  const site = urlDoSite(tenant.slug);
  // 007 r3: a cliente vê o tipo só como informação; só o Nathan troca, no admin.
  const v = vocabulario(tenant.tipo);
  const regras =
    tenant.tipo === "produtos" ? (
      <RegrasVenda
        somenteLeitura={somenteLeitura}
        inicial={{ modo: tenant.atacadoModo, valor: precoParaInput(tenant.atacadoValorCentavos), minimo: precoParaInput(tenant.pedidoMinimoCentavos) }}
      />
    ) : null;
  return (
    <DadosForm
      regras={regras}
      somenteLeitura={somenteLeitura}
      dados={{
        nome: tenant.nome,
        whatsapp: formatarWhatsapp(tenant.whatsapp),
        instagram: tenant.instagram ? `@${tenant.instagram.replace(/^@/, "")}` : "",
        endereco: tenant.endereco ?? "",
        mapsUrl: tenant.mapsUrl ?? "",
        horario: tenant.horario ?? "",
      }}
      fixos={[
        ["Endereço do site", site ? site.replace(/^https?:\/\//, "") : tenant.slug],
        ["Tipo do catálogo", v.tipo],
        ["Plano", PLANOS[tenant.plano]],
        ["Status", STATUS[tenant.status]],
        ["E-mail de acesso", sessao.user.email],
      ]}
      suporte={config.suporte.email}
      textos={{ ajudaWhatsapp: v.ajudaWhatsapp, avisoSemWhatsapp: v.avisoSemWhatsapp }}
    />
  );
}
