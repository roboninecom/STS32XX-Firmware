<!-- translation-navigation -->
[English](../en/QUICKSTART.md) · [Русский](../ru/QUICKSTART.md) · [Español](../es/QUICKSTART.md) · [Français](../fr/QUICKSTART.md) · [Deutsch](../de/QUICKSTART.md) · [Português (Brasil)](../pt-BR/QUICKSTART.md) · [简体中文](../zh-CN/QUICKSTART.md) · [日本語](../ja/QUICKSTART.md) · [हिन्दी](../hi/QUICKSTART.md) · [العربية](QUICKSTART.md)

[الأصل الإنجليزي](../../../QUICKSTART.md)

> ترجمة آلية كاملة لم يراجعها متحدث أصلي بعد. الصور ومقاطع الفيديو مشتركة بين اللغات، وتبقى النصوص داخلها بلغتها الأصلية.
<!-- /translation-navigation -->

<!-- translated-content -->
<a id="quick-start"></a>
# بداية سريعة

<a id="1-install"></a>
<a id="test-an-so-101-or-so-102"></a>
<a id="1-install-and-connect"></a>
## 1. التثبيت والاتصال

لذراعي SO-101 وSO-102، استخدم Node.js 20+ ومحركات بمعرّفات 1–6 وسرعة اتصال 1 ميغابود.

نفّذ الأوامر من المجلد الجذري للمستودع على macOS أو Linux. استبدل `/dev/ttyUSB0` بمسار المحوّل لديك، مثل `/dev/cu.usbmodemYOUR_ADAPTER` على macOS.

```sh
npm ci
export SERVO_PORT=/dev/ttyUSB0
npm run settings -- discover --port "$SERVO_PORT"
```

تأكد من ظهور المعرّفات الستة دون إنذارات قبل المتابعة.

<a id="2-back-up-and-flash"></a>
<a id="back-up-and-flash"></a>
<a id="2-back-up-and-flash-v9"></a>
## 2. النسخ الاحتياطي وتفليش v9

تخطَّ هذه الخطوة إذا كانت المحركات الستة تعمل بالفعل بالبرنامج الثابت المخصص v9.

اتّبع هذا القسم فقط لتثبيت البرنامج الثابت المخصص على محركات STS TTL المزودة بالمتحكّم GD32F130. استخدم المحوّل المحدد أعلاه وPython 3.10+. يستهدف المثال المعرّف 1.

```sh
python3 -m venv tools/flash/.venv
tools/flash/.venv/bin/python -m pip install -r tools/flash/requirements.txt
```

**قد تؤدي كتابة البرمجيات الثابتة إلى إتلاف السيرفو أو محو المعايرة.** ثبّت الآلية واستخدم تغذية كهربائية مستقرة وعطّل العزم وأغلق البرامج الأخرى التي تستخدم المنفذ التسلسلي. يجب قفل الإعدادات ومسح الإنذارات قبل الكتابة. أثناء الكتابة العادية للبرمجيات الثابتة المخصصة، يمكن إبقاء المحركات ذات المعرّفات الفريدة متصلة: اكتب إلى ID واحد في كل مرة، ولا تنفّذ power-cycle لناقل الاتصال. عند الاستعادة، يجب توصيل السيرفو المطلوب استعادته فقط.

```sh
npm run settings -- backup --port "$SERVO_PORT" --id 1
```

