<!-- translation-navigation -->
[English](../en/QUICKSTART.md) · [Русский](../ru/QUICKSTART.md) · [Español](../es/QUICKSTART.md) · [Français](../fr/QUICKSTART.md) · [Deutsch](../de/QUICKSTART.md) · [Português (Brasil)](QUICKSTART.md) · [简体中文](../zh-CN/QUICKSTART.md) · [日本語](../ja/QUICKSTART.md) · [हिन्दी](../hi/QUICKSTART.md) · [العربية](../ar/QUICKSTART.md)

[Original em inglês](../../../QUICKSTART.md)

> Tradução automática completa, ainda não revisada por um falante nativo. Imagens e vídeos são compartilhados; o texto neles permanece no idioma original.
<!-- /translation-navigation -->

<!-- translated-content -->
<a id="quick-start"></a>
# Início rápido

<a id="1-install"></a>
<a id="test-an-so-101-or-so-102"></a>
<a id="1-install-and-connect"></a>
## 1. Instalação e conexão

Para SO-101 e SO-102, use Node.js 20+, motores com IDs 1–6 e velocidade de barramento de 1 Mbaud.

Na raiz do repositório no macOS ou Linux, substitua `/dev/ttyUSB0` pelo caminho do adaptador, por exemplo `/dev/cu.usbmodemYOUR_ADAPTER` no macOS.

```sh
npm ci
export SERVO_PORT=/dev/ttyUSB0
npm run settings -- discover --port "$SERVO_PORT"
```

Confira se os seis IDs aparecem sem alarmes antes de continuar.

<a id="2-back-up-and-flash"></a>
<a id="back-up-and-flash"></a>
<a id="2-back-up-and-flash-v9"></a>
## 2. Backup e gravação do firmware v9

Pule esta etapa se os seis motores já usarem o firmware personalizado v9.

Siga esta seção apenas para instalar o firmware personalizado em servos STS TTL com GD32F130. Use o adaptador definido acima e o Python 3.10+. O exemplo usa o ID 1.

```sh
python3 -m venv tools/flash/.venv
tools/flash/.venv/bin/python -m pip install -r tools/flash/requirements.txt
```

**A gravação do firmware pode danificar o servo ou apagar a calibração.** Prenda o mecanismo, use alimentação estável, desative o torque e feche outros programas que usem a porta serial. As configurações devem estar bloqueadas e os alarmes apagados antes da gravação. Na gravação normal do firmware personalizado, motores com IDs exclusivos podem permanecer conectados: grave um ID por vez e não execute power-cycle no barramento. Para recuperação, mantenha conectado apenas o servo que será recuperado.

```sh
npm run settings -- backup --port "$SERVO_PORT" --id 1
```

