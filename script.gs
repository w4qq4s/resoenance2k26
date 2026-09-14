function doPost(e) {
  try {
    console.log("🔥 WEBHOOK TRIGGERED! Raw Payload: ", e.postData.contents);
    const data = JSON.parse(e.postData.contents);
    console.log(`Processing registration for Team: ${data.teamName} (${data.teamCode})`);
    
    const eventName = data.eventName || "Engineering Day Event";
    const teamName = data.teamName || "Unknown Team";
    const teamCode = data.teamCode || "UNKNOWN";
    const participants = data.participants || [];
    
    const website = "https://www.soe-fest.in/";
    const subject = "RESOENANCE 2026 — Registration Confirmed";

    participants.forEach(participant => {
      if (!participant.email || !participant.name) return;
      
      const participantName = participant.name;
      const recipient = participant.email;

      const { htmlBody, plainTextBody } = generateEmailContent(participantName, eventName, teamName, teamCode, website);

      MailApp.sendEmail({
        to: recipient,
        subject: subject,
        body: plainTextBody,
        htmlBody: htmlBody,
        name: "Resoenance 2026"
      });
      
      console.log("✅ Email sent successfully to: " + recipient);
    });

    console.log("🎉 All emails dispatched for team: " + teamName);
    return ContentService.createTextOutput(JSON.stringify({ success: true, message: "Emails dispatched." })).setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({ success: false, error: error.message })).setMimeType(ContentService.MimeType.JSON);
  }
}


// ============================================================
// TEST FUNCTION (Run this to test the email design)
// ============================================================
function testEmail() {
  const participantName = "Waqqas";
  const eventName = "Load Till It Folds";
  const teamName = "Invictus";
  const teamCode = "EVT-03-001";
  const recipient = "waqqass3c@gmail.com";
  const website = "https://www.soe-fest.in/";
  const subject = "RESOENANCE 2026 — Registration Confirmed";

  const { htmlBody, plainTextBody } = generateEmailContent(participantName, eventName, teamName, teamCode, website);

  MailApp.sendEmail({
    to: recipient,
    subject: subject,
    body: plainTextBody,
    htmlBody: htmlBody,
    name: "Resoenance 2026"
  });

  console.log("Test email sent successfully to: " + recipient);
}


