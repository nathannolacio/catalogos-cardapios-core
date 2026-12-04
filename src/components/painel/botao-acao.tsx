import { MSG_SUSPENSA } from "@/lib/cliente-regras";

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  somenteLeitura?: boolean;
  /** Estilo: classes de botão do projeto. */
  variante?: "botao" | "botao-sec" | "botao-perigo" | "nenhuma";
  /** Esconde o texto da dica (o botão ainda fica desativado e com title). */
  semDica?: boolean;
};

/** Botão de ação do painel: com a conta suspensa fica desativado e mostra a dica. */
export function BotaoAcao({ somenteLeitura = false, semDica = false, variante = "botao", disabled, title, className = "", children, ...resto }: Props) {
  return (
    <span className="inline-flex flex-col items-start gap-1">
      <button
        {...resto}
        disabled={disabled || somenteLeitura}
        title={somenteLeitura ? MSG_SUSPENSA : title}
        aria-describedby={somenteLeitura ? undefined : resto["aria-describedby"]}
        className={variante === "nenhuma" ? className : `${variante} min-h-11 ${className}`}
      >
        {children}
      </button>
      {somenteLeitura && !semDica && <span className="text-xs text-[#71717A]">{MSG_SUSPENSA}</span>}
    </span>
  );
}
