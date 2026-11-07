# Protótipo navegável de telas — Plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Frontend React navegável do Sistema Agro, com dados fictícios realistas, pronto para demonstrar em 10/11/2026 e preparado para receber a API ASP.NET Core depois.

**Architecture:** App Vite + React + TypeScript em `web/`. Um gerador determinístico (semente fixa, horários relativos ao momento em que o app abre) cria a fazenda e as leituras. As regras de alerta são funções puras sobre as leituras. Uma camada `api/` expõe funções assíncronas no formato da futura API REST; as telas só falam com ela. As ações da demonstração (tratar/descartar alertas, registrar eventos) ficam num store de sessão em memória.

**Tech Stack:** Node 24, Vite 6, React 19, TypeScript 5 (strict), React Router 7, Tailwind CSS 4 (cores em variáveis CSS), Recharts 2 (gráficos), lucide-react (ícones), Vitest 3 (testes).

**Spec:** `docs/superpowers/specs/2026-11-07-prototipo-telas-design.md`

## Global Constraints

- Tudo em **português do Brasil**: datas `dd/mm/aaaa HH:mm`, decimais com vírgula (`Intl.NumberFormat('pt-BR')`), °C, kg, L.
- Nada de textos, nomes de telas, layout ou tema escuro-padrão copiados do sistema de referência chinês.
- Identidade **"Equilíbrio"**: base clara, verde de campo `#2F6B3C` como cor principal, laranja `#C26A12` (cio/atenção) e vermelho `#B3261E` (saúde/grave) só em alertas; **modo claro e escuro** via `data-theme` no `<html>`, preferência salva no navegador.
- Telas consomem dados **somente** por `web/src/api/`. Nenhuma tela importa de `web/src/mock/`.
- Dados determinísticos: semente `20261110`. "Agora" = instante em que o app abre, arredondado para a hora cheia anterior.
- Temperatura normal 38,5–39,2 °C; febre ≥ 39,5 °C.
- Execução local: `npm run dev` em `web/`. Nada é publicado.
- `localStorage` sempre dentro de `try/catch`; o app funciona se ele falhar.

## Review Focus

1. **`localStorage` indisponível ou com JSON corrompido** (aba anônima, dado antigo) → o app abre com tema claro, perfil não escolhido e lista padrão, sem tela branca. Teste na Task 1.
2. **URL de animal inexistente** (`/animais/xyz`) → mensagem "Animal não encontrado" com link para a lista, sem erro. Teste na Task 6.
3. **Filtros sem resultado** na lista de animais ou alertas → estado vazio amigável, não tabela quebrada. Teste na Task 6.
4. **Lista do veterinário com todos os tipos desligados** → mensagem "Nada para mostrar com a configuração atual" e atalho para configurar. Teste na Task 4.
5. **Tratar um alerta de um animal e depois abrir a ficha dele** → a linha do tempo mostra o tratamento e o alerta não aparece mais como aberto na inicial. Teste na Task 4.

---

## Estrutura de arquivos

```
web/
  package.json, vite.config.ts, tsconfig*.json, index.html
  src/
    main.tsx, App.tsx (rotas)
    styles/tema.css                 # variáveis de cor claro/escuro + Tailwind
    domain/tipos.ts                 # tipos do domínio (contrato da futura API)
    domain/regras-alerta.ts         # regras puras de detecção
    domain/formatos.ts              # formatação pt-BR
    mock/aleatorio.ts               # PRNG com semente
    mock/gerar-fazenda.ts           # animais, lotes, piquetes, gateways, sensores, eventos, tarefas
    mock/gerar-leituras.ts          # séries horárias por animal
    mock/cenarios.ts                # animais com cenários plantados
    api/index.ts                    # funções no formato da API REST
    estado/sessao.tsx               # store de sessão (ações da demo)
    estado/preferencias.ts          # perfil, tema, configuração das listas
    ui/                             # Layout, Topo, Menu, CartaoKpi, Selo, EstadoVazio, Grafico*
    paginas/                        # Entrada, InicioDono, InicioVeterinario, Animais, FichaAnimal,
                                    # Alertas, Reproducao, Sanidade, Mapa, Dispositivos, NaoEncontrado
  tests/                            # *.test.ts (Vitest)
```