// ============================================================
// EMAIL TEMPLATE GENERATOR
// ============================================================
function generateEmailContent(participantName, eventName, teamName, teamCode, website) {
  const htmlBody = `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="color-scheme" content="light">
    <title>Resoenance 2026 — Registration Confirmed</title>
  </head>
  <body style="margin:0; padding:0; background-color:#EFEEE9; font-family:Arial, Helvetica, sans-serif; color:#161616;">
    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#EFEEE9;">
      <tr>
        <td align="center" style="padding:48px 16px;">
          <div style="display:none;max-height:0;overflow:hidden;opacity:0;">
            You're confirmed for Resoenance 2026 — team ${teamName}, code ${teamCode}.
          </div>
          <table width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:640px; background-color:#FFFFFF; border:1px solid #E2E2DF; border-radius:14px; overflow:hidden;">
            <tr>
              <td style="padding:0; background-color:#151513; background-image:linear-gradient(135deg, #1B1B18 0%, #101010 100%);">
                <table width="100%" cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <td height="4" style="background-color:#F5D061; background-image:linear-gradient(90deg, #E8B93F 0%, #F5D061 50%, #E8B93F 100%); font-size:0; line-height:0;">&nbsp;</td>
                  </tr>
                  <tr>
                    <td style="padding:36px 40px 30px 40px;">
                      <table width="100%" cellpadding="0" cellspacing="0" border="0">
                        <tr>
                          <td style="font-family:Georgia, 'Times New Roman', serif; font-size:22px; font-weight:700; letter-spacing:3px; color:#FAFAF8;">
                            RE<span style="color:#F5D061;">SOE</span>NANCE
                          </td>
                          <td align="right" style="font-size:11px; font-weight:600; letter-spacing:2px; color:#8A8A85;">
                            EDITION&nbsp;2026
                          </td>
                        </tr>
                      </table>
                      <table cellpadding="0" cellspacing="0" border="0" style="margin-top:22px;">
                        <tr>
                          <td style="background-color:rgba(46,155,98,0.18); border:1px solid #2E9B62; border-radius:0; padding:6px 14px;">
                            <span style="font-size:11px; font-weight:700; letter-spacing:1.5px; color:#4FCB8A;">
                              ✓ REGISTRATION CONFIRMED
                            </span>
                          </td>
                        </tr>
                      </table>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:38px 40px 8px 40px;">
                <div style="font-family:Georgia, 'Times New Roman', serif; font-size:32px; line-height:1.2; font-weight:700; letter-spacing:-0.4px; color:#161616;">
                  You're in, ${participantName}.
                </div>
                <div style="margin-top:14px; font-size:15.5px; line-height:1.7; color:#666660; max-width:520px;">
                  Your registration for <strong style="color:#161616;">Resoenance 2026</strong> has been successfully confirmed. Everything you need for check-in is right below.
                </div>
              </td>
            </tr>
            <tr>
              <td style="padding:26px 40px 8px 40px;">
                <div style="font-size:11px; font-weight:700; letter-spacing:1.8px; color:#9A9A94; margin-bottom:12px;">
                  REGISTRATION DETAILS
                </div>
                <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid #EAEAE5; border-radius:10px; background-color:#FBFBF9;">
                  <tr>
                    <td style="padding:16px 20px; border-bottom:1px solid #EDEDE8; width:34%; vertical-align:top;">
                      <span style="font-size:11px; font-weight:700; letter-spacing:1.2px; color:#9A9A94;">EVENT</span>
                    </td>
                    <td style="padding:16px 20px; border-bottom:1px solid #EDEDE8;">
                      <span style="font-size:14.5px; font-weight:700; color:#161616;">${eventName}</span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:16px 20px; border-bottom:1px solid #EDEDE8; vertical-align:top;">
                      <span style="font-size:11px; font-weight:700; letter-spacing:1.2px; color:#9A9A94;">VENUE</span>
                    </td>
                    <td style="padding:16px 20px; border-bottom:1px solid #EDEDE8;">
                      <span style="font-size:14.5px; font-weight:700; color:#161616;">Gate number 4, new engineering block, st aloysius deemed to be university</span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:16px 20px; border-bottom:1px solid #EDEDE8; vertical-align:top;">
                      <span style="font-size:11px; font-weight:700; letter-spacing:1.2px; color:#9A9A94;">REPORTING TIME</span>
                    </td>
                    <td style="padding:16px 20px; border-bottom:1px solid #EDEDE8;">
                      <span style="font-size:14.5px; font-weight:700; color:#161616;">8:45 AM</span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:16px 20px; border-bottom:1px solid #EDEDE8; vertical-align:top;">
                      <span style="font-size:11px; font-weight:700; letter-spacing:1.2px; color:#9A9A94;">TEAM</span>
                    </td>
                    <td style="padding:16px 20px; border-bottom:1px solid #EDEDE8;">
                      <span style="font-size:14.5px; font-weight:700; color:#161616;">${teamName}</span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:16px 20px; vertical-align:top;">
                      <span style="font-size:11px; font-weight:700; letter-spacing:1.2px; color:#9A9A94;">TEAM CODE</span>
                    </td>
                    <td style="padding:16px 20px;">
                      <span style="font-size:14.5px; font-weight:700; color:#161616;">${teamCode}</span>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:24px 40px 30px 40px;">
                <table width="100%" cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <td style="border-left:3px solid #F5D061; border-radius:0 8px 8px 0; padding:16px 20px; background-color:#FAF7EE;">
                      <div style="font-size:13px; line-height:1.65; color:#5C564A; margin-bottom:8px;">
                        <strong style="color:#161616;">Keep this email safe.</strong> Your team code may be required during event check-in and other registration-related processes.
                      </div>
                      <div style="font-size:13px; line-height:1.65; color:#5C564A;">
                        For assistance, contact: Suhana at +91 63616 09808
                      </div>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:0 40px 40px 40px;" align="center">
                <table cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <td align="center" style="background-color:#F5D061; background-image:linear-gradient(135deg, #F7DC7E 0%, #EFC947 100%); border-radius:8px;">
                      <a href="${website}" target="_blank" style="display:inline-block; padding:15px 28px; color:#161616; text-decoration:none; font-size:12.5px; font-weight:700; letter-spacing:1.2px;">
                        EXPLORE RESOENANCE &nbsp;→
                      </a>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:0 40px;">
                <div style="height:1px; background-color:#EDEDE8;"></div>
              </td>
            </tr>
            <tr>
              <td style="padding:24px 40px 32px 40px; background-color:#FBFBF9;">
                <table width="100%" cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <td valign="top" style="font-size:11.5px; line-height:1.7; color:#8A8A85;">
                      <strong style="color:#4A4A45; letter-spacing:0.3px;">RESOENANCE 2026</strong><br>
                      School of Engineering<br>
                      St. Aloysius (Deemed to be University)
                    </td>
                    <td align="right" valign="top" style="font-family:'Courier New', Courier, monospace; font-size:10px; line-height:1.8; letter-spacing:0.6px; color:#B5B5AE;">
                      REG_STATUS:&nbsp;OK<br>
                      ID:&nbsp;${teamCode}
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
          <div style="max-width:640px; padding-top:20px; font-size:10.5px; line-height:1.6; color:#9E9E97; text-align:center;">
            This is an automated registration confirmation. Please do not reply to this email.
          </div>
        </td>
      </tr>
    </table>
  </body>
  </html>
  `;

  const plainTextBody = `
RESOENANCE 2026
✓ REGISTRATION CONFIRMED

You're in, ${participantName}.

Your registration for Resoenance 2026 has been successfully confirmed.

REGISTRATION DETAILS
---------------------
Event:      ${eventName}
Venue:      Gate number 4, new engineering block, st aloysius deemed to be university
Time:       8:45 AM
Team:       ${teamName}
Team Code:  ${teamCode}

Keep this email safe. Your team code may be required during
event check-in and other registration-related processes.

For assistance, contact: Suhana at +91 63616 09808

Explore Resoenance:
${website}

---------------------
RESOENANCE 2026
School of Engineering
St. Aloysius (Deemed to be University)

This is an automated registration confirmation.
Please do not reply to this email.
  `;

  return { htmlBody, plainTextBody };
}

