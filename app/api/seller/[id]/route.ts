import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongodb";

export async function GET(_req: Request, { params }: { params: { id: string } }) {
  if (!ObjectId.isValid(params.id)) return NextResponse.json({ error: "Seller not found." }, { status: 404 });
  try {
    const db = await getDb();
    const seller = await db.collection("users").findOne(
      { _id: new ObjectId(params.id) },
      { projection: { name: 1, shopName: 1, shopBio: 1, whatsapp: 1, createdAt: 1 } }
    );
    if (!seller || !seller.whatsapp) return NextResponse.json({ error: "Seller not found." }, { status: 404 });
    const products = await db.collection("products").find({ sellerId: seller._id, status: "active" }).sort({ createdAt: -1 }).toArray();
    return NextResponse.json({
      _id: seller._id.toString(), shopName: seller.shopName || seller.name || "Bazario Seller",
      shopBio: seller.shopBio || "Discover products from this independent seller.",
      whatsapp: seller.whatsapp,
      products: products.map(p => ({ ...p, _id: p._id.toString(), sellerId: p.sellerId.toString() }))
    });
  } catch {
    return NextResponse.json({ error: "Unable to load this shop." }, { status: 500 });
  }
}