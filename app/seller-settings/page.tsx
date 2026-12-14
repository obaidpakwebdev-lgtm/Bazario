"use client";
import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function SellerSettings() {
  const { status } = useSession();
  const router = useRouter();
  const [shopName, setShopName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [shopBio, setShopBio] = useState("");
  const [sellerId, setSellerId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  useEffect(() => {
    if (status === "unauthenticated") router.replace("/login");
    if (status === "authenticated") fetch("/api/seller/profile").then(async r => {
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Unable to load seller settings.");
      setShopName(d.shopName); setWhatsapp(d.whatsapp); setShopBio(d.shopBio);
    }).catch(e => setError(e.message)).finally(() => setLoading(false));
  }, [status, router]);
  async function save(e: React.FormEvent) {
    e.preventDefault(); setSaving(true); setError(""); setSuccess("");
    try {
      const r = await fetch("/api/seller/profile", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ shopName, whatsapp, shopBio }) });
      const d = await r.json(); if (!r.ok) throw new Error(d.error || "Unable to save settings.");
      setSuccess("Your seller profile is saved. Your WhatsApp contact is now connected to your listings.");
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to save settings."); }
    finally { setSaving(false); }
  }
  if (status === "loading" || loading) return <main className="wrap section">Loading seller settings...</main>;
  return <main className="wrap"><div className="page-top"><p className="eyebrow">SELLER STUDIO</p><h1>Your shop settings</h1><p>Set up your public shop and the WhatsApp number customers will contact.</p></div><section className="panel" style={{maxWidth:760,margin:"22px auto 55px"}}><div style={{display:"flex",justifyContent:"space-between",gap:16,alignItems:"center",marginBottom:22}}><div><h2 style={{fontFamily:"Manrope",margin:0,fontSize:21}}>Public seller profile</h2><p className="muted" style={{margin:"6px 0 0"}}>These details appear on your shop and product listings.</p></div><span className="badge">Seller profile</span></div>{error&&<p className="error">{error}</p>}{success&&<p className="success">{success}</p>}<form className="form-grid" onSubmit={save}><div className="field"><label htmlFor="shopName">Shop name</label><input id="shopName" required maxLength={60} placeholder="e.g. Ayesha Fashion Store" value={shopName} onChange={e=>setShopName(e.target.value)}/></div><div className="field"><label htmlFor="whatsapp">WhatsApp number</label><input id="whatsapp" required inputMode="tel" placeholder="923001234567" value={whatsapp} onChange={e=>setWhatsapp(e.target.value)}/><small className="form-note">Include country code. For Pakistan, use 92 followed by your mobile number, without the leading zero. Example: 923001234567.</small></div><div className="field"><label htmlFor="shopBio">About your shop</label><textarea id="shopBio" rows={4} maxLength={300} placeholder="Tell customers what you sell and what makes your shop special..." value={shopBio} onChange={e=>setShopBio(e.target.value)}/></div><button className="btn" disabled={saving}>{saving?"Saving settings...":"Save seller profile →"}</button></form><div style={{borderTop:"1px solid #e8eee9",marginTop:26,paddingTop:20}}><strong>How WhatsApp contact works</strong><p className="form-note">When a customer opens one of your products and taps “Chat on WhatsApp”, a conversation opens directly with this number and includes the product name and link.</p></div><div className="row" style={{marginTop:20}}><Link href="/dashboard" className="btn outline">Back to dashboard</Link><Link href="/sell" className="btn secondary">List a product</Link></div></section></main>;
}