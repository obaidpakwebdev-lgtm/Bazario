import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { ObjectId } from "mongodb";
import { authOptions } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";

type Context = { params: { id: string } };

export async function PATCH(req: Request, { params }: Context) {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as any)?.id;
  if (!userId || !ObjectId.isValid(userId)) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  if (!ObjectId.isValid(params.id)) return NextResponse.json({ error: "Invalid product." }, { status: 400 });
  try {
    const body = await req.json();
    const title = String(body.title || "").trim().slice(0, 100);
    const description = String(body.description || "").trim().slice(0, 3000);
    const category = String(body.category || "").trim().slice(0, 60);
    const price = Number(body.price);
    const stock = Number(body.stock);
    const images = Array.isArray(body.images) ? body.images.filter((x: unknown) => typeof x === "string" && x.startsWith("https://")).slice(0, 5) : [];
    if (!title || !description || !category || !Number.isFinite(price) || price <= 0 || !Number.isInteger(stock) || stock < 0 || !images.length)
      return NextResponse.json({ error: "Check the product name, description, category, price, stock, and photos." }, { status: 400 });
    const result = await (await getDb()).collection("products").updateOne(
      { _id: new ObjectId(params.id), sellerId: new ObjectId(userId) },
      { $set: { title, description, category, price, stock, images, updatedAt: new Date(), status: stock > 0 ? "active" : "active" } }
    );
    if (!result.matchedCount) return NextResponse.json({ error: "Listing not found or you do not own it." }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Unable to update this listing." }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: Context) {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as any)?.id;
  if (!userId || !ObjectId.isValid(userId)) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  if (!ObjectId.isValid(params.id)) return NextResponse.json({ error: "Invalid product." }, { status: 400 });
  try {
    const result = await (await getDb()).collection("products").deleteOne({ _id: new ObjectId(params.id), sellerId: new ObjectId(userId) });
    if (!result.deletedCount) return NextResponse.json({ error: "Listing not found or you do not own it." }, { status: 404 });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Unable to delete this listing." }, { status: 500 });
  }
}
