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
  } catch { return NextResponse.json({ error: "Products load nahi ho sake." }, { status: 500 }); }
}
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user || !(session.user as any).id) return NextResponse.json({ error: "Pehle login karein." }, { status: 401 });
  try {
    const b = await req.json(), title = String(b.title || "").trim(), description = String(b.description || "").trim();
    const category = String(b.category || "").trim(), price = Number(b.price), stock = Math.max(0, Number(b.stock) || 0);
    const images = Array.isArray(b.images) ? b.images.filter((x: any) => typeof x === "string").slice(0, 5) : [];
    if (!title || !description || !category || !Number.isFinite(price) || price <= 0 || !images.length) return NextResponse.json({ error: "Product details aur kam az kam aik image zaroori hai." }, { status: 400 });
    const r = await (await getDb()).collection("products").insertOne({ title, description, category, price, stock, images, sellerId: new ObjectId((session.user as any).id), sellerName: session.user.name || "Bazario Seller", status: "active", createdAt: new Date() });
    return NextResponse.json({ ok: true, id: r.insertedId.toString() }, { status: 201 });
  } catch { return NextResponse.json({ error: "Product save nahi ho saka." }, { status: 500 }); }
}
