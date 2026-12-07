import { NextResponse } from "next/server";
import { proxyBackend, parseProxyJson } from "../../../lib/backendProxy";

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
    const res = await proxyBackend(`/api/sessions/${encodeURIComponent(id)}/status`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: request.headers.get("Authorization") || "",
      },
      body: JSON.stringify(body),
    });
    const json = await parseProxyJson(res);
    return NextResponse.json(json, { status: res.status });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 502 });
  }
}
