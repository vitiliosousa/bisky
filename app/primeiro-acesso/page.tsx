"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { KeyRound, Loader2, Mail } from "lucide-react";
import { ApiError } from "@/lib/api";
import { clearAuth, fetchMe, isAuthenticated, trocarCredenciais } from "@/lib/auth";

/** Primeiro acesso: obriga a trocar o email e a senha iniciais antes de usar a plataforma. */
export default function PrimeiroAcessoPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [pronto, setPronto] = useState(false);
  const [erro, setErro] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isAuthenticated()) {
      router.replace("/login");
      return;
    }
    fetchMe()
      .then((me) => {
        if (!me.mustChangePassword) {
          router.replace(me.isAdmin ? "/admin" : "/dashboard");
          return;
        }
        setEmail(me.email);
        setIsAdmin(me.isAdmin);
        setPronto(true);
      })
      .catch(() => {
        clearAuth();
        router.replace("/login");
      });
  }, [router]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErro("");
    const data = new FormData(e.currentTarget);
    const novoEmail = String(data.get("email") ?? "").trim();
    const senhaAtual = String(data.get("atual") ?? "");
    const novaSenha = String(data.get("nova") ?? "");
    const confirmar = String(data.get("confirmar") ?? "");

    if (novaSenha !== confirmar) {
      setErro("As senhas não coincidem.");
      return;
    }
    setLoading(true);
    try {
      await trocarCredenciais({
        senhaAtual,
        novaSenha,
        novoEmail: novoEmail && novoEmail.toLowerCase() !== email.toLowerCase() ? novoEmail : undefined,
      });
      router.replace(isAdmin ? "/admin" : "/dashboard");
    } catch (err) {
      setErro(err instanceof ApiError ? err.message : "Não foi possível guardar. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  if (!pronto) {
    return <div className="flex min-h-dvh items-center justify-center bg-white text-sm text-muted">A carregar…</div>;
  }

  const campo =
    "mt-1.5 flex h-10 items-center gap-2.5 rounded-full border border-line bg-[#f8f8f9] px-4 transition-all focus-within:border-strawberry focus-within:bg-white focus-within:ring-2 focus-within:ring-strawberry/15";
  const input =
    "min-w-0 flex-1 bg-transparent text-sm font-normal normal-case text-ink outline-none placeholder:text-muted/50";

  return (
    <div className="flex min-h-dvh items-center justify-center bg-white px-6 py-10">
      <div className="w-full max-w-84">
        <div className="mb-8 flex justify-center">
          <img src="/Bisky Logo.svg" alt="Bisky" className="h-11 w-auto" />
        </div>
        <div className="mb-7 text-center">
          <h1 className="text-2xl font-bold tracking-tight text-ink">Primeiro acesso</h1>
          <p className="mt-1.5 text-sm text-muted">
            Por segurança, defina o seu email e uma nova senha antes de continuar.
          </p>
        </div>

        <form onSubmit={onSubmit} className="space-y-3">
          <label className="lbl">
            Email
            <span className={campo}>
              <Mail className="size-4 shrink-0 text-muted" strokeWidth={1.75} />
              <input
                name="email"
                type="email"
                required
                defaultValue={email}
                autoCapitalize="none"
                spellCheck={false}
                className={input}
              />
            </span>
          </label>
          <label className="lbl">
            Senha actual
            <span className={campo}>
              <KeyRound className="size-4 shrink-0 text-muted" strokeWidth={1.75} />
              <input name="atual" type="password" required autoComplete="current-password" className={input} />
            </span>
          </label>
          <label className="lbl">
            Nova senha
            <span className={campo}>
              <KeyRound className="size-4 shrink-0 text-muted" strokeWidth={1.75} />
              <input
                name="nova"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                placeholder="Mínimo 8 caracteres"
                className={input}
              />
            </span>
          </label>
          <label className="lbl">
            Confirmar nova senha
            <span className={campo}>
              <KeyRound className="size-4 shrink-0 text-muted" strokeWidth={1.75} />
              <input name="confirmar" type="password" required minLength={8} autoComplete="new-password" className={input} />
            </span>
          </label>

          {erro && (
            <p className="rounded-full bg-strawberry-soft px-4 py-2.5 text-sm font-medium text-strawberry" role="alert">
              {erro}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="mt-1 flex h-10 w-full items-center justify-center gap-2 rounded-full bg-strawberry text-sm font-semibold text-white shadow-sm shadow-strawberry/30 transition hover:brightness-110 active:scale-[0.98] disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="size-4 animate-spin" strokeWidth={2} />A guardar…
              </>
            ) : (
              "Guardar e continuar"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
