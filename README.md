# Sajilo Milan — Premium Nepali Matrimonial Platform

**Tagline:** *"Find Your Perfect Life Partner."*  
A production-ready, culturally authentic, bilingual (**English / नेपाली**) Nepali matrimonial platform built with **Next.js App Router**, **React**, **TypeScript**, **Tailwind CSS**, and **PostgreSQL**.

## Key Features

- **Cultural Design System & Bilingual UI**: Deep Maroon (`#702C3B`), Royal Red (`#9B3038`), Antique Gold (`#C5A15A`), Ivory Cream (`#FAF6ED`), Playfair Display + Inter + Noto Sans Devanagari typography, subtle Dhaka & Kalash motifs, and persistent EN/NE language switching.
- **14 Public Website Pages**: Homepage (`/`), About Us (`/about`), How It Works (`/how-it-works`), Search Profiles (`/search`), Profile Details (`/profiles/[id]`), Membership Plans (`/membership`), Success Stories (`/success-stories`), Contact Us (`/contact`), FAQs (`/faqs`), Login (`/login`), Multi-Step Registration (`/register`), Forgot Password (`/forgot-password`), Privacy Policy (`/privacy-policy`), Terms & Conditions (`/terms`).
- **Authentication & Verification**: Salted `scrypt` password hashing, HMAC-signed `HttpOnly` sessions, Mobile OTP verification, Email verification, Password Recovery, Self & Family registration, and "Save & Continue Later" draft persistence.
- **Member Dashboard (`/dashboard/*`)**: Overview widgets, My Profile & Private ID Verification upload, Edit Profile, Discover Matches (Relevant, Recently Joined, Verified, New Recommendations), Shortlisted, Interests Received/Sent, Who Viewed Me, Consented Messaging (with automatic contact leak masking), Notifications, Membership, and Privacy/Safety Settings.
- **NPR Membership & Server-Verified Payments**: Configurable `FREE`, `PREMIUM`, `ELITE` plans in NPR with eSewa HMAC-SHA256 verification, Khalti lookup verification, Bank Transfer receipt verification, and signed webhook endpoint.
- **Admin Operations Portal (`/admin/*`)**: Role-based access control (`super_admin`, `moderator`, `support`), Overview KPIs, User Management, Private ID Verification Queue, Moderation & Support Inquiries, Payment & Plan Pricing Management, Content Management (CMS), Analytics, Broadcast Notifications, Admin Role Management, Platform Settings, and Audit Logs.
- **PostgreSQL Architecture**: 29 relational tables in [db/migrations/001_initial_schema.sql](db/migrations/001_initial_schema.sql) plus Supabase RLS policies in [supabase/migrations/001_rls_policies.sql](supabase/migrations/001_rls_policies.sql). Runs zero-config locally with embedded PostgreSQL (`@electric-sql/pglite`) or connects to external PostgreSQL/Supabase via `DATABASE_URL`.

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env` (leave `DATABASE_URL` empty for embedded local PostgreSQL, or provide your PostgreSQL / Supabase URI).
3. Run development server (migrations & realistic demo seeding run automatically on first boot, or run `npm run db:seed`):
   ```bash
   npm run dev
   ```
4. Build & start production server:
   ```bash
   npm run build
   npm start
   ```

## Demo Credentials

- **Member (Bride)**: `aashika@example.com` / `Member@1234`
- **Member (Elite Groom)**: `aarav@example.com` / `Member@1234`
- **Super Admin**: `admin@sajilomilan.com.np` / `Admin@1234`
- **Moderator**: `moderator@sajilomilan.com.np` / `Mod@1234`
- **Support**: `support@sajilomilan.com.np` / `Support@1234`