// ============================================================
// BATCH SENDER (For backlog of users already in the spreadsheet)
// ============================================================
// WARNING: ONLY RUN THIS ONCE! 
// It will email EVERYONE currently in the spreadsheet.
function batchSendOldRegistrations() {
  // Replace this with your actual Google Sheet ID (found in your .env or the URL of the sheet)
  const sheetId = "1U3NmbYuLgqhCvdeBdIrqA3p-06tiR_QP9MczQgnAv6s"; 
  const sheet = SpreadsheetApp.openById(sheetId).getSheetByName("Sheet1");
  const data = sheet.getDataRange().getValues();
  
  let sentCount = 0;

  // Skip the header row (index 0)
  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    
    const eventName = row[0];
    const teamName = row[1];
    const teamCode = row[2];
    const participantName = row[3];
    const email = row[4];
    
    if (!email || email.trim() === "") continue;

    try {
      const website = "https://www.soe-fest.in/";
      const subject = "RESOENANCE 2026 — Registration Confirmed";
      const { htmlBody, plainTextBody } = generateEmailContent(participantName, eventName, teamName, teamCode, website);

      MailApp.sendEmail({
        to: email,
        subject: subject,
        body: plainTextBody,
        htmlBody: htmlBody,
        name: "Resoenance 2026"
      });
      
      console.log(`✅ Sent to ${participantName} (${email}) for team ${teamCode}`);
      sentCount++;
    } catch (e) {
      console.error(`❌ Failed to send to ${email}: ${e.message}`);
    }
  }
  
  console.log(`🎉 Batch sending completed! Successfully emailed ${sentCount} participants.`);
}