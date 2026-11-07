# Protótipo navegável de telas — Design

> **Data:** 2026-11-07 · **Status:** aguardando aprovação
> **Contexto:** [Visão do sistema](../../visao-sistema.md) · [Análise do sistema de referência](../../analise-sistema-referencia.md)

## 1. Intenção

Construir as primeiras telas navegáveis do Sistema Agro para **demonstrar a donos de fazenda e veterinários na terça-feira, 10/11/2026**, e validar com eles o que é relevante.

O protótipo **não é descartável**: é o **início do frontend do sistema real**. Por isso a base de código precisa estar organizada para evoluir, mesmo que nesta fase os dados sejam fictícios.

## 2. Objetivos, não-objetivos e anti-objetivos

**Objetivos**
- Mostrar o valor do sistema para os dois públicos: o dono vê indicadores da fazenda e o veterinário vê o que fazer hoje.
- Apresentar o ciclo *sensor → dado → alerta → ação* com dados fictícios realistas.
- Deixar uma base de frontend pronta para receber a API real em ASP.NET Core sem refazer telas.

**Não-objetivos (fora deste protótipo)**
- Backend, banco de dados, autenticação real, integração com sensores.
- Financeiro, comercialização, SISBOV/GTA e módulo completo de leite. A produção de leite aparece só como indicador e no gráfico da ficha do animal.
- App mobile nativo e modo offline.
- Publicação na internet ou acesso do cliente.

**Anti-objetivos (seria fracasso mesmo funcionando)**
- Parecer uma cópia do sistema de referência chinês (layout, textos, nomes de telas ou tema escuro como padrão).
- Inundar a tela com alertas, repetindo o problema do sistema chinês de 252 animais em alarme e nenhum tratado.
- Termos errados ou traduzidos. Tudo em português do Brasil, com o vocabulário do pecuarista.
- Dados obviamente falsos que tirem a credibilidade da demonstração (ex.: vaca com 2 anos e 8 partos).

## 3. Restrições

- **Prazo:** pronto para demonstrar em **10/11/2026**.
- **Execução:** local, no notebook de quem apresenta (`npm run dev`). Nada é publicado.
- **Stack da equipe:** C#/ASP.NET Core, React, PostgreSQL, Azure (decidido). O protótipo usa só React; o resto entra depois.
- Não acessar nem consultar o sistema de referência; usar apenas a análise já feita.

## 4. Decisões tomadas com o Denner

| Tema | Decisão |
|---|---|
| Público | Donos de fazenda e veterinários |
| Natureza | Início do sistema real, não descartável |
| Dados | **Opção 2:** só frontend, com dados fictícios em uma camada que imita a API real; o backend ASP.NET Core vem depois |
| Tela inicial | **Muda conforme o perfil:** dono → painel de indicadores; veterinário → lista de ação do dia |
| Identidade visual | **Estilo "Equilíbrio":** base clara e limpa, verde de campo como cor principal, laranja/vermelho só para alertas, com **modo claro e modo escuro** e um botão para alternar |
| Telas | As 10 telas da seção 5 |
| Lista do veterinário | **Personalizável:** junta alertas e tarefas agendadas, e o usuário escolhe o que aparece |

## 5. Telas

**Prioridade 1 (caprichadas para a demonstração)**

1. **Entrada / escolha de perfil:** escolher "Dono / gestor" ou "Veterinário", sem senha. Um seletor no topo permite trocar de perfil a qualquer momento durante a demonstração.
2. **Inicial do dono:** números-chave (total de animais por aptidão, taxa de prenhez, GMD médio, litros/vaca/dia, % de sensores online), gráficos de evolução do rebanho e da produção, rebanho por categoria e resumo de alertas com link.
3. **Inicial do veterinário:** lista priorizada de "animais para ver hoje".
   - Cada item mostra o motivo, há quanto tempo, a recomendação de ação, o lote e um acesso rápido à ficha.
   - Lista curta, com os mais graves primeiro.
   - **A lista é personalizável** (decisão do Denner). Ela junta duas fontes:
     - **Alertas dos sensores:** febre, cio, parto previsto, queda de ruminação/atividade, dispositivo/gateway fora do ar.
     - **Tarefas agendadas do dia:** vacinas vencendo, diagnóstico de prenhez, checagem pós-parto, fim de carência de medicamento.
   - Um painel **"Configurar minha lista"** permite ligar ou desligar cada tipo de item e escolher a gravidade mínima exibida. A configuração fica salva no navegador nesta fase; no sistema real será salva por usuário.
   - Se der tempo, a mesma ideia vale para os **blocos da inicial do dono** (escolher quais indicadores aparecem). Isso é prioridade 2.
4. **Lista de animais:** busca por brinco, filtros (aptidão, lote, categoria, saúde, estado reprodutivo) e colunas essenciais, com paginação ou rolagem eficiente para cerca de 1.200 animais.
5. **Ficha do animal:**
   - Resumo no topo: brinco, nome/apelido opcional, categoria, idade, raça, lote, estado de saúde e estado reprodutivo.
   - **Linha do tempo do ciclo de vida:** nascimento, pesagens, vacinas, inseminações, partos e alertas.
   - **Gráficos** de temperatura, atividade e ruminação (e leite, para vacas em lactação), com a linha de base do próprio animal.
   - Abas ou seções de saúde e reprodução.
   - Sensores vinculados.
