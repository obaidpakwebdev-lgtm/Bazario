import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { ObjectId } from "mongodb";
import { authOptions } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";

export async function GET() {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as any)?.id;
  if (!userId || !ObjectId.isValid(userId)) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  try {
    const rows = await (await getDb()).collection("products").find({ sellerId: new ObjectId(userId) }).sort({ createdAt: -1 }).toArray();
    return NextResponse.json(rows.map(p => ({ ...p, _id: p._id.toString(), sellerId: p.sellerId.toString() })));
  } catch {
    return NextResponse.json({ error: "Unable to load your listings." }, { status: 500 });
  }
}
