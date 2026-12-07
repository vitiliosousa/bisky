"use client";

import { api } from "@/lib/api";
import { fetchMe, setToken } from "@/lib/auth";
import { toast } from "@/components/ui";
import { KeyRound, Mail, Pencil, UserRound } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

function initials(nome: string) {
  return nome.trim().split(/\s+/).slice(0, 2).map(w => w[0]?.toUpperCase() ?? "").join("");
}

export default function AdminPerfilPage() {
  const [email, setEmail] = useState("");
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [endereco, setEndereco] = useState("");
  const [bio, setBio] = useState("");
  const [saving, setSaving] = useState(false);

  const [senhaAtual, setSenhaAtual] = useState("");
  const [novaSenha, setNovaSenha] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [savingPw, setSavingPw] = useState(false);

  useEffect(() => {
    Promise.all([
      fetchMe(),
      api<{ nome: string; telefone: string; endereco: string; bio: string }>("/api/profile"),
    ]).then(([me, profile]) => {
      setEmail(me.email);
      setNome(profile.nome);
      setTelefone(profile.telefone);
      setEndereco(profile.endereco);
      setBio(profile.bio);
    }).catch(() => {});
  }, []);

  async function onSaveProfile(e: FormEvent) {
    e.preventDefault();
    if (!nome.trim()) return;
    setSaving(true);
    try {
      await api("/api/profile", {
        method: "PATCH",
        body: JSON.stringify({ nome: nome.trim(), telefone: telefone.trim(), endereco: endereco.trim(), bio: bio.trim() }),
      });
      toast("Perfil actualizado.");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Erro ao guardar.", "error");
    } finally {
      setSaving(false);
    }
  }

  async function onChangePassword(e: FormEvent) {
    e.preventDefault();
    if (novaSenha !== confirmar) { toast("As senhas não coincidem.", "error"); return; }
    if (novaSenha.length < 8) { toast("A nova senha deve ter pelo menos 8 caracteres.", "error"); return; }
    setSavingPw(true);
    try {
      const { token } = await api<{ token: string }>("/auth/change-password", {
        method: "PATCH",
        body: JSON.stringify({ senhaAtual, novaSenha }),
      });
      // As sessões antigas deixam de valer; esta continua com o token novo.
      setToken(token);
      toast("Senha alterada com sucesso.");
      setSenhaAtual("");
      setNovaSenha("");
      setConfirmar("");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Erro ao alterar senha.", "error");
    } finally {
      setSavingPw(false);
    }
  }

  return (
    <div className="animate-in mx-auto max-w-2xl space-y-5">
      {/* Cabeçalho */}
      <div className="card flex items-center gap-4">
        <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-strawberry text-sm font-bold text-white">
          {nome ? initials(nome) : <UserRound className="size-6" strokeWidth={1.75} />}
        </span>
        <div className="min-w-0">
          <p className="truncate font-semibold text-ink text-lg">{nome || "—"}</p>
          <p className="text-sm text-strawberry">Administrador do sistema</p>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted">
            <Mail className="size-3.5 shrink-0" strokeWidth={1.75} />
            {email}
          </p>
        </div>
      </div>

      {/* Dados pessoais */}
      <form onSubmit={onSaveProfile} className="card space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-base font-semibold text-ink flex items-center gap-2">
              <Pencil className="size-4 text-muted" strokeWidth={1.75} />
              Dados pessoais
            </h2>
            <p className="text-xs text-muted">Nome, telefone e morada</p>
          </div>
        </div>

        <div className="form-grid sm:grid-cols-2 sm:gap-x-3">
          <label className="lbl sm:col-span-2">
            Nome
            <input
              className="field"
              required
              placeholder="O seu nome completo"
              value={nome}
              onChange={e => setNome(e.target.value)}
            />
          </label>
          <label className="lbl">
            Email
            <input
              className="field"
              type="email"
              readOnly
              value={email}
              title="O email não pode ser alterado aqui"
            />
          </label>
          <label className="lbl">
            Telefone
            <input
              className="field"
              type="tel"
              placeholder="+258 84 000 0000"
              value={telefone}
              onChange={e => setTelefone(e.target.value)}
            />
          </label>
          <label className="lbl sm:col-span-2">
            Morada
            <input
              className="field"
              placeholder="Bairro, cidade…"
              value={endereco}
              onChange={e => setEndereco(e.target.value)}
            />
          </label>
          <label className="lbl sm:col-span-2">
            Nota
            <textarea
              className="field min-h-20 resize-y"
              placeholder="Uma nota opcional sobre esta conta…"
              value={bio}
              onChange={e => setBio(e.target.value)}
            />
          </label>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="btn-primary"
          >
            {saving ? "A guardar…" : "Guardar alterações"}
          </button>
        </div>
      </form>

      {/* Alterar senha */}
      <form onSubmit={onChangePassword} className="card space-y-4">
        <div>
          <h2 className="text-base font-semibold text-ink flex items-center gap-2">
            <KeyRound className="size-4 text-muted" strokeWidth={1.75} />
            Alterar palavra-passe
          </h2>
          <p className="text-xs text-muted">Introduza a senha actual para definir uma nova</p>
        </div>

        <div className="form-grid sm:grid-cols-2 sm:gap-x-3">
          <label className="lbl sm:col-span-2">
            Senha actual
            <input
              className="field"
              type="password"
              required
              placeholder="••••••••"
              value={senhaAtual}
              onChange={e => setSenhaAtual(e.target.value)}
            />
          </label>
          <label className="lbl">
            Nova senha
            <input
              className="field"
              type="password"
              required
              placeholder="Mínimo 8 caracteres"
              value={novaSenha}
              onChange={e => setNovaSenha(e.target.value)}
            />
          </label>
          <label className="lbl">
            Confirmar nova senha
            <input
              className="field"
              type="password"
              required
              placeholder="Repita a nova senha"
              value={confirmar}
              onChange={e => setConfirmar(e.target.value)}
            />
          </label>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={savingPw}
            className="btn-primary"
          >
            {savingPw ? "A alterar…" : "Alterar senha"}
          </button>
        </div>
      </form>
    </div>
  );
}
