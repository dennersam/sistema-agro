# Sistema Agro — Documento de Visão (v0.1)

> **Status:** rascunho para discussão — v0.4
> **Documento relacionado:** [Análise do sistema de referência](analise-sistema-referencia.md) — telas, regras de negócio inferidas e decisões da reunião de 07/11/2026
> **Data:** 2026-11-07
> **Decisões já tomadas:**
> - Espécie inicial: **bovinos** (bois e vacas)
> - Aptidão: **corte e leite** desde o início
> - Escopo: **ciclo de vida completo** do animal, do nascimento até a saída (venda, abate, morte ou descarte)
> - Primeiros clientes: **corte e leite** com o mesmo peso — os dois precisam ser atendidos desde a primeira versão
> - Sensores: **todos os animais** usarão sensor
> - GTA e SISBOV: **fora da primeira versão**, mas serão implementados no futuro (o modelo de dados já deve prever), via **fila de eventos de integração**
> - Produto **parecido no conceito com o sistema de referência chinês, mas não igual**: identidade, textos e regras próprios
> - Primeira entrega: **protótipo navegável de telas** para apresentar aos clientes e evoluir com o retorno deles; demonstração local, sem publicar na internet
> - **Outras espécies** (ex.: suínos) só depois que o produto de bovinos estiver rodando. O modelo de dados deve evitar amarrações exclusivas de bovinos
> **Objetivo deste documento:** registrar o entendimento atual do problema, propor uma arquitetura de alto nível e listar as decisões e dúvidas em aberto. Ele deve ser revisado a cada rodada de conversa até virar a base da especificação técnica.

---

## 1. Resumo

Plataforma de **gestão e monitoramento de bovinos de corte e de leite** que acompanha **todo o ciclo de vida do animal — do nascimento até a venda ou o abate** — e recebe dados de **dispositivos vestíveis** (coleiras, brincos eletrônicos, bolus ruminais, etc.) de **qualquer fabricante**, armazena esses dados, transforma-os em **indicadores e alertas** e apoia a **tomada de decisão** de diferentes áreas da fazenda: veterinária, reprodução, nutrição, manejo e gestão.

O diferencial central é ser **agnóstico de hardware**: o produtor não fica preso a um fornecedor, e a plataforma consegue misturar dispositivos de marcas diferentes no mesmo rebanho.

---

## 2. Problema e oportunidade

| Problema hoje | Como o sistema resolve |
|---|---|
| Cada fabricante tem seu próprio app/portal, fechado | Uma única plataforma para todos os dispositivos |
| Dados brutos (passos, temperatura) não dizem o que fazer | Cálculos e alertas que viram ação ("vaca 1234 provavelmente no cio, inseminar entre 8h e 14h") |
| Detecção tardia de doença, cio, estresse térmico | Monitoramento contínuo, comparando cada animal com o próprio histórico |
| Áreas da fazenda trabalham com informações separadas | Visões por perfil (veterinário, manejo, gestor) sobre o mesmo dado |
| Trocar de fornecedor de hardware = perder histórico | Histórico fica na plataforma, em modelo de dados próprio |

---

## 3. Usuários e perfis

| Perfil | Precisa de | Exemplos de uso |
|---|---|---|
| **Veterinário** | Alertas de saúde, histórico clínico, tendência de temperatura/ruminação | Febre, queda de ruminação, claudicação, pós-parto |
| **Reprodução / inseminador** | Detecção de cio, janela ideal de IA, confirmação de prenhez | Lista diária de vacas para inseminar |
| **Nutricionista / zootecnista** | Ruminação, tempo de alimentação, ganho de peso | Ajuste de dieta por lote |
| **Gerente / capataz / vaqueiro** | Localização, animais fora da área, tarefas do dia | Cerca virtual, animal desaparecido |
| **Proprietário / gestor** | Indicadores consolidados e financeiros | Taxa de prenhez, GMD do lote, custo por animal |
| **Administrador da plataforma** | Cadastro de fazendas, dispositivos, integrações | Onboarding de novo fabricante |
| **(Futuro) Consultorias / cooperativas** | Visão de várias fazendas | Benchmark entre clientes |

> Implicação: o sistema precisa de **controle de acesso por perfil** e provavelmente ser **multi-fazenda (multi-tenant)** desde o início.

---

## 4. Ciclo de vida do animal

O animal é o **centro do sistema**, não o dispositivo. Cada animal tem uma ficha única que existe do nascimento (ou da entrada na fazenda) até a saída. Ela continua consultável depois disso, como histórico.

### 4.1 Fases

