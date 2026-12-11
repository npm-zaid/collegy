function formatIcsDate(date) {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

function escapeIcs(text = "") {
  return String(text)
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\n/g, "\\n");
}

function escapeHtml(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function buildIcsInvite(session, mentor = {}) {
  const start = new Date(session.slot);
  const validStart = isNaN(start.getTime()) ? new Date() : start;
  const end = new Date(validStart.getTime() + Number(session.duration || 15) * 60 * 1000);
  const now = new Date();
  const mentorEmail = mentor?.email || session.mentorEmail || "";
  const mentorName = mentor?.name || session.mentorName || "Mentor";

  const summary = `1:1 Mentorship: ${mentorName} & ${session.studentName}`;
  const description = [
    `Google Meet Link: ${session.meetLink}`,
    `Duration: ${session.duration} min`,
    `Mentor: ${mentorName}${mentor?.college ? ` (${mentor.college})` : ""}`,
    `Student: ${session.studentName}`,
  ].join("\n");

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//FinaleBeacon//Mentor Booking//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:REQUEST",
    "BEGIN:VEVENT",
    `UID:session-${session._id}@finalebeacon.com`,
    `DTSTAMP:${formatIcsDate(now)}`,
    `DTSTART:${formatIcsDate(validStart)}`,
    `DTEND:${formatIcsDate(end)}`,
    `SUMMARY:${escapeIcs(summary)}`,
    `DESCRIPTION:${escapeIcs(description)}`,
    `LOCATION:${escapeIcs(session.meetLink || "Google Meet")}`,
    `URL:${escapeIcs(session.meetLink || "")}`,
    "STATUS:CONFIRMED",
  ];

  if (session.studentEmail) {
    lines.push(`ATTENDEE;CN=${escapeIcs(session.studentName)};RSVP=TRUE:mailto:${session.studentEmail}`);
  }
  if (mentorEmail) {
    lines.push(`ATTENDEE;CN=${escapeIcs(mentorName)};RSVP=TRUE:mailto:${mentorEmail}`);
  }

  lines.push("END:VEVENT", "END:VCALENDAR");
  return lines.join("\r\n");
}

function buildGoogleCalendarUrl(session, mentor = {}) {
  const start = new Date(session.slot);
  if (isNaN(start.getTime())) return "";
  const end = new Date(start.getTime() + Number(session.duration || 15) * 60 * 1000);
  const mentorName = mentor?.name || session.mentorName || "Mentor";
  const qs = new URLSearchParams({
    action: "TEMPLATE",
    text: `1:1 Mentorship: ${mentorName} × ${session.studentName}`,
    dates: `${formatIcsDate(start)}/${formatIcsDate(end)}`,
    details: `Join Google Meet: ${session.meetLink}\n\nDuration: ${session.duration} min\nMentor: ${mentorName}${mentor?.college ? ` (${mentor.college})` : ""}`,
    location: session.meetLink || "Google Meet",
  });
  return `https://calendar.google.com/calendar/render?${qs.toString()}`;
}

function renderStudentHtml({ session, mentor, slotText, gcalUrl }) {
  const mentorName = escapeHtml(mentor?.name || session.mentorName || "Your Mentor");
  const mentorCollege = escapeHtml(mentor?.college || "");
  const studentName = escapeHtml(session.studentName || "there");
  const meetLink = escapeHtml(session.meetLink || "");

  return `
  <div style="font-family:Inter,Arial,sans-serif;max-width:580px;margin:0 auto;padding:24px;background:#f4f6fb;border-radius:20px;">
    <div style="background:#ffffff;padding:30px;border-radius:18px;border:1px solid #e2e8f0;">
      <p style="font-size:11px;font-weight:800;letter-spacing:1.8px;color:#2667ff;text-transform:uppercase;margin:0 0 8px;">Booking Approved &amp; Confirmed</p>
      <h2 style="margin:0 0 12px;color:#181A1F;font-size:22px;">Hi ${studentName}, your 1:1 session is booked!</h2>
      <p style="color:#475569;font-size:14px;line-height:1.6;margin:0 0 18px;">
        Your payment has been verified and your <strong>${session.duration}-minute</strong> mentorship session with <strong>${mentorName}</strong>${mentorCollege ? ` (${mentorCollege})` : ""} is officially confirmed.
      </p>
      <div style="background:#f8faff;border:1px solid #e0e7ff;border-radius:14px;padding:18px;margin:20px 0;font-size:13px;color:#334155;">
        <p style="margin:6px 0;"><strong>Mentor:</strong> ${mentorName}${mentorCollege ? ` · ${mentorCollege}` : ""}</p>
        <p style="margin:6px 0;"><strong>Date &amp; Time:</strong> ${escapeHtml(slotText)}</p>
        <p style="margin:6px 0;"><strong>Duration &amp; Fee:</strong> ${session.duration} mins · ₹${session.price}${session.utrNumber ? ` (UTR: ${escapeHtml(session.utrNumber)})` : ""}</p>
        <p style="margin:6px 0;"><strong>Google Meet:</strong> <a href="${meetLink}" style="color:#2667ff;font-weight:600;">${meetLink}</a></p>
      </div>
      <div style="margin:22px 0;">
        <a href="${meetLink}" style="display:inline-block;background:#2667ff;color:#ffffff;padding:12px 24px;border-radius:999px;text-decoration:none;font-weight:700;font-size:14px;">Join Google Meet</a>
        ${gcalUrl ? `<a href="${escapeHtml(gcalUrl)}" style="display:inline-block;margin-left:10px;background:#181A1F;color:#ffffff;padding:12px 20px;border-radius:999px;text-decoration:none;font-weight:700;font-size:13px;">Add to Google Calendar</a>` : ""}
      </div>
      <p style="color:#64748b;font-size:12px;line-height:1.55;border-top:1px solid #e2e8f0;padding-top:14px;margin-top:22px;">
        <strong>Cancellation &amp; No-Show Protection:</strong> Free reschedule or 100% refund up to 6 hours before session start. If your mentor does not join within 10 minutes of start time, you receive a full refund or free reschedule.
      </p>
    </div>
  </div>`;
}

