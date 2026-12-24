<!-- translation-navigation -->
[English](../en/QUICKSTART.md) · [Русский](../ru/QUICKSTART.md) · [Español](../es/QUICKSTART.md) · [Français](../fr/QUICKSTART.md) · [Deutsch](../de/QUICKSTART.md) · [Português (Brasil)](../pt-BR/QUICKSTART.md) · [简体中文](../zh-CN/QUICKSTART.md) · [日本語](QUICKSTART.md) · [हिन्दी](../hi/QUICKSTART.md) · [العربية](../ar/QUICKSTART.md)

[英語原文](../../../QUICKSTART.md)

> 全文の機械翻訳です。母語話者による校閲は未実施です。画像と動画は各言語で共用し、その中の文字は原文のままです。
<!-- /translation-navigation -->

<!-- translated-content -->
<a id="quick-start"></a>
# クイックスタート

<a id="1-install"></a>
<a id="test-an-so-101-or-so-102"></a>
<a id="1-install-and-connect"></a>
## 1. インストールと接続

SO-101 と SO-102 では Node.js 20+ を使い、モーターの ID を 1–6、通信速度を 1 Mbaud に設定します。

macOS または Linux で、リポジトリのルートから実行します。`/dev/ttyUSB0` をアダプターのパスに置き換えます。macOS での例は `/dev/cu.usbmodemYOUR_ADAPTER` です。

```sh
npm ci
export SERVO_PORT=/dev/ttyUSB0
npm run settings -- discover --port "$SERVO_PORT"
```

六つの ID がすべて表示され、アラームがないことを確認してから先に進みます。

<a id="2-back-up-and-flash"></a>
<a id="back-up-and-flash"></a>
<a id="2-back-up-and-flash-v9"></a>
## 2. バックアップと v9 の書き込み

すべてのモーターにカスタムファームウェア v9 が導入済みの場合は、この手順を省略します。

この手順は GD32F130 搭載の STS TTL サーボにカスタムファームウェアをインストールする場合のみ必要です。上で設定したアダプターと Python 3.10+ を使います。例の対象は ID 1 です。

```sh
python3 -m venv tools/flash/.venv
tools/flash/.venv/bin/python -m pip install -r tools/flash/requirements.txt
```

**ファームウェアの書き込みにより、サーボが損傷したり校正値が消去されたりする可能性があります。** 機構を固定し、安定した電源を使用し、トルクを無効にして、シリアルポートを使う他のプログラムを閉じてください。書き込み前に設定をロックし、アラームを解除する必要があります。通常のカスタムファームウェア書き込みでは、ID が重複していないモーターは接続したままにできます。ID を一つずつ書き込み、バスの power-cycle（電源の入れ直し）は行わないでください。復旧時は、復旧対象のサーボだけを接続してください。

```sh
npm run settings -- backup --port "$SERVO_PORT" --id 1
```

