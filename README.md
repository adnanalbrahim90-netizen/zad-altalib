# زاد الطالب

منصة تعليمية عربية لطلاب دولة الكويت: مكتبة مذكرات وملخصات واختبارات سابقة وبنوك أسئلة، واختبارات تفاعلية لكل مادة من الصف السادس حتى الثاني عشر (علمي وأدبي).

- 200 ملف كامل المحتوى، قابل للمعاينة والتحميل بصيغة PDF والمشاركة عبر واتساب
- 67 اختبارًا تفاعليًا، 30 سؤالًا لكل اختبار مع شرح كل إجابة
- وضع ليلي، مفضلة، تصميم متجاوب للهاتف والآيباد

## Tech

Next.js 15 (App Router, static export) · TypeScript · Tailwind CSS · Framer Motion · Lucide · html2pdf.js

```
npm install
npm run dev      # http://localhost:3000
npm run build    # static site in out/
npm run gen      # regenerate src/data/reviews.ts and public/notes/*.json
```

Questions live in `src/data/questions/` (correct option written first, shuffled at build).
Calculation questions in `generated.ts` are computed from templates.
Deployed to GitHub Pages by `.github/workflows/pages.yml`.
