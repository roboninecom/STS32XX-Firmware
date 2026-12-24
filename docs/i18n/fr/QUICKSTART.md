<!-- translation-navigation -->
[English](../en/QUICKSTART.md) · [Русский](../ru/QUICKSTART.md) · [Español](../es/QUICKSTART.md) · [Français](QUICKSTART.md) · [Deutsch](../de/QUICKSTART.md) · [Português (Brasil)](../pt-BR/QUICKSTART.md) · [简体中文](../zh-CN/QUICKSTART.md) · [日本語](../ja/QUICKSTART.md) · [हिन्दी](../hi/QUICKSTART.md) · [العربية](../ar/QUICKSTART.md)

[Original anglais](../../../QUICKSTART.md)

> Traduction automatique intégrale, pas encore relue par un locuteur natif. Les images et vidéos sont communes ; leur texte reste dans la langue d’origine.
<!-- /translation-navigation -->

<!-- translated-content -->
<a id="quick-start"></a>
# Démarrage rapide

<a id="1-install"></a>
<a id="test-an-so-101-or-so-102"></a>
<a id="1-install-and-connect"></a>
## 1. Installation et connexion

Pour les SO-101 et SO-102, utilisez Node.js 20+, les ID moteur 1–6 et une vitesse de bus de 1 Mbaud.

À la racine du dépôt sous macOS ou Linux, remplacez `/dev/ttyUSB0` par le chemin de votre adaptateur, par exemple `/dev/cu.usbmodemYOUR_ADAPTER` sous macOS.

```sh
npm ci
export SERVO_PORT=/dev/ttyUSB0
npm run settings -- discover --port "$SERVO_PORT"
```

Vérifiez que les six ID apparaissent sans alarme avant de continuer.

<a id="2-back-up-and-flash"></a>
<a id="back-up-and-flash"></a>
<a id="2-back-up-and-flash-v9"></a>
## 2. Sauvegarde et flashage de la v9

Passez cette étape si les six moteurs utilisent déjà le micrologiciel personnalisé v9.

Cette section concerne uniquement l’installation du micrologiciel personnalisé sur les servos STS TTL à base de GD32F130. Utilisez l’adaptateur défini plus haut et Python 3.10+. L’exemple cible l’ID 1.

```sh
python3 -m venv tools/flash/.venv
tools/flash/.venv/bin/python -m pip install -r tools/flash/requirements.txt
```

**Le flashage peut endommager le servo ou effacer son étalonnage.** Immobilisez le mécanisme, utilisez une alimentation stable, désactivez le couple et fermez les autres programmes utilisant le port série. Les réglages doivent être verrouillés et les alarmes effacées avant le flashage. Pour un flashage normal du micrologiciel personnalisé, les moteurs ayant des ID uniques peuvent rester connectés : flashez un ID à la fois et ne faites pas de power-cycle du bus. La récupération exige de ne connecter que le servo à récupérer.

```sh
npm run settings -- backup --port "$SERVO_PORT" --id 1
```