**カスタム ファームウェア ZIP** を **Assets** の [v0.1-プレビュー リリース](https://github.com/roboninecom/STS32XX-Firmware/releases/tag/v0.1-preview) からダウンロードします。ファームウェア イメージと `release.json` を一緒に `tools/flash/releases/custom/` に抽出します。 GitHub の **ソース コード** アーカイブをフラッシュに使用しないでください。

```sh
tools/flash/.venv/bin/python tools/flash/flash.py inspect \
  --manifest tools/flash/releases/custom/release.json
tools/flash/.venv/bin/python tools/flash/flash.py flash \
  --manifest tools/flash/releases/custom/release.json --port "$SERVO_PORT" --id 1
```

指示に従って `FLASH` と入力し、検証が終わるまで電源を切らないでください。残りの ID も一つずつバックアップと書き込みを行い、毎回検証の終了を待ちます。検証に失敗したら[書き込みと復旧](tools/flash/README.md)を参照してください。

出荷時のファームウェアに戻すには、**出荷時ファームウェアの ZIP** を別のフォルダーに展開し、書き込み後に[出荷時の設定を復元](tools/flash/README.md#restore-factory-settings)します。各イメージは対応する `release.json` と一緒に保管します。

<a id="3-calibrate-joint-offsets-and-limits"></a>
<a id="calibrate-joint-offsets-and-limits"></a>
## 3. 関節のオフセットと可動範囲を校正する

アームの校正が引き続き有効な場合は、この手順を省略します。

未校正の SO-101 または SO-102 では、六つのモーターをすべて選択します。

```sh
npm run settings -- calibrate --port "$SERVO_PORT" --ids 1,2,3,4,5,6 \
  --file tools/settings/calibrations/arm.json
```

他の構成では ID を変更するか、`--ids` を省略して検出したすべてのモーター（最大六つ）を使います。SO-101 と SO-102 については[注釈付きの基準姿勢の画像](tools/settings/README.md#reference-pose-images)を参照してください。コマンドは二段階で進みます。

1. 手首の回転軸とグリッパーを含むすべての対象関節を機構の基準姿勢に合わせます。基準姿勢が未設定の場合は、各関節の可動範囲の中央付近で再現しやすい姿勢を選びます。静止させたまま **Enter** キーを押し、この姿勢で各エンコーダーの値が 2048 になるようオフセットを保存します。
2. 対象の関節を一つずつ可動範囲の端から端まで動かし、両端で少し止めます。リアルタイム表示の表を確認し、**Enter** キーで可動範囲を保存します。

作業中は常に機構を支え、ストッパーに無理な力を加えないでください。トルクは切れたままです。ファイルは自動更新され、モーターの設定のバックアップは保持されます。後半の手順が失敗しても前半で保存したオフセットは残ります。動作を有効にする前に校正を完了してください。実測した可動範囲の中点は記録した基準姿勢の代わりにはなりません。2048 はエンコーダーの基準値にすぎず、シミュレーションや重力補償に使う物理角度は決まりません。[基準姿勢の選び方](tools/settings/README.md#choose-the-reference-pose)を参照してください。姿勢の記録や重力補償の調整を始める前に校正を済ませます。設定を保持して書き込んだ場合、校正値を確認済みのアームは再校正不要です。

<a id="5-record-and-replay-poses"></a>
<a id="4-record-two-nearby-poses"></a>
## 4. 近い姿勢を二つ記録します

アームを支えてから Enter キーを押してトルクを切ります。もう一度 Enter キーを押して最初の姿勢を保存します。一つの関節を手で少し動かし、静止させて Enter キーで次の姿勢を保存します。`done` と入力して Enter キーを押します。トルクは切れたままです。

```sh
npm run record-poses -- --port "$SERVO_PORT" --ids 1,2,3,4,5,6
```

記録ツールが表示したファイルのパスを `POSES` に設定します。

```sh
POSES="tools/poses/recordings/your-file.json"
```

<a id="6-enable-gravity-compensation"></a>
<a id="try-the-v9-arm-profiles"></a>
<a id="5-replay-with-the-v9-profile"></a>
## 5. v9 プロファイルで再生する

アームを直立させ、グリッパーを空にします。機種に合うプロファイルを**一つだけ**選びます。プレビューでは六つのモーターを動かさずに確認できます。

**SO-101**（1000 カウント/秒）。モーター 1 が振動したり、モーター 2 が目標位置からずれたりする場合があります。

```sh
npm run replay -- so101 "$POSES" --port "$SERVO_PORT"
```

**SO-102**（2000 カウント/秒）。この高速プロファイルは実機での検証がまだ必要です。

```sh
npm run replay -- so102 "$POSES" --port "$SERVO_PORT"
```

どちらの[プロファイル](host/arm-control/profiles/README.md)もモーター 2–4 の重力を補償します。再生時にエンコーダーの校正値を自動で照合します。一致しない場合は従来モードで再生するか、適切な[重力モデル](host/arm-control/README.md)を作成してください。別のアームのオフセットをコピーしないでください。

動作を開始する前にアームを支え、両方の姿勢への経路から障害物を取り除き、手を離してください。

プレビューを確認し、使用するアームでプロファイルを検証してから `--run` を追加します。動作は現在位置から始まります。**正常終了時も Ctrl+C を押した場合も、モーターは位置を保持します。** Ctrl+C は非常停止ではありません。

独自の構成には、モーター単体の汎用例 [replay.example.json](../../../tools/poses/replay.example.json) を利用できます。詳しくは[再生設定](tools/poses/README.md#replay-poses)をご覧ください。

<a id="6-optional-comparison-with-legacy-replay"></a>
## 6. 従来モードでの再生との比較（任意）

同じ記録を使い、重力補償なしでモーターに保存された PID 設定と比較します。出荷時のファームウェアとカスタムファームウェア v9 の両方で使えます。まずプレビューを実行します。

```sh
npm run replay-legacy -- "$POSES" --port "$SERVO_PORT"
```

**動作テスト。** 目標位置を確認し、最初の姿勢に戻る経路から障害物を取り除きます。アームを支持台に載せたまま手を離してください。従来モードの再生では、準備中に一時的にトルクを切り、モーターに保存された PID 設定を使います。

```sh
npm run replay-legacy -- "$POSES" --port "$SERVO_PORT" --run
```

アームは最初の姿勢に移動し、次の姿勢に移ります。**モーターは通電したまま最後の姿勢を保持します。** 従来モードでの再生中に Ctrl+C を押すと、トルクの解除を試みます。

<a id="4-check-communication"></a>
<a id="optional-communication-checks"></a>
## 通信の追加確認（任意）

トルクをオフにしてください。接続されているモーターに`--ids`を設定します。

```sh
npm test
npm run bus-benchmark -- --port "$SERVO_PORT" --ids 1,2,3,4,5,6 --repetitions 100
npm run telemetry -- --port "$SERVO_PORT" --ids 1,2,3,4,5,6 --samples 1000 --interval-ms 20 \
  --output tools/diagnostics/results/first-check
```

`npm test` はオフラインです。他のコマンドはハードウェアを読み取り、レポート パスを出力します。毎回、新しいテレメトリ出力ディレクトリを使用します。電源がデフォルトの8–16 V 範囲外の場合は、`--voltage-min` と `--voltage-max` を調整します。動作前に障害とフラグ付き読み取り値を検査します。 factory/custom の比較については、[ハードウェア テスト ガイド](tools/hw-diff-tests/README.md) に従ってください。その完全なスイートはモーターを動かし、保存された設定を置き換え、テンプレートをリセットします。

<a id="7-tune-and-view-motion"></a>
<a id="tune-and-view-motion"></a>
## 動作の調整と可視化

コピーして編集します。 [チューニング計画](../../../tools/tuning/example.json) そして [コントローラの例](../../../tools/tuning/controller.example.json); プランを設定します。 `config` コントローラファイルへのパス 最初の実行には、小さな安全な動作を使用します。 `"stage": "baseline"` そして `"candidates": []`.

```sh
npm run tune -- inspect PLAN.json
npm run tune -- preflight PLAN.json
npm run tune -- run PLAN.json
```

のみ `run` ハードウェアを移動します [調整順序](tools/tuning/README.md#tuning-order):ベースライン→重力→速度フィードフォワード→ P/D フィルター → 必要なら整数 → acceleration/ramp time → 複合モーション → 検証。

Python 3.12 で[シミュレーションビューアー](tools/simulation/README.md)をインストールし、再生または調整時に表示されたイベントログのパスを指定します。

```sh
tools/simulation/.venv/bin/python tools/simulation/viewer.py live EVENTS.ndjson --model so101
tools/simulation/.venv/bin/python tools/simulation/viewer.py play EVENTS.ndjson --model so101
```

利用 `--model so102` その他のバンドルアームモデルについては、こちらをご覧ください。 reference-pose コマンドはmacOSウィンドウランチャーを自動的に処理し、ビューアは測定された動作を表示します。 hand-operated 別個のリーダーとフォロワーアダプタを使用して制御します。 [遠隔操作](tools/teleoperation/README.md).
<!-- /translated-content -->
