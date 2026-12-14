import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { ObjectId } from "mongodb";
import { authOptions } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user || !(session.user as any).id) return NextResponse.json({ error: "Please sign in to continue." }, { status: 401 });
  const id = new ObjectId((session.user as any).id);
  const rows = await (await getDb()).collection("orders").find({ $or: [{ buyerId: id }, { sellerId: id }] }).sort({ createdAt: -1 }).limit(100).toArray();
  return NextResponse.json(rows.map(o => ({ ...o, _id: o._id.toString(), buyerId: o.buyerId.toString(), sellerId: o.sellerId.toString() })));
}
export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user || !(session.user as any).id) return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
  try {
    const b = await req.json(), items = Array.isArray(b.items) ? b.items : [];
    const customerName = String(b.customerName || "").trim(), phone = String(b.phone || "").trim(), address = String(b.address || "").trim();
    if (!items.length || !customerName || !phone || !address) return NextResponse.json({ error: "Your cart, full name, phone number, and delivery address are required." }, { status: 400 });
    const db = await getDb(), ids = items.map((x: any) => ObjectId.isValid(x.productId) ? new ObjectId(x.productId) : null);
    if (ids.some((x: any) => !x)) return NextResponse.json({ error: "Invalid product." }, { status: 400 });
    const products = await db.collection("products").find({ _id: { $in: ids }, status: "active" }).toArray();
    if (products.length !== items.length) return NextResponse.json({ error: "One or more products are unavailable." }, { status: 400 });
    const map = new Map(products.map(p => [p._id.toString(), p])), groups = new Map<string, any[]>();
    for (const item of items) {
      const p: any = map.get(item.productId), qty = Math.max(1, Math.min(20, Number(item.quantity) || 1));
      if (!p || p.stock < qty) return NextResponse.json({ error: "The requested quantity is not available in stock." }, { status: 400 });
      const key = p.sellerId.toString(), group = groups.get(key) || [];
      group.push({ productId: p._id, title: p.title, image: p.images?.[0] || "", price: p.price, quantity: qty }); groups.set(key, group);
    }
    const orderIds = [];
    for (const [sellerId, lines] of groups) {
      const total = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
      const result = await db.collection("orders").insertOne({ buyerId: new ObjectId((session.user as any).id), sellerId: new ObjectId(sellerId), items: lines, total, customerName, phone, address, paymentMethod: "Cash on Delivery", status: "pending", createdAt: new Date() });
      orderIds.push(result.insertedId.toString());
      for (const line of lines) await db.collection("products").updateOne({ _id: line.productId, stock: { $gte: line.quantity } }, { $inc: { stock: -line.quantity } });
    }
    return NextResponse.json({ ok: true, orderIds }, { status: 201 });
  } catch { return NextResponse.json({ error: "Unable to place your order." }, { status: 500 }); }
}