function renderMentorHtml({ session, mentor, slotText, gcalUrl }) {
  const mentorName = escapeHtml(mentor?.name || session.mentorName || "Mentor");
  const studentName = escapeHtml(session.studentName || "Student");
  const studentEmail = escapeHtml(session.studentEmail || "");
  const studentPhone = escapeHtml(session.studentPhone || "");
  const meetLink = escapeHtml(session.meetLink || "");

  return `
  <div style="font-family:Inter,Arial,sans-serif;max-width:580px;margin:0 auto;padding:24px;background:#f4f6fb;border-radius:20px;">
    <div style="background:#ffffff;padding:30px;border-radius:18px;border:1px solid #e2e8f0;">
      <p style="font-size:11px;font-weight:800;letter-spacing:1.8px;color:#2667ff;text-transform:uppercase;margin:0 0 8px;">New Confirmed Mentorship Session</p>
      <h2 style="margin:0 0 12px;color:#181A1F;font-size:22px;">Hi ${mentorName}, a session has been booked with you!</h2>
      <p style="color:#475569;font-size:14px;line-height:1.6;margin:0 0 18px;">
        Our team has approved the booking for your upcoming <strong>${session.duration}-minute</strong> 1:1 session with <strong>${studentName}</strong>. A calendar invite (.ics) is attached to this email.
      </p>
      <div style="background:#f8faff;border:1px solid #e0e7ff;border-radius:14px;padding:18px;margin:20px 0;font-size:13px;color:#334155;">
        <p style="margin:6px 0;"><strong>Student:</strong> ${studentName}</p>
        ${studentEmail ? `<p style="margin:6px 0;"><strong>Student Email:</strong> ${studentEmail}${studentPhone ? ` · ${studentPhone}` : ""}</p>` : ""}
        <p style="margin:6px 0;"><strong>Date &amp; Time:</strong> ${escapeHtml(slotText)}</p>
        <p style="margin:6px 0;"><strong>Duration &amp; Session Fee:</strong> ${session.duration} mins · ₹${session.price}</p>
        <p style="margin:6px 0;"><strong>Google Meet:</strong> <a href="${meetLink}" style="color:#2667ff;font-weight:600;">${meetLink}</a></p>
      </div>
      <div style="margin:22px 0;">
        <a href="${meetLink}" style="display:inline-block;background:#2667ff;color:#ffffff;padding:12px 24px;border-radius:999px;text-decoration:none;font-weight:700;font-size:14px;">Start Google Meet</a>
        ${gcalUrl ? `<a href="${escapeHtml(gcalUrl)}" style="display:inline-block;margin-left:10px;background:#181A1F;color:#ffffff;padding:12px 20px;border-radius:999px;text-decoration:none;font-weight:700;font-size:13px;">Add to Google Calendar</a>` : ""}
      </div>
      <p style="color:#64748b;font-size:12px;line-height:1.55;border-top:1px solid #e2e8f0;padding-top:14px;margin-top:22px;">
        <strong>Host Guidelines:</strong> Please join 2 minutes before the scheduled time via the Google Meet link above. If you cannot attend, notify the admin team at least 6 hours in advance so we can reschedule for the student.
      </p>
    </div>
  </div>`;
}

const DEFAULT_SENDER_EMAIL = "finalebeacon@gmail.com";

