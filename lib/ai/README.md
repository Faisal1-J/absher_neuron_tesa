# AI Models Integration

هذا المجلد يحتوي على ملفات AI الأصلية من مشروع `absher_neuron`.

## الملفات المنسوخة

✅ **تم نسخها:**
- `python/predict.py` - ملف Python الرئيسي للتحليل
- `data/typing_data.csv` - بيانات الكتابة
- `data/device_data.csv` - بيانات الأجهزة

❌ **يجب نسخها يدوياً:**
- `models/typing_model.pkl` (1005KB) - نموذج الكتابة
- `models/device_model.pkl` (349KB) - نموذج الجهاز

## كيفية نسخ ملفات .pkl

1. افتح File Explorer
2. اذهب إلى: `C:\Users\96659\Downloads\absher_neuron\models`
3. انسخ الملفين:
   - `typing_model.pkl`
   - `device_model.pkl`
4. الصقهم في: `lib\ai\models\`

## استخدام الملفات

الملفات موجودة الآن في:
- `lib/ai/python/predict.py` - كود Python
- `lib/ai/data/` - ملفات CSV
- `lib/ai/models/` - ملفات .pkl (يجب نسخها يدوياً)

**ملاحظة:** Next.js لا يمكنه تشغيل Python مباشرة. يجب استخدام:
- API route يستدعي Python script
- أو استخدام النسخة TypeScript الموجودة في `analyzeBehavior.ts`


هذا المجلد يحتوي على ملفات AI الأصلية من مشروع `absher_neuron`.

## الملفات المنسوخة

✅ **تم نسخها:**
- `python/predict.py` - ملف Python الرئيسي للتحليل
- `data/typing_data.csv` - بيانات الكتابة
- `data/device_data.csv` - بيانات الأجهزة

❌ **يجب نسخها يدوياً:**
- `models/typing_model.pkl` (1005KB) - نموذج الكتابة
- `models/device_model.pkl` (349KB) - نموذج الجهاز

## كيفية نسخ ملفات .pkl

1. افتح File Explorer
2. اذهب إلى: `C:\Users\96659\Downloads\absher_neuron\models`
3. انسخ الملفين:
   - `typing_model.pkl`
   - `device_model.pkl`
4. الصقهم في: `lib\ai\models\`

## استخدام الملفات

الملفات موجودة الآن في:
- `lib/ai/python/predict.py` - كود Python
- `lib/ai/data/` - ملفات CSV
- `lib/ai/models/` - ملفات .pkl (يجب نسخها يدوياً)

**ملاحظة:** Next.js لا يمكنه تشغيل Python مباشرة. يجب استخدام:
- API route يستدعي Python script
- أو استخدام النسخة TypeScript الموجودة في `analyzeBehavior.ts`

