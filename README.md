# Resoenance Core Platform

A full-stack Next.js application built to manage the Resoenance technical festival (Engineering Day 2026). This repository contains the frontend client, backend API routes, and database schema necessary for team registration, role-based access control, real-time event scoring, and automated participant syncing.

## ✦ System Architecture

- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Authentication**: NextAuth.js (Credentials Provider with `bcryptjs`)
- **File Storage**: UploadThing (used for transaction screenshots)
- **Rate Limiting**: Upstash Redis
- **Data Syncing**: Google Sheets API (via Google Cloud Service Account)
- **Styling**: Tailwind CSS + shadcn/ui + custom CSS modules
- **Animations**: Lenis (Smooth Scroll) + native CSS animations
- **Exporting**: `jspdf` and `jspdf-autotable` for formatted PDFs, vanilla JS for CSVs

## ✦ Project Structure

- `app/` - Next.js App Router root.
  - `admin/` - Protected routes for `ADMIN` role. Manages judges, teams, overall event oversight, and data exports.
  - `judge/` - Protected routes for `JUDGE` role. Contains the event scoring terminal and dynamic evaluation forms.
  - `register/` - Public-facing multi-step registration flow.
  - `api/` - Next.js API routes (NextAuth, UploadThing webhooks/core).
- `components/` - Reusable React components (UI elements, `GlobalThemeToggle`, `Magnetic`).
- `lib/` - Core utilities, including the Prisma client singleton (`db.ts`), NextAuth configuration (`auth.ts`), Google Sheets sync logic (`sheets.ts`), and admin export scripts (`exportUtils.ts`).
- `prisma/` - Database schema (`schema.prisma`) and seed scripts.

## ✦ Core Data Models

The system relies on a relational PostgreSQL schema defined in `prisma/schema.prisma`.

- **`Event`**: The core entity. Contains metadata (code, min/max team size) and relations to assigned judges, registered teams, and specific scoring criteria.
- **`Team` & `Participant`**: A one-to-many relationship. Teams map to a specific `Event`. Includes transaction IDs and payment proof URIs from UploadThing.
- **`User`**: Authentication entity. Includes a `Role` enum (`ADMIN` | `JUDGE`). 
- **`JudgeAssignment`**: Junction table authorizing a specific `User` (Judge) to score a specific `Event`.
- **`ScoreCriterion` & `Score`**: `ScoreCriterion` defines the metrics (e.g., "Innovation", max 10 points) for an `Event`. `Score` records the granular point allocation from a `User` (Judge) to a `Team` for a specific `ScoreCriterion`. Unique constraints block duplicate votes.
- **`AuditLog`**: Tracks all administrative actions (e.g., deleting teams, assigning judges) for full accountability.

## ✦ Key Features & Integrations

### 1. Live Google Sheets Integration
Participant data is seamlessly mirrored to a Google Spreadsheet in real-time. A dedicated `lib/sheets.ts` helper leverages a Google Cloud Service Account to push (background-sync) fresh participant data instantly upon new registrations or admin modifications without slowing down the user experience.

### 2. Rate Limiting & Security Defenses
To prevent spam and brute-force attacks, public endpoints (like `/register` and authentication routes) are protected using **Upstash Redis** sliding window rate limiters. Passwords are securely hashed with `bcryptjs`.

### 3. File Upload Pipeline
**UploadThing** handles multipart form data for payment screenshots during team registration.
- Core config resides in `app/api/uploadthing/core.ts`.
- The endpoint restricts uploads to standard image types and enforces file size limits.
- On successful upload, the URL is persisted to the database.

### 4. Admin Data Exports (PDF & CSV)
The admin dashboard features robust export tools allowing organizers to instantly download Final Leaderboards and detailed Participant Data as raw `.csv` files or highly formatted, table-structured `.pdf` documents via `jspdf`.

## ✦ Development Setup

### 1. Prerequisites
- Node.js (v20+)
- PostgreSQL Database instance
- Upstash Redis Database
- Google Cloud Service Account (for Sheets API)

### 2. Environment Variables
Create a `.env` file at the repository root:

```env
# PostgreSQL connection string
DATABASE_URL="postgresql://username:password@localhost:5432/resoenance"

# NextAuth Configuration
NEXTAUTH_SECRET="generate-a-secure-random-string"
NEXTAUTH_URL="http://localhost:3000"

# UploadThing API Keys
UPLOADTHING_SECRET="your-uploadthing-secret"
UPLOADTHING_APP_ID="your-uploadthing-app-id"

# Upstash Redis (Rate Limiting)
UPSTASH_REDIS_REST_URL="your-upstash-url"
UPSTASH_REDIS_REST_TOKEN="your-upstash-token"

# Google Sheets API (Bot Sync)
GOOGLE_SERVICE_ACCOUNT_EMAIL="your-bot-email@...iam.gserviceaccount.com"
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
GOOGLE_SHEET_ID="your-spreadsheet-id"
```

### 3. Database Initialization

Generate the Prisma client and push the schema to the database:
```bash
npx prisma generate
npx prisma db push
```

### 4. Running the Dev Server

Install dependencies (using `pnpm`) and start the local development server:
```bash
pnpm install
pnpm dev
```

The application will be available at `http://localhost:3000`.

## ✦ Build & Deployment

The project is optimized for deployment on Vercel. During the build step, Prisma Client generation is executed automatically.

```bash
pnpm build
pnpm start
```
