# قَبَس بروح البحرين

## المعاينة البانورامية

تُعرض ثلاثة مشاهد ممتدة إلى حواف بطاقات الترحيب. تحافظ المعاينة على ملفات الشخصيات والنصوص وأبعاد البطاقات، وتضبط مواضع اقتصاص المشهد حسب مساحة البطاقة. التدرج البترولي منفصل عن الصورة ويتركز خلف النص. بقيت خلفية شاشة اختيار المسار كما كانت.

| المسار | الصورة | مراجعة المعلم |
| --- | --- | --- |
| الطالب | `pearling-panorama.webp` | مشهد مستلهم من ساحل بو ماهر وسفن الغوص على اللؤلؤ. [هيئة البحرين للثقافة والآثار](https://culture.gov.bh/en/authority/infra_projects/Name%2C14932%2Cen.php) · [مسار اللؤلؤ](https://pearlingpath.bh/en/the-pearling-path-in-detail/) |
| المعلم | `manama-panorama.webp` | معلم المنامة ببرجيه الشراعيين والجسور الثلاثة وتوربيناتها. تفاصيل الواجهة البحرية المحيطة معالجة فنية. [مركز البحرين التجاري العالمي](https://www.bahrainwtc.com/the-bwtc/architecture/) |
| ولي الأمر | `muharraq-panorama.webp` | زقاق مستلهم من بيوت المحرّق المبنية بالحجر المرجاني وأبراجها الهوائية. المشهد تركيب فني من هذه السمات. [هيئة البحرين للسياحة والمعارض](https://www.bahrain.com/en/muharraqs-architectural-marvels-a-walking-tour) |

يقارن `tests/browser-bahrain-welcome.cjs` عرض البطاقات على خمسة مقاسات في الوضعين النهاري والليلي. يمكن تمرير معرّف المعاينة السابقة عبر `QABAS_WELCOME_BASE` لمقارنة التكوينين داخل الصفحة نفسها.

## المعاينة الأولى

تضم هذه المعاينة المرحلة الأولى من الإثراء البصري في فرع `feature/bahrain-visual-enrichment`. المرجع المستقر هو `v2026.12.12-stable` عند الالتزام `c36b36120b4b16202b91f3651d755ffaac1da359`.

تُضبط خلفيات الصفحات الأربع في `qabas-bahrain-welcome.css`. للمقارنة، أضف `?bahrain=off` قبل جزء الرابط الذي يبدأ بـ `#` لاستعمال الخلفية السابقة في المعاينة نفسها. تُعرض الصور كطبقات زخرفية خلف البطاقات الحالية، وتُخفى في الطباعة.

| الموضع | الأصل | المرجع |
| --- | --- | --- |
| ترحيب الطالب والخلفية الخفيفة لواجهة اختيار المسار | `assets/visual-v2/welcome/pearling-coast.webp` | استلهام بصري لساحل اللؤلؤ يتضمن سفينة خشبية ونخيلًا. [مسار اللؤلؤ لدى اليونسكو](https://whc.unesco.org/en/list/1364) |
| ترحيب المعلم | `assets/visual-v2/welcome/manama-innovation.webp` | راجعنا هيئة البرجين الشراعيين والجسور والتوربينات الثلاثة. أفق المدينة في الصورة تركيب فني. [المرجع المعماري لمركز البحرين التجاري العالمي](https://www.bahrainwtc.com/the-bwtc/architecture/) |
| ترحيب ولي الأمر | `assets/visual-v2/welcome/muharraq-lane.webp` | زقاق مستلهم من البيوت التقليدية والأزقة الضيقة والأبراج الهوائية في المحرّق. [عمارة المحرّق لدى هيئة السياحة](https://www.bahrain.com/en/muharraqs-architectural-marvels-a-walking-tour) |

الخلفيات الأصلية وملفات الشخصيات في مكانها، والأصول الثلاثة الجديدة رسومات مولّدة خصيصًا للمعاينة بأداة ImageGen المدمجة. حُوّلت إلى WebP، واستُخدمت المراجع لمراجعة السمات المعمارية.

شغّل `node tests/browser-bahrain-welcome.cjs` لفحص الواجهات الأربع في الوضعين النهاري والليلي، على عروض ٣٩٠ و٨٢٠ و١٣٦٦ بكسل. يقارن الفحص أبعاد العناصر المحمية ومواضعها وخطوطها وصورها عند تعطيل الخلفيات وتفعيلها، ويتحقق من التخزين المؤقت للأصول.

## أوامر توليد الأصول

### student

Create an original wide 3D-rendered background illustration for an educational platform banner set along Bahrain’s pearling coast. High quality stylized 3D miniature diorama with satin/clay surfaces, subtle ambient occlusion, late afternoon light. Muted petrol teal and deep blue-green sea, sand limestone, restrained faint antique gold highlights. On the left half put one small realistic Bahraini traditional wooden pearling dhow in profile with a single triangular lateen sail, in calm Gulf water, beside a very low sandy shore with two date palms. A far low anonymous skyline can softly recede. Keep dhow and tops of palms fully contained within central-left half and vertically near the middle of the canvas, with generous margin above and below; rightmost half very quiet almost solid petrol dusk gradient. Left lower foreground has calm water reflections, not oversized objects. This is a background layer, no people, mascot, text, logos, flag, panels or interface. Landscape.

### teacher

Original high-quality stylized 3D architectural banner background for a Bahraini education and innovation platform. Landscape 3D miniature architectural model with clean satin surfaces, petrol-teal dusk, restrained ivory and antique gold reflections, modern Manama waterfront. In the left-middle, clearly render the actual Bahrain World Trade Center with precisely two mirrored tall sail-like silver-blue towers, outward curved outer sides, tapering to pointed tops, connected across the central gap by exactly three clearly spaced horizontal skybridges, each bridge with exactly one low-contrast three-bladed wind turbine at its center. No bridges or turbines beyond those three. Keep twin towers and bases fully visible near the middle band with generous sky margin above, waterfront and a few anonymous low buildings around, subtle reflective linear architectural lines suggesting innovation. Right half quiet deep dark petrol sky with gentle gradient for UI copy. No people, mascot, flags, text, logos, UI or anything copied from an existing image.

### parent

Original landscape 3D-rendered educational platform background set in a traditional Muharraq residential lane, Bahrain, inspired by residential architecture of the Pearl Path, no portrayal of a named building. Stylized high quality tactile 3D miniature scene, soft rounded plaster, low-rise flat-roofed sand and cream coral-stone houses, one restrained square traditional wind tower, a carved dark wooden doorway and recessed shaded openings, narrow walking lane, small date palm, gentle gold domestic light, petrol green depth in shadows. No domes or skyscrapers, no people, mascot, text, logo, flags or UI. Concentrate warm entrance and architectural silhouette on left-middle, within a generous vertically safe zone, leave right half quiet dark petrol and muted, no bright white. Sophisticated calm educational banner with shallow visual complexity, consistent Gulf context.