```
                         ┌──────────────────── CORTE ───────────────────────┐
                         │                                                   │
 Nascimento ─► Cria ─► Desmama ─► Recria ─► Engorda/Terminação ─► Venda / Abate
 (ou compra)  (bezerro)            │        (pasto, semiconfinamento,
                                   │         confinamento)
                                   │
                                   │  ┌──────────────── LEITE ────────────────────────────┐
                                   └─►│ Novilha ─► 1ª cobertura/IA ─► Parto ─► Lactação ─► │
                                      │              ▲                          │          │
                                      │              └──── Secagem ◄────────────┘          │
                                      │  (ciclos repetidos) ──► Descarte ─► Venda / Abate  │
                                      └─────────────────────────────────────────────────────┘

 Reprodutoras de corte (matrizes) e touros também têm ciclos reprodutivos repetidos até o descarte.
 Saídas possíveis em qualquer fase: venda, abate, morte, transferência, desaparecimento.
```

| Fase | Corte | Leite | Dados e eventos principais |
|---|---|---|---|
| **Nascimento / entrada** | Bezerro ao pé da vaca | Bezerra(o) separada(o), aleitamento artificial | Data, mãe, pai/sêmen, peso ao nascer, tipo de parto, colostragem, identificação (brinco/RFID) — ou compra: origem, GTA, peso de entrada |
| **Cria** | Até a desmama (~6–8 meses) | Aleitamento até ~60–90 dias | Pesagens, vacinas, cura de umbigo, doenças (diarreia, pneumonia), castração (corte) |
| **Desmama** | Peso à desmama (indicador-chave) | Desaleitamento | Peso, idade, lote de destino |
| **Recria** | Garrote / novilha | Novilha de reposição | GMD, sanidade, mudança de lotes e pastos |
| **Reprodução** | Estação de monta, IATF | IA, IATF, detecção de cio | Cio, inseminação, touro/sêmen, diagnóstico de prenhez, aborto |
| **Engorda / terminação** | Pasto ou confinamento | — | GMD, consumo, dieta, previsão de data de abate |
| **Lactação** | — | Produção diária, curva de lactação | Litros/dia, dias em lactação (DEL), mastite, qualidade do leite |
| **Secagem** | Desmama do bezerro | Fim da lactação antes do parto | Data, tratamento da secagem |
| **Saída** | Venda, abate | Descarte, venda, abate | Motivo, data, peso, comprador/frigorífico, GTA, rendimento de carcaça, valor |

### 4.2 Linha do tempo de eventos

Tudo o que acontece com o animal vira um **evento datado** na linha do tempo dele. Os eventos podem vir de três origens:

1. **Registro manual** (app de campo, curral, balança): parto, vacina, pesagem, inseminação, tratamento, mudança de lote
2. **Detectados pelo sistema** a partir dos sensores: cio, febre, queda de ruminação, saída da cerca virtual
3. **Integrações**: balança eletrônica, ordenhadeira, leitor RFID, retorno do frigorífico

Assim os dados dos dispositivos e o manejo feito na fazenda ficam juntos no mesmo histórico, e é isso que permite análises do ciclo inteiro (ex.: "bezerros com diarreia na cria tiveram GMD menor na recria?").

### 4.3 Categoria do animal

A categoria muda ao longo da vida: bezerro(a), garrote, novilho(a), boi, vaca, touro, vaca seca, vaca em lactação. O ideal é que ela seja **calculada** a partir de idade, sexo, castração e eventos reprodutivos, e não digitada à mão. Isso evita cadastros desatualizados.

### 4.4 Dispositivo ≠ animal (importante)

- **Todos os animais usarão sensor** (decisão tomada). Mesmo assim, haverá períodos sem dados: antes da colocação do sensor, durante uma troca, quando o sensor falha ou cai, ou quando a comunicação está fora do ar. O ciclo de vida precisa continuar funcionando nesses intervalos com os registros manuais.
- **O tipo de sensor provavelmente muda ao longo da vida.** Uma coleira não serve num bezerro em crescimento, e o bolus ruminal só funciona depois que o rúmen se desenvolve. Um cenário provável é brinco eletrônico no nascimento e coleira e/ou bolus a partir da desmama. O sistema precisa registrar essas trocas sem perder o histórico.
- Um dispositivo pode passar por **vários animais** ao longo da vida útil, e um animal pode usar **vários dispositivos** (troca de coleira, brinco + bolus).
- A **identificação oficial** (brinco/SISBOV/RFID) é separada do sensor de monitoramento, embora alguns brincos façam as duas coisas.

### 4.5 Indicadores por aptidão

| Corte | Leite | Comuns |
|---|---|---|
| Peso ao nascer e à desmama | Idade ao primeiro parto | Taxa de natalidade |
| GMD por fase | Produção por lactação e curva de lactação | Taxa de mortalidade por fase |
| Idade e peso ao abate | Dias em lactação (DEL) | Intervalo entre partos |
| Rendimento de carcaça (retorno do frigorífico) | Incidência de mastite / CCS | Taxa de prenhez e de concepção |
| Taxa de desmama | Taxa e motivos de descarte | Custo por animal / por arroba / por litro (futuro) |
| Lotação (UA/ha) | Persistência da lactação | Ocorrências sanitárias |

