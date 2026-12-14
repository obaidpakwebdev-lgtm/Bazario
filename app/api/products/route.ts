import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { ObjectId } from "mongodb";
import { authOptions } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
export async function GET(req: Request) {
  try {
    const q = new URL(req.url).searchParams.get("q")?.trim();
    const filter: any = { status: "active" };
    if (q) filter.$or = [{ title: { $regex: q, $options: "i" } }, { category: { $regex: q, $options: "i" } }];
    const rows = await (await getDb()).collection("products").find(filter).sort({ createdAt: -1 }).limit(60).toArray();
    return NextResponse.json(rows.map(p => ({ ...p, _id: p._id.toString(), sellerId: p.sellerId.toString() })));
  } catch { return NextResponse.json({ error: "Unable to load products." }, { status: 500 }); }
}
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user || !(session.user as any).id) return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
  try {
    const b = await req.json(), title = String(b.title || "").trim(), description = String(b.description || "").trim();
    const category = String(b.category || "").trim(), price = Number(b.price), stock = Math.max(0, Number(b.stock) || 0);
    const images = Array.isArray(b.images) ? b.images.filter((x: any) => typeof x === "string").slice(0, 5) : [];
    if (!title || !description || !category || !Number.isFinite(price) || price <= 0 || !images.length) return NextResponse.json({ error: "Complete product details and at least one image are required." }, { status: 400 });
    const r = await (await getDb()).collection("products").insertOne({ title, description, category, price, stock, images, sellerId: new ObjectId((session.user as any).id), sellerName: session.user.name || "Bazario Seller", status: "active", createdAt: new Date() });
    return NextResponse.json({ ok: true, id: r.insertedId.toString() }, { status: 201 });
  } catch { return NextResponse.json({ error: "Unable to save this product." }, { status: 500 }); }
}
