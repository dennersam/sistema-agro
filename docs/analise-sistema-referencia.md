# Análise do sistema de referência (fornecedor chinês)

> **Status:** v0.1 — 2026-11-07
> **Origem:** reunião gravada entre Denner e Diogo (07/11/2026, ~31 min), em que o Diogo apresentou o sistema web que acompanha os dispositivos do fornecedor.
> **Método:** análise apenas das telas e da conversa da gravação. **Não acessamos o sistema** (decisão da reunião, para evitar bloqueio de acesso). Informações regulatórias e técnicas vêm de fontes públicas (gov.br/MAPA, Embrapa, Anatel, SEBRAE e outras), listadas no fim.
> **Objetivo:** entender como o sistema funciona para construir um produto **parecido no conceito, mas não igual**: com identidade, regras e experiência próprias, e melhor adaptado ao Brasil.

---

## 0. O que foi conversado e decidido na reunião

> A transcrição foi feita automaticamente e tem trechos imprecisos. Abaixo está o entendimento consolidado.

| # | Tema | Decisão / encaminhamento |
|---|---|---|
| 1 | **Abordagem do produto** | Fazer **algo parecido, não igual**, ao sistema de referência. Primeiro entender as regras de negócio, depois evoluir junto com os clientes ("eles vão falar o que vão precisar") |
| 2 | **Protótipo** | Montar uma **visão de como o aplicativo vai ser**: telas navegáveis, mesmo sem toda a funcionalidade, para apresentar aos clientes e ir documentando até chegar no ponto que os satisfaça |
| 3 | **Acesso ao sistema de referência** | **Não acessar nem automatizar consultas** no sistema chinês, por risco de bloqueio do acesso. Analisar só por prints e gravações |
| 4 | **Foco** | **Bovinos, corte e leite, ciclo de vida completo**. Saúde, reprodução e leite são o núcleo. **Outras espécies da fazenda** (ex.: suínos) ficam para depois, quando o produto de bovinos estiver rodando |
| 5 | **Equipamentos** | Não se prender a um fabricante: o sistema deve **aceitar dados de qualquer equipamento** |
| 6 | **Comunicação na fazenda** | Rede local na área dos animais, com transmissão por rádio (Wi-Fi, Bluetooth ou LoRa via gateway) e a **antena omnidirecional externa** da foto |
| 7 | **Rede e internet** | Detectar quando a conexão está boa ou ruim e **alertar problemas de rede** |
| 8 | **Regulamentação** | Mapear o que se aplica e quais órgãos são responsáveis: **MAPA (SISBOV/PNIB, GTA)** e **Anatel** (homologação dos equipamentos) |
| 9 | **Homologação Anatel** | O Diogo preparou um questionário técnico para o fabricante (ver 6.2) e está pedindo especificações e medidas físicas da cápsula do sensor |
| 10 | **Bancada / laboratório** | O Diogo vai montar uma **bancada no Rio de Janeiro (dez/2026 a fev/2027)** para conectar o hardware e criar um **protótipo funcional**. Há a ideia de uma ida a **Santa Rita do Sapucaí (MG)**, polo de eletrônica a ~5 h do Rio e de São Paulo |
| 11 | **Demonstração** | Rodar o protótipo **localmente** e mostrar por espelhamento de tela, **sem publicar na internet** nem dar acesso ao cliente nessa fase |
| 12 | **SISBOV / GTA** | Integração fica para o futuro, mas o sistema deve nascer preparado. Ideia de uma **fila de eventos de integração** (ver 6.1.1). Também perguntar aos clientes se já têm cadastro no SISBOV |

---

## 1. Visão geral do sistema de referência

- Nome exibido: **"Rancho Digital v4.1"**. É uma aplicação web em estilo painel administrativo, com menu lateral e várias abas abertas ao mesmo tempo.
- **Barra superior:** seletor de fazenda (multi-fazenda), idioma (tradução automática para português), **fuso horário (configurado para o da China)**, link para baixar o aplicativo móvel e usuário logado.
- **Assistente de IA:** botão flutuante em todas as telas. A IA também gera os textos dos alertas.
- **Fazenda de demonstração:** 2.826 cabeças, 19 galpões, raças Simmental, Angus e Holandesa, 1.316 dispositivos (893 online, cerca de 68%), 1 gateway e nenhum sensor ambiental. Na reunião, ficou a dúvida se os dados são reais ou de teste.