---

### Task 1: Base do app, tema, perfil e navegação

**Files:**
- Create: `web/src/domain/tipos.ts` com **todos** os tipos do domínio listados nas Interfaces das Tasks 2, 3 e 4 (`Animal`, `Alerta`, `TipoAlerta`, `StatusAlerta`, `TipoTarefa`, `TipoItemDia`, `ItemDia`, `Gravidade`, `Leitura`, etc.): só tipos, sem lógica. As tasks seguintes consomem daqui.
- Create: `web/` (Vite react-ts), `web/src/styles/tema.css`, `web/src/estado/preferencias.ts`, `web/src/ui/Layout.tsx`, `web/src/ui/Topo.tsx`, `web/src/ui/Menu.tsx`, `web/src/App.tsx`, `web/src/paginas/Entrada.tsx`, `web/src/paginas/NaoEncontrado.tsx`, páginas vazias (placeholder "Em construção") para as demais rotas
- Create: `.gitignore` na raiz (`node_modules/`, `dist/`, `.superpowers/`)
- Test: `web/tests/preferencias.test.ts`

**Interfaces:**
- Produces:
  - `type Perfil = 'dono' | 'veterinario'`
  - `type Tema = 'claro' | 'escuro'`
  - `lerPreferencias(): Preferencias` / `salvarPreferencias(p: Partial<Preferencias>): void`
  - `interface Preferencias { perfil: Perfil | null; tema: Tema; listaVet: ConfigListaVet; inicioDono: ConfigInicioDono }`
  - `interface ConfigListaVet { tiposAtivos: TipoItemDia[]; gravidadeMinima: Gravidade }` (padrão: todos os tipos ativos, gravidade mínima `'baixa'`)
  - `interface ConfigInicioDono { blocosVisiveis: string[] }` (padrão: todos os blocos; usado na Task 5)
  - Rotas: `/` (Entrada), `/inicio`, `/animais`, `/animais/:id`, `/alertas`, `/reproducao`, `/sanidade`, `/mapa`, `/dispositivos`, `*` (NaoEncontrado)
  - `Topo` com seletor de perfil (troca e navega para `/inicio`) e botão de tema.
  - Menu: mesma lista para os dois perfis. Para o veterinário, Alertas e Reprodução vêm logo após Início.

- [ ] **Step 1:** `git init` na raiz; criar `.gitignore`; `npm create vite@latest web -- --template react-ts`; instalar `react-router-dom@7 tailwindcss@4 @tailwindcss/vite recharts@2 lucide-react` e dev `vitest@3 @testing-library/react @testing-library/jest-dom jsdom`. Script `"test": "vitest run"`.
- [ ] **Step 2: Write the failing test** `preferencias.test.ts`:
  - `lerPreferencias()` sem nada salvo → `{ perfil: null, tema: 'claro', listaVet: { tiposAtivos: <todos>, gravidadeMinima: 'baixa' } }`
  - `localStorage.getItem` lançando erro → mesmo resultado padrão, sem exceção
  - JSON corrompido em `sistema-agro:preferencias` → padrão
  - `salvarPreferencias({ tema: 'escuro' })` seguido de `lerPreferencias().tema` → `'escuro'`
