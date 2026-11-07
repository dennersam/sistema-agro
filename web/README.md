# Sistema Agro — protótipo navegável (frontend)

Frontend React do Sistema Agro com **dados simulados** da "Fazenda Boa Vista" (cerca de 1.200 bovinos de corte e leite).
É o início do sistema real: as telas falam só com `src/api/`, que hoje lê os dados simulados e depois vai chamar a API em ASP.NET Core.

## Como rodar

Requisitos: Node.js 20 ou mais recente.

```bash
cd web
npm install
npm run dev
```

Abra o endereço mostrado no terminal (normalmente http://localhost:5173).

Outros comandos:

| Comando | O que faz |
|---|---|
| `npm test` | roda os testes (Vitest) |
| `npm run build` | gera a versão de produção em `dist/` |

## Como os dados funcionam

- Os dados são gerados com **semente fixa**: os animais e os casos são sempre os mesmos.
- Os horários são calculados **a partir do momento em que a página abre**. Assim, frases como "febre há 6 h" ou "inseminar até 16:00" sempre fazem sentido na hora da apresentação.
- As ações da demonstração (tratar, descartar, registrar inseminação ou parto, concluir tarefa) valem até **recarregar a página**. Recarregar volta tudo ao estado inicial.
- O perfil escolhido, o tema e a configuração das listas ficam salvos no navegador.

## Roteiro da demonstração (≈ 10 min)

> **Antes de começar:** recarregue a página (F5). O "agora" da simulação fica fixo na hora em que a página abriu; se ela ficou aberta desde o dia anterior, as datas estarão atrasadas.

1. **Entrada:** escolha **Dono / gestor**. Mostre os indicadores (rebanho, prenhez, GMD, leite, sensores online), a evolução de 12 meses e os alertas abertos.
2. No topo, troque o perfil para **Veterinário**. Mostre a lista **"Para ver hoje"**, com os casos mais graves primeiro e o que fazer em cada um.
3. Clique em **Configurar minha lista** e desligue **Vacina**. A lista se ajusta na hora, e a escolha fica salva.
4. Abra a **Vaca 4521** (febre). Mostre a ficha: gráfico de temperatura acima da faixa normal, queda de leite no último dia e linha do tempo do ciclo de vida.
5. Clique em **Iniciar tratamento** e confirme. O tratamento entra na linha do tempo, a carência vira tarefa e o caso sai da lista do dia.
6. Vá em **Alertas** → filtro **Cio**. Abra a **Vaca 3307** e mostre a **janela de inseminação**. Faça **Confirmar cio** → **Registrar inseminação**.
7. Em **Reprodução**, mostre os cios ativos, os partos previstos (Novilha 7782 nas próximas horas) e os diagnósticos pendentes.
8. Em **Mapa da fazenda** e **Dispositivos**, mostre o **Gateway Pasto Norte fora do ar**. O sistema dá **um** aviso com o número de animais sem dados, em vez de 190 alertas.
9. Alterne **modo claro / escuro** pelo botão no topo.

## Casos plantados na simulação

| Brinco | Situação |
|---|---|
| 4521 | Vaca em lactação com febre alta (até 40,4 °C) |
| 2873 | Matriz de corte com febre moderada |
| 3307, 3954, 6648 | Cio (vacas/matriz) |
| 5120 | Cio em novilha |
| 7782, 2219 | Parto previsto nas próximas 24 h |
| 1874, 6031 | Queda de ruminação |
| 1190 | Boi com possível claudicação |
| Gateway Pasto Norte | Sem comunicação há ~3 h (≈190 animais sem dados) |

## Estrutura

```
src/
  domain/     tipos (contrato da futura API), regras de alerta, formatação pt-BR, rótulos
  mock/       gerador da fazenda e das leituras dos sensores (simulação)
  api/        funções de acesso a dados usadas pelas telas
  estado/     preferências (perfil, tema, listas) e ações da demonstração
  ui/         componentes visuais reutilizáveis
  paginas/    telas
tests/        testes (Vitest + Testing Library)
```
