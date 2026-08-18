"use client";

import { ProGate } from "@/components/ProGate";
import { FormActions, Modal, toast, useConfirmDelete, type FormSubmit } from "@/components/ui";
import { dataCurta } from "@/lib/format";
import { useStore } from "@/lib/store";
import {
  PERFIL_LABEL,
  alterarMembro,
  convidarMembro,
  fetchEquipa,
  removerMembro,
  type MembroEquipa,
  type PerfilUtilizador,
} from "@/lib/equipa";
import { Lock, Plus, Trash2, Unlock, UserRound, Users } from "lucide-react";
import { useEffect, useState } from "react";

const PERFIS: PerfilUtilizador[] = ["administrador", "gerente", "funcionario", "caixa"];

function initials(nome: string) {
  return nome
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

function ConvidarForm({
  onDone,
  onCancel,
}: {
  onDone: () => void;
  onCancel: () => void;
}) {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [perfil, setPerfil] = useState<PerfilUtilizador>("funcionario");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormSubmit) {
    e.preventDefault();
    if (!nome.trim() || !email.trim() || password.length < 6) return;
    setLoading(true);
    try {
      await convidarMembro({ nome: nome.trim(), email: email.trim(), password, perfil });
      toast("Membro adicionado à equipa.");
      onDone();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Erro ao adicionar.", "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <label className="lbl">
        Nome
        <input
          className="field"
          required
          placeholder="Nome do colega"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
        />
      </label>
      <label className="lbl">
        Email
        <input
          className="field"
          type="email"
          required
          placeholder="email@exemplo.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </label>
      <label className="lbl">
        Senha provisória
        <input
          className="field"
          type="text"
          required
          minLength={6}
          placeholder="Mínimo 6 caracteres"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </label>
      <label className="lbl">
        Função
        <select
          className="field"
          value={perfil}
          onChange={(e) => setPerfil(e.target.value as PerfilUtilizador)}
        >
          {PERFIS.map((p) => (
            <option key={p} value={p}>{PERFIL_LABEL[p]}</option>
          ))}
        </select>
      </label>
      <FormActions onCancel={onCancel} submitLabel="Adicionar" loading={loading} />
    </form>
  );
}

export default function EquipaPage() {
  const { plano } = useStore();
  const temEquipa = plano?.temEquipa ?? false;
  const [membros, setMembros] = useState<MembroEquipa[]>([]);
  const [maxUtilizadores, setMaxUtilizadores] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const { confirm, dialog } = useConfirmDelete();

  async function carregar() {
    try {
      const data = await fetchEquipa();
      setMembros(data.membros);
      setMaxUtilizadores(data.maxUtilizadores);
    } catch (err) {
      toast(err instanceof Error ? err.message : "Erro ao carregar equipa.", "error");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!temEquipa) {
      setLoading(false);
      return;
    }
    carregar();
  }, [temEquipa]);

  const eu = membros.find((m) => m.eu);
  const souGestor = eu?.perfil === "administrador" || eu?.perfil === "gerente";
  const limiteAtingido = maxUtilizadores !== null && membros.length >= maxUtilizadores;

  async function toggleBloqueado(m: MembroEquipa) {
    try {
      const atualizado = await alterarMembro(m.id, { bloqueado: !m.bloqueado });
      setMembros((prev) => prev.map((x) => (x.id === m.id ? { ...atualizado, eu: false } : x)));
      toast(atualizado.bloqueado ? "Membro bloqueado." : "Membro desbloqueado.");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Erro ao actualizar.", "error");
    }
  }

  async function mudarPerfil(m: MembroEquipa, perfil: PerfilUtilizador) {
    try {
      const atualizado = await alterarMembro(m.id, { perfil });
      setMembros((prev) => prev.map((x) => (x.id === m.id ? { ...atualizado, eu: false } : x)));
      toast("Função actualizada.");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Erro ao actualizar.", "error");
    }
  }

  async function apagar(m: MembroEquipa) {
    if (!(await confirm(m.nome))) return;
    try {
      await removerMembro(m.id);
      setMembros((prev) => prev.filter((x) => x.id !== m.id));
      toast("Membro removido.", "info");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Erro ao remover.", "error");
    }
  }

  if (loading) {
    return <div className="flex min-h-40 items-center justify-center text-sm text-muted">A carregar…</div>;
  }

  if (!temEquipa) {
    return (
      <ProGate
        titulo="Equipa é uma funcionalidade Pro"
        descricao="Convide colegas, defina funções e geste acessos com o Bisky Pro."
      />
    );
  }

  return (
    <div className="animate-in space-y-4">
      {dialog}

      <div className="card flex items-center justify-between gap-3 !p-3.5 sm:!p-5">
        <div className="flex items-center gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-blueberry-soft text-blueberry sm:size-11">
            <Users className="size-4.5" strokeWidth={1.75} />
          </span>
          <div>
            <p className="text-sm font-semibold text-ink">
              {membros.length}
              {maxUtilizadores !== null ? ` de ${maxUtilizadores}` : ""} utilizador
              {membros.length === 1 ? "" : "es"}
            </p>
            <p className="text-xs text-muted">
              {maxUtilizadores === null ? "Sem limite no seu plano" : "No seu plano actual"}
            </p>
          </div>
        </div>
        {souGestor && (
          <button
            type="button"
            disabled={limiteAtingido}
            onClick={() => setModalOpen(true)}
            className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full bg-strawberry px-4 text-sm font-semibold text-white shadow-sm shadow-strawberry/30 transition hover:brightness-110 disabled:pointer-events-none disabled:opacity-40 sm:px-5"
          >
            <Plus className="size-4" strokeWidth={2.25} />
            <span className="hidden sm:inline">Adicionar</span>
          </button>
        )}
      </div>

      {limiteAtingido && souGestor && (
        <p className="rounded-2xl bg-caramel-soft px-4 py-2.5 text-xs font-medium text-caramel">
          Atingiu o limite de utilizadores do seu plano. Fale connosco para aumentar.
        </p>
      )}

      <div className="card p-2!">
        <ul className="divide-y divide-line">
          {membros.map((m) => (
            <li key={m.id} className="flex items-center gap-3 px-3 py-3.5 sm:gap-4">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-blueberry text-xs font-bold text-white sm:size-11">
                {initials(m.nome) || <UserRound className="size-4" />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-ink">
                  {m.nome} {m.eu && <span className="text-xs font-normal text-muted">(você)</span>}
                </p>
                <p className="truncate text-xs text-muted">
                  {m.email}
                  {m.ultimoAcesso ? ` · último acesso ${dataCurta(m.ultimoAcesso.slice(0, 10))}` : ""}
                </p>
              </div>

              {souGestor && !m.eu ? (
                <>
                  <select
                    value={m.perfil}
                    onChange={(e) => mudarPerfil(m, e.target.value as PerfilUtilizador)}
                    className="h-9 shrink-0 cursor-pointer rounded-full bg-[#f4f5f7] px-3 text-xs font-semibold text-ink-soft outline-none"
                  >
                    {PERFIS.map((p) => (
                      <option key={p} value={p}>{PERFIL_LABEL[p]}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => toggleBloqueado(m)}
                    aria-label={m.bloqueado ? "Desbloquear" : "Bloquear"}
                    className={`flex size-9 shrink-0 items-center justify-center rounded-full transition ${
                      m.bloqueado
                        ? "bg-strawberry-soft text-strawberry"
                        : "text-muted hover:bg-[#f4f5f7] hover:text-ink"
                    }`}
                  >
                    {m.bloqueado ? (
                      <Lock className="size-4" strokeWidth={1.75} />
                    ) : (
                      <Unlock className="size-4" strokeWidth={1.75} />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => apagar(m)}
                    aria-label="Remover"
                    className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted transition hover:bg-strawberry-soft hover:text-strawberry"
                  >
                    <Trash2 className="size-4" strokeWidth={1.75} />
                  </button>
                </>
              ) : (
                <span className="shrink-0 rounded-full bg-[#f4f5f7] px-3 py-1.5 text-xs font-semibold text-ink-soft">
                  {PERFIL_LABEL[m.perfil]}
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>

      <Modal open={modalOpen} title="Adicionar à equipa" onClose={() => setModalOpen(false)}>
        <ConvidarForm
          onDone={() => {
            setModalOpen(false);
            carregar();
          }}
          onCancel={() => setModalOpen(false)}
        />
      </Modal>
    </div>
  );
}