function getSmtpConfig() {
  const user =
    process.env.SMTP_USER ||
    process.env.EMAIL_USER ||
    process.env.GMAIL_USER ||
    DEFAULT_SENDER_EMAIL;
  const rawPass = process.env.SMTP_PASS || process.env.EMAIL_PASS || process.env.GMAIL_APP_PASSWORD;
  if (!user || !rawPass) return null;
  const host = process.env.SMTP_HOST || (user.includes("@gmail.") ? "smtp.gmail.com" : "");
  if (!host) return null;
  const pass = host === "smtp.gmail.com" ? rawPass.replace(/\s+/g, "") : rawPass;
  const port = Number(process.env.SMTP_PORT || 465);
  const secure = process.env.SMTP_SECURE ? process.env.SMTP_SECURE === "true" : port === 465;
  return {
    host,
    port,
    secure,
    auth: { user, pass },
    from: process.env.EMAIL_FROM || `FinaleBeacon Mentors <${user}>`,
    replyTo: process.env.EMAIL_REPLY_TO || user,
  };
}

async function sendSingleMail({ to, subject, html, icsContent }) {
  if (process.env.RESEND_API_KEY) {
    const from = process.env.EMAIL_FROM || `FinaleBeacon Mentors <${DEFAULT_SENDER_EMAIL}>`;
    const body = {
      from,
      reply_to: process.env.EMAIL_REPLY_TO || DEFAULT_SENDER_EMAIL,
      to: [to],
      subject,
      html,
    };
    if (icsContent) {
      body.attachments = [
        { filename: "mentorship-session.ics", content: Buffer.from(icsContent).toString("base64") },
      ];
    }
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      return { sent: false, provider: "resend", error: await res.text() };
    }
    return { sent: true, provider: "resend", error: "" };
  }

  const smtp = getSmtpConfig();
  if (smtp) {
    try {
      const nodemailer = (await import("nodemailer")).default;
      const transporter = nodemailer.createTransport({
        host: smtp.host,
        port: smtp.port,
        secure: smtp.secure,
        auth: smtp.auth,
      });
      await transporter.sendMail({
        from: smtp.from,
        replyTo: smtp.replyTo,
        to,
        subject,
        html,
        ...(icsContent
          ? {
              attachments: [
                {
                  filename: "mentorship-session.ics",
                  content: icsContent,
                  contentType: "text/calendar; method=REQUEST; charset=UTF-8",
                },
              ],
            }
          : {}),
      });
      return { sent: true, provider: "smtp", error: "" };
    } catch (err) {
      return { sent: false, provider: "smtp", error: err.message };
    }
  }

  return {
    sent: false,
    provider: "none",
    error: `Set SMTP_PASS (Gmail App Password for ${DEFAULT_SENDER_EMAIL}) or RESEND_API_KEY`,
  };
}

export function hasLocalMailerConfig() {
  return Boolean(process.env.RESEND_API_KEY || getSmtpConfig());
}

export async function sendSessionBookingEmails(session, mentor = {}, googleCalendarUrl = "") {
  const slotDate = new Date(session.slot);
  const slotText = isNaN(slotDate.getTime())
    ? session.slot
    : slotDate.toLocaleString("en-IN", {
        dateStyle: "full",
        timeStyle: "short",
        timeZone: "Asia/Kolkata",
      }) + " IST";

  const gcalUrl = googleCalendarUrl || buildGoogleCalendarUrl(session, mentor);
  const icsContent = session.icsContent || buildIcsInvite(session, mentor);
  const mentorEmail = mentor?.email || session.mentorEmail || session.mentor?.email || "";
  const mentorName = mentor?.name || session.mentorName || session.mentor?.name || "Mentor";

  const result = {
    studentSent: false,
    mentorSent: false,
    provider: process.env.RESEND_API_KEY ? "resend" : getSmtpConfig() ? "smtp" : "none",
    lastError: "",
  };

  if (!hasLocalMailerConfig()) {
    result.lastError = `Set SMTP_PASS (Gmail App Password for ${DEFAULT_SENDER_EMAIL}) or RESEND_API_KEY`;
    return result;
  }

  try {
    if (session.studentEmail) {
      const r = await sendSingleMail({
        to: session.studentEmail,
        subject: `Session Confirmed: 1:1 with ${mentorName} on ${slotText}`,
        html: renderStudentHtml({ session, mentor, slotText, gcalUrl }),
        icsContent,
      });
      result.studentSent = r.sent;
      if (r.error) result.lastError = r.error;
    }

    if (mentorEmail) {
      const r = await sendSingleMail({
        to: mentorEmail,
        subject: `New Confirmed 1:1 Session: ${session.studentName} on ${slotText}`,
        html: renderMentorHtml({ session, mentor, slotText, gcalUrl }),
        icsContent,
      });
      result.mentorSent = r.sent;
      if (r.error) {
        result.lastError = result.lastError ? `${result.lastError} | ${r.error}` : r.error;
      }
    } else if (!result.lastError) {
      result.lastError = "Mentor email not set on profile";
    }
  } catch (err) {
    result.lastError = err.message;
  }

  return result;
}