### 1.1 Mapa de módulos (menu lateral)

| Módulo (como aparece) | O que contém / o que parece ser |
|---|---|
| Primeira página | Painel inicial ("Bancada de trabalho") |
| Gestão básica | Galpões, Manejo do gado (cadastro de animais), Gestão de equipamentos |
| Gestão da fazenda | Visão geral da fazenda, gestão externa, ajuste de grupos/lotes |
| Gestão de alarmes | Alerta de alta temperatura (febre) |
| Gestão da reprodução | Aviso de IA (cio detectado), lista de cio, acasalamentos/inseminações, abortos, verificação de prenhez, lista de leite, partos, calendário reprodutivo |
| Gestão da saúde | Registros sanitários e detalhes de alertas |
| Quarentena e prevenção de epidemias | Programa de imunização (modelos de plano por categoria e idade) e registros de imunização |
| Alimentação e nutrição | Dietas e alimentação |
| Financeiro | "Visão geral financeira" |
| Comércio | Compra e venda (não aberto na reunião) |
| Gestão de relatórios | Relatórios |
| Cerca eletrônica | Cerca virtual |
| Manutenção | Manutenção de equipamentos |
| Gestão de ordens de serviço | Tarefas com prioridade, responsável e status |
| Gerenciamento | Administração do sistema |

---

## 2. Telas analisadas

### 2.1 Painel inicial ("Bancada de trabalho")
- **Atalhos personalizáveis:** manejo do gado, galpões, dados de equipamento, ajuste de grupos, lista de cio, lista de acasalamento.
- **Cartões de aviso:** "Aviso de saúde" e "Aviso de cio" (a tradução mostra "Aviso de Eros").
- **Relatórios rápidos:** resumo mensal e consulta de comportamento diário.
- **Indicadores:** inventário atual, alertas de saúde do dia, cios aguardando tratamento e **taxa de equipamentos online**.
- **Mural** de avisos da plataforma.

### 2.2 Lista de animais
- **Filtros:** brinco, tipo de gado, estado reprodutivo, estado de saúde, situação no estoque.
- **Colunas:** brinco, tipo (corte/leite), raça, sexo/categoria, data de nascimento, galpão, estado reprodutivo (ex.: "vazia"), estado de saúde, situação no estoque.
- **Ações:** novo animal, **operações em lote**, exportar. São cerca de 386 páginas de animais.

### 2.3 Ficha do animal
**Cabeçalho:** tipo/raça, brinco e condição. **Ações:** editar, redefinir estado reprodutivo, ajustar estado de saúde, registrar eventos, excluir.

| Aba | Conteúdo |
|---|---|
| Informações básicas | Brinco principal e secundário, "OID" (identificador eletrônico), tipo/raça, sexo, nascimento, galpão, origem (produzido na fazenda ou comprado), data de entrada, peso, **pai (código do touro/sêmen)**, **mãe**, sêmen congelado, observações |
| Registros de saúde | Gráfico de temperatura corporal × nível de atividade por dia, mais uma tabela de eventos (data, tipo, diagnóstico, tratamento/medicação, responsável) |
| Registros de reprodução | Estado reprodutivo atual e histórico de eventos reprodutivos |
| Monitoramento comportamental | Gráfico com 4 séries: **pH**, **atividade**, **temperatura (°C)** e **contador de pacotes** (um número sequencial do dispositivo) |
| Análise comportamental | "Água: 6 vezes" e "Alimentação: 4 vezes" no período, além de um status ("comportamento normal") |
| Alimentação e nutrição | Dados de dieta |

> **Dispositivo:** a combinação de **pH + temperatura interna + atividade** indica um **bolus ruminal**, sensor engolido que fica no rúmen. Na reunião, a hipótese foi que a contagem de idas à água vem da **queda brusca de temperatura** quando o animal bebe água fria. A literatura técnica confirma esse efeito: o consumo de água interfere na leitura de temperatura do bolus.
> **Pontos levantados na conversa:** o **contador de pacotes** serve para detectar perda de transmissão, e havia campos que nem o Diogo nem o Denner entenderam ("Simmental" é a raça; o código "2/6" é o tipo/raça sem tradução).

