"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  LayoutDashboard,
  Building2,
  CreditCard,
  Users,
  Layers,
  LifeBuoy,
  ClipboardList,
  Settings,
} from "lucide-react";
import { Header } from "./Header";
import { NavProgress } from "./NavProgress";
import { Toaster } from "./ui";
import { BiskyLogo } from "./BiskyLogo";
import { clearAuth, fetchMe, isAuthenticated } from "@/lib/auth";
import { useStore } from "@/lib/store";

const NAV_PRINCIPAL = [
  { href: "/admin",            label: "Dashboard",    subtitle: "Visão geral da plataforma", icon: LayoutDashboard },
  { href: "/admin/empresas",   label: "Empresas",     subtitle: "Tenants e acessos",         icon: Building2       },
  { href: "/admin/activacoes", label: "Activações",   subtitle: "Controlo de acesso",        icon: CreditCard      },
];

const NAV_PLATAFORMA = [
  { href: "/admin/utilizadores", label: "Utilizadores", subtitle: "Vista de suporte",          icon: Users        },
  { href: "/admin/planos",       label: "Planos",       subtitle: "Preços e limites",          icon: Layers       },
  { href: "/admin/suporte",      label: "Suporte",      subtitle: "Pesquisa rápida",           icon: LifeBuoy     },
  { href: "/admin/auditoria",    label: "Auditoria",    subtitle: "Registo de acções",         icon: ClipboardList },
];

const NAV_SISTEMA = [
  { href: "/admin/configuracoes", label: "Configurações", subtitle: "Definições globais", icon: Settings },
];

const ALL_NAV = [...NAV_PRINCIPAL, ...NAV_PLATAFORMA, ...NAV_SISTEMA];

// Bottom nav mobile — 4 itens principais
const BOTTOM_NAV = [NAV_PRINCIPAL[0], NAV_PRINCIPAL[1], NAV_PRINCIPAL[2], NAV_PLATAFORMA[2]];

const ROOT_TABS = ALL_NAV.map(n => n.href);

function isActive(navHref: string, pathname: string) {
  if (navHref === "/admin") return pathname === "/admin";
  return pathname.startsWith(navHref);
}

function NavLink({ item, active }: { item: typeof ALL_NAV[0]; active: boolean }) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      className={`group flex h-10 items-center gap-3 rounded-full px-3.5 text-sm font-medium transition-all ${
        active
          ? "bg-strawberry text-white shadow-sm shadow-strawberry/25"
          : "text-muted hover:bg-[#ececee] hover:text-ink"
      }`}
    >
      <Icon
        className={`size-4.5 shrink-0 ${active ? "text-white" : "text-muted group-hover:text-ink"}`}
        strokeWidth={1.75}
      />
      {item.label}
    </Link>
  );
}

function AdminSidebar({ pathname }: { pathname: string }) {
  return (
    <aside className="sticky top-0 hidden h-dvh w-(--sidebar-w) shrink-0 flex-col bg-[#f8f8f9] lg:flex">
      <div className="flex h-full flex-col">
        <div className="px-5 pb-3 pt-6">
          <BiskyLogo className="h-10" href="/admin" />
        </div>
        <nav className="flex-1 overflow-y-auto px-3 pb-4 space-y-4">
          <div className="space-y-1">
            {NAV_PRINCIPAL.map(item => (
              <NavLink key={item.href} item={item} active={isActive(item.href, pathname)} />
            ))}
          </div>
          <div>
            <p className="mb-1 px-3.5 text-[0.65rem] font-semibold uppercase tracking-wider text-muted/60">Plataforma</p>
            <div className="space-y-1">
              {NAV_PLATAFORMA.map(item => (
                <NavLink key={item.href} item={item} active={isActive(item.href, pathname)} />
              ))}
            </div>
          </div>
          <div>
            <p className="mb-1 px-3.5 text-[0.65rem] font-semibold uppercase tracking-wider text-muted/60">Sistema</p>
            <div className="space-y-1">
              {NAV_SISTEMA.map(item => (
                <NavLink key={item.href} item={item} active={isActive(item.href, pathname)} />
              ))}
            </div>
          </div>
        </nav>
      </div>
    </aside>
  );
}

function getBackHref(pathname: string): string | undefined {
  if (ROOT_TABS.includes(pathname)) return undefined;
  if (pathname.endsWith("/editar")) return pathname.replace("/editar", "");
  if (pathname.startsWith("/admin/empresas/") && pathname !== "/admin/empresas") return "/admin/empresas";
  return "/admin";
}

