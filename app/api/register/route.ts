import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getDb } from "@/lib/mongodb";
export async function POST(req: Request) {
  try {
    const { name, email, password } = await req.json();
    if (!name?.trim() || !email?.trim() || !password || password.length < 8) return NextResponse.json({ error: "Name, email aur kam az kam 8-character password zaroori hai." }, { status: 400 });
    const db = await getDb(), normalized = email.trim().toLowerCase();
    if (await db.collection("users").findOne({ email: normalized })) return NextResponse.json({ error: "Email pehle se registered hai." }, { status: 409 });
    const passwordHash = await bcrypt.hash(password, 12);
    const result = await db.collection("users").insertOne({ name: name.trim(), email: normalized, passwordHash, role: "user", createdAt: new Date() });
    return NextResponse.json({ ok: true, id: result.insertedId.toString() }, { status: 201 });
  } catch { return NextResponse.json({ error: "Account create nahi ho saka. Server configuration check karein." }, { status: 500 }); }
}
