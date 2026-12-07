import { NextResponse } from "next/server";
import { proxyBackend, parseProxyJson } from "../../../lib/backendProxy";

// ─── GET /api/mentors or /api/mentors?id=<mongo_id> ──────────────────────────
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");

  let path = "/api/mentors";
  if (id) {
    path = `/api/mentors/${encodeURIComponent(id)}`;
  } else {
    const qs = searchParams.toString();
    if (qs) path = `/api/mentors?${qs}`;
  }

  try {
    const auth = request.headers.get("Authorization");
    const headers = auth ? { Authorization: auth } : {};
    const res = await proxyBackend(path, { headers });
    const json = await parseProxyJson(res);
    return NextResponse.json(json, { status: res.status });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 502 });
  }
}

// ─── POST /api/mentors (admin: create) ───────────────────────────────────────
export async function POST(request) {
  try {
    const body = await request.json();
    const res = await proxyBackend("/api/mentors", {
      method: "POST",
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

// ─── PUT /api/mentors?id= (admin: update) ────────────────────────────────────
export async function PUT(request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ success: false, message: "id required" }, { status: 400 });
  try {
    const body = await request.json();
    const res = await proxyBackend(`/api/mentors/${encodeURIComponent(id)}`, {
      method: "PUT",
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

// ─── DELETE /api/mentors?id= (admin: delete) ─────────────────────────────────
export async function DELETE(request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ success: false, message: "id required" }, { status: 400 });
  try {
    const res = await proxyBackend(`/api/mentors/${encodeURIComponent(id)}`, {
      method: "DELETE",
      headers: { Authorization: request.headers.get("Authorization") || "" },
    });
    const json = await parseProxyJson(res);
    return NextResponse.json(json, { status: res.status });
  } catch (err) {
    return NextResponse.json({ success: false, message: err.message }, { status: 502 });
  }
}

// ─── PATCH /api/mentors?id=&action=slots (admin: update slots) ───────────────
export async function PATCH(request) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  const action = searchParams.get("action");
  if (!id) return NextResponse.json({ success: false, message: "id required" }, { status: 400 });

  const path = action === "slots"
    ? `/api/mentors/${encodeURIComponent(id)}/slots`
    : `/api/mentors/${encodeURIComponent(id)}`;

  try {
    const body = await request.json();
    const res = await proxyBackend(path, {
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