### 2.4 Galpões
- Exibição em cartões ou lista. Cada galpão tem finalidade (ex.: "reprodução em confinamento"), tipo de criação (corte/leite) e **estoque atual de cabeças**.

### 2.5 Visão geral da fazenda
- Área, número de galpões, raças, inventário total, total de dispositivos, número de gateways, sensores ambientais e dispositivos online.
- Gráficos: cabeças por galpão e quantidade de dispositivos por tipo.

### 2.6 Alerta de alta temperatura (febre)
- **Contadores:** todos, pendentes, processados, ignorados. **Período:** hoje, 3 dias, 7 dias ou personalizado.
- **Filtros de triagem:** brinco, temperatura máxima ≥, atividade média ≥, duração total ≥.
- **Lista lateral de animais em alarme** (252 no dia da demonstração), cada um com temperatura máxima, número de episódios, atividade e duração.
- **Detalhe:** temperatura média, atividade média, máxima, mínima, duração acumulada e uma tabela de episódios.
- **Texto do alerta gerado automaticamente.** Exemplo: *"Foi detectado um episódio de hipertermia leve. A temperatura corporal variou de 39,5 a 39,6 °C, com média de 39,5 °C. O nível de atividade variou de 1347 a 1715, com média de 1512. A duração foi de 29 minutos."*
- **Ações:** "Ignorar todos deste animal" e "ignorar todas as listas". Havia **300 registros pendentes** só para um animal.

### 2.7 Detalhe do alerta de saúde
- **Dados do alerta:** ID, identificação do animal, brinco, número do equipamento, tipo ("aumento da temperatura corporal"), horário, estado ("processamento pendente"), confirmação ("não confirmado"), **fonte ("detecção de IA")**, conteúdo, observações e **sugestões de tratamento**.
- **Painel lateral do animal:** idade, peso, estado de saúde, produção de leite, estado reprodutivo, vacinação, verificação final, localização atual e **histórico de alarmes**.
- **Ações:** gerenciar o alarme, marcar como **"negligência"** (ignorar/descartar) e "verificar o gado".

### 2.8 Aviso de IA — detecção de cio
Cada linha traz data/hora, brinco, pasto/fazenda, tipo e um texto com a **regra usada**. Exemplo:

> *"Resultado da detecção de estro: início 10:37:09, término 18:20:22, duração 7h43min. Atividade: mínimo 851, máximo 13.898, média 3.544, pico 13.898. Em relação à linha de base, a atividade média foi 1,0× e o pico 3,9×. Os pontos de alta atividade representaram 91,7% da janela. **Critério: em 24 pontos consecutivos, a atividade média excedeu o limite da linha de base (1,5×) e a proporção de pontos de alta atividade excedeu 80%.**"*

### 2.9 Lista de cio e Registros de acasalamento
- **Lista de cio:** data, brinco, descrição, **fonte (IA ou manual)**, status (processado), data de importação. **Ações:** registrar acasalamento, confirmar cio, ver detalhes, excluir. Cerca de 3.190 registros.
- **Acasalamentos:** data, brinco, **número do touro/sêmen**, operador, data de importação, **método (inseminação artificial ou "acasalamento sincronizado", que equivale à IATF)**, status. Cerca de 9.585 registros, com **importação em lote**.

### 2.10 Outras telas
- **Ordens de serviço / tarefas:** prioridade, título, responsável, data de criação, status (pendente, em andamento, concluído).
- **Programa de imunização:** modelos de plano por **categoria e faixa de idade** (ex.: "gado de engorda, 7–12 meses"), com status ativo e opções de editar, copiar e excluir.
- **Quarentena:** avaliação do risco de introdução de doença a partir de febre e anomalias na fazenda.

---

## 3. Regras de negócio inferidas

