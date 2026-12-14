import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { ObjectId } from "mongodb";
import { authOptions } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user || !(session.user as any).id) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  try {
    const user = await (await getDb()).collection("users").findOne(
      { _id: new ObjectId((session.user as any).id) },
      { projection: { name: 1, email: 1, shopName: 1, whatsapp: 1, shopBio: 1 } }
    );
    if (!user) return NextResponse.json({ error: "Account not found." }, { status: 404 });
    return NextResponse.json({
      name: user.name || "", email: user.email || "",
      shopName: user.shopName || user.name || "",
      whatsapp: user.whatsapp || "", shopBio: user.shopBio || ""
    });
  } catch {
    return NextResponse.json({ error: "Unable to load seller settings." }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user || !(session.user as any).id) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  try {
    const body = await req.json();
    const shopName = String(body.shopName || "").trim().slice(0, 60);
    const shopBio = String(body.shopBio || "").trim().slice(0, 300);
    let whatsapp = String(body.whatsapp || "").trim().replace(/[\s()-]/g, "");
    if (whatsapp.startsWith("00")) whatsapp = whatsapp.slice(2);
    if (whatsapp.startsWith("+")) whatsapp = whatsapp.slice(1);
    if (whatsapp.startsWith("0")) whatsapp = "92" + whatsapp.slice(1);
    if (!/^\d{10,15}$/.test(whatsapp))
      return NextResponse.json({ error: "Enter a valid WhatsApp number with country code, e.g. 923001234567." }, { status: 400 });
    if (!shopName) return NextResponse.json({ error: "Shop name is required." }, { status: 400 });
    await (await getDb()).collection("users").updateOne(
      { _id: new ObjectId((session.user as any).id) },
      { $set: { shopName, whatsapp, shopBio, updatedAt: new Date() } }
    );
    return NextResponse.json({ ok: true, message: "Seller profile saved successfully." });
  } catch {
    return NextResponse.json({ error: "Unable to save seller settings." }, { status: 500 });
  }
}