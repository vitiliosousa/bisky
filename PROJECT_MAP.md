# Project Map

> Fonte de verdade sobre onde as coisas estão nesta aplicação.
> Consulte antes de criar; atualize depois de qualquer mudança estrutural.

## Páginas & Rotas — App principal (empresa-scoped)

| Página | Rota | Caminho do ficheiro | Descrição |
|--------|------|----------------------|-----------|
| Landing | / | app/page.tsx | Redireciona para /dashboard |
| Login | /login | app/login/page.tsx | Formulário de login (sem registo público) |
| Primeiro acesso | /primeiro-acesso | app/primeiro-acesso/page.tsx | Troca obrigatória de email/senha iniciais (admin criado com credenciais por omissão) |
| Dashboard | /dashboard | app/(app)/dashboard/page.tsx | Visão geral do negócio |
| Produtos | /produtos | app/(app)/produtos/page.tsx | Lista de produtos |
| Produto detalhe | /produtos/[id] | app/(app)/produtos/[id]/page.tsx | Detalhe do produto |
| Produto editar | /produtos/[id]/editar | app/(app)/produtos/[id]/editar/page.tsx | Editar produto |
| Produto novo | /produtos/novo | app/(app)/produtos/novo/page.tsx | Criar produto |
| Clientes | /clientes | app/(app)/clientes/page.tsx | Lista de clientes |
| Cliente detalhe | /clientes/[id] | app/(app)/clientes/[id]/page.tsx | Detalhe do cliente |
| Cliente editar | /clientes/[id]/editar | app/(app)/clientes/[id]/editar/page.tsx | Editar cliente |
| Cliente novo | /clientes/novo | app/(app)/clientes/novo/page.tsx | Criar cliente |
| Pedidos | /pedidos | app/(app)/pedidos/page.tsx | Lista de pedidos |
| Pedido detalhe | /pedidos/[id] | app/(app)/pedidos/[id]/page.tsx | Detalhe do pedido |
| Pedido editar | /pedidos/[id]/editar | app/(app)/pedidos/[id]/editar/page.tsx | Editar pedido |
| Pedido novo | /pedidos/novo | app/(app)/pedidos/novo/page.tsx | Criar pedido |
| Ingredientes | /ingredientes | app/(app)/ingredientes/page.tsx | Lista de ingredientes |
| Ingrediente detalhe | /ingredientes/[id] | app/(app)/ingredientes/[id]/page.tsx | Detalhe do ingrediente |
| Ingrediente editar | /ingredientes/[id]/editar | app/(app)/ingredientes/[id]/editar/page.tsx | Editar ingrediente |
| Ingrediente novo | /ingredientes/novo | app/(app)/ingredientes/novo/page.tsx | Criar ingrediente |
| Materiais | /materiais | app/(app)/materiais/page.tsx | Lista de materiais |
| Material detalhe | /materiais/[id] | app/(app)/materiais/[id]/page.tsx | Detalhe do material |
| Material editar | /materiais/[id]/editar | app/(app)/materiais/[id]/editar/page.tsx | Editar material |
| Material novo | /materiais/novo | app/(app)/materiais/novo/page.tsx | Criar material |
| Perdas | /perdas | app/(app)/perdas/page.tsx | Lista de perdas |
| Perda detalhe | /perdas/[id] | app/(app)/perdas/[id]/page.tsx | Detalhe da perda |
| Perda novo | /perdas/novo | app/(app)/perdas/novo/page.tsx | Registar perda |
| Calendário | /calendario | app/(app)/calendario/page.tsx | Eventos e entregas |
| Caixa | /caixa | app/(app)/caixa/page.tsx | Fluxo de caixa |
| Caixa detalhe | /caixa/[id] | app/(app)/caixa/[id]/page.tsx | Detalhe do movimento |
| Caixa editar | /caixa/[id]/editar | app/(app)/caixa/[id]/editar/page.tsx | Editar movimento |
| Caixa novo | /caixa/novo | app/(app)/caixa/novo/page.tsx | Registar movimento |
| Contas a receber | /contas-receber | app/(app)/contas-receber/page.tsx | Pedidos com saldo em aberto (agregado de Pedido.valor/pago) |
| Contas a pagar | /contas-pagar | app/(app)/contas-pagar/page.tsx | Lista de contas |
| Conta detalhe | /contas-pagar/[id] | app/(app)/contas-pagar/[id]/page.tsx | Detalhe da conta |
| Conta editar | /contas-pagar/[id]/editar | app/(app)/contas-pagar/[id]/editar/page.tsx | Editar conta |
| Conta nova | /contas-pagar/novo | app/(app)/contas-pagar/novo/page.tsx | Criar conta |
| Relatórios | /relatorios | app/(app)/relatorios/page.tsx | Relatórios e análises |
| Perfil | /perfil | app/(app)/perfil/page.tsx | Perfil do utilizador |
| Perfil editar | /perfil/editar | app/(app)/perfil/editar/page.tsx | Editar perfil |
| Notificações | /notificacoes | app/(app)/notificacoes/page.tsx | Notificações |
| Calculadora hub | /calculadora | app/(app)/calculadora/page.tsx | Hub com todas as calculadoras |
| Calc. custo/unidade | /calculadora/custo-por-unidade | app/(app)/calculadora/custo-por-unidade/page.tsx | Custo por unidade produzida |
| Calc. escalar | /calculadora/escalar-receita | app/(app)/calculadora/escalar-receita/page.tsx | Escalar ingredientes para outra quantidade |
| Calc. preço venda | /calculadora/preco-de-venda | app/(app)/calculadora/preco-de-venda/page.tsx | Preço de venda com margem desejada |
| Calc. equilíbrio | /calculadora/ponto-de-equilibrio | app/(app)/calculadora/ponto-de-equilibrio/page.tsx | Ponto de equilíbrio mensal |
| Equipa | /equipa | app/(app)/equipa/page.tsx | Lista de utilizadores da empresa; administrador/gerente podem convidar, escolher as telas de cada membro (limitadas pelo plano), mudar função, bloquear e remover |