- [ ] **Step 3:** Run `npm test` → FAIL.
- [ ] **Step 4:** Implementar `preferencias.ts` (chave `sistema-agro:preferencias`), `tema.css` (tokens `--cor-fundo`, `--cor-superficie`, `--cor-borda`, `--cor-texto`, `--cor-texto-suave`, `--cor-primaria`, `--cor-cio`, `--cor-grave`, `--cor-ok` para `[data-theme=claro]` e `[data-theme=escuro]`), Layout/Topo/Menu, rotas e Entrada (dois cartões grandes: "Dono / gestor" e "Veterinário"). Sem perfil escolhido, qualquer rota redireciona para `/`.
- [ ] **Step 5:** Run `npm test` → PASS; `npm run build` sem erros.
- [ ] **Step 6:** Commit `feat(web): base do app com tema, perfil e navegação`.

---

### Task 2: Domínio e gerador da fazenda

**Files:**
- Create: `web/src/domain/tipos.ts`, `web/src/domain/formatos.ts`, `web/src/mock/aleatorio.ts`, `web/src/mock/cenarios.ts`, `web/src/mock/gerar-fazenda.ts`
- Test: `web/tests/gerar-fazenda.test.ts`

**Interfaces:**
- Produces (tipos declarados em `tipos.ts` na Task 1; aqui está a definição deles):
  - `type Aptidao = 'corte' | 'leite'`; `type Sexo = 'F' | 'M'`
  - `type Categoria = 'bezerro' | 'bezerra' | 'novilha' | 'garrote' | 'boi' | 'touro' | 'vaca_lactacao' | 'vaca_seca' | 'matriz_corte'`
  - `type EstadoSaude = 'saudavel' | 'observacao' | 'em_tratamento'`
  - `type EstadoReprodutivo = 'nao_aplicavel' | 'vazia' | 'inseminada' | 'prenhe' | 'recem_parida'`
  - `interface Animal { id: string; brinco: string; nome?: string; aptidao; sexo; raca: string; nascimento: Date; categoria; loteId: string; piqueteId: string; maeBrinco?: string; paiCodigo?: string; pesoKg: number; estadoSaude; estadoReprodutivo; dataInseminacao?: Date; partoPrevisto?: Date; producaoLeiteLDia?: number; sensorIds: string[] }`
  - `interface Lote { id; nome; aptidao; piqueteId }`, `interface Piquete { id; nome; areaHa: number; gatewayId: string; x: number; y: number }` (x/y = posição esquemática 0–100)
  - `interface Gateway { id; nome; piqueteId; ultimaComunicacao: Date; conexao: '4G' | 'satelite' | 'fibra' }`
  - `interface Sensor { id; tipo: 'bolus' | 'coleira' | 'brinco'; animalId: string; gatewayId: string; bateriaPct: number; sinalDbm: number; ultimaComunicacao: Date }`
  - `type TipoEvento = 'nascimento' | 'pesagem' | 'vacina' | 'tratamento' | 'cio' | 'inseminacao' | 'diagnostico_prenhez' | 'parto' | 'mudanca_lote' | 'alerta'`
  - `interface EventoVida { id; animalId; tipo: TipoEvento; data: Date; descricao: string; detalhes?: Record<string,string> }`
  - `type TipoTarefa = 'vacina' | 'diagnostico_prenhez' | 'checagem_pos_parto' | 'fim_carencia'`
  - `interface Tarefa { id; animalId; tipo: TipoTarefa; vencimento: Date; descricao: string; concluida: boolean }`
  - `type Gravidade = 'alta' | 'media' | 'baixa'`
  - `interface Fazenda { nome: 'Fazenda Boa Vista'; agora: Date; animais: Animal[]; lotes; piquetes; gateways; sensores; eventos: EventoVida[]; tarefas: Tarefa[] }`
