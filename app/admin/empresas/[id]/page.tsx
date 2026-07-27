"use client";

import {
  adminEmpresas,
  adminUtilizadores,
  adminPlanos,
  LABEL_PERFIL,
  LABEL_AUDITORIA,
  diasRestantes,
  initials,
  type AdminEmpresaDetalhe,
  type AdminUtilizador,
  type AdminPlano,
  type PerfilUtilizador,
  type EstadoEmpresa,
} from "@/lib/admin-api";
import { ApiError } from "@/lib/api";
import {
  AlertTriangle, Building2, CalendarDays, ExternalLink, Lock,
  Mail, MapPin, Pencil, Phone, Plus, RefreshCw,
  ShieldAlert, ShieldCheck, Unlock, X, Loader2, Trash2,
} from "lucide-react";
import Link from "next/link";
import { use, useCallback, useEffect, useState, type FormEvent, type ReactNode } from "react";

// ── Badges ────────────────────────────────────────────────────────────────────

function EstadoBadge({ estado }: { estado: EstadoEmpresa }) {
  if (estado === "ativa")    return <span className="rounded-full bg-mint-soft px-2.5 py-0.5 text-xs font-semibold text-mint">Ativa</span>;
  if (estado === "trial")    return <span className="rounded-full bg-caramel-soft px-2.5 py-0.5 text-xs font-semibold text-caramel">Trial</span>;
  if (estado === "suspensa") return <span className="rounded-full bg-strawberry-soft px-2.5 py-0.5 text-xs font-semibold text-strawberry">Suspensa</span>;
  return <span className="rounded-full bg-[#f4f5f7] px-2.5 py-0.5 text-xs font-semibold text-muted">Expirada</span>;
}

// ── Modal base ────────────────────────────────────────────────────────────────

