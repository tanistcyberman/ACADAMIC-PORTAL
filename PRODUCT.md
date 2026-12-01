# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Sunday School Students (Grades 4–10)**: Youth attending church school education at Me'rafe Hiwot Sunday School. They use mobile and desktop browsers to track their semester timeline, download course materials (PDF/DOCX), review their Mid (40%) and Final (60%) exam results, view academic report cards, and file grade inquiries or complaints.
- **Instructors / Teachers (መምህራን)**: Assigned church school educators teaching specific subjects across Grades 4–10 (4 standardized courses per grade level). They upload course readings, enter mid-term and final examination marks via the digital gradebook grid, verify calculations, and address student inquiries.
- **Academic Administrators / Department Officers (የተከታታይ ትምህርት ክትትል ክፍል)**: Continuous Education Monitoring Department leadership responsible for the overarching academic calendar across Grades 4–10, bulk importing student registries (via UTF-8 CSV), configuring master examination schedules, generating official transcripts/PDF/Excel/CSV exports, and executing annual grade promotions (advancing students with >= 50% score and graduating 10th graders).

## Product Purpose

- Provide a dedicated, digitized educational monitoring and examination evaluation system for Me'rafe Hiwot Sunday School (Grades 4–10).
- Eliminate manual paper-based grading delays, exam scheduling bottlenecks, and student grade reporting friction.
- Strictly fulfill the Continuous Education Monitoring Department mandate without encroaching on Member Administration duties (explicitly: no NFC attendance cards, no church membership tracking, no bulk SMS broadcast).
- Success means seamless curriculum material delivery, transparent real-time grading, automated grade advancement, and reliable Ge'ez/Amharic official grade transcripts.

## Positioning

Purpose-built for Ethiopian Orthodox Tewahedo Sunday School curriculum monitoring (Grades 4–10) with native Amharic (`am-ET`) Ge'ez typography and church cultural aesthetics, while maintaining strict Hexagonal Architecture and robust enterprise data persistence. Unlike general Western LMS platforms or generic church management systems, it directly embodies Ethiopian academic grading structures (40% Mid / 60% Final, 50% pass threshold, 4 modular courses per tier, Ge'ez date representations).

## Operating Context

- Church school semester calendars structured around Course Start, Mid Examination, and Final Examination milestones.
- Mobile-first access for students (PWA responsive on smartphones over cellular networks with varying bandwidth).
- Desktop-oriented data entry for administrators and teachers during intensive grading and registration periods.
- Export rituals: Generating printable PDF report cards, Excel grade sheets with UTF-8 BOM encoding for Windows Microsoft Excel compatibility, and completion certificates for graduating classes.

## Capabilities and Constraints

- **Capabilities**:
  - Master Schedule management for Grades 4 through 10 (4 standardized courses per grade level, 28 total courses).
  - Real-time digital gradebook calculating 0–40 Mid + 0–60 Final = 0–100 Total and automatic Pass/Fail determination (pass >= 50%).
  - Automated batch student promotion advancing eligible students to the next grade tier and graduating Grade 10 students.
  - Drag-and-drop UTF-8 CSV student roster bulk import and administrative student management panel.
  - One-click file export to PDF, Excel (.xlsx), and UTF-8 CSV.
  - Course material repository supporting PDF and DOCX uploads with 10MB limits.
  - In-app student score complaint submission and resolution channel.
  - Official student certificate generation modal.
- **Constraints**:
  - Strict department boundary: No NFC attendance, no member administration tracking, no SMS integrations.
  - Strict Hexagonal Architecture separation on backend (Domain -> Application -> Infrastructure -> Presentation).
  - Zero in-memory fallback stores or mock bypasses; all operational data must strictly persist to PostgreSQL.
  - Strict UTF-8 BOM encoding for all Amharic data exports to prevent Ge'ez character distortion in legacy spreadsheet software.

## Brand Commitments

- **Institutional Identity**: ምዕራፈ ሕይወት/ሰ/ት/ቤት (Me'rafe Hiwot Sunday School) — የተከታታይ ትምህርት ክትትል ክፍል (Continuous Education Monitoring Department).
- **Motto**: "ትውልድን በዕውቀትና በሥነ-ምግባር ማነፅ" ("Building a generation in wisdom and ethics").
- **Visual Identity**: Ethiopian Orthodox church architectural motifs, deep Navy (`#0f172a`), liturgical Gold (`#d4af37`), and clean Slate (`#f8fafc`).
- **Typography**: Google Fonts `Noto Sans Ethiopic` applied universally for crisp, authentic Ge'ez letterforms across all views and print styles.
- **Language**: አማርኛ (`am-ET`) as the primary default interface language, with full English (`en`) bilingual support.

## Evidence on Hand

- Official brand visual assets: `footer.svg`, `footer-centered.svg`, `footer-monochrome.svg`, `potrace_gold.svg`.
- Core course syllabus and schedule definition: 28 standardized courses mapped across Grades 4–10 in `backend/src/infrastructure/database/postgres/seed.ts`.
- Working localized translation bundles: `frontend/src/i18n/locales/am.json` and `frontend/src/i18n/locales/en.json`.
- Schema definition: `backend/src/infrastructure/database/postgres/schema.sql`.
- Sample UTF-8 student import roster: `sample_students.csv`.

## Product Principles

- **Fidelity to Department Mandate**: Focus purely on academic monitoring, materials, examinations, and promotions; resist feature creep into general parish administration.
- **Ge'ez First, Compromise Never**: Amharic is not an afterthought or translation layer; the typography, terminology, and character encodings are first-class citizens throughout the stack.
- **Zero-Friction Academic Operations**: Enable teachers and admins to execute critical grade entry and bulk imports swiftly without technical friction or data loss.
- **Absolute Persistence Integrity**: Strict transactional integrity with no ephemeral mock fallbacks; students' academic records, grades, and promotions reflect durable database truth.

## Accessibility & Inclusion

- Fully bilingual (Amharic & English) with seamless instant language switching.
- High contrast color schemes compliant with standard legibility requirements, supporting both dark mode (`#0b101e`) and light mode (`#f8fafc`).
- Responsive layout optimized for mobile screens (touch targets >= 44px, horizontal scroll elimination) to ensure accessibility on diverse mobile devices used by students.