- `criarAleatorio(semente: number): { proximo(): number; inteiro(min, max): number; escolher<T>(lista: T[]): T; normal(media, desvio): number }` (mulberry32)
- `gerarFazenda(semente: number, agora: Date): Fazenda`
- `CENARIOS: Cenario[]` com `interface Cenario { brinco: string; tipo: 'febre' | 'cio' | 'parto_iminente' | 'queda_ruminacao' | 'claudicacao'; inicioHorasAtras: number }`. Plantar: 2 febres (uma iniciada há 6 h), 4 cios (iniciados 3–10 h atrás), 2 partos iminentes (< 24 h), 2 quedas de ruminação, 1 claudicação. Um gateway (`"Gateway Pasto Norte"`) com `ultimaComunicacao` = agora − 3 h.
- `formatarData`, `formatarDataHora`, `formatarNumero(n, casas)`, `formatarHaQuanto(data, agora)` ("há 6 h", "há 2 dias").

- [ ] **Step 1: Write the failing tests** `gerar-fazenda.test.ts`:
  - mesma semente + mesmo `agora` → `JSON.stringify` igual
  - `animais.length` entre 1150 e 1250; corte e leite ≥ 35% cada
  - toda `vaca_lactacao` é `F`, tem ≥ 24 meses e `producaoLeiteLDia` entre 12 e 40
  - nenhum `bezerro`/`bezerra` com mais de 10 meses; nenhum animal com `estadoReprodutivo` ≠ `nao_aplicavel` e menos de 13 meses
  - todo animal tem ≥ 1 sensor; todo sensor aponta para animal e gateway existentes
  - todo brinco de `CENARIOS` existe; os 2 de `parto_iminente` são `prenhe` com `partoPrevisto` entre `agora` e `agora + 24h`
  - existe gateway com `ultimaComunicacao` ≤ `agora − 3h`
  - existem tarefas vencendo hoje de cada `TipoTarefa`
  - `formatarNumero(1234.5, 1)` → `'1.234,5'`
- [ ] **Step 2:** Run `npm test` → FAIL.
- [ ] **Step 3:** Implementar. Raças: corte `Nelore`, `Angus`, `Brangus`; leite `Holandês`, `Girolando`, `Jersey`. Pais = códigos de sêmen fictícios (ex.: `"NEL-4471"`). Cada animal tem eventos de nascimento, pesagens e vacinas coerentes com a idade.
- [ ] **Step 4:** Run `npm test` → PASS.
- [ ] **Step 5:** Commit `feat(web): domínio e gerador determinístico da fazenda`.

---

### Task 3: Leituras de sensores e regras de alerta

**Files:**
- Create: `web/src/mock/gerar-leituras.ts`, `web/src/domain/regras-alerta.ts`
- Test: `web/tests/regras-alerta.test.ts`

**Interfaces:**
- Consumes: `Fazenda`, `Animal`, `CENARIOS`, `criarAleatorio` (Task 2)
- Produces:
  - `type Metrica = 'temperatura' | 'atividade' | 'ruminacao'`
  - `interface Leitura { data: Date; temperatura: number; atividade: number; ruminacao: number }` (uma por hora; ruminação em min/h)
  - `gerarLeituras(animal: Animal, agora: Date, dias: number, semente: number): Leitura[]` — determinístico por animal; padrão: temperatura ~ N(38,8; 0,15) com ciclo diário ±0,2; atividade com pico de dia e baixa à noite; ruminação 18–25 min/h. Aplica o cenário do animal se houver. Animais do gateway offline não têm leituras nas últimas 3 h.
  - `type TipoAlerta = 'febre' | 'cio' | 'parto_iminente' | 'queda_ruminacao' | 'claudicacao' | 'gateway_offline'`
  - `type StatusAlerta = 'aberto' | 'em_tratamento' | 'resolvido' | 'descartado'`
  - `interface Alerta { id: string; tipo: TipoAlerta; gravidade: Gravidade; animalId?: string; gatewayId?: string; inicio: Date; ultimaOcorrencia: Date; episodios: number; resumo: string; recomendacao: string; status: StatusAlerta; janelaInseminacao?: { de: Date; ate: Date }; dados: Record<string, number> }`
  - `detectarFebre(leituras: Leitura[]): Alerta | null`, `detectarCio(...)`, `detectarQuedaRuminacao(...)`, `detectarClaudicacao(...)`, `detectarPartoIminente(animal, agora)`, `detectarGatewaysOffline(gateways, sensores, agora)`
  - `calcularAlertas(fazenda: Fazenda, leiturasPorAnimal: Map<string, Leitura[]>): Alerta[]` — **um alerta por animal por tipo** (episódios agrupados)