Baixe o **firmware personalizado ZIP** da [versão de pré-visualização v0.1](https://github.com/roboninecom/STS32XX-Firmware/releases/tag/v0.1-preview) em **Ativos**. Extraia sua imagem de firmware e `release.json` juntos em `tools/flash/releases/custom/`. Não use os arquivos de **código-fonte** do GitHub para atualização.

```sh
tools/flash/.venv/bin/python tools/flash/flash.py inspect \
  --manifest tools/flash/releases/custom/release.json
tools/flash/.venv/bin/python tools/flash/flash.py flash \
  --manifest tools/flash/releases/custom/release.json --port "$SERVO_PORT" --id 1
```

Digite `FLASH` quando solicitado e mantenha a alimentação até o fim da verificação. Faça o backup e a gravação de cada ID restante separadamente, aguardando o fim de cada verificação. Em caso de falha, consulte o [guia de gravação e recuperação](tools/flash/README.md).

Para voltar ao firmware de fábrica, extraia o **ZIP do firmware de fábrica** em uma pasta separada. Após a gravação, siga as instruções para [restaurar as configurações de fábrica](tools/flash/README.md#restore-factory-settings). Mantenha cada imagem com seu próprio `release.json`.

<a id="3-calibrate-joint-offsets-and-limits"></a>
<a id="calibrate-joint-offsets-and-limits"></a>
## 3. Calibrar os deslocamentos e limites das articulações

Pule esta etapa se a calibração do braço ainda for válida.

Para um SO-101 ou SO-102 ainda sem calibração, selecione os seis motores.

```sh
npm run settings -- calibrate --port "$SERVO_PORT" --ids 1,2,3,4,5,6 \
  --file tools/settings/calibrations/arm.json
```

Para outras configurações, altere os IDs ou omita `--ids` para usar todos os motores detectados (até seis). Para SO-101 e SO-102, consulte as [imagens anotadas das poses de referência](tools/settings/README.md#reference-pose-images). O comando tem duas etapas.

1. Coloque todas as articulações selecionadas, incluindo a rotação do punho e a garra, na pose de referência do mecanismo. Se o mecanismo ainda não tiver uma, escolha uma pose que consiga repetir perto do meio do curso de cada articulação. Mantenha a pose e pressione **Enter** para salvar os deslocamentos de modo que os encoders indiquem 2048 nessa pose.
2. Mova cada articulação selecionada de uma extremidade à outra, fazendo uma breve pausa em cada uma. Confira a tabela em tempo real e pressione **Enter** para salvar os limites.

Apoie o mecanismo durante todo o processo e não force os batentes. O torque permanece desativado. O arquivo é atualizado automaticamente e os backups dos motores são mantidos. Se a segunda etapa falhar, os deslocamentos da primeira continuarão salvos. Conclua a calibração antes de habilitar o movimento. O ponto médio medido não substitui a referência registrada. O valor 2048 é apenas uma referência do encoder e não define um ângulo físico para simulação ou compensação da gravidade. Consulte [como escolher a pose de referência](tools/settings/README.md#choose-the-reference-pose). Calibre antes de gravar poses ou ajustar a compensação da gravidade. Se a gravação do firmware preservar os ajustes, braços com calibração verificada não precisam de nova calibração.

<a id="5-record-and-replay-poses"></a>
<a id="4-record-two-nearby-poses"></a>
## 4. Grave duas poses próximas

Apoie o braço antes de pressionar Enter para desativar o torque. Pressione Enter novamente para salvar a primeira pose. Mova levemente uma articulação à mão, mantenha o braço parado e pressione Enter para salvar a segunda. Digite `done` e pressione Enter. O torque continua desativado.

```sh
npm run record-poses -- --port "$SERVO_PORT" --ids 1,2,3,4,5,6
```

Atribua a `POSES` o caminho do arquivo exibido pelo gravador.

```sh
POSES="tools/poses/recordings/your-file.json"
```

<a id="6-enable-gravity-compensation"></a>
<a id="try-the-v9-arm-profiles"></a>
<a id="5-replay-with-the-v9-profile"></a>
## 5. Reprodução com o perfil v9

Com o braço na vertical e a garra vazia, escolha **um** perfil para o seu modelo. A prévia verifica os seis motores sem movê-los.

**SO-101** (1000 contagens/s). O motor 1 pode oscilar e o motor 2 pode se afastar do alvo.

```sh
npm run replay -- so101 "$POSES" --port "$SERVO_PORT"
```

**SO-102** (2000 contagens/s). Esse perfil mais rápido ainda precisa de validação no equipamento.

```sh
npm run replay -- so102 "$POSES" --port "$SERVO_PORT"
```

Os dois [perfis](host/arm-control/profiles/README.md) compensam a gravidade nos motores 2–4. A reprodução verifica automaticamente a calibração dos encoders. Se houver divergência, use o modo legado ou ajuste um [modelo de gravidade](host/arm-control/README.md) adequado. Nunca copie os deslocamentos de outro braço.

Antes de iniciar o movimento, apoie o braço, desobstrua o caminho até as duas poses e mantenha as mãos afastadas.

Acrescente `--run` somente depois de conferir a prévia e validar o perfil para o seu braço. O movimento começa na posição atual. **Ao concluir ou pressionar Ctrl+C, os motores mantêm a posição.** Ctrl+C não é uma parada de emergência.

Para outras configurações, [replay.example.json](../../../tools/poses/replay.example.json) é um exemplo genérico para um único motor. Consulte os [ajustes de reprodução](tools/poses/README.md#replay-poses).

<a id="6-optional-comparison-with-legacy-replay"></a>
## 6. Comparação opcional com o modo legado

Use a mesma gravação para comparar os ajustes PID salvos nos motores sem compensação de gravidade. Funciona com o firmware de fábrica e o personalizado v9. Comece pela prévia.

```sh
npm run replay-legacy -- "$POSES" --port "$SERVO_PORT"
```

**Teste de movimento.** Confira os alvos e desobstrua o caminho de volta à primeira pose. Deixe o braço apoiado e mantenha as mãos afastadas. A reprodução no modo legado desativa brevemente o torque durante a preparação e usa os ajustes PID salvos nos motores.

```sh
npm run replay-legacy -- "$POSES" --port "$SERVO_PORT" --run
```

O braço vai para a primeira pose e depois para a segunda. **Os motores permanecem ligados e mantêm a última pose.** No modo legado, Ctrl+C tenta desativar o torque.

<a id="4-check-communication"></a>
<a id="optional-communication-checks"></a>
## Verificações opcionais de comunicação

Mantenha o torque desligado. Defina `--ids` para os motores conectados.

```sh
npm test
npm run bus-benchmark -- --port "$SERVO_PORT" --ids 1,2,3,4,5,6 --repetitions 100
npm run telemetry -- --port "$SERVO_PORT" --ids 1,2,3,4,5,6 --samples 1000 --interval-ms 20 \
  --output tools/diagnostics/results/first-check
```

`npm test` está offline. Os outros comandos leem o hardware e imprimem caminhos de relatório. Utilize sempre um novo diretório de saída de telemetria; ajuste `--voltage-min` e `--voltage-max` se sua alimentação estiver fora da faixa padrão de 8–16 V. Inspecione falhas e leituras sinalizadas antes do movimento. Para comparações factory/custom, siga o [guia de teste de hardware](tools/hw-diff-tests/README.md): seu conjunto completo move motores e substitui configurações salvas e modelos de redefinição.

<a id="7-tune-and-view-motion"></a>
<a id="tune-and-view-motion"></a>
## Ajustar e visualizar o movimento

Copie e edite o [plano de ajuste](../../../tools/tuning/example.json) e [exemplo de controlador](../../../tools/tuning/controller.example.json); defina o caminho `config` do plano para o arquivo do controlador. Para a primeira corrida, use pequenos movimentos seguros, `"stage": "baseline"` e `"candidates": []`.

```sh
npm run tune -- inspect PLAN.json
npm run tune -- preflight PLAN.json
npm run tune -- run PLAN.json
```

Apenas `run` move hardware. Siga a [ordem de ajuste](tools/tuning/README.md#tuning-order): linha de base → gravidade → feedforward de velocidade → P/D e filtragem → integral se necessário → acceleration/ramp tempo → movimento combinado → validação.

Use o Python 3.12 para instalar o [visualizador de simulação](tools/simulation/README.md). Em seguida, informe o caminho do registro de eventos exibido pela reprodução ou pelo ajuste.

```sh
tools/simulation/.venv/bin/python tools/simulation/viewer.py live EVENTS.ndjson --model so101
tools/simulation/.venv/bin/python tools/simulation/viewer.py play EVENTS.ndjson --model so101
```

Use `--model so102` para o outro modelo de braço incluído. Verifique a convenção reference-pose no guia do visualizador. O comando controla o iniciador de janela do macOS automaticamente. O visualizador exibe o movimento medido; ele não prevê resultados de ajuste. Para controle hand-operated usando adaptadores líder e seguidor separados, consulte [teleoperação](tools/teleoperation/README.md).
<!-- /translated-content -->
