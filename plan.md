# Plan: Auto-Sync All Participants to Google Sheets (Free)

## Context

The goal is to automatically push participant data to a Google Spreadsheet in real-time as soon as a new team/participant registers (instead of requiring an admin to manually click a button). This will be achieved using the Google Sheets API via a Service Account, which is entirely free and doesn't require any billing setup.

The Google Sheet will serve as a live mirror of the registered participants, containing the following columns:

| Event Name | Team Name | Team Code | Participant Name | Email | Phone | College ID | Stream | Year |

---

## 1. Step-by-Step Setup Guide for Admin (Manual - 10 mins)

To connect the application to Google Sheets securely and for free, the admin must create a "Service Account". Think of this as a bot account that the application uses to edit the sheet on your behalf.

### A. Create a Google Cloud Project & Enable Sheets API
1. Go to the [Google Cloud Console](https://console.cloud.google.com).
2. Sign in with any Google account (your personal or college account works).
3. Click the **Select a project** dropdown at the top left (next to the Google Cloud logo) and click **New Project**.
4. Name the project (e.g., `resoenance-sheets`) and click **Create**.
5. Once created, make sure the new project is selected in the top-left dropdown.
6. Open the left navigation menu ☰, go to **APIs & Services** > **Library**.
7. Search for **Google Sheets API**. Click on it, then click the blue **Enable** button.

### B. Create the Service Account (The "Bot")
1. After enabling the API, go to **APIs & Services** > **Credentials** from the left menu.
2. Click **+ CREATE CREDENTIALS** at the top and select **Service account**.
3. Under **Service account name**, type a name (e.g., `resoenance-bot`). Click **Create and Continue**.
4. You can skip the "Grant this service account access to project" step (no roles are needed). Click **Continue**, then **Done**.
5. You will now see your new service account in the list. Copy its email address (it looks like `resoenance-bot@your-project-id.iam.gserviceaccount.com`). You will need this later to share your spreadsheet.

### C. Generate the API Key (JSON File)
1. Click on the email address of the service account you just created to open its details.
2. Go to the **Keys** tab at the top.
3. Click **Add Key** > **Create new key**.
4. Choose **JSON** and click **Create**.
5. A `.json` file will automatically download to your computer. Open this file in Notepad or VS Code. It contains your `private_key`.

### D. Prepare the Google Sheet
1. Go to [Google Sheets](https://sheets.google.com) and create a new blank spreadsheet.
2. Name it something like "Resoenance Live Participants".
3. Click the green **Share** button in the top right.
4. Paste the **Service Account email address** (from Step B.5) into the "Add people and groups" box.
5. Make sure it is set to **Editor**, uncheck "Notify people", and click **Share**.
6. Look at the URL of your spreadsheet. It will look like this:
   `https://docs.google.com/spreadsheets/d/1BxiMVs0X_xyz_ThisIsTheSheetID_abc123/edit`
   Copy that long ID (the part between `/d/` and `/edit`).

### E. Add Variables to `.env`
Add the following to the `.env` file in the project based on the JSON file and Sheet ID you just got:
```env
GOOGLE_SERVICE_ACCOUNT_EMAIL="resoenance-bot@your-project-id.iam.gserviceaccount.com"
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYOUR_LONG_PRIVATE_KEY_HERE\n-----END PRIVATE KEY-----\n"
GOOGLE_SHEET_ID="your_sheet_id_from_step_d"
```
*(Make sure `GOOGLE_PRIVATE_KEY` is copied exactly as it appears in the JSON file, including the `\n` characters, all on one single line).*

---

## 2. Code Changes

### Install Dependency
```bash
pnpm add googleapis
```

### A. Create a Sheets Helper (`lib/sheets.ts`) [NEW]

We will create a centralized function to handle syncing. Since teams might be added, deleted, or participants might be removed by admins, doing a full background sync of all participants ensures the sheet is always a 100% accurate mirror of the database without duplicates.

```ts
// lib/sheets.ts
import { google } from 'googleapis'
import { db } from '@/lib/db'

export async function syncAllParticipantsToSheet() {
  try {
    const auth = new google.auth.GoogleAuth({
      credentials: {
        client_email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
        private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
      },
      scopes: ['https://www.googleapis.com/auth/spreadsheets'],
    })

    const sheets = google.sheets({ version: 'v4', auth })
    const sheetId = process.env.GOOGLE_SHEET_ID!

    const events = await db.event.findMany({
      include: { teams: { include: { participants: true } } },
      orderBy: { time: 'asc' },
    })

    const headers = ['Event Name', 'Team Name', 'Team Code', 'Participant Name', 'Email', 'Phone', 'College ID', 'Stream', 'Year']
    const rows: string[][] = [headers]

    events.forEach(event => {
      event.teams.forEach(team => {
        team.participants.forEach(p => {
          rows.push([event.name, team.teamName, team.teamCode, p.name, p.email, p.phone, p.collegeId, p.course, p.year])
        })
      })
    })

    // 1. Clear the sheet
    await sheets.spreadsheets.values.clear({
      spreadsheetId: sheetId,
      range: 'Sheet1',
    })

    // 2. Write the fresh data
    await sheets.spreadsheets.values.update({
      spreadsheetId: sheetId,
      range: 'Sheet1!A1',
      valueInputOption: 'RAW',
      requestBody: { values: rows },
    })
  } catch (error) {
    console.error("Failed to sync to Google Sheets:", error)
  }
}
```

### B. Trigger Sync on User Registration [MODIFY]

Update `app/register/actions.ts` to trigger the sync function in the background after a successful registration.

```ts
// app/register/actions.ts
// Add import at the top:
import { syncAllParticipantsToSheet } from '@/lib/sheets'

// Inside submitRegistration(), right before returning { success: true }:
    
    // Trigger Google Sheets sync in the background (fire-and-forget)
    syncAllParticipantsToSheet().catch(console.error)

    return { success: true, teamCode: team.teamCode }
```

### C. Trigger Sync on Admin Actions (Optional but recommended) [MODIFY]

To keep the sheet accurate when admins modify data, we should also hook into `app/admin/actions.ts`.

```ts
// app/admin/actions.ts
import { syncAllParticipantsToSheet } from '@/lib/sheets'

// Add this line at the end of the following functions, just before `return { success: true }`:
// - adminCreateTeam()
// - addParticipant()
// - removeParticipant()
// - deleteTeam()

syncAllParticipantsToSheet().catch(console.error)
```

---

## Why this implementation?
- **Automatic & Real-time:** The moment a user submits the registration form, the Google Sheet is updated automatically.
- **Robust against duplicates/edits:** By clearing and rewriting the sheet on each registration or admin action, it guarantees that deleted teams are removed from the sheet and no duplicates ever occur.
- **No Performance Hit:** By running the sync function asynchronously (`.catch(console.error)` instead of `await`), it doesn't slow down the user's registration experience; they get their success message instantly while the bot updates the sheet in the background.
