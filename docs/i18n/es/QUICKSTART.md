<!-- translation-navigation -->
[English](../en/QUICKSTART.md) · [Русский](../ru/QUICKSTART.md) · [Español](QUICKSTART.md) · [Français](../fr/QUICKSTART.md) · [Deutsch](../de/QUICKSTART.md) · [Português (Brasil)](../pt-BR/QUICKSTART.md) · [简体中文](../zh-CN/QUICKSTART.md) · [日本語](../ja/QUICKSTART.md) · [हिन्दी](../hi/QUICKSTART.md) · [العربية](../ar/QUICKSTART.md)

[Original en inglés](../../../QUICKSTART.md)

> Traducción automática completa, aún no revisada por un hablante nativo. Las imágenes y los vídeos son compartidos; su texto permanece en el idioma original.
<!-- /translation-navigation -->

<!-- translated-content -->
<a id="quick-start"></a>
# Inicio rápido

<a id="1-install"></a>
<a id="test-an-so-101-or-so-102"></a>
<a id="1-install-and-connect"></a>
## 1. Instalación y conexión

Para el SO-101 y el SO-102, usa Node.js 20+, motores con los ID 1–6 y una velocidad de bus de 1 Mbaudio.

Desde la raíz del repositorio en macOS o Linux, sustituye `/dev/ttyUSB0` por la ruta del adaptador, por ejemplo `/dev/cu.usbmodemYOUR_ADAPTER` en macOS.

```sh
npm ci
export SERVO_PORT=/dev/ttyUSB0
npm run settings -- discover --port "$SERVO_PORT"
```

Comprueba que aparezcan los seis ID sin alarmas antes de continuar.

<a id="2-back-up-and-flash"></a>
<a id="back-up-and-flash"></a>
<a id="2-back-up-and-flash-v9"></a>
## 2. Copia de seguridad e instalación de v9

Omite este paso si los seis motores ya tienen el firmware personalizado v9.

Sigue esta sección solo para instalar el firmware personalizado en servos STS TTL basados en GD32F130. Usa el adaptador indicado arriba y Python 3.10+. El ejemplo utiliza el ID 1.

```sh
python3 -m venv tools/flash/.venv
tools/flash/.venv/bin/python -m pip install -r tools/flash/requirements.txt
```

**La instalación del firmware puede dañar el servo o borrar la calibración.** Asegura el mecanismo, usa una alimentación estable, desactiva el par y cierra los demás programas que utilicen el puerto serie. Bloquea los ajustes y borra las alarmas antes de instalar el firmware. Durante la instalación normal del firmware personalizado, los motores con ID únicos pueden seguir conectados. Programa cada ID por separado sin interrumpir la alimentación del bus. Para la recuperación, conecta únicamente el servo que vas a recuperar.

```sh
npm run settings -- backup --port "$SERVO_PORT" --id 1
```