function Modal({ title, subtitle, onClose, children }: {
  title: string; subtitle?: string; onClose: () => void; children: React.ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-[9999] flex items-end justify-center sm:items-center">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative z-10 w-full max-w-sm rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-6">
        <div className="mb-4 flex items-start justify-between">
          <div>
            <h2 className="text-base font-semibold text-ink">{title}</h2>
            {subtitle && <p className="text-xs text-muted">{subtitle}</p>}
          </div>
          <button type="button" onClick={onClose} className="flex size-8 items-center justify-center rounded-full text-muted transition hover:bg-[#f4f5f7]">
            <X className="size-4" strokeWidth={1.75} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ── Modal: Alterar validade ───────────────────────────────────────────────────

function ModalValidade({ empresa, planos, onClose, onSave }: {
  empresa: AdminEmpresaDetalhe;
  planos: AdminPlano[];
  onClose: () => void;
  onSave: () => void;
}) {
  const [saving, setSaving] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErro(null);
    setSaving(true);
    const fd = new FormData(e.currentTarget);
    try {
      await adminEmpresas.update(empresa.id, {
        dataExpiracao: fd.get("dataExpiracao") as string,
        planoId: fd.get("planoId") as string,
        motivo: fd.get("motivo") as string || undefined,
      });
      onSave();
      onClose();
    } catch (err) {
      setErro(err instanceof ApiError ? err.message : "Erro ao guardar.");
    } finally {
      setSaving(false);
    }
  }

  const dataAtual = empresa.dataExpiracao
    ? new Date(empresa.dataExpiracao).toISOString().slice(0, 10)
    : "";

  return (
    <Modal title="Renovar / Alterar validade" subtitle={empresa.nome} onClose={onClose}>
      <form onSubmit={onSubmit} className="space-y-3">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-muted">Nova data de expiração *</label>
          <input name="dataExpiracao" type="date" required className="field" defaultValue={dataAtual} />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-muted">Plano</label>
          <select name="planoId" className="field" defaultValue={empresa.planoId}>
            {planos.map(p => (
              <option key={p.id} value={p.id}>{p.nome}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-muted">Motivo (opcional)</label>
          <input name="motivo" type="text" placeholder="ex: Renovação manual" className="field" />
        </div>
        {erro && <p className="text-xs text-strawberry">{erro}</p>}
        <div className="flex gap-2 pt-1">
          <button type="button" onClick={onClose} className="flex-1 rounded-full border border-line py-2.5 text-sm font-medium text-muted transition hover:bg-[#f4f5f7]">
            Cancelar
          </button>
          <button type="submit" disabled={saving} className="flex-1 rounded-full bg-strawberry py-2.5 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-60">
            {saving ? <Loader2 className="mx-auto size-4 animate-spin" strokeWidth={2} /> : "Guardar"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

// ── Modal: Novo utilizador ────────────────────────────────────────────────────

function ModalNovoUtilizador({ empresaId: empresaId, onClose, onSave }: {
  empresaId: string;
  onClose: () => void;
  onSave: () => void;
}) {
  const [saving, setSaving] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [mostrarSenha, setMostrarSenha] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErro(null);
    setSaving(true);
    const fd = new FormData(e.currentTarget);
    try {
      await adminUtilizadores.create(empresaId, {
        nome: fd.get("nome") as string,
        email: fd.get("email") as string,
        password: fd.get("password") as string,
        perfil: fd.get("perfil") as PerfilUtilizador,
      });
      onSave();
      onClose();
    } catch (err) {
      setErro(err instanceof ApiError ? err.message : "Erro ao criar utilizador.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal title="Novo utilizador" subtitle="Adicionar à empresa" onClose={onClose}>
      <form onSubmit={onSubmit} className="space-y-3">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-muted">Nome *</label>
          <input name="nome" type="text" required placeholder="Nome completo" className="field" />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-muted">Email *</label>
          <input name="email" type="email" required placeholder="utilizador@empresa.mz" className="field" />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-muted">Palavra-passe *</label>
          <div className="relative">
            <input
              name="password"
              type={mostrarSenha ? "text" : "password"}
              required
              minLength={6}
              placeholder="Mínimo 6 caracteres"
              className="field pr-10"
            />
            <button
              type="button"
              onClick={() => setMostrarSenha(v => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted transition hover:text-ink"
            >
              {mostrarSenha ? "🙈" : "👁"}
            </button>
          </div>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-muted">Perfil</label>
          <select name="perfil" className="field" defaultValue="funcionario">
            <option value="administrador">Administrador — acesso total</option>
            <option value="gerente">Gerente — sem gestão de utilizadores</option>
            <option value="funcionario">Funcionário — operações básicas</option>
            <option value="caixa">Caixa — só movimentos de caixa</option>
          </select>
        </div>
        {erro && <p className="text-xs text-strawberry">{erro}</p>}
        <div className="flex gap-2 pt-1">
          <button type="button" onClick={onClose} className="flex-1 rounded-full border border-line py-2.5 text-sm font-medium text-muted transition hover:bg-[#f4f5f7]">
            Cancelar
          </button>
          <button type="submit" disabled={saving} className="flex-1 rounded-full bg-strawberry py-2.5 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-60">
            {saving ? <Loader2 className="mx-auto size-4 animate-spin" strokeWidth={2} /> : "Criar"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

// ── Modal: Redefinir senha ────────────────────────────────────────────────────

function ModalResetSenha({ u, empresaId: empresaId, onClose, onSave }: {
  u: AdminUtilizador;
  empresaId: string;
  onClose: () => void;
  onSave: () => void;
}) {
  const [saving, setSaving] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [mostrarSenha, setMostrarSenha] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErro(null);
    setSaving(true);
    const fd = new FormData(e.currentTarget);
    const novaSenha = fd.get("novaSenha") as string;
    const confirma = fd.get("confirma") as string;
    if (novaSenha !== confirma) {
      setErro("As senhas não coincidem.");
      setSaving(false);
      return;
    }
    try {
      await adminUtilizadores.update(empresaId, u.id, { novaSenha });
      onSave();
      onClose();
    } catch (err) {
      setErro(err instanceof ApiError ? err.message : "Erro ao redefinir senha.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal title="Redefinir senha" subtitle={u.profile?.nome ?? u.email} onClose={onClose}>
      <form onSubmit={onSubmit} className="space-y-3">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-muted">Nova senha *</label>
          <div className="relative">
            <input
              name="novaSenha"
              type={mostrarSenha ? "text" : "password"}
              required
              minLength={6}
              placeholder="Mínimo 6 caracteres"
              className="field pr-10"
            />
            <button type="button" onClick={() => setMostrarSenha(v => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted transition hover:text-ink">
              {mostrarSenha ? "🙈" : "👁"}
            </button>
          </div>
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-medium text-muted">Confirmar senha *</label>
          <input name="confirma" type={mostrarSenha ? "text" : "password"} required minLength={6} placeholder="Repetir senha" className="field" />
        </div>
        {erro && <p className="text-xs text-strawberry">{erro}</p>}
        <div className="flex gap-2 pt-1">
          <button type="button" onClick={onClose} className="flex-1 rounded-full border border-line py-2.5 text-sm font-medium text-muted transition hover:bg-[#f4f5f7]">
            Cancelar
          </button>
          <button type="submit" disabled={saving} className="flex-1 rounded-full bg-strawberry py-2.5 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-60">
            {saving ? <Loader2 className="mx-auto size-4 animate-spin" strokeWidth={2} /> : "Guardar"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

// ── Modal: Confirmação ────────────────────────────────────────────────────────

function ModalConfirmar({ title, message, confirmLabel = "Confirmar", danger = false, loading = false, onClose, onConfirm, children }: {
  title: string;
  message?: string;
  confirmLabel?: string;
  danger?: boolean;
  loading?: boolean;
  onClose: () => void;
  onConfirm: () => void;
  children?: ReactNode;
}) {
  return (
    <Modal title={title} onClose={onClose}>
      <div className="space-y-4">
        {message && <p className="text-sm text-muted">{message}</p>}
        {children}
        <div className="flex gap-2 pt-1">
          <button type="button" onClick={onClose} disabled={loading} className="flex-1 rounded-full border border-line py-2.5 text-sm font-medium text-muted transition hover:bg-[#f4f5f7] disabled:opacity-60">
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={`flex flex-1 items-center justify-center gap-2 rounded-full py-2.5 text-sm font-semibold text-white transition disabled:opacity-60 ${
              danger ? "bg-strawberry hover:brightness-110" : "bg-mint hover:brightness-110"
            }`}
          >
            {loading ? <Loader2 className="size-4 animate-spin" strokeWidth={2} /> : confirmLabel}
          </button>
        </div>
      </div>
    </Modal>
  );
}

// ── Página principal ──────────────────────────────────────────────────────────

type ModalTipo = "validade" | "novoUtil" | "resetSenha" | "suspender" | "reativar" | "bloquear" | "eliminarUtil" | null;

export default function EmpresaDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [empresa, setEmpresa] = useState<AdminEmpresaDetalhe | null>(null);
  const [planos, setPlanos] = useState<AdminPlano[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [modal, setModal] = useState<ModalTipo>(null);
  const [modalUser, setModalUser] = useState<AdminUtilizador | null>(null);
  const [modalTarget, setModalTarget] = useState<AdminUtilizador | null>(null);

  const refresh = useCallback(async () => {
    const data = await adminEmpresas.get(id);
    setEmpresa(data);
  }, [id]);

  useEffect(() => {
    Promise.all([adminEmpresas.get(id), adminPlanos.list()])
      .then(([e, p]) => { setEmpresa(e); setPlanos(p); })
      .catch(e => setErro(e instanceof Error ? e.message : "Erro ao carregar empresa."))
      .finally(() => setLoading(false));
  }, [id]);

  async function confirmarSuspender() {
    if (!empresa) return;
    setSaving(true);
    setModal(null);
    try {
      await adminEmpresas.update(empresa.id, { estado: "suspensa" });
      await refresh();
    } catch (e) {
      setErro(e instanceof ApiError ? e.message : "Erro ao suspender.");
    } finally {
      setSaving(false);
    }
  }

  async function confirmarReativar() {
    if (!empresa) return;
    setSaving(true);
    setModal(null);
    try {
      await adminEmpresas.update(empresa.id, { estado: "ativa" });
      await refresh();
    } catch (e) {
      setErro(e instanceof ApiError ? e.message : "Erro ao reativar.");
    } finally {
      setSaving(false);
    }
  }

  async function confirmarToggleBloquear() {
    if (!empresa || !modalTarget) return;
    setSaving(true);
    setModal(null);
    try {
      await adminUtilizadores.update(empresa.id, modalTarget.id, { bloqueado: !modalTarget.bloqueado });
      await refresh();
    } catch (e) {
      setErro(e instanceof ApiError ? e.message : "Erro.");
    } finally {
      setSaving(false);
      setModalTarget(null);
    }
  }

  async function confirmarEliminarUtilizador() {
    if (!empresa || !modalTarget) return;
    setSaving(true);
    setModal(null);
    try {
      await adminUtilizadores.delete(empresa.id, modalTarget.id);
      await refresh();
    } catch (e) {
      setErro(e instanceof ApiError ? e.message : "Erro ao eliminar.");
    } finally {
      setSaving(false);
      setModalTarget(null);
    }
  }

  if (loading) {
    return (
      <div className="space-y-4 animate-pulse">
        <div className="card h-32 bg-[#f4f5f7]" />
        <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
          <div className="card h-64 bg-[#f4f5f7]" />
          <div className="card h-64 bg-[#f4f5f7]" />
        </div>
      </div>
    );
  }

  if (!empresa) {
    return (
      <div className="py-20 text-center">
        <p className="text-sm font-semibold text-ink">{erro ?? "Empresa não encontrada."}</p>
        <Link href="/admin/empresas" className="mt-3 inline-block text-sm text-strawberry underline">Voltar</Link>
      </div>
    );
  }

  const dias = diasRestantes(empresa.dataExpiracao);
  const auditoria = [...(empresa.auditoria ?? [])].slice(0, 8);

  return (
    <div className="space-y-5">
      {/* Back — desktop */}
      <div className="hidden items-center gap-3 lg:flex">
        <Link href="/admin/empresas" className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#f4f5f7] text-muted transition hover:bg-[#ececee] hover:text-ink">
          ←
        </Link>
        <div className="min-w-0 flex-1">
          <h1 className="text-xl font-semibold text-ink">{empresa.nome}</h1>
          <p className="text-xs text-muted">{empresa.responsavel}</p>
        </div>
        <EstadoBadge estado={empresa.estado} />
      </div>

      {erro && (
        <div className="rounded-2xl bg-strawberry-soft px-4 py-3 text-sm text-strawberry">{erro}</div>
      )}

      <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
        {/* Coluna principal */}
        <div className="space-y-4">
          {/* Dados */}
          <div className="card space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-ink">Informações</h2>
              <Link
                href={`/admin/empresas/${empresa.id}/editar`}
                className="flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-xs font-medium text-muted transition hover:bg-[#f4f5f7] hover:text-ink"
              >
                <Pencil className="size-3" strokeWidth={1.75} />
                Editar
              </Link>
            </div>
            <ul className="space-y-2.5 text-sm">
              <li className="flex items-center gap-3">
                <Mail className="size-4 shrink-0 text-muted" strokeWidth={1.75} />
                <span>{empresa.email}</span>
              </li>
              {empresa.telefone && (
                <li className="flex items-center gap-3">
                  <Phone className="size-4 shrink-0 text-muted" strokeWidth={1.75} />
                  <span>{empresa.telefone}</span>
                </li>
              )}
              {empresa.endereco && (
                <li className="flex items-center gap-3">
                  <MapPin className="size-4 shrink-0 text-muted" strokeWidth={1.75} />
                  <span>{empresa.endereco}</span>
                </li>
              )}
              <li className="flex items-center gap-3">
                <CalendarDays className="size-4 shrink-0 text-muted" strokeWidth={1.75} />
                <span className="text-muted">Criada em{" "}
                  <span className="text-ink">
                    {new Date(empresa.createdAt).toLocaleDateString("pt-MZ")}
                  </span>
                </span>
              </li>
            </ul>
          </div>

          {/* Utilizadores */}
          <div className="card !p-0 overflow-hidden">
            <div className="flex items-center justify-between border-b border-line px-5 py-3">
              <div>
                <h2 className="text-sm font-semibold text-ink">Utilizadores</h2>
                <p className="text-xs text-muted">
                  {empresa.utilizadores.length} utilizadores
                  {empresa.plano?.maxUtilizadores ? ` · máx ${empresa.plano.maxUtilizadores}` : " · ilimitados"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModal("novoUtil")}
                className="flex items-center gap-1.5 rounded-full bg-strawberry px-3 py-1.5 text-xs font-semibold text-white transition hover:brightness-110"
              >
                <Plus className="size-3.5" strokeWidth={2.5} />
                Novo
              </button>
            </div>

            {empresa.utilizadores.length === 0 ? (
              <div className="px-5 py-8 text-center text-sm text-muted">
                Nenhum utilizador.{" "}
                <button onClick={() => setModal("novoUtil")} className="text-strawberry hover:underline">
                  Adicionar o primeiro
                </button>
              </div>
            ) : (
              <ul className="divide-y divide-line">
                {empresa.utilizadores.map(u => (
                  <li key={u.id} className="flex items-center gap-3 px-5 py-3">
                    <span className={`flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                      u.bloqueado ? "bg-[#f4f5f7] text-muted" : "bg-strawberry-soft text-strawberry"
                    }`}>
                      {initials(u.profile?.nome ?? u.email)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className={`text-sm font-semibold truncate ${u.bloqueado ? "text-muted line-through" : "text-ink"}`}>
                        {u.profile?.nome ?? u.email}
                      </p>
                      <p className="truncate text-xs text-muted">
                        {LABEL_PERFIL[u.perfil]} · {u.email}
                      </p>
                      {u.ultimoAcesso && (
                        <p className="text-[0.65rem] text-muted">
                          Último acesso: {new Date(u.ultimoAcesso).toLocaleDateString("pt-MZ")}
                        </p>
                      )}
                    </div>
                    {u.bloqueado && (
                      <span className="rounded-full bg-strawberry-soft px-2 py-0.5 text-[0.65rem] font-semibold text-strawberry">
                        Bloqueado
                      </span>
                    )}
                    <div className="flex gap-1">
                      <button
                        type="button"
                        title={u.bloqueado ? "Desbloquear" : "Bloquear"}
                        onClick={() => { setModalTarget(u); setModal("bloquear"); }}
                        disabled={saving}
                        className="flex size-7 items-center justify-center rounded-full text-muted transition hover:bg-[#f4f5f7] hover:text-ink disabled:opacity-40"
                      >
                        {u.bloqueado
                          ? <Unlock className="size-3.5" strokeWidth={1.75} />
                          : <Lock className="size-3.5" strokeWidth={1.75} />}
                      </button>
                      <button
                        type="button"
                        title="Redefinir senha"
                        onClick={() => { setModalUser(u); setModal("resetSenha"); }}
                        disabled={saving}
                        className="flex size-7 items-center justify-center rounded-full text-muted transition hover:bg-[#f4f5f7] hover:text-ink disabled:opacity-40"
                      >
                        <RefreshCw className="size-3.5" strokeWidth={1.75} />
                      </button>
                      <button
                        type="button"
                        title="Eliminar utilizador"
                        onClick={() => { setModalTarget(u); setModal("eliminarUtil"); }}
                        disabled={saving}
                        className="flex size-7 items-center justify-center rounded-full text-muted transition hover:bg-strawberry-soft hover:text-strawberry disabled:opacity-40"
                      >
                        <Trash2 className="size-3.5" strokeWidth={1.75} />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Auditoria recente */}
          {auditoria.length > 0 && (
            <div className="card space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-semibold text-ink">Actividade</h2>
                <Link href="/admin/auditoria" className="text-xs font-semibold text-strawberry hover:underline">Ver tudo</Link>
              </div>
              <ul className="space-y-3">
                {auditoria.map(log => (
                  <li key={log.id} className="flex items-start gap-3">
                    <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-strawberry" />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-ink">
                        {LABEL_AUDITORIA[log.tipo] ?? log.tipo}
                      </p>
                      <p className="text-xs text-muted">{log.descricao}</p>
                    </div>
                    <span className="shrink-0 text-[0.65rem] text-muted whitespace-nowrap">
                      {new Date(log.dataHora).toLocaleDateString("pt-MZ")}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Acesso */}
          <div className="card space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-ink">Acesso</h2>
              <Building2 className="size-4 text-muted" strokeWidth={1.75} />
            </div>

            <div className="rounded-2xl bg-[#f8f8f9] p-4 text-center">
              <p className="text-xs text-muted">Plano actual</p>
              <p className="mt-1 text-lg font-semibold text-ink">{empresa.plano?.nome}</p>
              <EstadoBadge estado={empresa.estado} />
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted">Expiração</span>
                <span className="font-medium text-ink">
                  {new Date(empresa.dataExpiracao).toLocaleDateString("pt-MZ")}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Dias restantes</span>
                <span className={`font-semibold ${dias < 0 ? "text-muted" : dias <= 7 ? "text-strawberry" : "text-mint"}`}>
                  {dias < 0 ? `expirado há ${Math.abs(dias)}d` : dias === 0 ? "Hoje!" : `${dias}d`}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setModal("validade")}
                disabled={saving}
                className="flex w-full items-center justify-center gap-2 rounded-full border border-line py-2.5 text-sm font-medium text-ink transition hover:bg-[#f4f5f7] disabled:opacity-60"
              >
                <CalendarDays className="size-4" strokeWidth={1.75} />
                Renovar / Alterar validade
              </button>

              {empresa.estado === "suspensa" ? (
                <button
                  type="button"
                  onClick={() => setModal("reativar")}
                  disabled={saving}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-mint py-2.5 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-60"
                >
                  <ShieldCheck className="size-4" strokeWidth={1.75} />
                  Reativar acesso
                </button>
              ) : empresa.estado !== "expirada" && (
                <button
                  type="button"
                  onClick={() => setModal("suspender")}
                  disabled={saving}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-strawberry-soft py-2.5 text-sm font-semibold text-strawberry transition hover:bg-strawberry/20 disabled:opacity-60"
                >
                  <ShieldAlert className="size-4" strokeWidth={1.75} />
                  Suspender acesso
                </button>
              )}
            </div>
          </div>

          {/* Suporte */}
          <div className="card space-y-3">
            <div>
              <h2 className="text-sm font-semibold text-ink">Suporte</h2>
              <p className="text-xs text-muted">Acede ao sistema desta empresa para ajudar.</p>
            </div>
            <button
              type="button"
              onClick={() => alert("Em breve: sessão de suporte com token temporário.")}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#f4f5f7] py-2.5 text-sm font-semibold text-ink transition hover:bg-[#ececee]"
            >
              <ExternalLink className="size-4" strokeWidth={1.75} />
              Entrar como empresa
            </button>
            <p className="text-[0.65rem] text-muted text-center">A sessão fica registada em auditoria.</p>
          </div>
        </div>
      </div>

      {/* Modais */}
      {modal === "suspender" && empresa && (
        <ModalConfirmar
          title="Suspender acesso"
          message={`Tem a certeza que quer suspender o acesso de "${empresa.nome}"? Os utilizadores desta empresa não conseguirão entrar no sistema.`}
          confirmLabel="Suspender"
          danger
          loading={saving}
          onClose={() => setModal(null)}
          onConfirm={confirmarSuspender}
        >
          <div className="flex items-center gap-2 rounded-2xl bg-strawberry-soft p-3 text-sm text-strawberry">
            <AlertTriangle className="size-4 shrink-0" strokeWidth={1.75} />
            Esta acção pode ser revertida a qualquer momento.
          </div>
        </ModalConfirmar>
      )}
      {modal === "reativar" && empresa && (
        <ModalConfirmar
          title="Reativar acesso"
          message={`Reativar o acesso de "${empresa.nome}"? Os utilizadores voltarão a poder entrar no sistema.`}
          confirmLabel="Reativar"
          loading={saving}
          onClose={() => setModal(null)}
          onConfirm={confirmarReativar}
        />
      )}
      {modal === "bloquear" && modalTarget && (
        <ModalConfirmar
          title={modalTarget.bloqueado ? "Desbloquear utilizador" : "Bloquear utilizador"}
          message={
            modalTarget.bloqueado
              ? `Desbloquear "${modalTarget.profile?.nome ?? modalTarget.email}"? A conta voltará a estar activa.`
              : `Bloquear "${modalTarget.profile?.nome ?? modalTarget.email}"? O utilizador não conseguirá entrar.`
          }
          confirmLabel={modalTarget.bloqueado ? "Desbloquear" : "Bloquear"}
          danger={!modalTarget.bloqueado}
          loading={saving}
          onClose={() => { setModal(null); setModalTarget(null); }}
          onConfirm={confirmarToggleBloquear}
        />
      )}
      {modal === "eliminarUtil" && modalTarget && (
        <ModalConfirmar
          title="Eliminar utilizador"
          message={`Eliminar "${modalTarget.profile?.nome ?? modalTarget.email}"? Esta acção é irreversível — todos os dados associados serão removidos.`}
          confirmLabel="Eliminar"
          danger
          loading={saving}
          onClose={() => { setModal(null); setModalTarget(null); }}
          onConfirm={confirmarEliminarUtilizador}
        >
          <div className="flex items-center gap-2 rounded-2xl bg-strawberry-soft p-3 text-sm text-strawberry">
            <AlertTriangle className="size-4 shrink-0" strokeWidth={1.75} />
            Esta acção não pode ser desfeita.
          </div>
        </ModalConfirmar>
      )}
      {modal === "validade" && empresa && (
        <ModalValidade
          empresa={empresa}
          planos={planos.length > 0 ? planos : [empresa.plano]}
          onClose={() => setModal(null)}
          onSave={refresh}
        />
      )}
      {modal === "novoUtil" && (
        <ModalNovoUtilizador
          empresaId={empresa.id}
          onClose={() => setModal(null)}
          onSave={refresh}
        />
      )}
      {modal === "resetSenha" && modalUser && (
        <ModalResetSenha
          u={modalUser}
          empresaId={empresa.id}
          onClose={() => { setModal(null); setModalUser(null); }}
          onSave={refresh}
        />
      )}
    </div>
  );
}
