import { NextResponse } from "next/server";
import { proxyBackend, parseProxyJson } from "../../../lib/backendProxy";
import { hasLocalMailerConfig, sendSessionBookingEmails } from "../../../lib/sessionMailer";

// ─── POST /api/sessions (direct book fallback) ───────────────────────────────
export async function POST(request) {
  try {
    const body = await request.json();
    const res = await proxyBackend("/api/sessions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const json = await parseProxyJson(res);
    return NextResponse.json(json, { status: res.status });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 502 });
  }
}

// ─── GET /api/sessions (admin: list sessions) ────────────────────────────────
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const qs = searchParams.toString();
  try {
    const res = await proxyBackend(`/api/sessions${qs ? `?${qs}` : ""}`, {
      headers: { Authorization: request.headers.get("Authorization") || "" },
    });
    const json = await parseProxyJson(res);
    return NextResponse.json(json, { status: res.status });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 502 });
  }
}

// ─── PATCH /api/sessions?id= (admin: update status / refund) ────────────────
export async function PATCH(request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ success: false, message: "id required" }, { status: 400 });
  try {
    const body = await request.json();
    const authHeader = request.headers.get("Authorization") || "";
    const res = await proxyBackend(`/api/sessions/${encodeURIComponent(id)}/status`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: authHeader,
      },
      body: JSON.stringify(body),
    });
    const json = await parseProxyJson(res);

    // If session was just approved/confirmed and backend could not send emails (e.g. unconfigured or un-redeployed),
    // attempt fallback delivery from Next.js if local mailer env vars are configured.
    if (res.ok && json?.success && body?.status === "confirmed" && json?.data) {
      const backendEmail = json.emailNotifications || json.data.emailNotifications || {};
      const alreadyAttempted = Boolean(backendEmail.studentSent || backendEmail.mentorSent);

      if (!alreadyAttempted && hasLocalMailerConfig()) {
        let mentorObj = {
          name: json.data.mentorName,
          email: json.data.mentorEmail,
        };
        if (!mentorObj.email && json.data.mentor) {
          try {
            const mentorId = typeof json.data.mentor === "object" ? json.data.mentor._id : json.data.mentor;
            const mRes = await proxyBackend(`/api/mentors/${encodeURIComponent(mentorId)}`, {
              headers: { Authorization: authHeader },
            });
            const mJson = await parseProxyJson(mRes);
            if (mJson?.data) mentorObj = mJson.data;
          } catch {
            /* ignore mentor lookup fallback */
          }
        }
        const fallbackEmail = await sendSessionBookingEmails(
          json.data,
          mentorObj,
          json.googleCalendarUrl || ""
        );
        json.data.emailNotifications = fallbackEmail;
        json.emailNotifications = fallbackEmail;
      } else if (!json.emailNotifications && json.data.emailNotifications) {
        json.emailNotifications = json.data.emailNotifications;
      }
    }

    return NextResponse.json(json, { status: res.status });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 502 });
  }
}