قم بتنزيل **البرامج الثابتة المخصصة ZIP** من [v0.1-إصدار المعاينة](https://github.com/roboninecom/STS32XX-Firmware/releases/tag/v0.1-preview) ضمن **الأصول**. قم باستخراج صورة البرنامج الثابت و`release.json` معًا إلى `tools/flash/releases/custom/`. لا تستخدم أرشيفات **كود المصدر** الخاصة بـ GitHub للتفليش.

```sh
tools/flash/.venv/bin/python tools/flash/flash.py inspect \
  --manifest tools/flash/releases/custom/release.json
tools/flash/.venv/bin/python tools/flash/flash.py flash \
  --manifest tools/flash/releases/custom/release.json --port "$SERVO_PORT" --id 1
```

اكتب `FLASH` عند الطلب ولا تفصل الطاقة حتى ينتهي التحقق. لكل معرّف متبقٍ، أنشئ نسخة احتياطية ثم نفّذ التفليش على حدة، وانتظر اكتمال التحقق في كل مرة. إذا فشل التحقق، فراجع [التفليش والاسترداد](tools/flash/README.md).

للعودة إلى البرنامج الثابت الأصلي، فكّ ضغط **ملف ZIP للبرنامج الثابت الأصلي** في مجلد منفصل، ثم اتّبع تعليمات [استعادة إعدادات المصنع](tools/flash/README.md#restore-factory-settings) بعد التفليش. احتفظ بكل صورة برنامج ثابت مع ملف `release.json` الخاص بها.

<a id="3-calibrate-joint-offsets-and-limits"></a>
<a id="calibrate-joint-offsets-and-limits"></a>
## 3. معايرة إزاحات المفاصل وحدودها

تخطَّ هذه الخطوة إذا كانت معايرة الذراع لا تزال صالحة.

إذا لم تُعايَر ذراع SO-101 أو SO-102 بعد، فاختر المحركات الستة كلها.

```sh
npm run settings -- calibrate --port "$SERVO_PORT" --ids 1,2,3,4,5,6 \
  --file tools/settings/calibrations/arm.json
```

للإعدادات الأخرى، غيّر المعرّفات أو احذف `--ids` لاستخدام جميع المحركات المكتشفة (حتى ستة). بالنسبة إلى SO-101 وSO-102، راجع [صور الوضعيات المرجعية المشروحة](tools/settings/README.md#reference-pose-images). يُنفَّذ الأمر على خطوتين.

1. اضبط كل المفاصل المختارة، بما فيها دوران المعصم والقابض، على الوضعية المرجعية للآلية. إذا لم يكن للإعداد الجديد وضعية مرجعية، فاختر وضعية يسهل تكرارها قرب منتصف نطاق حركة كل مفصل. ثبّت الذراع واضغط على **Enter** لحفظ الإزاحات بحيث تقرأ المشفّرات 2048 في هذه الوضعية.
2. حرّك كل مفصل مختار من أحد طرفي نطاق حركته إلى الآخر وتوقّف قليلًا عند كل طرف. راجع القراءات في الجدول المباشر واضغط على **Enter** لحفظ الحدود.

اسند الآلية طوال العملية ولا تضغط على المصدّات الميكانيكية. يظل العزم معطّلًا. يُحدّث الملف تلقائيًا وتُحفظ النسخ الاحتياطية لإعدادات المحركات. إذا فشلت الخطوة الثانية تبقى إزاحات الخطوة الأولى محفوظة. أكمل المعايرة قبل تفعيل الحركة. لا تحلّ نقطة المنتصف المقاسة محلّ الوضعية المرجعية المسجّلة. القيمة 2048 مرجع للمشفّر فقط ولا تحدد زاوية فعلية للمحاكاة أو لتعويض الجاذبية. راجع [اختيار الوضعية المرجعية](tools/settings/README.md#choose-the-reference-pose). أكمل المعايرة قبل تسجيل الوضعيات أو ضبط نموذج تعويض الجاذبية. لا يلزم تكرار المعايرة التي سبق التحقق منها إذا حافظ التفليش على الإعدادات.

<a id="5-record-and-replay-poses"></a>
<a id="4-record-two-nearby-poses"></a>
## 4. سجّل وضعيتين متقاربتين

اسند الذراع قبل الضغط على Enter لتعطيل العزم. اضغط على Enter مرة أخرى لحفظ الوضعية الأولى. حرّك أحد المفاصل قليلًا باليد، ثم ثبّته واضغط على Enter لحفظ الوضعية الثانية. اكتب `done` واضغط على Enter. يظل العزم معطّلًا.

```sh
npm run record-poses -- --port "$SERVO_PORT" --ids 1,2,3,4,5,6
```

اضبط `POSES` على مسار الملف الذي تعرضه أداة التسجيل.

```sh
POSES="tools/poses/recordings/your-file.json"
```

<a id="6-enable-gravity-compensation"></a>
<a id="try-the-v9-arm-profiles"></a>
<a id="5-replay-with-the-v9-profile"></a>
## 5. إعادة التشغيل باستخدام ملف تعريف v9

ثبّت الذراع رأسيًا وأفرغ القابض. اختر ملف تعريف **واحدًا** يناسب طرازك. تفحص المعاينة المحركات الستة دون تحريكها.

**SO-101** (1000 عدّة/ثانية). قد يتذبذب المحرك 1 وقد ينحرف المحرك 2 عن موضعه المستهدف.

```sh
npm run replay -- so101 "$POSES" --port "$SERVO_PORT"
```

**SO-102** (2000 عدّة/ثانية). ما زال ملف التعريف الأسرع هذا بحاجة إلى التحقق على العتاد الفعلي.

```sh
npm run replay -- so102 "$POSES" --port "$SERVO_PORT"
```

يوفّر كلا [ملفّي التعريف](host/arm-control/profiles/README.md) تعويض الجاذبية للمحركات 2–4. يتحقق البرنامج تلقائيًا من معايرة المشفّرات. إذا لم تتطابق، فاستخدم النمط التقليدي أو اضبط [نموذج جاذبية](host/arm-control/README.md) ملائمًا. لا تنسخ إزاحات ذراع أخرى أبدًا.

قبل بدء الحركة، اسند الذراع وأخلِ المسار إلى كلتا الوضعيتين وأبعد يديك.

لا تضف `--run` إلا بعد مراجعة المعاينة والتحقق من ملاءمة ملف التعريف لذراعك. تبدأ الحركة من الموضع الحالي. **تحافظ المحركات على موضعها عند الانتهاء أو الضغط على Ctrl+C.** لا يُعدّ Ctrl+C وسيلة إيقاف طارئ.

للإعدادات المخصصة، يقدّم [replay.example.json](../../../tools/poses/replay.example.json) مثالًا عامًا لمحرك واحد. راجع [إعدادات إعادة التشغيل](tools/poses/README.md#replay-poses).

<a id="6-optional-comparison-with-legacy-replay"></a>
## 6. مقارنة اختيارية مع التشغيل بالنمط التقليدي

استخدم التسجيل نفسه لمقارنة إعدادات PID المحفوظة في المحركات دون تعويض الجاذبية. يعمل هذا النمط مع البرنامج الثابت الأصلي والمخصص v9. ابدأ بالمعاينة.

```sh
npm run replay-legacy -- "$POSES" --port "$SERVO_PORT"
```

**اختبار الحركة.** راجع الأهداف وأخلِ مسار العودة إلى الوضعية الأولى. أبقِ الذراع على مسندها وأبعد يديك. يعطّل التشغيل بالنمط التقليدي العزم لفترة وجيزة أثناء التهيئة ويستخدم إعدادات PID المحفوظة في المحركات.

```sh
npm run replay-legacy -- "$POSES" --port "$SERVO_PORT" --run
```

تنتقل الذراع إلى الوضعية الأولى ثم الثانية. **تبقى المحركات تحت الطاقة وتحافظ على الوضعية الأخيرة.** في النمط التقليدي، يحاول البرنامج تعطيل العزم عند الضغط على Ctrl+C.

<a id="4-check-communication"></a>
<a id="optional-communication-checks"></a>
## فحوص الاتصال الاختيارية

حافظ على عزم الدوران بعيدًا. اضبط `--ids` على المحركات المتصلة.

```sh
npm test
npm run bus-benchmark -- --port "$SERVO_PORT" --ids 1,2,3,4,5,6 --repetitions 100
npm run telemetry -- --port "$SERVO_PORT" --ids 1,2,3,4,5,6 --samples 1000 --interval-ms 20 \
  --output tools/diagnostics/results/first-check
```

`npm test` غير متواجد حالياً. تقوم الأوامر الأخرى بقراءة مسارات الأجهزة وطباعة التقارير. استخدم دليل إخراج القياس عن بعد الجديد في كل مرة؛ اضبط `--voltage-min` و`--voltage-max` إذا كان العرض الخاص بك خارج النطاق الافتراضي 8–16 V. فحص الفشل والقراءات التي تم وضع علامة عليها قبل الحركة. لإجراء مقارنات factory/custom، اتبع [دليل اختبار الأجهزة](tools/hw-diff-tests/README.md): تعمل مجموعته الكاملة على تحريك المحركات واستبدال الإعدادات المحفوظة وإعادة تعيين القوالب.

<a id="7-tune-and-view-motion"></a>
<a id="tune-and-view-motion"></a>
## ضبط الحركة وعرضها

انسخ وحرر [خطة الضبط](../../../tools/tuning/example.json) و[مثال وحدة التحكم](../../../tools/tuning/controller.example.json)؛ قم بتعيين مسار الخطة `config` إلى ملف وحدة التحكم الخاصة بك. في الجولة الأولى، استخدم حركات آمنة صغيرة، `"stage": "baseline"` و`"candidates": []`.

```sh
npm run tune -- inspect PLAN.json
npm run tune -- preflight PLAN.json
npm run tune -- run PLAN.json
```

فقط `run` يحرك الأجهزة. اتبع [ترتيب الضبط](tools/tuning/README.md#tuning-order): خط الأساس → الجاذبية → سرعة التغذية للأمام → P/D والتصفية → التكامل إذا لزم الأمر → acceleration/ramp الوقت → الحركة المشتركة → التحقق من الصحة.

ثبّت [عارض المحاكاة](tools/simulation/README.md) باستخدام Python 3.12، ثم استخدم مسار سجل الأحداث الذي تعرضه أداة إعادة التشغيل أو الضبط.

```sh
tools/simulation/.venv/bin/python tools/simulation/viewer.py live EVENTS.ndjson --model so101
tools/simulation/.venv/bin/python tools/simulation/viewer.py play EVENTS.ndjson --model so101
```

استخدم `--model so102` لنموذج الذراع المجمع الآخر. تحقق من اتفاقية reference-pose في دليل المشاهد. يتعامل الأمر مع مشغل نافذة macOS تلقائيًا. يعرض العارض الحركة المقاسة. ولا يتنبأ بنتائج الضبط. للحصول على التحكم hand-operated باستخدام محولات منفصلة للقائد والتابع، راجع [التشغيل عن بعد](tools/teleoperation/README.md).
<!-- /translated-content -->