Descarga el **ZIP del firmware personalizado** desde la sección **Assets** de la [versión v0.1-preview](https://github.com/roboninecom/STS32XX-Firmware/releases/tag/v0.1-preview). Extrae la imagen del firmware junto con `release.json` en `tools/flash/releases/custom/`. No uses los archivos **Source code** de GitHub para instalar el firmware.

```sh
tools/flash/.venv/bin/python tools/flash/flash.py inspect \
  --manifest tools/flash/releases/custom/release.json
tools/flash/.venv/bin/python tools/flash/flash.py flash \
  --manifest tools/flash/releases/custom/release.json --port "$SERVO_PORT" --id 1
```

Escribe `FLASH` cuando se solicite y mantén la alimentación hasta que termine la verificación. Para cada ID restante, haz una copia de seguridad e instala el firmware por separado. Espera cada vez a que termine la verificación. Si falla, consulta [instalación y recuperación](tools/flash/README.md).

Para volver al firmware de fábrica, extrae el **ZIP del firmware de fábrica** en una carpeta aparte. Tras la instalación, sigue las instrucciones para [restaurar los ajustes de fábrica](tools/flash/README.md#restore-factory-settings). Guarda cada imagen con su propio `release.json`.

<a id="3-calibrate-joint-offsets-and-limits"></a>
<a id="calibrate-joint-offsets-and-limits"></a>
## 3. Calibrar los desplazamientos y límites de las articulaciones

Omite este paso si la calibración del brazo sigue siendo válida.

Para un SO-101 o SO-102 sin calibrar, selecciona los seis motores.

```sh
npm run settings -- calibrate --port "$SERVO_PORT" --ids 1,2,3,4,5,6 \
  --file tools/settings/calibrations/arm.json
```

Para otras configuraciones, cambia los ID u omite `--ids` para usar todos los motores detectados (hasta seis). Para el SO-101 y el SO-102, consulta las [imágenes anotadas de las poses de referencia](tools/settings/README.md#reference-pose-images). El comando consta de dos pasos.

1. Coloca todas las articulaciones seleccionadas, incluidos el giro de muñeca y la pinza, en la pose de referencia. Si el mecanismo aún no tiene una, elige una pose repetible cerca de la mitad del recorrido de cada articulación. Mantén la pose y pulsa **Intro** para guardar los desplazamientos de modo que los codificadores indiquen 2048 en esa pose.
2. Mueve cada articulación seleccionada de un extremo al otro y haz una breve pausa en ambos extremos. Revisa la tabla en tiempo real y pulsa **Intro** para guardar los límites.

Sostén el mecanismo durante todo el proceso y no fuerces los topes. El par sigue desactivado. El archivo se actualiza automáticamente y se conservan las copias de seguridad de los motores. Si falla el segundo paso, se conservan los desplazamientos del primero. Termina la calibración antes de activar el movimiento. El punto medio medido no sustituye la referencia registrada. El valor 2048 solo es una referencia del codificador y no define un ángulo físico para la simulación ni la compensación de gravedad. Consulta [cómo elegir la pose de referencia](tools/settings/README.md#choose-the-reference-pose). Calibra antes de grabar poses o ajustar la compensación de gravedad. Si la instalación del firmware conserva los ajustes, los brazos con calibración verificada no requieren otra calibración.

<a id="5-record-and-replay-poses"></a>
<a id="4-record-two-nearby-poses"></a>
## 4. Graba dos poses cercanas

Apoya el brazo antes de pulsar Intro para desactivar el par. Pulsa Intro de nuevo para guardar la primera pose. Mueve un poco una articulación a mano, mantenla quieta y pulsa Intro para guardar la segunda. Escribe `done` y pulsa Intro. El par seguirá desactivado.

```sh
npm run record-poses -- --port "$SERVO_PORT" --ids 1,2,3,4,5,6
```

Asigna a `POSES` la ruta del archivo que muestra la herramienta de grabación.

```sh
POSES="tools/poses/recordings/your-file.json"
```

<a id="6-enable-gravity-compensation"></a>
<a id="try-the-v9-arm-profiles"></a>
<a id="5-replay-with-the-v9-profile"></a>
## 5. Reproducción con el perfil v9

Con el brazo en vertical y la pinza vacía, elige **un solo** perfil para tu modelo. La vista previa comprueba los seis motores sin moverlos.

**SO-101** (1000 cuentas/s). El motor 1 puede oscilar y el motor 2 puede desviarse del objetivo.

```sh
npm run replay -- so101 "$POSES" --port "$SERVO_PORT"
```

**SO-102** (2000 cuentas/s). Este perfil más rápido aún requiere validación en hardware.

```sh
npm run replay -- so102 "$POSES" --port "$SERVO_PORT"
```

Ambos [perfiles](host/arm-control/profiles/README.md) compensan la gravedad en los motores 2–4. La reproducción comprueba automáticamente la calibración de los codificadores. Si no coincide, usa el modo clásico o ajusta un [modelo de gravedad](host/arm-control/README.md) adecuado. Nunca copies los desplazamientos de otro brazo.

Antes de iniciar el movimiento, apoya el brazo, despeja el recorrido hacia ambas poses y mantén las manos alejadas.

Añade `--run` solo después de revisar la vista previa y validar el perfil para tu brazo. El movimiento comienza en la posición actual. **Al finalizar o pulsar Ctrl+C, los motores mantienen la posición.** Ctrl+C no es una parada de emergencia.

Para otras configuraciones, [replay.example.json](../../../tools/poses/replay.example.json) ofrece un ejemplo genérico de un solo motor. Consulta los [ajustes de reproducción](tools/poses/README.md#replay-poses).

<a id="6-optional-comparison-with-legacy-replay"></a>
## 6. Comparación opcional con el modo clásico

Usa la misma grabación para comparar los ajustes PID guardados en los motores sin compensación de gravedad. Funciona con el firmware de fábrica y el personalizado v9. Empieza con la vista previa.

```sh
npm run replay-legacy -- "$POSES" --port "$SERVO_PORT"
```

**Prueba de movimiento.** Comprueba los objetivos y despeja el recorrido de vuelta a la primera pose. Mantén el brazo apoyado y las manos alejadas. El modo clásico desactiva brevemente el par durante la preparación y usa los ajustes PID guardados en los motores.

```sh
npm run replay-legacy -- "$POSES" --port "$SERVO_PORT" --run
```

El brazo pasa a la primera pose y luego a la segunda. **Los motores siguen activos y mantienen la última pose.** En el modo clásico, Ctrl+C intenta desactivar el par.

<a id="4-check-communication"></a>
<a id="optional-communication-checks"></a>
## Comprobaciones opcionales de comunicación

Mantén el par desactivado. Indica los motores conectados en `--ids`.

```sh
npm test
npm run bus-benchmark -- --port "$SERVO_PORT" --ids 1,2,3,4,5,6 --repetitions 100
npm run telemetry -- --port "$SERVO_PORT" --ids 1,2,3,4,5,6 --samples 1000 --interval-ms 20 \
  --output tools/diagnostics/results/first-check
```

`npm test` funciona sin conexión. Los demás comandos leen el hardware y muestran las rutas de los informes. Usa un directorio de salida de telemetría nuevo cada vez. Ajusta `--voltage-min` y `--voltage-max` si la alimentación queda fuera del intervalo predeterminado de 8–16 V. Revisa los fallos y las lecturas marcadas antes de iniciar el movimiento. Para comparar el firmware de fábrica con el personalizado, sigue la [guía de pruebas de hardware](tools/hw-diff-tests/README.md). La batería completa de pruebas mueve los motores y sustituye los ajustes guardados y las plantillas de restablecimiento.

<a id="7-tune-and-view-motion"></a>
<a id="tune-and-view-motion"></a>
## Ajuste y visualización del movimiento

Copia y edita el [plan de ajuste](../../../tools/tuning/example.json) y el [ejemplo de controlador](../../../tools/tuning/controller.example.json). En `config` del plan indica la ruta del archivo del controlador. Para la primera prueba usa movimientos pequeños y seguros, `"stage": "baseline"` y `"candidates": []`.

```sh
npm run tune -- inspect PLAN.json
npm run tune -- preflight PLAN.json
npm run tune -- run PLAN.json
```

Solo `run` mueve el hardware. Sigue el [orden de ajuste](tools/tuning/README.md#tuning-order). Valores iniciales → gravedad → prealimentación de velocidad → P/D y filtrado → integral si hace falta → aceleración y tiempo de rampa → movimiento combinado → validación.

Usa Python 3.12 para instalar el [visor de simulación](tools/simulation/README.md). Indica la ruta del registro de eventos que muestra la herramienta de reproducción o ajuste.

```sh
tools/simulation/.venv/bin/python tools/simulation/viewer.py live EVENTS.ndjson --model so101
tools/simulation/.venv/bin/python tools/simulation/viewer.py play EVENTS.ndjson --model so101
```

Usa `--model so102` para el otro modelo de brazo incluido. Consulta la convención de la pose de referencia en la guía del visor. El comando gestiona automáticamente el inicio de la ventana en macOS. El visor muestra el movimiento medido y no predice los resultados del ajuste. Para el control manual con adaptadores separados para los brazos líder y seguidor, consulta [teleoperación](tools/teleoperation/README.md).
<!-- /translated-content -->
