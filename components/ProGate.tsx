import { Lock, Sparkles } from "lucide-react";

export function ProGate({
  titulo,
  descricao,
  plano = "Pro",
}: {
  titulo: string;
  descricao: string;
  /** Plano que desbloqueia a funcionalidade (Pro ou Business). */
  plano?: "Pro" | "Business";
}) {
  return (
    <div className="animate-in card flex flex-col items-center gap-4 py-12 text-center">
      <span className="flex size-14 items-center justify-center rounded-full bg-strawberry-soft text-strawberry">
        <Lock className="size-6" strokeWidth={1.75} />
      </span>
      <div className="max-w-sm space-y-1.5">
        <p className="inline-flex items-center gap-1 rounded-full bg-caramel-soft px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-wide text-caramel">
          <Sparkles className="size-3" strokeWidth={2.25} />
          Bisky {plano}
        </p>
        <h2 className="text-lg font-semibold text-ink">{titulo}</h2>
        <p className="text-sm text-muted">{descricao}</p>
      </div>
      <a
        href={`mailto:ola@bisky.app?subject=${encodeURIComponent(`Upgrade para Bisky ${plano}`)}`}
        className="inline-flex h-11 items-center justify-center rounded-full bg-strawberry px-6 text-sm font-semibold text-white shadow-sm shadow-strawberry/30 transition hover:brightness-110"
      >
        Falar sobre o Bisky {plano}
      </a>
    </div>
  );
}

/** Selo compacto "Pro" para itens de menu/secções bloqueadas. */
export function ProBadge({ plano = "Pro" }: { plano?: "Pro" | "Business" }) {
  return (
    <span className="inline-flex items-center gap-0.5 rounded-full bg-caramel-soft px-1.5 py-0.5 text-[0.6rem] font-bold uppercase tracking-wide text-caramel">
      {plano}
    </span>
  );
}