## Páginas & Rotas — Painel Admin (isAdmin guard)

| Página | Rota | Caminho do ficheiro | Descrição |
|--------|------|----------------------|-----------|
| Admin Dashboard | /admin | app/admin/page.tsx | KPIs da plataforma, urgentes, actividade recente |
| Admin Empresas | /admin/empresas | app/admin/empresas/page.tsx | Lista de empresas com filtro por estado |
| Admin Empresa detalhe | /admin/empresas/[id] | app/admin/empresas/[id]/page.tsx | Detalhe: info, utilizadores, auditoria, acções |
| Admin Empresa nova | /admin/empresas/novo | app/admin/empresas/novo/page.tsx | Criar empresa + admin user + activação |
| Admin Empresa editar | /admin/empresas/[id]/editar | app/admin/empresas/[id]/editar/page.tsx | Editar dados e plano da empresa |
| Admin Utilizadores | /admin/utilizadores | app/admin/utilizadores/page.tsx | Lista global de utilizadores com bloquear/desbloquear |
| Admin Utilizador detalhe | /admin/utilizadores/[id] | app/admin/utilizadores/[id]/page.tsx | Detalhe do utilizador, link para empresa |
| Admin Planos | /admin/planos | app/admin/planos/page.tsx | Gerir planos (preço, limites) |
| Admin Activações | /admin/activacoes | app/admin/activacoes/page.tsx | Estado de acesso por empresa, renovar/suspender |
| Admin Auditoria | /admin/auditoria | app/admin/auditoria/page.tsx | Log de eventos admin agrupado por data |
| Admin Suporte | /admin/suporte | app/admin/suporte/page.tsx | Pesquisa rápida de empresa/utilizador para suporte |
| Admin Configurações | /admin/configuracoes | app/admin/configuracoes/page.tsx | Nome do sistema, email suporte, dias aviso |
| Admin Perfil | /admin/perfil | app/admin/perfil/page.tsx | Dados pessoais e palavra-passe do admin |

## Tabelas (Prisma) — Backend

| Tabela | Para que serve |
|--------|----------------|
| User | Todos os utilizadores (empresa-users + admin do sistema via `isAdmin`) |
| Profile | Dados de perfil do utilizador (nome, telefone, endereço, bio) |
| Empresa | Tenant raiz — cada confeitaria é uma empresa |
| Plano | Planos de subscrição (Bisky Start / Bisky Pro / Bisky Business) |
| Activacao | Histórico de subscrições activas por empresa |
| AuditoriaAdmin | Log de acções administrativas (criar empresa, bloquear user, etc.) |
| ConfiguracaoSistema | Configurações globais do sistema (singleton) |
| Produto | Produtos/bolos com receita, preço e modo de preparo |
| Ingrediente | Ingredientes com stock atual, mínimo e preço de compra |
| Material | Materiais de embalagem e decoração |
| Cliente | Clientes da confeitaria |
| Pedido | Encomendas com itens, valor, estado e data de entrega |
| MovimentoCaixa | Entradas e saídas de caixa |
| ContaPagar | Contas a pagar a fornecedores |
| EventoCalendario | Eventos e entregas no calendário |
| Perda | Registo de desperdícios de ingredientes ou produtos |

## Acessos por tela

- Cada `User` não-administrador tem `acessos` (lista de módulos). O perfil `administrador` da empresa tem acesso a tudo o que o plano inclui.
- Acesso efectivo = acessos atribuídos ∩ módulos do plano (`contas-pagar`/`contas-receber` → temContasFinanceiras, `relatorios` → temRelatoriosAvancados, `equipa` → temEquipa; no trial, todos).
- Backend: `src/lib/acessos.ts` (módulos e `RECURSOS`: que módulos leem/escrevem cada recurso) + hook `app.acesso("recurso")` em cada rota; o `/api/bootstrap` só devolve dados das áreas permitidas.
- Frontend: `lib/acessos.ts` (espelho), menu/aba inferior filtrados e `AppShell` redirecciona se a rota não for permitida.
- Sessão: token de 90 dias renovado em cada `/auth/me`; cada pedido revalida bloqueio, estado/validade da empresa e acessos na BD.