---

## 5. Dispositivos e dados esperados

### 5.1 Tipos de dispositivo do mercado

| Tipo | Onde fica | Dados típicos | Observações |
|---|---|---|---|
| **Coleira (pescoço)** | Pescoço | Atividade, ruminação, alimentação, ócio, às vezes GPS | Comum em leite; acelerômetro 3 eixos |
| **Brinco eletrônico (smart ear tag)** | Orelha | Atividade, temperatura de superfície, GPS (alguns), RFID | Mais barato, bom para corte |
| **Bolus ruminal** | Dentro do rúmen | Temperatura interna (precisa), pH, atividade, ingestão de água | Melhor sinal de febre e acidose |
| **Pedômetro** | Pata | Passos, tempo deitado | Bom para cio e claudicação |
| **Sensor de cauda / parto** | Cauda | Movimento de cauda | Alerta de parto iminente |
| **Rastreador GPS / satelital** | Pescoço/orelha | Posição | Pastagens extensas sem cobertura |
| **Equipamentos de infraestrutura** | Fazenda | Balança, bebedouro, estação meteorológica, ordenhadeira | Contexto para os cálculos |

### 5.2 Dados que esperamos capturar

- **Movimento:** passos, nível de atividade, tempo em pé/deitado, aceleração bruta
- **Comportamento:** ruminação, alimentação, ócio, ofegação, montas
- **Fisiológico:** temperatura (superfície ou interna), pH ruminal, frequência cardíaca/respiratória (dispositivos avançados)
- **Localização:** GPS, proximidade de gateway, entrada/saída de áreas
- **Técnicos do dispositivo:** bateria, sinal, firmware, última comunicação
- **Ambiente (externo):** temperatura e umidade do ar (para estresse térmico)

### 5.3 Como os dispositivos costumam se comunicar

| Tecnologia | Alcance | Uso típico | Implicação para nós |
|---|---|---|---|
| **LoRa / LoRaWAN** | km | Pasto, dados pequenos e esparsos | Integração via Network Server (ChirpStack, TTN) |
| **NB-IoT / LTE-M / 4G** | Cobertura celular | Dispositivo envia direto para nuvem | Recebemos via MQTT/HTTP/TCP |
| **BLE / RF proprietário** | Dezenas de metros | Curral, sala de ordenha | Depende de gateway/antena local |
| **Satélite** | Global | Fazendas extensas sem sinal | Normalmente chega via API do fornecedor |
| **RFID (UHF/LF)** | Curto | Identificação no brete/balança | Leitores no curral |

**Formas de integração que precisamos suportar:**

1. **Push do dispositivo/gateway** → MQTT, HTTP/Webhook, TCP/UDP com protocolo binário (muito comum em hardware chinês)
2. **Pull de API do fabricante** → nosso sistema consulta a nuvem do fornecedor periodicamente
3. **Importação de arquivos** → CSV/Excel exportado de softwares legados
4. **Gateway local (edge)** → equipamento na fazenda que coleta, guarda offline e sincroniza

### 5.4 Infraestrutura de comunicação na fazenda (gateway e antena)

![Gateway e antena em teste de bancada](fotos-da-antena.jpeg)

*Equipamento recebido para testes: gateway externo em caixa de alumínio vedada, antena omnidirecional de fibra de vidro (tubo branco), antenas menores, fonte de alimentação e peças de fixação em mastro.*