| Regra | Como parece funcionar no sistema de referência | Observação para o nosso |
|---|---|---|
| **Detecção de cio** | Linha de base de atividade **individual**. Janela deslizante de **24 pontos consecutivos**: dispara se a **média > 1,5× a linha de base** e se **≥ 80% dos pontos** forem de alta atividade. Registra início, fim, duração, mínimo/máximo/média/pico e a razão em relação à base | Bom ponto de partida e coerente com a seção 8.1 da visão. Tornar os parâmetros **configuráveis por fazenda/raça** e medir a precisão com cios confirmados |
| **Febre / hipertermia** | Temperatura do bolus acima de ~39,3–39,5 °C em blocos de ~30 min. Classifica a intensidade ("leve") e cruza com atividade | Descontar quedas causadas por **ingestão de água**. Exigir persistência para evitar centenas de alertas |
| **Ingestão de água** | Provavelmente contada pela **queda brusca de temperatura** do bolus | Validar com o fabricante do sensor |
| **Comportamento** | Contagem diária de idas à água e de alimentação, comparada com o normal do animal | Base para alertas de queda de consumo |
| **Saúde do dispositivo** | Contador de pacotes, taxa online, equipamentos online no painel | Já previsto na visão (seção 8.6). Agrupar por gateway |
| **Fluxo do alerta** | Pendente → processado / ignorado ("negligência"), com confirmação separada | Essencial para o **feedback** que mede a precisão |
| **Textos automáticos** | Uma IA gera uma descrição em linguagem natural de cada evento | Boa ideia, mas o texto precisa ser **curto e acionável** ("o que fazer") |
| **Identificação** | Brinco principal + secundário + OID eletrônico + nº do equipamento | Compatível com a futura identificação oficial (PNIB/SISBOV) |
| **Genealogia** | Pai = código do touro/sêmen; mãe = brinco | Já previsto no ciclo de vida |
| **Imunização** | Modelos de plano por categoria e idade | Gerar tarefas automáticas no calendário |

---

## 4. Pontos fracos observados (onde podemos ser melhores)

| Problema no sistema de referência | Como fazemos diferente |
|---|---|
| **Tradução automática ruim**, com textos ainda em chinês, termos errados ("Aviso de Eros", "fones de ouvido") e códigos sem tradução (sexo "2", tipo "2/6") | Produto **nativo em português do Brasil**, com o vocabulário do pecuarista (vaca vazia, IATF, desmama, GMD) |
| **Fuso horário da China** e datas inválidas (ex.: "0205-06-08") | Fuso do Brasil por fazenda e validação de datas |
| **Fadiga de alertas:** 252 animais em alarme, 300 registros pendentes de um só animal e 0 processados | Agrupar episódios em **um caso por animal**, usar prioridade, exigir persistência e oferecer uma lista diária curta de "animais a ver hoje" |
| **Ficha do animal fragmentada** e com campos vazios | **Linha do tempo única** do ciclo de vida (visão, seção 4.2), com resumo no topo |
| **Erros de rede** ("solicitação expirou") e lentidão | Arquitetura tolerante a falhas e app de campo **offline** |
| **Interface densa**, no estilo painel administrativo, com muitas abas | Telas por perfil (veterinário, inseminador, gestor) e **app mobile** para o campo |
| 32% dos dispositivos offline sem destaque | Aviso de **gateway/dispositivo fora do ar** com causa provável |
| Amarrado aos próprios dispositivos | **Agnóstico de hardware** (visão, seção 6) |
| Sem integração visível com órgãos brasileiros | Preparado para **PNIB/SISBOV e e-GTA** |

---

## 5. O que manter parecido, o que fazer diferente

**Manter o conceito, com identidade e implementação próprias:**
- Painel inicial com indicadores e atalhos
- Lista de animais com filtros e operações em lote
- Ficha do animal com gráficos de sensores, histórico sanitário e histórico reprodutivo
- Alertas de febre e de cio com detalhe do episódio e fluxo de tratamento
- Lista de cio → registro de inseminação → diagnóstico de prenhez → parto
- Programas de vacinação por categoria
- Ordens de serviço/tarefas
- Visão geral da fazenda, com saúde dos dispositivos

**Fazer diferente / acrescentar:**
- Linha do tempo do ciclo de vida completo, do nascimento ao abate (o sistema de referência foca em reprodução e saúde)
- Módulos de **pesagem/GMD** e **leite** mais completos
- Alerta inteligente: agrupado, priorizado, com retorno de "acertou/errou"
- Recomendações práticas (ex.: "inseminar entre 8h e 14h")
- Notificação por **WhatsApp/push**
- Regulamentação brasileira: PNIB/SISBOV, e-GTA, carência de medicamentos
- Homologação Anatel dos equipamentos como requisito de compra

