# Resoenance Core Platform

A full-stack Next.js application built to manage the Resoenance technical festival. This repository contains the frontend client, backend API routes, and database schema necessary for team registration, role-based access control, and real-time event scoring.

## ✦ System Architecture

- **Framework**: Next.js 14+ (App Router)
- **Language**: TypeScript
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Authentication**: NextAuth.js (Credentials Provider with `bcryptjs`)
- **File Storage**: UploadThing (used for transaction screenshots)
- **Styling**: Tailwind CSS + shadcn/ui + custom CSS modules
- **Animations**: Lenis (Smooth Scroll) + native CSS animations

## ✦ Project Structure

- `app/` - Next.js App Router root.
  - `admin/` - Protected routes for `ADMIN` role. Manages judges, teams, and overall event oversight.
  - `judge/` - Protected routes for `JUDGE` role. Contains the event scoring terminal and dynamic evaluation forms.
  - `register/` - Public-facing multi-step registration flow.
  - `api/` - Next.js API routes (NextAuth, UploadThing webhooks/core).
- `components/` - Reusable React components (UI elements, `GlobalThemeToggle`, `Magnetic`).
- `lib/` - Core utilities, including the Prisma client singleton (`db.ts`), NextAuth configuration (`auth.ts`), and export utilities.
- `prisma/` - Database schema (`schema.prisma`) and seed scripts.

## ✦ Core Data Models

The system relies on a relational PostgreSQL schema defined in `prisma/schema.prisma`.

- **`Event`**: The core entity. Contains metadata (code, min/max team size) and relations to assigned judges, registered teams, and specific scoring criteria.
- **`Team` & `Participant`**: A one-to-many relationship. Teams map to a specific `Event`. Includes transaction IDs and payment proof URIs from UploadThing.
- **`User`**: Authentication entity. Includes a `Role` enum (`ADMIN` | `JUDGE`). 
- **`JudgeAssignment`**: Junction table authorizing a specific `User` (Judge) to score a specific `Event`.
- **`ScoreCriterion` & `Score`**: `ScoreCriterion` defines the metrics (e.g., "Innovation", max 10 points) for an `Event`. `Score` records the granular point allocation from a `User` (Judge) to a `Team` for a specific `ScoreCriterion`. Unique constraints block duplicate votes (`judgeId_teamId_criterionId`).

## ✦ Authentication & Authorization

Authentication is handled via **NextAuth.js** utilizing a credentials-based flow. 
- Passwords are hashed via `bcryptjs`.
- Session data is augmented to include the user's `id` and `role`.
- Route protection is enforced server-side within the App Router (e.g., checking `session.user.role === 'ADMIN'` before rendering layout/page components).

## ✦ File Upload Pipeline

**UploadThing** handles multipart form data for payment screenshots during team registration.
- Core config resides in `app/api/uploadthing/core.ts`.
- The `imageUploader` endpoint restricts uploads to standard image types and enforces file size limits.
- On successful upload, the URL is persisted to the `Team.paymentScreenshot` field.

## ✦ Development Setup

### 1. Prerequisites
- Node.js (v18+)
- PostgreSQL Database instance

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
```

### 3. Database Initialization

Generate the Prisma client and push the schema to the database:
```bash
npx prisma generate
npx prisma db push
```

*(Optional)* Seed the database with initial admin credentials and test events:
```bash
npm run db:seed # Assuming a seed script is configured in package.json
```

### 4. Running the Dev Server

Install dependencies and start the local Next.js development server:
```bash
npm install
npm run dev
```

The application will be available at `http://localhost:3000`.

## ✦ Build & Deployment

The project is optimized for deployment on Vercel or any Node.js compatible hosting environment.
During the build step, Prisma Client generation is executed automatically.

```bash
npm run build
npm run start
```
