import { NextResponse } from "next/server";
import { proxyBackend, parseProxyJson } from "../../../../lib/backendProxy";

const ALLOWED_GET = new Set(["availability", "status", "ics"]);
const ALLOWED_POST = new Set([
  "lock",
  "checkout",
  "verify-payment",
  "webhook",
  "release-lock",
  "send-reminders",
]);

export async function GET(request, context) {
  const { action } = await context.params;
  if (!ALLOWED_GET.has(action)) {
    return NextResponse.json({ success: false, message: "Unknown action" }, { status: 404 });
  }

  const { searchParams } = new URL(request.url);
  try {
    if (action === "ics") {
      const id = searchParams.get("id");
      if (!id) return NextResponse.json({ success: false, message: "id required" }, { status: 400 });
      const res = await proxyBackend(`/api/sessions/${encodeURIComponent(id)}/ics`);
      const text = await res.text();
      return new NextResponse(text, {
        status: res.status,
        headers: {
          "Content-Type": "text/calendar; charset=utf-8",
          "Content-Disposition": `attachment; filename="mentorship-${id}.ics"`,
        },
      });
    }

    const qs = searchParams.toString();
    const res = await proxyBackend(`/api/sessions/${action}${qs ? `?${qs}` : ""}`);
    const json = await parseProxyJson(res);
    return NextResponse.json(json, { status: res.status });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 502 });
  }
}

export async function POST(request, context) {
  const { action } = await context.params;
  if (!ALLOWED_POST.has(action)) {
    return NextResponse.json({ success: false, message: "Unknown action" }, { status: 404 });
  }

  try {
    const rawBody = await request.text();
    const headers = { "Content-Type": "application/json" };
    const auth = request.headers.get("Authorization");
    const rzpSig = request.headers.get("x-razorpay-signature");
    if (auth) headers.Authorization = auth;
    if (rzpSig) headers["x-razorpay-signature"] = rzpSig;

    const res = await proxyBackend(`/api/sessions/${action}`, {
      method: "POST",
      headers,
      body: rawBody,
    });
    const json = await parseProxyJson(res);
    return NextResponse.json(json, { status: res.status });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 502 });
  }
}