function getPageInfo(pathname: string) {
  if (pathname === "/admin")            return { title: "Dashboard",     subtitle: "Visão geral da plataforma" };
  if (pathname === "/admin/empresas")   return { title: "Empresas",      subtitle: "Todos os tenants" };
  if (pathname.startsWith("/admin/empresas/novo"))        return { title: "Nova empresa",     subtitle: "Criar conta de empresa" };
  if (pathname.endsWith("/editar"))                       return { title: "Editar empresa",   subtitle: "Dados e plano" };
  if (pathname.startsWith("/admin/empresas/"))            return { title: "Detalhe da empresa", subtitle: "Utilizadores, acesso e actividade" };
  if (pathname === "/admin/activacoes") return { title: "Activações",    subtitle: "Controlo de acesso por empresa" };
  if (pathname === "/admin/utilizadores") return { title: "Utilizadores", subtitle: "Todos os utilizadores (suporte)" };
  if (pathname === "/admin/planos")     return { title: "Planos",        subtitle: "Preços e limites por plano" };
  if (pathname === "/admin/suporte")    return { title: "Suporte",       subtitle: "Pesquisa rápida de empresa ou utilizador" };
  if (pathname === "/admin/auditoria")  return { title: "Auditoria",     subtitle: "Registo de todas as acções" };
  if (pathname === "/admin/configuracoes") return { title: "Configurações", subtitle: "Definições globais do sistema" };
  if (pathname === "/admin/perfil") return { title: "O meu perfil", subtitle: "Dados pessoais e palavra-passe" };
  return { title: "Admin", subtitle: "" };
}

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { loading: storeLoading } = useStore();
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState("");
  const [papel, setPapel] = useState("Administrador");

  useEffect(() => {
    if (!isAuthenticated()) { router.replace("/login"); return; }

    async function checkAuth() {
      try {
        const me = await fetchMe();
        if (me.mustChangePassword) {
          router.replace("/primeiro-acesso");
          return;
        }
        if (!me.isAdmin) {
          router.replace("/dashboard");
          return;
        }
        setUser(me.profile?.nome ?? me.email);
        setPapel("Administrador");
        setReady(true);
      } catch {
        clearAuth();
        router.replace("/login");
      }
    }

    checkAuth();
    window.addEventListener("bisky:unauthorized", () => { clearAuth(); router.replace("/login"); });
  }, [router]);

  function sair() { clearAuth(); router.replace("/login"); }

  if (!ready || storeLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-page">
        <svg width="82" height="58" viewBox="0 0 82 58" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-16 w-auto animate-pulse text-strawberry" aria-label="A carregar…">
          <path fill="currentColor" d="M29.2384 3.09275C30.8726 3.09345 34.7539 7.77903 34.754 9.75096C34.754 10.9299 35.0923 10.9282 37.004 9.73533C43.905 5.42833 47.5769 7.32435 45.7159 14.2344C44.9221 17.1829 44.8887 18.6378 45.6075 18.8769C47.5856 19.5373 51.7536 23.2387 51.754 24.3369C51.754 26.3509 48.4736 29.0928 46.0646 29.0928C43.7951 29.0928 43.7152 29.3188 44.3341 33.9824C45.572 43.3141 41.756 48.9662 30.9933 53.7431C19.0593 59.0391 5.67284 58.9507 2.13586 53.5527C-1.79179 47.5574 -0.0577465 29.5661 5.33605 20.3642C8.38602 15.1593 13.9011 12.0928 20.214 12.0928C24.2718 12.0928 24.754 11.8511 24.754 9.81639C24.754 8.56355 25.4548 6.53844 26.3107 5.31639C27.1666 4.09347 28.4844 3.09289 29.2384 3.09275ZM19.1388 16.0967C11.6691 16.0899 6.73186 22.3321 4.80285 34.2217C3.50388 42.2265 3.47802 48.5425 4.75598 45.5928C5.23196 44.4926 5.91081 41.8315 6.26379 39.6787C6.8897 35.8622 6.93581 35.8253 8.10461 38.1699C8.76458 39.4928 10.1621 40.7403 11.2111 40.9424C12.2591 41.1445 15.3361 42.8362 18.048 44.7012C20.7598 46.5671 23.7902 48.0926 24.7833 48.0928C25.7752 48.0929 26.7636 48.6245 26.9806 49.2744C27.549 50.979 36.4629 46.4672 38.4161 43.4863C40.198 40.7675 39.5041 36.0934 37.3185 36.0928C36.5505 36.0927 35.771 35.7358 35.587 35.2998C35.4034 34.8635 33.6482 33.5288 31.6866 32.332C28.3142 30.2754 28.0262 30.2504 26.4015 31.874C24.9317 33.3438 24.552 33.3831 23.7882 32.1474C22.6203 30.2585 24.3033 27.1168 26.5392 27.0137C27.636 26.9636 27.7908 26.7489 26.9698 26.4199C26.2638 26.1361 25.0286 26.4503 24.2247 27.1172C23.0669 28.0779 22.2706 28.0073 20.3859 26.7724C19.0789 25.9155 17.1126 25.4484 16.0187 25.7344C12.8853 26.5538 12.3486 23.4055 15.2931 21.4756C17.117 20.2806 19.3461 19.9681 23.7609 20.2871C27.0538 20.5259 29.749 20.573 29.754 20.3926C29.754 20.2116 28.292 19.172 26.504 18.082C24.659 16.9571 21.4747 16.0987 19.1388 16.0967ZM20.6974 42.2002C21.9154 39.9243 24.2215 39.4214 25.3165 41.1943C26.3547 42.8745 22.0469 46.786 20.672 45.4111C19.8671 44.6061 19.8745 43.7371 20.6974 42.2002ZM74.754 35.4678C74.7541 34.1781 75.3084 34.3995 77.2062 36.4472C78.5551 37.9021 80.2421 39.1221 80.9562 39.1562C81.6699 39.1913 81.1991 39.6422 79.9103 40.1592C78.6205 40.6761 77.3303 41.9968 77.0431 43.0957C76.7561 44.1936 76.176 45.0928 75.754 45.0928C75.332 45.0925 74.7519 44.1935 74.465 43.0957C74.1778 41.9968 72.9626 40.7359 71.7667 40.2929C69.6123 39.4961 69.6165 39.4772 72.172 38.3125C73.592 37.6655 74.754 36.3857 74.754 35.4678ZM32.2111 37.1396C34.2749 34.8589 35.754 35.2957 35.754 38.1836C35.7536 40.5242 33.0838 41.8229 31.5099 40.249C30.6981 39.4371 30.8862 38.6045 32.2111 37.1396ZM14.2892 32.0928C16.436 32.093 16.0765 35.8505 13.8146 37.0615C11.3431 38.3829 10.2735 36.8609 11.7433 34.1142C12.3382 33.0023 13.4842 32.0929 14.2892 32.0928ZM47.2042 24.2217C45.866 22.9948 41.1808 22.0005 40.4025 22.7783C38.8576 24.3232 40.0384 25.0927 43.9542 25.0928C46.3991 25.0927 47.7572 24.7286 47.2042 24.2217ZM66.8087 0.592753C66.8498-0.714705 67.6299 0.150372 69.0626 3.09275C70.7186 6.49372 72.3386 8.11268 75.6925 9.72166L80.129 11.8525L77.1925 12.5205C73.1377 13.4425 71.3893 14.9462 69.0304 19.5459L67.0021 23.499L66.3214 20.4004C65.5284 16.7894 63.5133 14.7356 58.8243 12.7637L55.4532 11.3467L59.1808 10.1172C63.0618 8.83617 66.6927 4.30274 66.8087 0.592753ZM42.754 13.0166C42.754 11.3946 39.822 12.0249 37.754 14.0928C35.7232 16.1237 35.0024 20.0925 36.6652 20.0928C37.7742 20.0923 42.7527 14.3076 42.754 13.0166ZM29.3527 7.09275C29.1604 7.09537 28.7075 8.55648 28.3468 10.3428C27.8118 12.9855 28.1151 13.943 29.9718 15.4648C32.2127 17.3027 32.2596 17.3 32.5646 15.2822C32.7356 14.1532 32.1612 11.8481 31.2892 10.1611C30.4172 8.47312 29.5447 7.09275 29.3527 7.09275Z"/>
        </svg>
      </div>
    );
  }

  const page = getPageInfo(pathname);
  const showBack = !ROOT_TABS.includes(pathname);
  const backHref = getBackHref(pathname);

  return (
    <div className="flex min-h-dvh bg-page">
      <AdminSidebar pathname={pathname} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          pageTitle={page.title}
          pageSubtitle={page.subtitle}
          showBack={showBack}
          backHref={backHref}
          showLogo={pathname === "/admin"}
          user={user}
          papel={papel}
          perfilHref="/admin/perfil"
          onSair={sair}
        />
        <main className="flex-1 overflow-x-hidden px-4 py-5 pb-24 sm:px-6 sm:py-6 lg:px-8 lg:pb-8">
          {children}
        </main>
        <NavProgress />
        <Toaster />

        {/* Bottom nav — só mobile */}
        <nav className="fixed inset-x-0 bottom-0 z-20 flex items-stretch border-t border-line bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
          {BOTTOM_NAV.map(item => {
            const Icon = item.icon;
            const active = isActive(item.href, pathname);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-1 flex-col items-center justify-center gap-0.5 min-h-14 text-[0.65rem] font-semibold transition-colors ${
                  active ? "text-strawberry" : "text-muted"
                }`}
              >
                <Icon className="size-5" strokeWidth={active ? 2.25 : 1.75} />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
