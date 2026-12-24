<!-- translation-navigation -->
[English](QUICKSTART.md) · [Русский](../ru/QUICKSTART.md) · [Español](../es/QUICKSTART.md) · [Français](../fr/QUICKSTART.md) · [Deutsch](../de/QUICKSTART.md) · [Português (Brasil)](../pt-BR/QUICKSTART.md) · [简体中文](../zh-CN/QUICKSTART.md) · [日本語](../ja/QUICKSTART.md) · [हिन्दी](../hi/QUICKSTART.md) · [العربية](../ar/QUICKSTART.md)

[English original](../../../QUICKSTART.md)

> English source copy. Images and videos are shared across languages.
<!-- /translation-navigation -->

<!-- translated-content -->
<a id="quick-start"></a>
# Quick start

<a id="1-install"></a>
<a id="test-an-so-101-or-so-102"></a>
<a id="1-install-and-connect"></a>
## 1. Install and connect

For SO-101 and SO-102, use Node.js 20+, motor IDs 1–6 and a bus speed of 1 Mbaud.

From the repository root on macOS or Linux, replace `/dev/ttyUSB0` with your adapter path (for example, `/dev/cu.usbmodemYOUR_ADAPTER` on macOS).

```sh
npm ci
export SERVO_PORT=/dev/ttyUSB0
npm run settings -- discover --port "$SERVO_PORT"
```

Check that all six IDs appear without alarms before continuing.

<a id="2-back-up-and-flash"></a>
<a id="back-up-and-flash"></a>
<a id="2-back-up-and-flash-v9"></a>
## 2. Back up and flash v9

Skip this step if all six motors already run custom firmware v9.

Only follow this section to install custom firmware on GD32F130-based STS TTL servos. Use the adapter set above and Python 3.10+. The example targets ID 1.

```sh
python3 -m venv tools/flash/.venv
tools/flash/.venv/bin/python -m pip install -r tools/flash/requirements.txt
```

**Flashing can damage the servo or erase calibration.** Secure the mechanism, use stable power, disable torque and close other serial programs. Settings must be locked and alarms cleared before flashing. For normal custom flashing, motors with unique IDs can stay connected: flash one ID at a time and do not power-cycle the bus. Recovery requires only the intended servo connected.

```sh
npm run settings -- backup --port "$SERVO_PORT" --id 1
```

