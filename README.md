# Resoenance — School of Engineering Fest

A highly interactive, sci-fi and space-themed web application built for **Resoenance**, the School of Engineering's premier technical festival. This platform manages the entire lifecycle of the event, from participant registration to live judging and real-time leaderboards.

## ✦ Features & Workflows

### 1. Immersive Landing Experience
- **Sci-Fi Aesthetic**: A dark-mode-first, space-themed design featuring starfields, orbital navigation rings, scanlines, and boot-up sequences.
- **Smooth Scrolling**: Powered by Lenis for buttery-smooth parallax effects and scroll choreography.
- **Dynamic Theming**: Global dark/light theme toggle, seamlessly integrated across all pages with persistence.

### 2. Participant Registration System
- **Event Selection**: Users can browse through various events (e.g., Business Battle, KartKraft, Event Horizon) and view their rules, eligibility, and schedules.
- **Team Registration**: Dynamic multi-step registration forms for teams.
- **Payment Verification**: Integrated with **UploadThing** to securely upload and store payment screenshots.

### 3. Administrator Dashboard
- **Role-Based Access**: Secured via NextAuth, allowing only users with the `ADMIN` role to access the core system.
- **Judge Management**: Admins can onboard judges, create accounts, and assign them to specific events.
- **Team Management**: Admins can view all registered teams, verify their payment screenshots, and manage event rosters.

### 4. Real-time Judging Terminal
- **Judge Portal**: A dedicated, terminal-themed dashboard for judges to view their assigned events.
- **Dynamic Scoring**: Evaluation is based on event-specific dynamic criteria (e.g., Innovation, Presentation) defined in the database.
- **Score Aggregation**: Cumulative scoring system that aggregates scores from multiple judges in real-time.
- **Live Standings**: A real-time leaderboard showing team rankings based on cumulative scores.
- **Data Export**: Ability to export the final leaderboards and scoring data (supports CSV/PDF export).

---

## ✦ Technology Stack

- **Framework**: [Next.js 14+ (App Router)](https://nextjs.org/)
- **Database**: PostgreSQL (managed via [Prisma ORM](https://www.prisma.io/))
- **Authentication**: [NextAuth.js](https://next-auth.js.org/) (Credentials provider with bcryptjs)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) with custom animations and Shadcn UI components.
- **File Uploads**: [UploadThing](https://uploadthing.com/) for payment screenshots.
- **Animation & UX**: Lenis (smooth scroll), `tw-animate-css`.
- **Exporting**: `jspdf` and `jspdf-autotable` for generating result reports.

---

## ✦ Database Schema Overview

The system is built on a relational PostgreSQL database with the following core models:

- **Event**: Defines the event details, rules, and constraints (e.g., min/max team size).
- **Team & Participant**: Manages registered teams, linking participants to their respective teams and events. Includes fields for transaction IDs and payment proof.
- **User (Role: ADMIN | JUDGE)**: Handles authentication. Admins have global access, while Judges are restricted to their assigned events.
- **JudgeAssignment**: Maps Judges to the specific Events they are authorized to evaluate.
- **ScoreCriterion & Score**: Allows admins to define custom scoring criteria (e.g., max 10 points) per event, and stores the granular scores submitted by judges.
- **AuditLog**: Tracks critical actions taken within the system.

---

## ✦ Getting Started

### Prerequisites
- Node.js (v18+)
- PostgreSQL Database
- UploadThing API Keys

### Installation

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd resoenance
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Environment Setup:**
   Create a `.env` file in the root directory and configure the following variables:
   ```env
   DATABASE_URL="postgresql://user:password@localhost:5432/resoenance"
   NEXTAUTH_SECRET="your-nextauth-secret"
   NEXTAUTH_URL="http://localhost:3000"
   UPLOADTHING_TOKEN="your-uploadthing-token"
   ```

4. **Database Migration:**
   ```bash
   npx prisma generate
   npx prisma db push
   ```

5. **Run the development server:**
   ```bash
   npm run dev
   ```

6. Open [http://localhost:3000](http://localhost:3000) to view the application.

---

## ✦ Design Philosophy

The project treats the web interface as a narrative experience. The theme revolves around space exploration, signals, and mission control. 
- **Typography**: Uses `Geist`, `Geist_Mono`, and `Sora` for a technical, precise, yet modern feel.
- **Colors**: Deep space blacks (`#050608`), muted greys (`#858990`), and warning/signal gold (`#e6a45e`).
- **Micro-interactions**: Hover states, magnetic buttons, and custom cursor tracking add layers of interactivity.

---

*Designed and Built by Waqqas Hejazi*
