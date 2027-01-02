# حالة النسخ البديلة (Failover)

| المكان | الحالة | آخر بناء |
|---|---|---|
| GitHub Pages (الأساسي) — https://ilaaltalathum.github.io/aqar-wazaef/ | شغال | يتحدّث مع كل دفعة |
| **Render (failover الرسمي)** — https://aqar-wazaef.onrender.com | **شغال** | ماشي مع الأساسي (نفس البيلد) |
| **mirror جيت هب** — https://ilaaltalathum.github.io/aqar-wazaef-mirror/ | **شغال · تأخير ساعة** | `sync-from-source` كل ساعة (`0 * * * *`) |
| Codeberg — https://ilaaltalathum.codeberg.page/aqar-wazaef/ | **موقوفة** | آخر بناء ٢٣ ديسمبر ٢٠٢٦ · Codeberg قافل الـpull mirrors، والتحديث محتاج دفع من مالك الحساب |
| Netlify — https://aqar-wazaef.netlify.app/ | **موقوفة** | آخر بناء ٢٨ ديسمبر ٢٠٢٦ · الدخول عليه reCAPTCHA، ومش بنكمّله |

## القاعدة (قرار الأب، ٢ يناير ٢٠٢٧ ١١:٢٩ ص)

Render هو الـfailover الرسمي، وميرور جيت هب نسخة تانية بتأخير ساعة. Codeberg وNetlify **موقوفين** لحد ما يتصلّحوا من عند صاحب الحساب — وأي ذكر ليهم في تقرير أو صفحة حالة يتكتب «موقوفة» مش «نسخة بديلة».

آخر تحديث لهذا الملف: ٢ يناير ٢٠٢٧ · بعد دفع بيلد `2027-01-02-1115-27c785`.