**Regras (valores fixos):**

| Tipo | Regra | Gravidade | Recomendação |
|---|---|---|---|
| febre | ≥ 3 h consecutivas com temperatura ≥ 39,5 °C nas últimas 24 h | alta se máx ≥ 40,0; senão média | "Examinar o animal e medir a temperatura retal." |
| cio | janela de 6 h com atividade média ≥ 1,5× a linha de base (média da mesma hora nos 7 dias anteriores) e ≥ 80% das horas ≥ 1,5× | média | "Inseminar entre {de} e {ate}." janela = início + 8 h até início + 18 h |
| queda_ruminacao | ruminação das últimas 24 h ≤ 70% da média diária dos 7 dias anteriores | média (alta se ≤ 50%) | "Verificar alimentação e sinais de doença metabólica." |
| claudicacao | atividade diária < 60% da média de 7 dias em 2 dias seguidos | baixa | "Inspecionar cascos e locomoção." |
| parto_iminente | `prenhe` e `partoPrevisto` em < 24 h | média | "Mover para o piquete maternidade e acompanhar." |
| gateway_offline | `ultimaComunicacao` > 30 min atrás | alta | "Verificar energia e conexão do gateway {nome}. {n} animais sem dados." |

- [ ] **Step 1: Write the failing tests**:
  - animal de cenário `febre` → `detectarFebre` não nulo, `dados.temperaturaMax ≥ 39.5`
  - animal sem cenário (escolher 20 aleatórios com semente) → nenhum alerta de febre, cio, ruminação ou claudicação
  - cenário `cio` → alerta com `janelaInseminacao.de` = início + 8 h
  - `calcularAlertas` → exatamente 1 `gateway_offline` com `dados.animaisSemDados > 0`; nenhum animal com 2 alertas abertos do mesmo tipo
  - total de alertas entre 10 e 25 (lista curta)
  - leituras vazias → todas as funções `detectar*` retornam `null`
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implementar.
- [ ] **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat(web): leituras simuladas e regras de alerta`.

---

### Task 4: Camada de API e store de sessão

**Files:**
- Create: `web/src/api/index.ts`, `web/src/estado/sessao.tsx`
- Test: `web/tests/sessao.test.ts`, `web/tests/api.test.ts`

**Interfaces:**
- Consumes: Tasks 1–3
- Produces (`api/index.ts`, todas `async`; dados criados uma vez por carregamento com `agora` = hora cheia atual):
  - `getFazenda(): Promise<ResumoFazenda>` (nome, agora, totais)
  - `getIndicadores(): Promise<Indicadores>` com `{ totalAnimais; porAptidao: Record<Aptidao,number>; porCategoria: Record<Categoria,number>; taxaPrenhezPct; gmdMedioKg; leiteMedioLVacaDia; sensoresOnlinePct; alertasAbertosPorTipo: Record<TipoAlerta,number>; evolucaoMensal: { mes: string; animais: number; leiteL: number }[] }` (12 meses)
  - `getAnimais(f: FiltroAnimais): Promise<Pagina<Animal>>` com `FiltroAnimais { busca?; aptidao?; loteId?; categoria?; estadoSaude?; estadoReprodutivo?; pagina: number; tamanho: number }`
  - `getAnimal(id: string): Promise<Animal | null>`
  - `getLeituras(animalId: string, dias: number): Promise<Leitura[]>`
  - `getEventos(animalId: string): Promise<EventoVida[]>` (ordem decrescente)
  - `getAlertas(f: { tipo?; status?; gravidade? }): Promise<Alerta[]>`
  - `getItensDoDia(config: ConfigListaVet): Promise<ItemDia[]>` com `type TipoItemDia = TipoAlerta | TipoTarefa` e `interface ItemDia { id; origem: 'alerta' | 'tarefa'; tipo: TipoItemDia; gravidade: Gravidade; animalId?: string; titulo: string; motivo: string; recomendacao: string; desde: Date; loteNome?: string }`. Ordem: gravidade (alta → baixa), depois `desde` mais antigo. Tarefas têm gravidade `baixa`, exceto `fim_carencia` (`media`).
  - `getLotes()`, `getPiquetes()`, `getGateways()`, `getSensores()`, `getTarefas(f)`, `getReproducao(): Promise<{ cios: Alerta[]; inseminacoes: EventoVida[]; diagnosticos: EventoVida[]; partosPrevistos: Animal[] }>`
- `estado/sessao.tsx`:
  - `type AcaoSessao = { tipo: 'iniciar_tratamento'; alertaId; medicamento: string; carenciaDias: number } | { tipo: 'descartar'; alertaId; motivo?: string } | { tipo: 'resolver'; alertaId } | { tipo: 'confirmar_cio'; alertaId } | { tipo: 'registrar_inseminacao'; alertaId; touroOuSemen: string } | { tipo: 'registrar_parto'; alertaId; sexoBezerro: Sexo } | { tipo: 'verificar_gateway'; alertaId } | { tipo: 'concluir_tarefa'; tarefaId }`
  - `reduzirSessao(estado: EstadoSessao, acao: AcaoSessao, agora: Date): EstadoSessao` (pura), com `EstadoSessao { statusAlertas: Record<string, StatusAlerta>; eventosExtras: EventoVida[]; tarefasConcluidas: string[]; animaisExtras: Animal[]; tarefasExtras: Tarefa[] }`
  - `SessaoProvider` + `useSessao(): { estado; despachar(acao) }`. A API aplica o estado da sessão por cima dos dados gerados (status dos alertas, eventos, tarefas, bezerros novos). As telas reconsultam após despachar.

- [ ] **Step 1: Write the failing tests**:
  - `iniciar_tratamento` → status `em_tratamento`; cria `EventoVida` tipo `tratamento` com o medicamento; cria `Tarefa` `fim_carencia` com vencimento `agora + carenciaDias`
  - `descartar` → `descartado`; o alerta some de `getItensDoDia`
  - `confirmar_cio` → evento `cio`; `registrar_inseminacao` → evento `inseminacao`, estado reprodutivo `inseminada`, alerta `resolvido`
  - `registrar_parto` → novo animal (`bezerro`/`bezerra`, nascimento = agora, `maeBrinco` = brinco da mãe) e mãe `recem_parida`
  - `getItensDoDia({ tiposAtivos: [], ... })` → `[]`; com só `['febre']` → só febres; `gravidadeMinima: 'alta'` → só altas
  - ordenação: o primeiro item é de gravidade `alta`
  - Review Focus 5: após `iniciar_tratamento`, `getEventos(animalId)` contém o tratamento e `getItensDoDia` não lista o alerta como aberto
  - `getAnimal('nao-existe')` → `null`
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implementar.
- [ ] **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat(web): camada de API simulada e store de sessão`.