6. **Alertas:** febre, cio, parto previsto, queda de ruminação/atividade, dispositivo ou gateway fora do ar.
   - **Um caso por animal**, com os episódios agrupados.
   - Filtros por tipo, gravidade e status.
   - Detalhe com os dados que dispararam o alerta e a recomendação.
   - Ações "tratar", "confirmar" e "descartar", que mudam o status apenas na sessão.

**Prioridade 2 (funcionais, mais simples)**

7. **Reprodução:** cios detectados com janela de inseminação, inseminações, diagnósticos de prenhez e partos previstos.
8. **Sanidade:** calendário de vacinas e tratamentos, com carência de medicamentos.
9. **Mapa da fazenda:** piquetes e gateways com status (esquemático; não precisa de mapa real).
10. **Dispositivos:** sensores e gateways com bateria, sinal e última comunicação.

## 6. Dados fictícios

- **Fazenda Boa Vista:** cerca de 1.200 animais, misturando corte e leite.
  - Categorias coerentes com idade e sexo: bezerros, novilhas, vacas em lactação, vacas secas, matrizes de corte, garrotes, bois e touros.
  - Lotes, piquetes, 3–4 gateways e sensores vinculados.
- **Séries de sensores dos últimos dias**, geradas por código com padrões realistas:
  - ciclo diário de atividade e ruminação;
  - temperatura normal de 38,5–39,2 °C;
  - cenários plantados: febre, vacas em cio, parto iminente, queda de ruminação, claudicação e um gateway fora do ar.
- **Gerador com semente fixa:** a demonstração mostra sempre os mesmos dados.
- **Regras dos alertas:** devem seguir a visão (linha de base individual, persistência e agrupamento por animal). No protótipo, os alertas podem ser calculados no gerador ou definidos diretamente nos cenários.

## 7. Base técnica

- **Stack:** React + TypeScript, criado com Vite.
- **Camada de acesso a dados:** funções e tipos no formato da futura API REST (ex.: `getAnimais(filtros)`, `getAnimal(id)`, `getAlertas(...)`).
  - Nesta fase, essas funções leem os dados fictícios gerados em memória.
  - Depois, passam a chamar o backend ASP.NET Core **sem mudar as telas**.
- **Tema:** cores como variáveis (claro e escuro), com a preferência lembrada no navegador.
- **Telas responsivas:** o foco é o notebook, mas nada deve quebrar no celular.
- Tudo em português do Brasil, com datas, números e unidades no formato brasileiro.

## 7.1 Decisões de detalhe (tomadas por Claude — revisar)

- **"Agora" nos dados fictícios:** os dados são gerados **em relação ao momento em que o app abre**. Assim, "há 6 h", "inseminar até 16:00" e "parto nas próximas 24 h" sempre fazem sentido na hora da demonstração. A semente fixa garante os mesmos animais e cenários; só os horários acompanham o relógio.
- **Ciclo de vida dos alertas:** status **Aberto → Em tratamento → Resolvido**, ou **Descartado** (falso alarme), com motivo opcional. Ações por tipo:
  - **Febre / ruminação / claudicação:** "Iniciar tratamento" (registra o medicamento e gera a carência) e "Descartar".
  - **Cio:** "Confirmar cio" → "Registrar inseminação" (touro/sêmen) ou "Descartar".
  - **Parto previsto:** "Registrar parto" (gera um bezerro na lista) ou "Descartar".
  - **Dispositivo/gateway:** "Marcar como verificado".
- **Estado compartilhado:** as ações valem para o app inteiro durante a sessão. Tratar um caso atualiza a lista do veterinário, o resumo do dono, a tela de alertas e a linha do tempo do animal. Ao recarregar a página, a demonstração volta ao estado inicial.
- **Perfis:** dono e veterinário veem **o mesmo menu e todas as telas**; o que muda é a tela inicial e a ordem do menu. O controle de acesso por perfil fica para o sistema real.

## 8. Deixado para quem constrói

- Escolha das bibliotecas: componentes visuais, gráficos, roteamento e ícones.
- Estrutura de pastas, nome provisório na interface (pode ser "Sistema Agro") e logotipo simples.
- Detalhes de layout de cada tela, respeitando as seções 4 e 5.
- Se a lista de animais usa paginação ou rolagem virtual.
- Testes: mínimos neste protótipo (ex.: o gerador de dados e as regras de alerta). Sem bateria de testes de interface.

## 9. Critério de sucesso

Na terça, quem apresenta consegue, sem travar:
1. Entrar como dono e mostrar os indicadores da fazenda.
2. Trocar para veterinário, mostrar a lista do dia e personalizá-la (ex.: esconder tarefas de vacina).
3. Abrir um animal com febre e mostrar a ficha, o gráfico e a linha do tempo.
4. Abrir os alertas e tratar ou descartar um caso.
5. Mostrar uma vaca em cio e a janela de inseminação.
6. Alternar entre modo claro e escuro.
