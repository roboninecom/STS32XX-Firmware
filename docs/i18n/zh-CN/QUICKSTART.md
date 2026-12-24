<!-- translation-navigation -->
[English](../en/QUICKSTART.md) · [Русский](../ru/QUICKSTART.md) · [Español](../es/QUICKSTART.md) · [Français](../fr/QUICKSTART.md) · [Deutsch](../de/QUICKSTART.md) · [Português (Brasil)](../pt-BR/QUICKSTART.md) · [简体中文](QUICKSTART.md) · [日本語](../ja/QUICKSTART.md) · [हिन्दी](../hi/QUICKSTART.md) · [العربية](../ar/QUICKSTART.md)

[英文原文](../../../QUICKSTART.md)

> 完整机器翻译，尚未经母语人士审校。所有语言共用图片和视频，其中的文字保留原文。
<!-- /translation-navigation -->

<!-- translated-content -->
<a id="quick-start"></a>
# 快速启动

<a id="1-install"></a>
<a id="test-an-so-101-or-so-102"></a>
<a id="1-install-and-connect"></a>
## 1. 安装和连接

SO-101 和 SO-102 均需使用 Node.js 20+，电机 ID 为 1–6，总线波特率为 1 Mbaud。

在 macOS 或 Linux 上，从仓库根目录运行以下命令。将 `/dev/ttyUSB0` 换成适配器的实际路径，例如 macOS 上的 `/dev/cu.usbmodemYOUR_ADAPTER`。

```sh
npm ci
export SERVO_PORT=/dev/ttyUSB0
npm run settings -- discover --port "$SERVO_PORT"
```

确认六个 ID 均已显示且没有报警，再继续操作。

<a id="2-back-up-and-flash"></a>
<a id="back-up-and-flash"></a>
<a id="2-back-up-and-flash-v9"></a>
## 2. 备份并刷写 v9

如果六个电机均已安装自定义固件 v9，请跳过此步。

仅在为基于 GD32F130 的 STS TTL 舵机安装自定义固件时执行本节步骤。使用上面指定的适配器和 Python 3.10+。示例针对 ID 1。

```sh
python3 -m venv tools/flash/.venv
tools/flash/.venv/bin/python -m pip install -r tools/flash/requirements.txt
```

**刷写固件可能损坏伺服电机或擦除校准数据。** 固定好机构，使用稳定电源，禁用扭矩，并关闭其他使用串口的程序。刷写前必须锁定设置并清除报警。正常刷写自定义固件时，ID 唯一的电机可以保持连接：每次刷写一个 ID，不要对总线执行 power-cycle（断电重启）。恢复操作时，只能连接需要恢复的伺服电机。

```sh
npm run settings -- backup --port "$SERVO_PORT" --id 1
```