---

### Task 5: Telas iniciais do dono e do veterinário

**Files:**
- Create: `web/src/paginas/InicioDono.tsx`, `web/src/paginas/InicioVeterinario.tsx`, `web/src/ui/CartaoKpi.tsx`, `web/src/ui/Selo.tsx`, `web/src/ui/EstadoVazio.tsx`, `web/src/ui/ConfigurarLista.tsx`; rota `/inicio` escolhe pela preferência de perfil
- Test: `web/tests/inicio-veterinario.test.tsx`

**Interfaces:**
- Consumes: `getIndicadores`, `getAlertas`, `getItensDoDia`, `lerPreferencias`/`salvarPreferencias`, `useSessao`
- **Dono:** KPIs (total de animais com corte/leite, taxa de prenhez, GMD médio, leite/vaca/dia, sensores online); gráfico de linha da evolução de 12 meses (animais e leite); barras do rebanho por categoria; cartão de alertas abertos por tipo, cada um com link para `/alertas?tipo=...`.
- **Veterinário:** título "Para ver hoje — {n}"; cada item com `Selo` de gravidade, título ("Vaca 4521"), motivo, `formatarHaQuanto(desde)`, recomendação e lote; clique → `/animais/:id`; botões rápidos conforme o tipo (mesmas ações da Task 7). Botão "Configurar minha lista" abre `ConfigurarLista` (checkbox por `TipoItemDia` com rótulos pt-BR, seletor de gravidade mínima), que salva na preferência.

