"use client";

import { ProGate } from "@/components/ProGate";
import { FormActions, Modal, toast, useConfirmDelete, type FormSubmit } from "@/components/ui";
import { dataCurta } from "@/lib/format";
import { MODULOS, modulosPermitidosPeloPlano } from "@/lib/acessos";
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
import { Lock, LayoutGrid, Plus, Trash2, Unlock, UserRound, Users } from "lucide-react";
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


/** Telas que quem está a atribuir pode dar: as do plano ∩ as que a própria pessoa tem. */
function useModulosAtribuiveis() {
  const { plano, acessos } = useStore();
  const doPlano = modulosPermitidosPeloPlano(plano);
  return MODULOS.filter((m) => doPlano.includes(m.id) && acessos.includes(m.id));
}

function AcessosPicker({
  value,
  onChange,
}: {
  value: string[];
  onChange: (v: string[]) => void;
}) {
  const disponiveis = useModulosAtribuiveis();
  const todas = disponiveis.length > 0 && disponiveis.every((m) => value.includes(m.id));

  function alternar(id: string) {
    onChange(value.includes(id) ? value.filter((x) => x !== id) : [...value, id]);
  }

  return (
    <fieldset className="space-y-2">
      <div className="flex items-center justify-between">
        <legend className="lbl !mb-0">Telas com acesso</legend>
        <button
          type="button"
          onClick={() => onChange(todas ? [] : disponiveis.map((m) => m.id))}
          className="text-xs font-semibold text-strawberry"
        >
          {todas ? "Limpar" : "Selecionar todas"}
        </button>
      </div>
      <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
        {disponiveis.map((m) => (
          <label
            key={m.id}
            className="flex cursor-pointer items-center gap-2.5 rounded-full bg-[#f4f5f7] px-3.5 py-2 text-sm font-medium text-ink-soft"
          >
            <input
              type="checkbox"
              checked={value.includes(m.id)}
              onChange={() => alternar(m.id)}
              className="size-4 accent-strawberry"
            />
            {m.label}
          </label>
        ))}
      </div>
      <p className="text-xs text-muted">Só aparecem as telas incluídas no plano e a que você tem acesso.</p>
    </fieldset>
  );
}

function EditarAcessosForm({
  membro,
  perfil,
  onDone,
  onCancel,
}: {
  membro: MembroEquipa;
  perfil: PerfilUtilizador;
  onDone: (atualizado: MembroEquipa) => void;
  onCancel: () => void;
}) {
  const [acessos, setAcessos] = useState<string[]>(membro.acessos);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormSubmit) {
    e.preventDefault();
    if (acessos.length === 0) {
      toast("Selecione pelo menos uma tela.", "error");
      return;
    }
    setLoading(true);
    try {
      const atualizado = await alterarMembro(membro.id, {
        acessos,
        ...(perfil !== membro.perfil ? { perfil } : {}),
      });
      toast("Acessos actualizados.");
      onDone(atualizado);
    } catch (err) {
      toast(err instanceof Error ? err.message : "Erro ao actualizar.", "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <p className="text-sm text-muted">
        Escolha o que <strong className="text-ink">{membro.nome}</strong> pode ver e usar.
      </p>
      <AcessosPicker value={acessos} onChange={setAcessos} />
      <FormActions onCancel={onCancel} submitLabel="Guardar" loading={loading} />
    </form>
  );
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
  const [acessos, setAcessos] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: FormSubmit) {
    e.preventDefault();
    if (!nome.trim() || !email.trim() || password.length < 8) return;
    if (perfil !== "administrador" && acessos.length === 0) {
      toast("Selecione pelo menos uma tela.", "error");
      return;
    }
    setLoading(true);
    try {
      await convidarMembro({
        nome: nome.trim(),
        email: email.trim(),
        password,
        perfil,
        ...(perfil !== "administrador" ? { acessos } : {}),
      });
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
          minLength={8}
          placeholder="Mínimo 8 caracteres"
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
      {perfil === "administrador" ? (
        <p className="rounded-2xl bg-[#f4f5f7] px-4 py-2.5 text-xs text-muted">
          Administradores têm acesso a todas as telas do plano.
        </p>
      ) : (
        <AcessosPicker value={acessos} onChange={setAcessos} />
      )}
      <FormActions onCancel={onCancel} submitLabel="Adicionar" loading={loading} />
    </form>
  );
}

export default function EquipaPage() {
  const { plano } = useStore();
  const temEquipa = plano?.temEquipa ?? false;
  const [membros, setMembros] = useState<MembroEquipa[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editando, setEditando] = useState<{ membro: MembroEquipa; perfil: PerfilUtilizador } | null>(null);
  const { confirm, dialog } = useConfirmDelete();

  async function carregar() {
    try {
      const data = await fetchEquipa();
      setMembros(data.membros);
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
    // Deixar de ser administrador exige escolher as telas.
    if (m.perfil === "administrador" && perfil !== "administrador") {
      setEditando({ membro: { ...m, acessos: [] }, perfil });
      return;
    }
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
        plano="Business"
        titulo="Equipa é uma funcionalidade Business"
        descricao="Convide colegas e escolha as telas de cada um com o Bisky Business."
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
              {" "}utilizador
              {membros.length === 1 ? "" : "es"}
            </p>
            <p className="text-xs text-muted">
              Com acesso ao Bisky
            </p>
          </div>
        </div>
        {souGestor && (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex h-10 shrink-0 items-center gap-2 rounded-full bg-strawberry px-4 text-sm font-semibold text-white shadow-sm shadow-strawberry/30 transition hover:brightness-110 disabled:pointer-events-none disabled:opacity-40 sm:px-5"
          >
            <Plus className="size-4" strokeWidth={2.25} />
            <span className="hidden sm:inline">Adicionar</span>
          </button>
        )}
      </div>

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
                  {m.perfil !== "administrador" && (
                    <button
                      type="button"
                      onClick={() => setEditando({ membro: m, perfil: m.perfil })}
                      aria-label="Telas com acesso"
                      title="Telas com acesso"
                      className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted transition hover:bg-[#f4f5f7] hover:text-ink"
                    >
                      <LayoutGrid className="size-4" strokeWidth={1.75} />
                    </button>
                  )}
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

      <Modal open={!!editando} title="Telas com acesso" onClose={() => setEditando(null)}>
        {editando && (
          <EditarAcessosForm
            membro={editando.membro}
            perfil={editando.perfil}
            onDone={(atualizado) => {
              setMembros((prev) => prev.map((x) => (x.id === atualizado.id ? { ...atualizado, eu: false } : x)));
              setEditando(null);
            }}
            onCancel={() => setEditando(null)}
          />
        )}
      </Modal>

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