在 [v0.1-preview 发布页](https://github.com/roboninecom/STS32XX-Firmware/releases/tag/v0.1-preview)的 **Assets** 下下载**自定义固件 ZIP 压缩包**。将固件镜像和 `release.json` 一起解压到 `tools/flash/releases/custom/`。请勿使用 GitHub 的 **Source code** 压缩包刷写固件。

```sh
tools/flash/.venv/bin/python tools/flash/flash.py inspect \
  --manifest tools/flash/releases/custom/release.json
tools/flash/.venv/bin/python tools/flash/flash.py flash \
  --manifest tools/flash/releases/custom/release.json --port "$SERVO_PORT" --id 1
```

按提示输入 `FLASH`，在验证完成前保持供电。依次为其余每个 ID 单独备份并刷写，每次都要等待验证完成。如果验证失败，请参阅[刷写和恢复](tools/flash/README.md)。

要恢复原厂固件，请将**原厂固件 ZIP 压缩包**解压到单独的文件夹，刷写后按说明[恢复出厂设置](tools/flash/README.md#restore-factory-settings)。每个固件镜像都要与对应的 `release.json` 一起保存。

<a id="3-calibrate-joint-offsets-and-limits"></a>
<a id="calibrate-joint-offsets-and-limits"></a>
## 3. 校准关节偏移量和限位

如果机械臂的校准仍然有效，请跳过此步。

对于尚未校准的 SO-101 或 SO-102，请选择全部六个电机。

```sh
npm run settings -- calibrate --port "$SERVO_PORT" --ids 1,2,3,4,5,6 \
  --file tools/settings/calibrations/arm.json
```

对于其他配置，请修改 ID 或省略 `--ids` 以使用所有检测到的电机（最多六个）。SO-101 和 SO-102 请参阅[带标注的参考姿态图](tools/settings/README.md#reference-pose-images)。命令分两步执行。

1. 将所有选定的关节（包括腕部旋转关节和夹爪）置于机构的参考姿态。如果新机构尚未定义参考姿态，请选择各关节接近行程中点且容易重复摆出的姿态。保持静止，按 **Enter** 保存偏移量，使各编码器在此姿态下的读数为 2048。
2. 逐一将选定的关节从一端移到另一端，在两端分别短暂停留。检查实时数据表，按 **Enter** 保存限位。

全程撑稳机构，不要用力顶住机械限位。扭矩保持关闭。文件会自动更新，电机设置的备份会保留。即使第二步失败，第一步保存的偏移量仍然有效。请先完成校准，再启用运动。实测行程中点不能替代已记录的参考姿态。2048 只是编码器的参考读数，不能用来确定仿真或重力补偿所需的物理角度。请参阅[如何选择参考姿态](tools/settings/README.md#choose-the-reference-pose)。请在录制姿态或拟合重力补偿模型之前完成校准。如果刷写固件时保留了设置，已验证校准结果的机械臂无需重新校准。

<a id="5-record-and-replay-poses"></a>
<a id="4-record-two-nearby-poses"></a>
## 4. 录制两个相近的姿态

先撑稳机械臂，再按 Enter 关闭扭矩。再次按 Enter 保存第一个姿态。用手轻轻移动一个关节，保持静止，按 Enter 保存第二个姿态。输入 `done` 并按 Enter。扭矩将保持关闭。

```sh
npm run record-poses -- --port "$SERVO_PORT" --ids 1,2,3,4,5,6
```

将 `POSES` 设为录制工具显示的文件路径。

```sh
POSES="tools/poses/recordings/your-file.json"
```

<a id="6-enable-gravity-compensation"></a>
<a id="try-the-v9-arm-profiles"></a>
<a id="5-replay-with-the-v9-profile"></a>
## 5. 使用 v9 配置回放

确保机械臂竖直安装、夹爪空载。根据型号**只选一个**配置进行预览。预览会检查全部六个电机，不会触发运动。

**SO-101**（1000 计数/秒）。电机 1 可能振荡，电机 2 可能偏离目标位置。

```sh
npm run replay -- so101 "$POSES" --port "$SERVO_PORT"
```

**SO-102**（2000 计数/秒）。这套速度较快的配置仍需在实机上验证。

```sh
npm run replay -- so102 "$POSES" --port "$SERVO_PORT"
```

两套[配置](host/arm-control/profiles/README.md)都对电机 2–4 进行重力补偿。回放工具会自动核对编码器校准参数。若不匹配，请使用传统模式回放或拟合适用的[重力模型](host/arm-control/README.md)。切勿复制其他机械臂的偏移量。

启动运动前，撑稳机械臂，清空通往两个姿态的路径，双手远离运动范围。

核对预览结果并在自己的机械臂上验证配置后，才能添加 `--run`。运动从当前位置开始。**正常结束或按 Ctrl+C 后，电机仍会保持当前位置。** Ctrl+C 不能代替急停。

对于自定义配置，可参考通用的单电机示例 [replay.example.json](../../../tools/poses/replay.example.json)。详见[回放设置](tools/poses/README.md#replay-poses)。

<a id="6-optional-comparison-with-legacy-replay"></a>
## 6. 可选：与传统模式回放对比

使用同一份录制文件，对比电机中保存的 PID 设置在无重力补偿时的效果。原厂固件和自定义固件 v9 均支持此模式。请先预览。

```sh
npm run replay-legacy -- "$POSES" --port "$SERVO_PORT"
```

**测试运动。** 核对目标位置，清空返回第一个姿态的路径。保持机械臂有支撑，双手远离运动范围。传统模式回放在准备期间会短暂关闭扭矩，并使用电机中保存的 PID 参数。

```sh
npm run replay-legacy -- "$POSES" --port "$SERVO_PORT" --run
```

机械臂先移动到第一个姿态，再移动到第二个姿态。**电机保持通电并维持最后一个姿态。** 在传统模式下，按 Ctrl+C 会尝试关闭扭矩。

<a id="4-check-communication"></a>
<a id="optional-communication-checks"></a>
## 可选的通信检查

保持扭矩关闭。将 `--ids` 设置为连接的电机。

```sh
npm test
npm run bus-benchmark -- --port "$SERVO_PORT" --ids 1,2,3,4,5,6 --repetitions 100
npm run telemetry -- --port "$SERVO_PORT" --ids 1,2,3,4,5,6 --samples 1000 --interval-ms 20 \
  --output tools/diagnostics/results/first-check
```

`npm test` 离线。其他命令读取硬件并打印报告路径。每次使用新的遥测输出目录；如果您的电源超出默认的 8–16 V 范围，请调整 `--voltage-min` 和 `--voltage-max`。运动前检查故障和标记读数。对于factory/custom比较，请遵循[硬件测试指南](tools/hw-diff-tests/README.md)：其全套套件可移动电机并替换保存的设置和重置模板。

<a id="7-tune-and-view-motion"></a>
<a id="tune-and-view-motion"></a>
## 调参与运动可视化

复制并编辑[调优计划](../../../tools/tuning/example.json)和[控制器示例](../../../tools/tuning/controller.example.json)；将计划的 `config` 路径设置为控制器文件。对于第一次运行，请使用小的安全动作，`"stage": "baseline"`和`"candidates": []`。

```sh
npm run tune -- inspect PLAN.json
npm run tune -- preflight PLAN.json
npm run tune -- run PLAN.json
```

只有`run`移动硬件。遵循[调整顺序](tools/tuning/README.md#tuning-order)：基线→重力→速度前馈→P/D和过滤→积分（如果需要）→acceleration/ramp时间→组合运动→验证。

使用 Python 3.12 安装[仿真查看器](tools/simulation/README.md)，然后指定回放或调参工具输出的事件日志路径。

```sh
tools/simulation/.venv/bin/python tools/simulation/viewer.py live EVENTS.ndjson --model so101
tools/simulation/.venv/bin/python tools/simulation/viewer.py play EVENTS.ndjson --model so101
```

对其他捆绑臂模型使用 `--model so102`。检查查看器指南中的 reference-pose 约定。该命令自动处理 macOS 窗口启动器。观察器显示测量到的运动；它不预测调整结果。对于使用单独的领导者和跟随者适配器的hand-operated控制，请参阅[远程操作](tools/teleoperation/README.md)。
<!-- /translated-content -->