- [ ] **Step 1: Write the failing test** (Testing Library): com todos os tipos desligados, renderiza "Nada para mostrar com a configuração atual" e um botão "Configurar minha lista" (Review Focus 4).
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implementar as duas telas.
- [ ] **Step 4:** Run `npm test` → PASS; `npm run dev`: conferir as duas telas no modo claro e escuro.
- [ ] **Step 5 (prioridade 2, se houver tempo):** botão "Personalizar painel" na inicial do dono para mostrar ou esconder blocos, salvo em `inicioDono.blocosVisiveis`.
- [ ] **Step 6:** Commit `feat(web): telas iniciais por perfil com lista personalizável`.

---

### Task 6: Lista de animais e ficha do animal

**Files:**
- Create: `web/src/paginas/Animais.tsx`, `web/src/paginas/FichaAnimal.tsx`, `web/src/ui/GraficoSensores.tsx`, `web/src/ui/LinhaDoTempo.tsx`
- Test: `web/tests/ficha-animal.test.tsx`, `web/tests/animais.test.tsx`

**Interfaces:**
- Consumes: `getAnimais`, `getAnimal`, `getLeituras`, `getEventos`, `getAlertas`, `getSensores`, `getLotes`
- **Lista:** busca por brinco (com debounce), filtros (aptidão, lote, categoria, saúde, estado reprodutivo) refletidos na URL (`?busca=&aptidao=...`), colunas (brinco, categoria, raça, idade, lote, saúde, reprodução, alertas abertos), paginação de 50.
- **Ficha:** cabeçalho (brinco, categoria, idade, raça, aptidão, lote, peso, `Selo` de saúde e reprodução, alertas abertos com ações); `GraficoSensores` com seletor 24 h / 7 dias, linhas de temperatura (faixa normal 38,5–39,2 °C sombreada), atividade e ruminação, e leite diário para `vaca_lactacao`; `LinhaDoTempo` com ícone por `TipoEvento`; aba de genealogia (mãe, pai) e sensores vinculados (tipo, bateria, última comunicação).

- [ ] **Step 1: Write the failing tests**:
  - `/animais/xyz` → texto "Animal não encontrado" e link para `/animais` (Review Focus 2)
  - lista com busca `"zzzz"` → estado vazio "Nenhum animal encontrado com esses filtros" e botão "Limpar filtros" (Review Focus 3)
  - ficha do animal de febre → mostra `Selo` "Febre" e o texto da recomendação
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implementar.
- [ ] **Step 4:** Run → PASS; conferir no navegador o animal de febre e uma vaca em lactação.
- [ ] **Step 5:** Commit `feat(web): lista e ficha do animal`.

---

### Task 7: Tela de alertas

**Files:**
- Create: `web/src/paginas/Alertas.tsx`, `web/src/ui/AcoesAlerta.tsx`
- Test: `web/tests/alertas.test.tsx`

