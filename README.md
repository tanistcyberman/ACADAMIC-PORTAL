### Academic Portal

Web portal for **እንጦጦ መንበረ ንግሥት ቁስቋም ማርያም ቤ/ክ - የተከታታይ ትምህርት ክትትል ክፍል** to manage student records, grades, course materials, exam schedules, and inquiries for Grades 4–10.

### Tech Stack

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, PWA manifest (`frontend/public/manifest.json`), Amharic/English localization
- **Backend:** NestJS, Node.js, TypeScript (domain, application, infrastructure, and presentation layers)
- **Database:** PostgreSQL on Supabase (`public` schema with UTF-8 encoding)
- **Notifications:** Firebase Cloud Messaging (FCM)
- **Hosting:** Frontend on Vercel, Backend API on Render, Database on Supabase

### Project Structure

```text
├── frontend/   # React + Vite web client and PWA assets.
└── backend/    # NestJS ,  REST API and PostgreSQL database layer.