Download the **custom firmware ZIP** from the [v0.1-preview release](https://github.com/roboninecom/STS32XX-Firmware/releases/tag/v0.1-preview) under **Assets**. Extract its firmware image and `release.json` together into `tools/flash/releases/custom/`. Do not use GitHub's **Source code** archives for flashing.

```sh
tools/flash/.venv/bin/python tools/flash/flash.py inspect \
  --manifest tools/flash/releases/custom/release.json
tools/flash/.venv/bin/python tools/flash/flash.py flash \
  --manifest tools/flash/releases/custom/release.json --port "$SERVO_PORT" --id 1
```

Type `FLASH` when prompted and keep power connected until verification finishes. Back up and flash each remaining ID separately, waiting for verification each time. See [flashing and recovery](tools/flash/README.md) if verification fails.

To return to factory firmware, extract the **factory firmware ZIP** into a separate folder and follow [factory settings restoration](tools/flash/README.md#restore-factory-settings) after flashing. Keep each firmware image with its own `release.json`.

<a id="3-calibrate-joint-offsets-and-limits"></a>
<a id="calibrate-joint-offsets-and-limits"></a>
## 3. Calibrate joint offsets and limits

Skip this step if the arm’s calibration is still valid.

For an uncalibrated SO-101 or SO-102, select all six motors.

```sh
npm run settings -- calibrate --port "$SERVO_PORT" --ids 1,2,3,4,5,6 \
  --file tools/settings/calibrations/arm.json
```

For other setups, change the IDs or omit `--ids` to use all discovered motors (up to six). For SO-101 and SO-102, see the [labeled reference pose images](tools/settings/README.md#reference-pose-images). The command has two steps:

1. Place every selected joint, including wrist roll and gripper, in the mechanism's
   reference pose. For a new setup without one, choose a repeatable pose near the
   middle of each joint's travel. Hold still and press **Enter** to save offsets
   so they read 2048 at that pose.
2. Move each selected joint end to end, pausing briefly at the ends.
   Review the live table and press **Enter** to save limits.

Support the mechanism throughout; do not force stops. Torque remains off. The file is updated automatically and motor backups are retained. If the second step fails, the first step's offsets remain saved: finish calibration before enabling motion. The measured midpoint does not replace the captured reference. 2048 is only an encoder reference; it does not establish a physical angle for simulation or gravity. See [choosing the reference pose](tools/settings/README.md#choose-the-reference-pose). Do this before recording poses or fitting gravity compensation. Existing arms with verified calibration do not need recalibration after a settings-preserving flash.

<a id="5-record-and-replay-poses"></a>
<a id="4-record-two-nearby-poses"></a>
## 4. Record two nearby poses

Support the arm before pressing Enter to release torque. Press Enter again to save the first pose, move one joint slightly by hand, hold still and press Enter to save the second. Type `done` and press Enter. Torque stays off.

```sh
npm run record-poses -- --port "$SERVO_PORT" --ids 1,2,3,4,5,6
```

Set `POSES` to the file path printed by the recorder.

```sh
POSES="tools/poses/recordings/your-file.json"
```

<a id="6-enable-gravity-compensation"></a>
<a id="try-the-v9-arm-profiles"></a>
<a id="5-replay-with-the-v9-profile"></a>
## 5. Replay with the v9 profile

With the arm upright and the gripper empty, preview **one** profile for your model. The preview checks all six motors without moving them.

**SO-101** (1000 counts/s). Motor 1 can oscillate and motor 2 can move off target.

```sh
npm run replay -- so101 "$POSES" --port "$SERVO_PORT"
```

**SO-102** (2000 counts/s). This faster profile still needs hardware validation.

```sh
npm run replay -- so102 "$POSES" --port "$SERVO_PORT"
```

Both [profiles](host/arm-control/profiles/README.md) compensate for gravity on motors 2–4. Replay checks the encoder calibration automatically. If it differs, use legacy replay or fit a matching [gravity model](host/arm-control/README.md). Never copy another arm’s offsets.

Before starting motion, support the arm, clear the path to both poses and keep hands away.

Only append `--run` after checking the preview and validating the profile for your arm. Motion starts from the current position. **Completion and Ctrl+C leave the motors holding.** Ctrl+C is not an emergency stop.

For custom setups, [replay.example.json](../../../tools/poses/replay.example.json) is a generic single-motor example. See [replay settings](tools/poses/README.md#replay-poses).

<a id="6-optional-comparison-with-legacy-replay"></a>
## 6. Optional comparison with legacy replay

Use the same recording to compare the motors’ saved PID settings without gravity compensation. This works on factory firmware and custom v9. Preview first.

```sh
npm run replay-legacy -- "$POSES" --port "$SERVO_PORT"
```

**Try the motion.** Check the targets and clear the path back to the first pose. Keep the arm supported and hands clear. Legacy replay briefly releases torque during setup and uses the motors’ saved PID settings.

```sh
npm run replay-legacy -- "$POSES" --port "$SERVO_PORT" --run
```

The arm moves to the first pose, then the second. **It stays powered at the last pose.** Ctrl+C during legacy replay attempts to release torque.

<a id="4-check-communication"></a>
<a id="optional-communication-checks"></a>
## Optional communication checks

Keep torque off. Set `--ids` to the connected motors.

```sh
npm test
npm run bus-benchmark -- --port "$SERVO_PORT" --ids 1,2,3,4,5,6 --repetitions 100
npm run telemetry -- --port "$SERVO_PORT" --ids 1,2,3,4,5,6 --samples 1000 --interval-ms 20 \
  --output tools/diagnostics/results/first-check
```

`npm test` is offline. The other commands read hardware and print report paths. Use a new telemetry output directory each time; adjust `--voltage-min` and `--voltage-max` if your supply is outside the default 8–16 V range. Inspect failures and flagged readings before motion. For factory/custom comparisons, follow the [hardware test guide](tools/hw-diff-tests/README.md): its full suite moves motors and replaces saved settings and reset templates.

<a id="7-tune-and-view-motion"></a>
<a id="tune-and-view-motion"></a>
## Tune and view motion

Copy and edit the [tuning plan](../../../tools/tuning/example.json) and [controller example](../../../tools/tuning/controller.example.json); set the plan's `config` path to your controller file. For the first run, use small safe moves, `"stage": "baseline"` and `"candidates": []`.

```sh
npm run tune -- inspect PLAN.json
npm run tune -- preflight PLAN.json
npm run tune -- run PLAN.json
```

Only `run` moves hardware. Follow the [tuning order](tools/tuning/README.md#tuning-order): baseline → gravity → velocity feedforward → P/D and filtering → integral if needed → acceleration/ramp time → combined motion → validation.

For visualization, use Python 3.12 to install the [simulation viewer](tools/simulation/README.md), then use the event-log path printed by replay or tuning:

```sh
tools/simulation/.venv/bin/python tools/simulation/viewer.py live EVENTS.ndjson --model so101
tools/simulation/.venv/bin/python tools/simulation/viewer.py play EVENTS.ndjson --model so101
```

Use `--model so102` for the other bundled arm model. Check the reference-pose convention in the viewer guide. The command handles the macOS window launcher automatically. The viewer displays measured motion; it does not predict tuning results. For hand-operated control using separate leader and follower adapters, see [teleoperation](tools/teleoperation/README.md).
<!-- /translated-content -->
