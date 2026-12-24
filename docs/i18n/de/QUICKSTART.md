<!-- translation-navigation -->
[English](../en/QUICKSTART.md) · [Русский](../ru/QUICKSTART.md) · [Español](../es/QUICKSTART.md) · [Français](../fr/QUICKSTART.md) · [Deutsch](QUICKSTART.md) · [Português (Brasil)](../pt-BR/QUICKSTART.md) · [简体中文](../zh-CN/QUICKSTART.md) · [日本語](../ja/QUICKSTART.md) · [हिन्दी](../hi/QUICKSTART.md) · [العربية](../ar/QUICKSTART.md)

[Englisches Original](../../../QUICKSTART.md)

> Vollständige maschinelle Übersetzung, noch nicht von Muttersprachlern geprüft. Bilder und Videos werden gemeinsam verwendet; enthaltene Texte bleiben in der Originalsprache.
<!-- /translation-navigation -->

<!-- translated-content -->
<a id="quick-start"></a>
# Schnellstart

<a id="1-install"></a>
<a id="test-an-so-101-or-so-102"></a>
<a id="1-install-and-connect"></a>
## 1. Installation und Verbindung

Für SO-101 und SO-102 brauchst du Node.js 20+, Motoren mit den IDs 1–6 und eine Busgeschwindigkeit von 1 MBaud.

Führe die Befehle unter macOS oder Linux im Stammverzeichnis des Repositorys aus. Ersetze `/dev/ttyUSB0` durch den Pfad deines Adapters, unter macOS etwa `/dev/cu.usbmodemYOUR_ADAPTER`.

```sh
npm ci
export SERVO_PORT=/dev/ttyUSB0
npm run settings -- discover --port "$SERVO_PORT"
```

Prüfe vor dem nächsten Schritt, ob alle sechs IDs ohne Alarme erscheinen.

<a id="2-back-up-and-flash"></a>
<a id="back-up-and-flash"></a>
<a id="2-back-up-and-flash-v9"></a>
## 2. Sichern und v9 flashen

Überspringe diesen Schritt, wenn auf allen sechs Motoren bereits die angepasste Firmware v9 läuft.

Dieser Abschnitt gilt nur für die Installation angepasster Firmware auf STS-TTL-Servos mit GD32F130. Verwende den oben angegebenen Adapter und Python 3.10+. Das Beispiel gilt für ID 1.

```sh
python3 -m venv tools/flash/.venv
tools/flash/.venv/bin/python -m pip install -r tools/flash/requirements.txt
```

**Flashen kann den Servo beschädigen oder die Kalibrierung löschen.** Sichere den Mechanismus, sorge für stabile Stromversorgung, schalte das Drehmoment ab und schließe andere Programme am seriellen Anschluss. Sperre vor dem Flashen die Einstellungen und lösche alle Alarme. Beim normalen Flashen der angepassten Firmware dürfen Motoren mit eindeutigen IDs angeschlossen bleiben. Flashe jede ID einzeln, ohne die Stromversorgung des Busses zu unterbrechen. Zur Wiederherstellung darf nur der betroffene Servo angeschlossen sein.

```sh
npm run settings -- backup --port "$SERVO_PORT" --id 1
```

