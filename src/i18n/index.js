import { getLanguage } from "@/utils/language";
import ar from "./ar";

/**
 * ترجمة النصوص: المفتاح هو النص الإنجليزي نفسه، والعربي في ar.js.
 * لو الترجمة ناقصة بيظهر الإنجليزي. المتغيرات تتكتب كده: tr("Hello {name}", { name })
 * نادِ tr وقت الرسم (جوه المكون أو الدالة)، مش في ثابت على مستوى الملف.
 */
export function tr(text, vars) {
  const out = getLanguage() === "ar" ? (ar[text] ?? text) : text;
  return vars ? out.replace(/\{(\w+)\}/g, (match, key) => vars[key] ?? match) : out;
}

// للتواريخ: أسماء الشهور بالعربي مع أرقام إنجليزية زي باقي الواجهة
export const locale = (english = "en-GB") => (getLanguage() === "ar" ? "ar-EG-u-nu-latn" : english);