> ⚠️ **Cuidado legal:** não copiar textos, layout, ícones, nomes de telas ou marca do sistema de referência. Usamos apenas as **ideias funcionais**, que são comuns no mercado de pecuária de precisão, com design e textos próprios.

---

## 6. Contexto regulatório e técnico (fontes públicas)

### 6.1 Identificação e rastreabilidade
- **SISBOV** (Sistema Brasileiro de Identificação e Certificação de Bovinos e Búfalos): adesão em regra **voluntária**, mas **obrigatória para exportar a mercados exigentes**, como a União Europeia. A norma de referência é a **IN MAPA nº 51/2018**. O MAPA disponibiliza uma **API REST do SISBOV 2.0** para certificadoras e sistemas autorizados, com módulos de animal, propriedade/produtor, movimentação/GTA, lote/numeração e frigorífico/vistoria.
- **PNIB** (Plano Nacional de Identificação Individual de Bovinos e Búfalos): lançado em dez/2024, com cronograma da **Portaria SDA/MAPA nº 1.331/2025**. A identificação individual será obrigatória de forma gradual. Pelas fontes consultadas, começa entre **2027 e 2029** (iniciando por animais vacinados contra brucelose), se amplia entre **2030 e 2032**, e a **movimentação de animais sem identificação fica proibida a partir de 2033**. As fontes divergem em algumas datas; é preciso confirmar no texto oficial.
- **e-GTA** (Guia de Trânsito Animal eletrônica): emitida pelos sistemas dos órgãos estaduais de defesa agropecuária, com base federal na **IN MAPA nº 9/2021** e base única na Plataforma de Gestão Agropecuária (PGA). Cada estado tem seu sistema (ex.: IAGRO/MS, Agrodefesa/GO, IDAF/ES). A integração será **por estado**.

#### 6.1.1 Ideia discutida: fila de eventos de integração

Na reunião surgiu a ideia de usar o modelo de **fila de eventos** de sistemas de folha de pagamento integrados ao eSocial, adaptado para SISBOV/PNIB e e-GTA:

```
Cadastro / evento no nosso sistema  (nascimento, entrada, movimentação, morte, abate…)
        │
        ▼
Fila de integração ── cada item: tipo do evento · animal(is) · status · tentativas · retorno do órgão
        │
        ├─ "Salvar"                → fica PENDENTE na fila
        ├─ "Salvar e integrar"     → envia na hora
        └─ Envio em lote           → seleciona vários e envia de uma vez
        ▼
Status: PENDENTE → ENVIADO → INTEGRADO  |  ERRO (com mensagem do órgão, para corrigir e reenviar)
```

- Permite trabalhar **offline** e enviar quando houver internet
- Deixa claro **o que já foi informado ao governo** e o que falta
- Guarda o **histórico e o protocolo de retorno** para auditoria
- O mesmo mecanismo serve para outras integrações futuras (frigorífico, ERP, nota fiscal)

> **Implicação:** como **todos os animais terão sensor e identificação eletrônica**, o sistema pode se tornar uma ferramenta de **conformidade com o PNIB**. Esse é um argumento de venda forte para 2027–2033.

### 6.2 Homologação Anatel
- Equipamentos LoRa na faixa **915–928 MHz** são enquadrados como **transceptores de radiação restrita** (Resolução Anatel 680/2017, Ato 14448/2017, atualizado pelo Ato 423/2022). **Comercializar e usar exige homologação da Anatel.**
- Na reunião, o Diogo mostrou um **questionário técnico para o fabricante** preparado com apoio de IA. Ele cobre materiais/IP, sensores, microcontrolador, módulo de RF (frequência, potência, modulação), antena (tipo, ganho, EIRP), alimentação/bateria, documentação (datasheet, esquema elétrico, layout da placa, fotos, relatórios de ensaio RF/EMC/SAR, amostras e firmware em modo de teste) e suporte do fabricante durante a homologação.

### 6.3 Base técnica para os cálculos
- **Cio:** monitores de atividade (colar/pedômetro) identificam com boa precisão a maior parte das vacas em cio. Estudo da **Embrapa Gado de Leite** observou que vacas consomem **25–35% menos água e alimento** antes do cio. Isso combina com os dados de água/alimentação do bolus.
- **Bolus ruminal:** a temperatura ruminal detecta febre, mas a **ingestão de água causa quedas** que precisam ser filtradas. **pH ruminal abaixo de 5,6 por pelo menos 180 min/dia** é associado a acidose subaguda (referência para um alerta de nutrição).
- **SEBRAE:** trata a pecuária de precisão (sensores, IoT, coleiras) como tendência para saúde, nutrição e eficiência do rebanho. Não traz parâmetros técnicos; a Embrapa é a melhor fonte para regras.

