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