**Interfaces:**
- Consumes: `getAlertas`, `getAnimal`, `getLeituras`, `useSessao`
- Abas por status (Abertos, Em tratamento, Resolvidos, Descartados) com contagem; filtros por tipo (lido de `?tipo=`) e gravidade; lista à esquerda e detalhe à direita (no celular, empilhado).
- O detalhe mostra o resumo, os `dados` que dispararam o alerta (ex.: temp. máx., horas acima de 39,5 °C), um mini-gráfico das últimas 24 h, a recomendação, a janela de inseminação (cio) e o link para a ficha.
- `AcoesAlerta` (reusado nas Tasks 5 e 6), por tipo:
  - febre/ruminação/claudicação: "Iniciar tratamento" (medicamento + dias de carência) e "Descartar" (motivo opcional)
  - cio: "Confirmar cio" e "Registrar inseminação" (touro/sêmen)
  - parto: "Registrar parto" (sexo do bezerro)
  - gateway: "Marcar como verificado"

- [ ] **Step 1: Write the failing test:** clicar em "Descartar" num alerta aberto → ele sai da aba Abertos e aparece em Descartados com contagem atualizada.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implementar.
- [ ] **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat(web): tela de alertas com fluxo de tratamento`.

---

### Task 8: Reprodução, sanidade, mapa e dispositivos (prioridade 2)

**Files:**
- Create: `web/src/paginas/Reproducao.tsx`, `web/src/paginas/Sanidade.tsx`, `web/src/paginas/Mapa.tsx`, `web/src/paginas/Dispositivos.tsx`
- Test: `web/tests/dispositivos.test.tsx`

**Interfaces:**
- Consumes: `getReproducao`, `getTarefas`, `getEventos`, `getPiquetes`, `getGateways`, `getSensores`, `AcoesAlerta`
- **Reprodução:** cartões "Cios ativos" (com janela de inseminação e ação), "Inseminações recentes", "Diagnósticos pendentes", "Partos previstos (30 dias)".
- **Sanidade:** tarefas de vacina e carências por data (hoje, 7 dias, 30 dias) e tratamentos em andamento; "Concluir" em tarefa usa `concluir_tarefa`.
- **Mapa:** SVG esquemático com piquetes nas posições `x/y`, nº de animais em cada um e gateways com cor de status (ok / offline); clique no piquete → `/animais?piquete=...`.
- **Dispositivos:** abas Gateways / Sensores; tabela com bateria (< 20% destacada), sinal e última comunicação (`formatarHaQuanto`); filtro "só com problema".

- [ ] **Step 1: Write the failing test:** Dispositivos com filtro "só com problema" lista o "Gateway Pasto Norte" como offline.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implementar as quatro telas.
- [ ] **Step 4:** Run → PASS.
- [ ] **Step 5:** Commit `feat(web): telas de reprodução, sanidade, mapa e dispositivos`.

---

### Task 9: Ensaio da demonstração e README

**Files:**
- Create: `web/README.md` (como rodar, roteiro da demo)
- Modify: ajustes encontrados no ensaio

- [ ] **Step 1:** `npm test` e `npm run build` → tudo verde.
- [ ] **Step 2:** `npm run dev` e executar o roteiro do critério de sucesso da spec (seção 9), nos dois temas e numa janela de ~390 px de largura:
  1. Entrar como dono → indicadores
  2. Trocar para veterinário → lista do dia → esconder vacinas na configuração
  3. Abrir o animal com febre → ficha, gráfico, linha do tempo
  4. Alertas → tratar ou descartar um caso
  5. Vaca em cio → janela de inseminação
  6. Alternar claro/escuro
- [ ] **Step 3:** Corrigir o que travar ou parecer falso (datas, contas, termos).
- [ ] **Step 4:** Escrever `web/README.md` com `npm install`, `npm run dev` e o roteiro acima.
- [ ] **Step 5:** Commit `docs(web): roteiro da demonstração`.