Téléchargez le **micrologiciel personnalisé ZIP** à partir de la [v0.1-preview release](https://github.com/roboninecom/STS32XX-Firmware/releases/tag/v0.1-preview) sous **Assets**. Extrayez son image de firmware et `release.json` ensemble dans `tools/flash/releases/custom/`. N'utilisez pas les archives **Code source** de GitHub pour le flashage.

```sh
tools/flash/.venv/bin/python tools/flash/flash.py inspect \
  --manifest tools/flash/releases/custom/release.json
tools/flash/.venv/bin/python tools/flash/flash.py flash \
  --manifest tools/flash/releases/custom/release.json --port "$SERVO_PORT" --id 1
```

Tapez `FLASH` à l’invite et maintenez l’alimentation jusqu’à la fin de la vérification. Pour chaque ID restant, effectuez séparément la sauvegarde et le flashage en attendant chaque fois la fin de la vérification. En cas d’échec, consultez le [guide de flashage et de récupération](tools/flash/README.md).

Pour revenir au micrologiciel d’usine, décompressez le **ZIP du micrologiciel d’usine** dans un dossier distinct. Après le flashage, [restaurez les réglages d’usine](tools/flash/README.md#restore-factory-settings). Conservez chaque image avec son fichier `release.json`.

<a id="3-calibrate-joint-offsets-and-limits"></a>
<a id="calibrate-joint-offsets-and-limits"></a>
## 3. Étalonner les décalages et les limites des articulations

Passez cette étape si l’étalonnage du bras est toujours valide.

Pour un SO-101 ou un SO-102 non étalonné, sélectionnez les six moteurs.

```sh
npm run settings -- calibrate --port "$SERVO_PORT" --ids 1,2,3,4,5,6 \
  --file tools/settings/calibrations/arm.json
```

Pour les autres configurations, modifiez les ID ou omettez `--ids` pour utiliser tous les moteurs détectés (six au maximum). Pour les SO-101 et SO-102, consultez les [images annotées des poses de référence](tools/settings/README.md#reference-pose-images). La commande comporte deux étapes.

1. Placez toutes les articulations sélectionnées, y compris la rotation du poignet et la pince, dans la pose de référence du mécanisme. Si aucune pose n’est définie, choisissez une pose reproductible proche de la mi-course de chaque articulation. Maintenez la pose et appuyez sur **Entrée** pour enregistrer les décalages de sorte que les codeurs indiquent 2048 dans cette pose.
2. Parcourez toute la course de chaque articulation sélectionnée en marquant une courte pause à chaque extrémité. Vérifiez les valeurs du tableau en temps réel et appuyez sur **Entrée** pour enregistrer les limites.

Soutenez le mécanisme pendant toute l’opération et ne forcez pas sur les butées. Le couple reste désactivé. Le fichier est mis à jour automatiquement et les sauvegardes des moteurs sont conservées. Si la seconde étape échoue, les décalages de la première restent enregistrés. Terminez l’étalonnage avant d’autoriser le mouvement. Le milieu de course mesuré ne remplace pas la référence enregistrée. La valeur 2048 sert uniquement de référence au codeur et ne définit aucun angle physique pour la simulation ou la compensation de gravité. Consultez le [choix de la pose de référence](tools/settings/README.md#choose-the-reference-pose). Étalonnez le bras avant d’enregistrer des poses ou d’ajuster la compensation de gravité. Si le flashage conserve les réglages, un étalonnage déjà vérifié reste valable.

<a id="5-record-and-replay-poses"></a>
<a id="4-record-two-nearby-poses"></a>
## 4. Enregistrez deux poses proches

Soutenez le bras avant d’appuyer sur Entrée pour couper le couple. Appuyez de nouveau sur Entrée pour enregistrer la première pose. Déplacez légèrement une articulation à la main, immobilisez-la et appuyez sur Entrée pour enregistrer la seconde. Tapez `done` et appuyez sur Entrée. Le couple reste désactivé.

```sh
npm run record-poses -- --port "$SERVO_PORT" --ids 1,2,3,4,5,6
```

Affectez à `POSES` le chemin du fichier indiqué par l’enregistreur.

```sh
POSES="tools/poses/recordings/your-file.json"
```

<a id="6-enable-gravity-compensation"></a>
<a id="try-the-v9-arm-profiles"></a>
<a id="5-replay-with-the-v9-profile"></a>
## 5. Lecture avec le profil v9

Avec le bras à la verticale et la pince vide, choisissez **un seul** profil pour votre modèle. L’aperçu vérifie les six moteurs sans les déplacer.

**SO-101** (1000 pas de codeur/s). Le moteur 1 peut osciller et le moteur 2 peut s’écarter de la cible.

```sh
npm run replay -- so101 "$POSES" --port "$SERVO_PORT"
```

**SO-102** (2000 pas de codeur/s). Ce profil plus rapide reste à valider sur le matériel.

```sh
npm run replay -- so102 "$POSES" --port "$SERVO_PORT"
```

Les deux [profils](host/arm-control/profiles/README.md) compensent la gravité sur les moteurs 2–4. La lecture vérifie automatiquement l’étalonnage des codeurs. En cas d’écart, utilisez le mode classique ou ajustez un [modèle de gravité](host/arm-control/README.md) adapté. Ne copiez jamais les décalages d’un autre bras.

Avant de démarrer, soutenez le bras, dégagez le trajet vers les deux poses et écartez les mains.

Ajoutez `--run` uniquement après avoir vérifié l’aperçu et validé le profil pour votre bras. Le mouvement démarre à la position actuelle. **À la fin de la lecture ou après Ctrl+C, les moteurs maintiennent la position.** Ctrl+C ne constitue pas un arrêt d’urgence.

Pour les autres configurations, [replay.example.json](../../../tools/poses/replay.example.json) fournit un exemple générique pour un seul moteur. Consultez les [paramètres de lecture](tools/poses/README.md#replay-poses).

<a id="6-optional-comparison-with-legacy-replay"></a>
## 6. Comparaison facultative avec le mode classique

Utilisez le même enregistrement pour comparer les réglages PID enregistrés dans les moteurs sans compensation de gravité. Ce mode fonctionne avec le micrologiciel d’usine et la version personnalisée v9. Commencez par l’aperçu.

```sh
npm run replay-legacy -- "$POSES" --port "$SERVO_PORT"
```

**Essai de mouvement.** Vérifiez les cibles et dégagez le trajet de retour à la première pose. Laissez le bras sur son support et écartez les mains. Le mode classique coupe brièvement le couple lors de la préparation et utilise les réglages PID enregistrés dans les moteurs.

```sh
npm run replay-legacy -- "$POSES" --port "$SERVO_PORT" --run
```

Le bras prend la première pose, puis la seconde. **Les moteurs restent alimentés et maintiennent la dernière pose.** En mode classique, Ctrl+C tente de couper le couple.

<a id="4-check-communication"></a>
<a id="optional-communication-checks"></a>
## Vérifications facultatives de la communication

Gardez le couple coupé. Réglez `--ids` sur les moteurs connectés.

```sh
npm test
npm run bus-benchmark -- --port "$SERVO_PORT" --ids 1,2,3,4,5,6 --repetitions 100
npm run telemetry -- --port "$SERVO_PORT" --ids 1,2,3,4,5,6 --samples 1000 --interval-ms 20 \
  --output tools/diagnostics/results/first-check
```

`npm test` est hors ligne. Les autres commandes lisent le matériel et impriment les chemins des rapports. Utilisez à chaque fois un nouveau répertoire de sortie de télémétrie ; ajustez `--voltage-min` et `--voltage-max` si votre alimentation est en dehors de la plage 8–16 V par défaut. Inspectez les pannes et les lectures signalées avant le mouvement. Pour les comparaisons factory/custom, suivez le [guide de test du matériel](tools/hw-diff-tests/README.md) : sa suite complète déplace les moteurs et remplace les paramètres enregistrés et les modèles de réinitialisation.

<a id="7-tune-and-view-motion"></a>
<a id="tune-and-view-motion"></a>
## Réglage et visualisation du mouvement

Copiez et modifiez le [plan de réglage](../../../tools/tuning/example.json) et [l'exemple de contrôleur](../../../tools/tuning/controller.example.json) ; définissez le chemin `config` du plan vers votre fichier de contrôleur. Pour la première manche, utilisez de petits mouvements sûrs, `"stage": "baseline"` et `"candidates": []`.

```sh
npm run tune -- inspect PLAN.json
npm run tune -- preflight PLAN.json
npm run tune -- run PLAN.json
```

Seul `run` déplace le matériel. Suivez l'[ordre de réglage](tools/tuning/README.md#tuning-order) : ligne de base → gravité → anticipation de vitesse → P/D et filtrage → intégral si nécessaire → acceleration/ramp temps → mouvement combiné → validation.

Installez la [visionneuse de simulation](tools/simulation/README.md) avec Python 3.12, puis indiquez le chemin du journal d’événements affiché lors de la lecture ou du réglage.

```sh
tools/simulation/.venv/bin/python tools/simulation/viewer.py live EVENTS.ndjson --model so101
tools/simulation/.venv/bin/python tools/simulation/viewer.py play EVENTS.ndjson --model so101
```

Utilisez `--model so102` pour l'autre modèle de bras fourni. Vérifiez la convention reference-pose dans le guide du spectateur. La commande gère automatiquement le lanceur de fenêtre macOS. Le spectateur affiche un mouvement mesuré ; il ne prédit pas les résultats du réglage. Pour le contrôle hand-operated à l'aide d'adaptateurs leader et suiveur séparés, voir [téléopération](tools/teleoperation/README.md).
<!-- /translated-content -->