---

## 7. Fontes

- [CNA — Cronograma da identificação individual obrigatória](https://cnabrasil.org.br/noticias/governo-federal-define-cronograma-para-identificacao-individual-obrigatoria-de-bovinos-e-bubalinos)
- [MAPA — Documento do PNIB (gov.br)](https://www.gov.br/agricultura/pt-br/assuntos/sanidade-animal-e-vegetal/saude-animal/rastreabilidade-animal/pnib-1/PNIBVersofinalDEFESOELEITORAL.pdf)
- [Insper Agro — Policy brief PNIB](https://agro.insper.edu.br/storage/papers/January2025/Policy%20Brief%20-%20Plano%20Nacional%20de%20Identificac%CC%A7a%CC%83o%20Individual%20de%20Bovinos%20e%20Bu%CC%81falos%20(PNIB).pdf)
- [FAESP/SENAR — Informe técnico PNIB](https://faespsenar.com.br/wp-content/uploads/2025/09/Informe-tecnico-no-27-25-Plano-Nacional-de-Identificacao-Individual-de-Bovinos-e-Bufalos-PNIB.pdf)
- [MAPA Wiki SDA — Protocolo UE / IN 51/2018](https://wikisda.agricultura.gov.br/pt-br/Sa%C3%BAde-Animal/protocoloUE)
- [CNA — Nota técnica sobre rastreabilidade individual](https://www.cnabrasil.org.br/storage/arquivos/pdf/dtec.nt-27-plano-de-rastreabilidade-individual-de-bovinos.17dez2024.vf.pdf)
- [MAPA — IN nº 9/2021 (GTA)](https://www.gov.br/agricultura/pt-br/assuntos/sanidade-animal-e-vegetal/saude-animal/transito-animal/cgtqa-legis/in-mapa-no-9-16-06-2021.pdf)
- [Agrodefesa GO — Integração e-GTA e NFA-e](https://appasp.economia.go.gov.br/legislacao/arquivos/Secretario/IN_CONJUNTA/IN_0001_21_GSE_AGRODEFESA.htm)
- [SEMADESC MS — e-GTA](https://www.semadesc.ms.gov.br/?p=1838)
- [Exemplo de certificado Anatel de dispositivo LoRa 915–928 MHz](https://www.dragino.com/downloads/downloads/LGT_92/Certificate/Anatel/NCC_17881_19_Fabiano.pdf)
- [Eleos Compliance — Ato Anatel 423/2022](https://eleoscompliance.com/en/article/brazil-anatel-publish-act-no-423?tag=Oman)
- [Eleos Compliance — Consulta Pública Anatel 51](https://eleoscompliance.com/en/article/brazil-anatel-public-consultation-51?tag=Brasil)
- [Embrapa — Identificação de cio](https://www.infoteca.cnptia.embrapa.br/infoteca/bitstream/doc/594147/1/Identificacao-de-cio.pdf)
- [Compre Rural — Técnica da Embrapa prevê cio com 6h de antecedência](https://comprerural.com/tecnica-preve-cio-em-vacas-com-6-horas-de-antecedencia/)
- [Embrapa — Pecuária leiteira de precisão](https://www.alice.cnptia.embrapa.br/alice/bitstream/doc/1037858/1/Cnpgl2015CadTecVetZootPecuaria.pdf)
- [Newcastle University — Bolus de temperatura ruminal, febre e acidose](https://eprints.ncl.ac.uk/177125)
- [SmartCow — Métodos em fisiologia bovina (pH ruminal)](https://books.publisso.de/de/publisso_gold/publishing/books/overview/53/186)
- [Patente US6059733 — bolus e interferência da ingestão de água](https://patents.google.com/patent/US6059733)
- [SEBRAE/PR — Tecnologias de monitoramento no rebanho](https://sebraepr.com.br/?p=132847)
- [SEBRAE/PR — Tecnologias inovadoras na pecuária de corte](https://sebraepr.com.br/?p=132239)