Lade die **ZIP-Datei mit der angepassten Firmware** aus dem Bereich **Assets** der [Version v0.1-preview](https://github.com/roboninecom/STS32XX-Firmware/releases/tag/v0.1-preview) herunter. Entpacke das Firmware-Abbild zusammen mit `release.json` nach `tools/flash/releases/custom/`. Verwende zum Flashen keine **Source code**-Archive von GitHub.

```sh
tools/flash/.venv/bin/python tools/flash/flash.py inspect \
  --manifest tools/flash/releases/custom/release.json
tools/flash/.venv/bin/python tools/flash/flash.py flash \
  --manifest tools/flash/releases/custom/release.json --port "$SERVO_PORT" --id 1
```

Gib bei Aufforderung `FLASH` ein und lass die Stromversorgung bis zum Ende der Prüfung eingeschaltet. Sichere und flashe jede weitere ID einzeln und warte jeweils die Prüfung ab. Bei Fehlern siehe [Flashen und Wiederherstellung](tools/flash/README.md).

Für die Rückkehr zur Werksfirmware entpacke die **ZIP-Datei der Werksfirmware** in einen separaten Ordner. Stelle nach dem Flashen die [Werkseinstellungen wieder her](tools/flash/README.md#restore-factory-settings). Bewahre jedes Firmware-Abbild mit seiner eigenen `release.json` auf.

<a id="3-calibrate-joint-offsets-and-limits"></a>
<a id="calibrate-joint-offsets-and-limits"></a>
## 3. Gelenk-Offsets und Bewegungsgrenzen kalibrieren

Überspringe diesen Schritt, wenn die Kalibrierung des Arms noch gültig ist.

Wähle bei einem unkalibrierten SO-101 oder SO-102 alle sechs Motoren aus.

```sh
npm run settings -- calibrate --port "$SERVO_PORT" --ids 1,2,3,4,5,6 \
  --file tools/settings/calibrations/arm.json
```

Ändere bei anderen Aufbauten die IDs oder lass `--ids` weg, um alle erkannten Motoren zu verwenden (höchstens sechs). Für SO-101 und SO-102 siehe die [beschrifteten Bilder der Referenzposen](tools/settings/README.md#reference-pose-images). Der Befehl umfasst zwei Schritte.

1. Bringe alle ausgewählten Gelenke einschließlich Handgelenkdrehung und Greifer in die Referenzpose des Mechanismus. Gibt es noch keine, wähle eine wiederholbare Pose nahe der Mitte jedes Gelenkwegs. Halte die Pose und drücke **Enter**, um die Offsets so zu speichern, dass die Encoder in dieser Pose 2048 anzeigen.
2. Bewege jedes ausgewählte Gelenk über den gesamten Weg und halte an beiden Enden kurz inne. Prüfe die aktuellen Werte in der Tabelle und speichere die Grenzen mit **Enter**.

Stütze den Mechanismus durchgehend ab und drücke nicht gegen die Anschläge. Das Drehmoment bleibt abgeschaltet. Die Datei wird automatisch aktualisiert und die Motorsicherungen bleiben erhalten. Schlägt der zweite Schritt fehl, bleiben die Offsets des ersten gespeichert. Schließe die Kalibrierung vor der Bewegungsfreigabe ab. Die gemessene Mitte ersetzt die erfasste Referenz nicht. Der Wert 2048 ist nur eine Encoder-Referenz und legt keinen physikalischen Winkel für Simulation oder Schwerkraftkompensation fest. Siehe [Wahl der Referenzpose](tools/settings/README.md#choose-the-reference-pose). Kalibriere den Arm vor der Aufnahme von Posen oder der Anpassung der Schwerkraftkompensation. Bleiben die Einstellungen beim Flashen erhalten, ist bei geprüfter Kalibrierung keine Neukalibrierung nötig.

<a id="5-record-and-replay-poses"></a>
<a id="4-record-two-nearby-poses"></a>
## 4. Zwei ähnliche Posen aufnehmen

Stütze den Arm ab, bevor du mit der Eingabetaste das Drehmoment abschaltest. Drücke die Eingabetaste erneut, um die erste Pose zu speichern. Bewege ein Gelenk leicht von Hand, halte es still und speichere die zweite Pose mit der Eingabetaste. Gib `done` ein und bestätige mit der Eingabetaste. Das Drehmoment bleibt abgeschaltet.

```sh
npm run record-poses -- --port "$SERVO_PORT" --ids 1,2,3,4,5,6
```

Setze `POSES` auf den Dateipfad, den das Aufnahmeprogramm ausgibt.

```sh
POSES="tools/poses/recordings/your-file.json"
```

<a id="6-enable-gravity-compensation"></a>
<a id="try-the-v9-arm-profiles"></a>
<a id="5-replay-with-the-v9-profile"></a>
## 5. Wiedergabe mit dem v9-Profil

Wähle bei aufrecht montiertem Arm und leerem Greifer **ein** Profil für dein Modell aus. Die Vorschau prüft alle sechs Motoren, ohne sie zu bewegen.

**SO-101** (1000 Encoder-Schritte/s). Motor 1 kann schwingen und Motor 2 kann von der Zielposition abweichen.

```sh
npm run replay -- so101 "$POSES" --port "$SERVO_PORT"
```

**SO-102** (2000 Encoder-Schritte/s). Dieses schnellere Profil muss noch an der Hardware überprüft werden.

```sh
npm run replay -- so102 "$POSES" --port "$SERVO_PORT"
```

Beide [Profile](host/arm-control/profiles/README.md) kompensieren die Schwerkraft an den Motoren 2–4. Die Wiedergabe prüft die Encoder-Kalibrierung automatisch. Bei Abweichungen nutze die Legacy-Wiedergabe oder passe ein [Schwerkraftmodell](host/arm-control/README.md) an. Übernimm niemals die Offsets eines anderen Arms.

Stütze den Arm vor dem Start ab, halte den Weg zu beiden Posen frei und nimm die Hände aus dem Bewegungsbereich.

Hänge `--run` erst an, nachdem du die Vorschau geprüft und das Profil für deinen Arm validiert hast. Die Bewegung beginnt an der aktuellen Position. **Bei Abschluss und nach Ctrl+C halten die Motoren die Position.** Ctrl+C ist kein Not-Aus.

Für eigene Konfigurationen gibt es mit [replay.example.json](../../../tools/poses/replay.example.json) ein allgemeines Beispiel für einen Motor. Siehe [Wiedergabeeinstellungen](tools/poses/README.md#replay-poses).

<a id="6-optional-comparison-with-legacy-replay"></a>
## 6. Optionaler Vergleich mit der Legacy-Wiedergabe

Verwende dieselbe Aufnahme, um die gespeicherten PID-Einstellungen der Motoren ohne Schwerkraftkompensation zu vergleichen. Das funktioniert mit Werksfirmware und angepasster Firmware v9. Starte zuerst die Vorschau.

```sh
npm run replay-legacy -- "$POSES" --port "$SERVO_PORT"
```

**Bewegung testen.** Prüfe die Zielwerte und halte den Rückweg zur ersten Pose frei. Lass den Arm abgestützt und halte die Hände fern. Die Legacy-Wiedergabe schaltet das Drehmoment bei der Vorbereitung kurz ab und nutzt die in den Motoren gespeicherten PID-Einstellungen.

```sh
npm run replay-legacy -- "$POSES" --port "$SERVO_PORT" --run
```

Der Arm fährt erst die erste, dann die zweite Pose an. **Die Motoren bleiben eingeschaltet und halten die letzte Pose.** Bei der Legacy-Wiedergabe versucht das Programm mit Ctrl+C, das Drehmoment abzuschalten.

<a id="4-check-communication"></a>
<a id="optional-communication-checks"></a>
## Optionale Kommunikationstests

Lass das Drehmoment abgeschaltet. Gib unter `--ids` die angeschlossenen Motoren an.

```sh
npm test
npm run bus-benchmark -- --port "$SERVO_PORT" --ids 1,2,3,4,5,6 --repetitions 100
npm run telemetry -- --port "$SERVO_PORT" --ids 1,2,3,4,5,6 --samples 1000 --interval-ms 20 \
  --output tools/diagnostics/results/first-check
```

`npm test` läuft offline. Die anderen Befehle lesen die Hardware aus und geben die Pfade der Berichte aus. Verwende jedes Mal ein neues Ausgabeverzeichnis für die Telemetrie. Passe `--voltage-min` und `--voltage-max` an, falls die Versorgungsspannung außerhalb des Standardbereichs von 8–16 V liegt. Prüfe vor jeder Bewegung Fehler und markierte Messwerte. Zum Vergleich von Werksfirmware und angepasster Firmware folge dem [Leitfaden für Hardwaretests](tools/hw-diff-tests/README.md). Die vollständige Testreihe bewegt Motoren und ersetzt gespeicherte Einstellungen und Rücksetzvorlagen.

<a id="7-tune-and-view-motion"></a>
<a id="tune-and-view-motion"></a>
## Bewegung abstimmen und anzeigen

Kopiere und bearbeite den [Abstimmungsplan](../../../tools/tuning/example.json) und das [Controller-Beispiel](../../../tools/tuning/controller.example.json). Setze `config` im Plan auf den Pfad zur Controller-Datei. Verwende beim ersten Durchlauf kleine, sichere Bewegungen, `"stage": "baseline"` und `"candidates": []`.

```sh
npm run tune -- inspect PLAN.json
npm run tune -- preflight PLAN.json
npm run tune -- run PLAN.json
```

Nur `run` bewegt die Hardware. Halte die [Reihenfolge der Abstimmung](tools/tuning/README.md#tuning-order) ein. Ausgangswerte → Schwerkraft → Geschwindigkeitsvorsteuerung → P/D und Filterung → bei Bedarf Integralanteil → Beschleunigung und Rampenzeit → kombinierte Bewegung → Validierung.

Installiere den [Simulationsbetrachter](tools/simulation/README.md) mit Python 3.12 und verwende den Pfad zum Ereignisprotokoll, den die Wiedergabe oder Abstimmung ausgibt.

```sh
tools/simulation/.venv/bin/python tools/simulation/viewer.py live EVENTS.ndjson --model so101
tools/simulation/.venv/bin/python tools/simulation/viewer.py play EVENTS.ndjson --model so101
```

Verwende `--model so102` für das andere enthaltene Armmodell. Prüfe die Konvention für die Referenzpose in der Anleitung des Betrachters. Der Befehl startet unter macOS das Fenster automatisch. Der Betrachter zeigt gemessene Bewegungen an und sagt keine Abstimmungsergebnisse voraus. Zur manuellen Steuerung mit getrennten Adaptern für Führungsarm und Folgearm siehe [Teleoperation](tools/teleoperation/README.md).
<!-- /translated-content -->