**O que a foto indica (a confirmar com o fornecedor):**
- Pelo formato, é muito provavelmente um **gateway LoRa/LoRaWAN de uso externo**: ele recebe o rádio dos sensores dos animais e repassa os dados à internet.
- As antenas menores costumam servir para **4G/LTE** (envio dos dados para a nuvem) e/ou **GPS** (sincronismo de horário).
- A antena de fibra é a de **longo alcance** para falar com os sensores. Ela é instalada no alto (mastro, torre, caixa d'água).

**Caminho dos dados:**
```
Sensor no animal ──(rádio LoRa, km)──► Antena + Gateway (mastro na fazenda)
                                            │
                       (4G / internet via satélite / fibra / rádio)
                                            ▼
                                    Network Server (LoRaWAN)
                                            ▼
                               Adaptador ─► Sistema Agro
```

**Implicações para o sistema:**
- **O gateway também é um equipamento cadastrado e monitorado:** localização, status online/offline, último contato, sinal, qual conexão de internet usa. Se um gateway cair, centenas de animais param de enviar dados ao mesmo tempo. O sistema precisa avisar "gateway fora do ar" e não disparar centenas de alertas de "animal sem sinal".
- **Cobertura:** cada gateway cobre um raio limitado (depende do relevo, da vegetação e da altura do mastro). Fazendas de corte extensivas devem precisar de **vários gateways**. Um mapa de cobertura (onde os sensores chegam com bom sinal) ajudaria no planejamento e no suporte.
- **Energia e internet no pasto:** pontos distantes podem precisar de energia solar com bateria e de internet via satélite. Isso afeta custo e implantação.
- **Network Server:** precisamos decidir se usamos o servidor do fornecedor ou um próprio (ex.: ChirpStack). Um servidor próprio dá mais independência de fabricante, que é o princípio da seção 6.
- **Frequência regulamentada:** no Brasil, o LoRaWAN usa a faixa **AU915** e os equipamentos precisam ser **homologados pela Anatel**. Isso é especialmente importante para hardware importado da China.
- **Buffer:** se o gateway guardar dados quando a internet cair, chegam leituras atrasadas. Isso reforça o requisito de tolerância a atraso (seção 7.1).

> ⚠️ **Hardware chinês:** é comum vir com protocolo binário próprio, documentação incompleta e firmware que muda sem aviso. Precisamos de processo de homologação e de testes com amostras físicas antes de fechar com fornecedor.

---

## 6. Princípio central: agnóstico de hardware

### 6.1 Ideia

Nenhuma regra de negócio conhece o formato de um fabricante. Todo dado entra por um **adaptador** (driver) que o converte para o **Modelo de Dados Canônico** do sistema. A partir daí, o restante do sistema só enxerga dados padronizados.

```
 Fabricante A (MQTT binário) ──► Adaptador A ──┐
 Fabricante B (API REST)     ──► Adaptador B ──┼──► Modelo Canônico ──► Armazenamento ──► Cálculos ──► Alertas / Painéis
 Fabricante C (LoRaWAN)      ──► Adaptador C ──┤
 Arquivo CSV                 ──► Importador  ──┘
```

### 6.2 Responsabilidades de um adaptador

- Conectar/receber na forma que o fabricante exige (protocolo, autenticação)
- Decodificar o payload (binário, JSON, XML…)
- Converter unidades (ex.: °F → °C, contagem → passos/hora)
- Mapear o identificador do dispositivo para o animal cadastrado
- Declarar **quais métricas** o dispositivo fornece e com qual **resolução/frequência**
- Reportar saúde da integração (falhas, atrasos, dados inválidos)

### 6.3 Modelo canônico (esboço)

```text
Leitura (Reading)
  - device_id          identificador interno do dispositivo
  - animal_id          animal associado no momento da leitura
  - metric             ex.: activity, steps, rumination_min, temperature_c, lat/lon, battery_pct
  - value              valor numérico (ou geometria para posição)
  - unit               unidade padronizada
  - measured_at        quando foi medido (relógio do dispositivo)
  - received_at        quando chegou ao sistema
  - source             fabricante/adaptador de origem
  - quality            confiável / estimado / suspeito
  - raw_ref            referência ao payload original (auditoria/reprocessamento)
```

Pontos importantes:

- **Guardar o payload bruto** além do dado convertido → permite reprocessar quando um adaptador for corrigido.
- **Vínculo dispositivo ↔ animal é temporal**: uma coleira pode trocar de animal; o histórico precisa respeitar o período de uso.
- **Métricas não são equivalentes entre marcas**: "atividade" de um fabricante não é igual à de outro. Por isso os cálculos devem comparar o animal **com ele mesmo** (linha de base individual) sempre que possível, e o catálogo de métricas deve registrar a origem.

### 6.4 SDK / kit para novos adaptadores

Para escalar para "qualquer equipamento do mercado", a meta é que criar um novo adaptador seja um trabalho pequeno e padronizado:

- Interface de adaptador bem definida + testes de contrato
- Simulador de dispositivo para desenvolvimento
- Possivelmente adaptadores **configuráveis** (mapeamento JSON → canônico via configuração, sem código) para casos simples

---

## 7. Arquitetura de alto nível (proposta inicial)

```
┌─────────────────────────────────────────────────────────────────────────┐
│ FAZENDA                                                                 │
│  Dispositivos ──► Gateways (LoRa/BLE) ──► [Edge opcional: buffer offline]│
└──────────────────────────────┬──────────────────────────────────────────┘
                               │ Internet (pode ser intermitente)
┌──────────────────────────────▼──────────────────────────────────────────┐
│ NUVEM                                                                   │
│                                                                         │
│ 1. Camada de Ingestão   MQTT broker · HTTP/Webhooks · TCP · Pollers API │
│            │                                                            │
│ 2. Adaptadores          decodificação → modelo canônico → validação     │
│            │                                                            │
│ 3. Fila/Stream          desacopla ingestão do processamento             │
│            │                                                            │
│ 4. Armazenamento        séries temporais · cadastro (relacional) ·      │
│            │            payload bruto (objeto) · geoespacial            │
│            │                                                            │
│ 5. Processamento        agregações (hora/dia) · linhas de base ·        │
│            │            detecção de eventos · regras · modelos de ML    │
│            │                                                            │
│ 6. Alertas & Eventos    cio, saúde, parto, cerca, dispositivo           │
│            │                                                            │
│ 7. API                  REST/GraphQL para apps e integrações externas   │
│            │                                                            │
│ 8. Aplicações           Web (gestão/análise) · Mobile (campo, offline)  │
│                         Notificações: push, WhatsApp, SMS, e-mail       │
└─────────────────────────────────────────────────────────────────────────┘
```

### 7.1 Requisitos não-funcionais que já sabemos

- **Conectividade rural ruim:** o sistema deve tolerar dados atrasados (horas/dias) e reordenar por `measured_at`. App de campo precisa funcionar offline.
- **Volume:** estimativa grosseira — 10.000 animais × 1 leitura/15 min × ~5 métricas ≈ **4,8 milhões de pontos/dia**. Dispositivos com acelerômetro bruto podem ser ordens de grandeza maiores → decidir onde agregamos (no dispositivo, no edge ou na nuvem).
- **Escalabilidade horizontal** na ingestão e processamento.
- **Multi-tenant** com isolamento de dados entre fazendas/clientes.
- **Auditoria e rastreabilidade:** quem viu, quem alterou, de onde veio cada dado.
- **Retenção:** dado bruto por X meses; agregados por anos (definir).

### 7.2 Candidatos de tecnologia (a decidir — apenas referência)

| Camada | Opções a avaliar |
|---|---|
| Ingestão IoT | EMQX / Mosquitto, AWS IoT Core, ChirpStack (LoRaWAN) |
| Stream | Kafka / Redpanda, RabbitMQ, AWS Kinesis |
| Séries temporais | TimescaleDB (PostgreSQL), InfluxDB, ClickHouse |
| Cadastro | PostgreSQL (+ PostGIS para geolocalização) |
| Payload bruto | S3 / armazenamento de objetos |
| Backend | a definir com o time (Node/TS, Python, Go, .NET, Java) |
| Cálculos / ML | Python (pandas, scikit-learn), jobs agendados + processamento em stream |
| Web | React / Next.js ou similar |
| Mobile | React Native / Flutter (com modo offline) |
| Nuvem | AWS / Azure / GCP / on-premise — a decidir |

> Sugestão inicial: **PostgreSQL + TimescaleDB + PostGIS** cobre cadastro, séries temporais e geolocalização com uma única tecnologia, simplificando o MVP.

---

## 8. Cálculos e inteligência (tomada de decisão)

Princípio: **comparar cada animal com o próprio histórico** (linha de base móvel), depois com o lote, e só então com valores de referência fixos. Isso reduz o problema de métricas diferentes entre fabricantes.

> ⚠️ Todos os limiares abaixo são **ilustrativos** e precisam ser validados com veterinários e com dados reais.

### 8.1 Reprodução

| Indicador | Lógica inicial | Saída |
|---|---|---|
| **Detecção de cio** | Aumento de atividade vs. média dos últimos 7–10 dias do mesmo animal e mesmo horário (ex.: z-score > limiar), combinado com queda de ruminação | Alerta + **janela ideal de inseminação** |
| **Suspeita de prenhez** | Ausência de cio ~21 dias após inseminação | Sinalizar para confirmação veterinária |
| **Previsão de parto** | Queda de temperatura, mudança de atividade/ruminação, sensor de cauda | Alerta de parto iminente |
| **Indicadores** | Taxa de detecção de cio, taxa de concepção, intervalo entre partos, dias em aberto | Painel de reprodução |

### 8.2 Saúde

| Indicador | Lógica inicial | Saída |
|---|---|---|
| **Febre** | Temperatura interna acima da linha de base individual e acima de referência (ex.: > 39,5 °C) por período sustentado | Alerta de saúde |
| **Queda de ruminação** | Redução significativa (ex.: > 20–30%) vs. média do animal | Possível doença metabólica/digestiva |
| **Claudicação** | Menos passos, mais tempo deitado, padrão de passada alterado | Alerta para inspeção de casco |
| **Acidose ruminal** | pH baixo sustentado (bolus) | Alerta para nutrição |
| **Índice de saúde** | Combinação ponderada de sinais | Ranking "animais a observar hoje" |

### 8.3 Bem-estar e ambiente

| Indicador | Lógica | Saída |
|---|---|---|
| **Estresse térmico (ITU/THI)** | `ITU = (1,8·T + 32) − (0,55 − 0,0055·UR) · (1,8·T − 26)` com T em °C e UR em % | Alerta por lote, cruzando com ofegação/atividade |
| **Tempo de descanso** | Horas deitado por dia | Conforto do ambiente |

### 8.4 Nutrição e desempenho

| Indicador | Lógica | Saída |
|---|---|---|
| **GMD (ganho médio diário)** | Diferença de pesagens / dias (balança ou estimativa) | Desempenho por animal/lote |
| **Tempo de alimentação e ruminação por lote** | Agregação diária | Avaliação de dieta |
| **Ingestão de água** | Bolus / bebedouro inteligente | Saúde e consumo |

### 8.5 Localização e manejo

- **Cerca virtual (geofence):** alerta quando animal sai da área
- **Animal parado / desaparecido:** sem movimento ou sem sinal por período anômalo
- **Uso de pastagem:** mapa de calor de permanência, apoio à rotação de piquetes

### 8.6 Saúde dos dispositivos

- Bateria baixa, dispositivo sem comunicar, leituras impossíveis (sensor com defeito), coleira possivelmente caída (temperatura ambiente + zero movimento)

### 8.7 Evolução da inteligência

1. **Fase 1 – Regras:** limiares e linhas de base estatísticas (explicáveis, rápidas de validar)
2. **Fase 2 – Modelos de ML:** treinados com eventos confirmados pelos usuários (cio confirmado, diagnóstico veterinário)
3. **Fase 3 – Preditivo:** risco de doença antes dos sintomas, recomendação de manejo

> Para chegar à fase 2, o sistema precisa desde o início **registrar eventos confirmados** (inseminação, diagnóstico, tratamento, parto, pesagem). Esses registros são o "gabarito" para treinar e medir a precisão dos alertas.

---

## 9. Módulos funcionais (visão inicial)

1. **Cadastro** — fazendas, áreas/piquetes, lotes, animais (raça, sexo, aptidão corte/leite, nascimento, genealogia), usuários e perfis
2. **Ciclo de vida e movimentação** — nascimento/compra, mudança de categoria, lote e pasto, linha do tempo de eventos, saídas (venda, abate, morte, descarte). *GTA e SISBOV: fase futura.*
3. **Gestão de dispositivos e infraestrutura** — inventário de sensores e **gateways/antenas**, vínculo sensor ↔ animal (com trocas ao longo da vida), status, bateria, firmware, cobertura
4. **Integrações** — catálogo de fabricantes/adaptadores, credenciais, monitoramento das integrações
5. **Monitoramento** — painel em tempo (quase) real, ficha do animal com gráficos
6. **Alertas** — regras, prioridade, destinatários por perfil, confirmação/descarte pelo usuário (feedback)
7. **Reprodução** — calendário reprodutivo, estação de monta, IA/IATF, diagnósticos de prenhez, partos
8. **Sanidade** — ocorrências, tratamentos, calendário de vacinas, carência de medicamentos
9. **Nutrição/desempenho** — pesagens, GMD, dietas por lote, confinamento
10. **Leite** — produção por animal/ordenha, curva de lactação, secagem, mastite/CCS, integração com ordenhadeira
11. **Comercialização e abate** — vendas, embarque, retorno do frigorífico (peso e rendimento de carcaça, tipificação)
12. **Mapa** — localização, cercas virtuais, piquetes
13. **Relatórios e indicadores** — KPIs por área e por aptidão, exportação
14. **API pública e integrações oficiais** — integração com ERPs agro e outros softwares, e (futuro) **fila de eventos** para SISBOV/PNIB e e-GTA, com status pendente/enviado/integrado/erro (ver análise, seção 6.1.1)
15. **Ordens de serviço / tarefas** — tarefas geradas por alertas e calendários (vacina, inseminação, inspeção) com responsável e status
16. **Administração** — tenants, planos, auditoria

---

## 10. Segurança, privacidade e regulatório

- **LGPD:** dados de usuários e produtores (dados de animais em si não são pessoais, mas localização e dados da fazenda são sensíveis comercialmente)
- **Propriedade dos dados:** contrato deixando claro que o dado é do produtor; permitir exportação
- **Segurança de dispositivos:** autenticação por dispositivo, criptografia em trânsito (TLS), rotação de credenciais
- **Rastreabilidade bovina:** avaliar integração/compatibilidade com programas oficiais de identificação e rastreabilidade (ex.: SISBOV / plano nacional de identificação individual de bovinos e búfalos do MAPA) e exigências de frigoríficos/exportação
- **Medicamentos:** registro de tratamentos e período de carência (relevante para leite e abate)

---

## 11. Proposta de MVP (para discussão)

**Objetivo do MVP:** provar o ciclo completo *dispositivo → dado → cálculo → alerta → ação* com **1 ou 2 fabricantes** e **1 caso de uso de alto valor**.

Sugestão de escopo:

- [ ] Cadastro básico: fazenda, lotes, animais (corte e leite), usuários (2–3 perfis)
- [ ] **Ciclo de vida essencial:** nascimento/compra, pesagens, mudança de lote, inseminação/parto, tratamentos, saída (venda/abate/morte) — funcionando mesmo sem sensor
- [ ] Arquitetura de adaptadores + **1 adaptador real** + **1 simulador**
- [ ] Ingestão, armazenamento de séries temporais e payload bruto
- [ ] Ficha do animal com gráficos de atividade/ruminação/temperatura
- [ ] **1–2 alertas**: detecção de cio e/ou alerta de saúde (queda de ruminação/febre)
- [ ] Registro de eventos confirmados (inseminação, diagnóstico) para feedback
- [ ] Notificação (push ou WhatsApp)
- [ ] Painel web simples + app mobile ou web responsivo

Fora do MVP: ML, multi-fabricante amplo, módulos financeiros, API pública, edge gateway próprio, integração com ordenhadeira e frigorífico.

> **Atenção ao escopo:** atender corte e leite com o ciclo de vida completo é bem mais amplo do que só monitorar. Para o MVP, a sugestão é implementar o **ciclo de vida essencial** (eventos comuns às duas aptidões) e deixar os módulos específicos (Leite, Comercialização e abate) para a fase seguinte. O modelo de dados, porém, já deve nascer preparado para os dois.

> **Antes do MVP — protótipo de telas (decidido em 07/11/2026):** telas navegáveis com dados fictícios (painel, lista de animais, ficha do animal, alertas de febre e cio, reprodução) para validar com os clientes. Em paralelo, a bancada de hardware do Diogo (dez/2026–fev/2027) valida a conexão real com sensor e gateway.

> **Por que começar por cio/saúde?** São os casos com retorno financeiro mais claro e documentado (especialmente em leite), o que ajuda a vender e validar o produto.

---

## 12. Riscos

| Risco | Impacto | Mitigação |
|---|---|---|
| Protocolos fechados / documentação ruim de fabricantes chineses | Alto | Homologação com amostras físicas, exigir documentação de protocolo em contrato |
| Métricas incomparáveis entre marcas | Alto | Linha de base individual, catálogo de métricas com origem e calibração |
| Conectividade rural | Alto | Edge com buffer, tolerância a atraso, app offline |
| Muitos falsos alertas → usuário ignora o sistema | Alto | Começar conservador, medir precisão com eventos confirmados, permitir ajuste |
| Volume de dados e custo de nuvem | Médio | Agregação próxima da origem, políticas de retenção, compressão |
| Dispositivo perdido/caído do animal | Médio | Detecção automática de anomalia do dispositivo |
| Dependência de API de nuvem de fornecedor (pode mudar/sair do ar) | Médio | Preferir integração direta com o dispositivo/gateway quando possível |
| Escopo grande (corte + leite + ciclo de vida completo) | Alto | Núcleo comum de ciclo de vida primeiro; módulos específicos por aptidão em fases |
| Custo do sensor em todos os animais, principalmente no corte (margem menor por cabeça) | Alto | Reaproveitar sensores entre animais (ex.: recolher no abate), negociar volume com o fornecedor, avaliar sensores mais baratos (brinco) para as fases iniciais |
| Volume de dados maior (todos os animais com sensor) | Médio | Dimensionar a ingestão para o rebanho inteiro desde o início; agregar dados próximo da origem |
| Falha ou cobertura ruim de gateway deixa muitos animais sem dados | Alto | Monitorar gateways, planejar cobertura com mais de um gateway, buffer local, alerta agrupado por gateway |
| Equipamento importado sem homologação da Anatel | Alto | Exigir certificado de homologação e faixa AU915 antes da compra |
| Dados manuais incompletos (peão não registra no campo) | Alto | App simples, offline, com leitura de brinco RFID/QR e poucos toques |

---

## 13. Perguntas em aberto

**Negócio**
1. ~~Foco inicial: corte, leite ou ambos?~~ → **Respondido: corte e leite, ciclo de vida completo.**
   - 1a. ~~Corte ou leite pesa mais?~~ → **Respondido: os dois têm o mesmo peso nos primeiros clientes.**
   - 1b. Os clientes têm fazendas mistas (corte e leite na mesma propriedade)?
   - 1c. ~~Sensor em todos os animais?~~ → **Respondido: sim, todos.** Ainda falta definir: **a partir de que idade** e **qual tipo de sensor em cada fase** (brinco no nascimento? coleira/bolus depois?)
   - 1d. ~~GTA/SISBOV na primeira versão?~~ → **Respondido: não; será feito no futuro.**
   - 1e. Os frigoríficos dos clientes fornecem retorno de abate (peso e rendimento de carcaça) em formato digital?
   - 1f. Quais ordenhadeiras/softwares de leite os clientes usam?
2. Quem é o cliente pagante: produtor, cooperativa, consultoria veterinária, integradora?
3. Modelo de negócio: SaaS por animal/mês? Venda de hardware junto?
4. Tamanho típico das fazendas-alvo (nº de animais) e região?
5. Já existe algum fornecedor de dispositivo em negociação? Temos acesso a amostras e documentação?

**Operação**
6. As fazendas-alvo têm internet? Cobertura celular no pasto?
7. Sistema extensivo (pasto), semi-intensivo ou confinamento?
8. Haverá gateway/antena instalado pela nossa equipe ou pelo fornecedor?
   - 8a. Qual o **fabricante e modelo** do gateway da foto (seção 5.4)? Ele é LoRaWAN? Tem homologação da Anatel e opera em AU915?
   - 8b. Qual o **alcance real** obtido em campo e quantos gateways uma fazenda típica vai precisar?
   - 8c. Como o gateway se conecta à internet na fazenda (4G, satélite, fibra, rádio)? Tem energia elétrica no ponto ou será solar?
   - 8d. O gateway envia os dados para a nuvem do fornecedor ou podemos apontá-lo para um Network Server nosso?
   - 8e. O gateway guarda dados quando a internet cai? Por quanto tempo?
   - 8f. Os sensores dos animais já foram escolhidos? São do mesmo fornecedor do gateway? (O sistema de referência indica **bolus ruminal** com temperatura, pH e atividade.)
   - 8g. O fornecedor entrega os dados por API/MQTT ou só pela plataforma dele? Podemos receber direto do gateway?
   - 8h. O fornecedor já respondeu ao **questionário técnico para homologação Anatel**?
   - 8i. Os clientes já têm cadastro no **SISBOV**? Exportam carne?

**Produto**
9. Quais são os 3 alertas mais importantes para os primeiros clientes?
10. Precisamos integrar com algum software já usado (ERP agro, software de gestão de rebanho, ordenhadeira)?
11. Quais canais de notificação o produtor realmente usa (WhatsApp é provável)?
12. Necessidade de app offline para o vaqueiro/inseminador?

**Técnico**
13. Preferência de nuvem ou restrição de hospedagem?
14. Stack/linguagem que o time já domina?
15. Frequência de leitura dos dispositivos e se enviam dado bruto (acelerômetro) ou já processado?
16. Retenção de dados exigida?

---

## 14. Glossário

| Termo | Significado |
|---|---|
| **Adaptador / driver** | Componente que traduz o protocolo de um fabricante para o modelo do sistema |
| **Modelo canônico** | Formato padrão interno dos dados, independente de fabricante |
| **Linha de base** | Comportamento "normal" de um animal calculado a partir do seu próprio histórico |
| **Bolus ruminal** | Sensor ingerido que fica no rúmen e mede temperatura interna, pH, etc. |
| **Cio (estro)** | Período fértil da vaca; janela para inseminação |
| **IA / IATF** | Inseminação artificial / inseminação artificial em tempo fixo |
| **GMD** | Ganho médio diário de peso |
| **ITU / THI** | Índice de temperatura e umidade — mede estresse térmico |
| **Ruminação** | Processo de remastigar o alimento; queda é sinal precoce de problema |
| **Geofence** | Cerca virtual definida no mapa |
| **Edge** | Processamento/armazenamento local na fazenda, antes da nuvem |
| **LoRaWAN / NB-IoT** | Tecnologias de comunicação de longo alcance e baixo consumo para IoT |
| **Multi-tenant** | Uma instalação do sistema atendendo vários clientes com dados isolados |
| **Cria / recria / engorda** | Fases da pecuária de corte: até a desmama / da desmama até a engorda / terminação para abate |
| **Desmama** | Separação do bezerro da mãe (fim do aleitamento) |
| **Matriz** | Vaca destinada à reprodução |
| **Novilha** | Fêmea jovem que ainda não pariu |
| **Secagem** | Interrupção da ordenha antes do próximo parto |
| **DEL** | Dias em lactação |
| **CCS** | Contagem de células somáticas no leite — indicador de mastite |
| **Descarte** | Retirada de um animal do rebanho produtivo (idade, baixa produção, problema de saúde) |
| **GTA** | Guia de Trânsito Animal — documento obrigatório para movimentar animais |
| **UA/ha** | Unidade animal por hectare (lotação da pastagem) |
| **Rendimento de carcaça** | Peso da carcaça ÷ peso vivo, informado pelo frigorífico |

---

## 15. Próximos passos sugeridos

1. Responder as **perguntas em aberto** (seção 13), principalmente 1b, 1c (idade e tipo de sensor por fase), 1e, 1f e as perguntas sobre o gateway (8a–8f)
2. Conseguir **documentação e amostras** de 1–2 dispositivos candidatos
3. Entrevistar **2–3 usuários reais** (veterinário, inseminador, gerente) para priorizar alertas
4. Definir stack e nuvem
5. Detalhar o **modelo de dados do animal e dos eventos do ciclo de vida**, o **modelo canônico de leituras** e a **interface do adaptador**
6. Escrever a especificação do MVP e o plano de implementação
7. **Montar o protótipo de telas** com base na análise do sistema de referência (parecido no conceito, não igual)
8. **Bancada de hardware** (Diogo, dez/2026–fev/2027): conectar sensor + gateway e receber dados reais
9. Confirmar o cronograma oficial do **PNIB** (Portaria SDA/MAPA nº 1.331/2025): ele pode virar argumento de venda
