import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getDb } from "@/lib/mongodb";
export async function POST(req: Request) {
  try {
    const { name, email, password } = await req.json();
    if (!name?.trim() || !email?.trim() || !password || password.length < 8) return NextResponse.json({ error: "Name, email, and a password of at least 8 characters are required." }, { status: 400 });
    const db = await getDb(), normalized = email.trim().toLowerCase();
    if (await db.collection("users").findOne({ email: normalized })) return NextResponse.json({ error: "This email address is already registered." }, { status: 409 });
    const passwordHash = await bcrypt.hash(password, 12);
    const result = await db.collection("users").insertOne({ name: name.trim(), email: normalized, passwordHash, role: "user", createdAt: new Date() });
    return NextResponse.json({ ok: true, id: result.insertedId.toString() }, { status: 201 });
  } catch { return NextResponse.json({ error: "Unable to create your account. Please check the server configuration." }, { status: 500 }); }
}
