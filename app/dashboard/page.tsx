"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";

type Product = { _id: string; title: string; description: string; category: string; price: number; stock: number; images: string[]; status: string; createdAt?: string };
type Draft = { title: string; description: string; category: string; price: string; stock: string; images: string };
const categories = ["Electronics", "Fashion", "Home & Living", "Beauty", "Sports", "Automotive", "Accessories", "Other"];
const money = (n: number) => "Rs. " + Number(n || 0).toLocaleString("en-PK");
function Icon({ name }: { name: "box" | "plus" | "eye" | "edit" | "trash" | "shop" | "settings" | "search" | "close" | "check" | "external" }) {
 const paths: Record<string, React.ReactNode> = {
  box:<><path d="m12 3 9 5-9 5-9-5 9-5Z"/><path d="M3 8v8l9 5 9-5V8M12 13v8"/></>,
  plus:<><path d="M12 5v14M5 12h14"/></>,
  eye:<><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></>,
  edit:<><path d="m15 5 4 4M4 20l4-.8L19 8a2.1 2.1 0 0 0-3-3L5 16l-1 4Z"/></>,
  trash:<><path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6"/></>,
  shop:<><path d="M3 10h18l-1.3-6H4.3L3 10Z"/><path d="M5 10v10h14V10M9 20v-6h6v6"/></>,
  settings:<><circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.5.9L16 20.5h-2.8l-.4-1.8a8 8 0 0 1-1.6-.7l-1.7.7-1.4-2.4 1.4-1.2a7 7 0 0 1 0-1.8l-1.4-1.2 1.4-2.4 1.7.7a8 8 0 0 1 1.6-.7l.4-1.8H16l.4 1.8a8 8 0 0 1 1.5.9l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1-.2 1.6Z"/></>,
  search:<><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
  close:<><path d="m6 6 12 12M18 6 6 18"/></>,
  check:<path d="m5 12 4 4L19 6"/>,
  external:<><path d="M14 4h6v6M20 4l-9 9"/><path d="M18 13v6H5V6h6"/></>
 };
 return <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}
export default function Dashboard() {
 const { data, status } = useSession();
 const [products, setProducts] = useState<Product[]>([]);
 const [shop, setShop] = useState<{shopName?:string;whatsapp?:string}>({});
 const [loading, setLoading] = useState(true);
 const [error, setError] = useState("");
 const [notice, setNotice] = useState("");
 const [query, setQuery] = useState("");
 const [filter, setFilter] = useState("all");
 const [editing, setEditing] = useState<string|null>(null);
 const [draft, setDraft] = useState<Draft|null>(null);
 const [saving, setSaving] = useState(false);
 const [deleting, setDeleting] = useState<string|null>(null);

 const load = useCallback(async () => {
  setLoading(true); setError("");
  try {
   const [pr, sr] = await Promise.all([fetch("/api/seller/products"), fetch("/api/seller/profile")]);
   const pd = await pr.json(), sd = await sr.json();
   if (!pr.ok) throw new Error(pd.error || "Unable to load your listings.");
   setProducts(Array.isArray(pd) ? pd : []);
   if (sr.ok) setShop(sd);
  } catch(e) { setError(e instanceof Error ? e.message : "Unable to load your seller studio."); }
  finally { setLoading(false); }
 }, []);
 useEffect(() => { if (status === "authenticated") load(); else if (status !== "loading") setLoading(false); }, [status, load]);

 const activeCount = products.filter(p=>p.status==="active" && p.stock>0).length;
 const outCount = products.filter(p=>p.stock<=0).length;
 const filtered = useMemo(()=>products.filter(p=>(filter==="all" || (filter==="active" ? p.status==="active" && p.stock>0 : p.stock<=0)).filter ? false : true),[products,filter]);
 const visible = useMemo(()=>products.filter(p=>{
  const matchesFilter = filter==="all" || (filter==="active" ? p.status==="active" && p.stock>0 : p.stock<=0);
  const matchesQuery = (p.title+" "+p.category).toLowerCase().includes(query.toLowerCase());
  return matchesFilter && matchesQuery;
 }),[products,filter,query]);
 function startEdit(p:Product) {
  setEditing(p._id); setNotice(""); setDraft({title:p.title,description:p.description,category:p.category,price:String(p.price),stock:String(p.stock),images:(p.images||[]).join("\n")});
 }
 async function saveEdit(e:React.FormEvent) {
  e.preventDefault(); if(!editing || !draft) return;
  setSaving(true); setError(""); setNotice("");
  try {
   const r=await fetch("/api/seller/products/"+editing,{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({...draft,price:Number(draft.price),stock:Number(draft.stock),images:draft.images.split("\n").map(x=>x.trim()).filter(Boolean)})});
   const d=await r.json(); if(!r.ok) throw new Error(d.error||"Unable to update listing.");
   setNotice("Your product changes have been saved."); setEditing(null); setDraft(null); await load();
  } catch(e) { setError(e instanceof Error?e.message:"Unable to update listing."); }
  finally { setSaving(false); }
 }
 async function removeProduct(p:Product) {
  if(!window.confirm("Delete “"+p.title+"”? This action cannot be undone.")) return;
  setDeleting(p._id); setError(""); setNotice("");
  try { const r=await fetch("/api/seller/products/"+p._id,{method:"DELETE"}),d=await r.json(); if(!r.ok) throw new Error(d.error||"Unable to delete listing."); setProducts(old=>old.filter(x=>x._id!==p._id));setNotice("Product deleted successfully."); }
  catch(e) { setError(e instanceof Error?e.message:"Unable to delete listing."); }
  finally { setDeleting(null); }
 }
 if(status==="loading") return <main className="wrap section"><div className="studio-loading">Preparing your seller studio…</div></main>;
 if(!data) return <main className="wrap"><section className="panel"><h1>Your seller studio</h1><p className="panel-intro">Sign in to manage your products and shop.</p><Link className="btn" href="/login">Sign in →</Link></section></main>;

 return <main className="wrap studio-page">
  <section className="studio-hero">
   <div className="studio-hero-top"><div><span className="studio-overline"><i/> SELLER WORKSPACE</span><h1>Welcome back, {data.user?.name?.split(" ")[0]||"seller"}.</h1><p>Your business, your products, all in one place.</p></div><Link href="/sell" className="studio-primary"><Icon name="plus"/> Add a product</Link></div>
   <div className="studio-quicklinks"><Link href="/seller-settings"><Icon name="settings"/> Shop settings</Link><Link href={shop.whatsapp?"https://wa.me/"+shop.whatsapp.replace(/\D/g,""):"/seller-settings"} target={shop.whatsapp?"_blank":undefined}><Icon name="shop"/> {shop.whatsapp?"Open your WhatsApp":"Set up WhatsApp"}</Link><Link href="/"><Icon name="external"/> View marketplace</Link></div>
  </section>
  <section className="studio-stats">
   <article><span className="studio-stat-icon"><Icon name="box"/></span><div><small>Total listings</small><strong>{products.length}</strong><span>Products you've published</span></div></article>
   <article><span className="studio-stat-icon is-live"><Icon name="check"/></span><div><small>Available</small><strong>{activeCount}</strong><span>Visible to customers</span></div></article>
   <article><span className="studio-stat-icon is-muted"><Icon name="eye"/></span><div><small>Out of stock</small><strong>{outCount}</strong><span>Need a stock update</span></div></article>
  </section>
  <section className="studio-listings">
   <div className="studio-listing-heading"><div><span className="studio-overline">YOUR CATALOGUE</span><h2>Manage products</h2><p>Update your listings, pricing and availability whenever you need.</p></div><Link href="/sell" className="studio-add-mobile"><Icon name="plus"/> Add product</Link></div>
   {error&&<div className="studio-alert is-error" role="alert">{error}</div>}{notice&&<div className="studio-alert is-success" role="status">{notice}</div>}
   <div className="studio-toolbar"><label className="studio-search"><Icon name="search"/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search your products…"/></label><div className="studio-filters"><button className={filter==="all"?"selected":""} onClick={()=>setFilter("all")}>All <b>{products.length}</b></button><button className={filter==="active"?"selected":""} onClick={()=>setFilter("active")}>Available <b>{activeCount}</b></button><button className={filter==="out"?"selected":""} onClick={()=>setFilter("out")}>Out of stock <b>{outCount}</b></button></div></div>
   {loading?<div className="studio-empty"><p>Loading your product catalogue…</p></div>:visible.length===0?<div className="studio-empty"><span><Icon name="box"/></span><h3>{products.length?"No matching products":"Your shop starts with one great product."}</h3><p>{products.length?"Try a different search or filter.":"Publish your first listing and let customers discover your products."}</p>{!products.length&&<Link href="/sell" className="studio-primary"><Icon name="plus"/> List your first product</Link>}</div>:
    <div className="studio-product-list">{visible.map(p=><article className="studio-product" key={p._id}>
     <div className="studio-product-main"><Link href={"/product/"+p._id} className="studio-product-image"><img src={p.images?.[0]||"https://placehold.co/180x180/f0f4f0/66806e?text=Product"} alt={p.title}/></Link><div className="studio-product-info"><div className="studio-product-tags"><span>{p.category}</span><span className={p.stock>0&&p.status==="active"?"is-live":"is-out"}>{p.stock>0&&p.status==="active"?"Available":"Out of stock"}</span></div><Link href={"/product/"+p._id} className="studio-product-title">{p.title}</Link><div className="studio-product-meta"><strong>{money(p.price)}</strong><span>{p.stock} in stock</span></div></div></div>
     <div className="studio-product-actions"><Link href={"/product/"+p._id} aria-label={"View "+p.title}><Icon name="eye"/> <span>View</span></Link><button onClick={()=>editing===p._id?(setEditing(null),setDraft(null)):startEdit(p)}><Icon name={editing===p._id?"close":"edit"}/> <span>{editing===p._id?"Close":"Edit"}</span></button><button className="is-delete" onClick={()=>removeProduct(p)} disabled={deleting===p._id}><Icon name="trash"/> <span>{deleting===p._id?"Deleting…":"Delete"}</span></button></div>
     {editing===p._id&&draft&&<form className="studio-edit-form" onSubmit={saveEdit}><div className="studio-edit-head"><div><b>Edit product</b><small>Changes will appear on your public listing.</small></div><button type="button" onClick={()=>{setEditing(null);setDraft(null)}} aria-label="Close editor"><Icon name="close"/></button></div><div className="studio-edit-grid"><label>Product name<input required maxLength={100} value={draft.title} onChange={e=>setDraft({...draft,title:e.target.value})}/></label><label>Category<select value={draft.category} onChange={e=>setDraft({...draft,category:e.target.value})}>{categories.map(c=><option key={c}>{c}</option>)}</select></label><label>Price (PKR)<input type="number" min="1" required value={draft.price} onChange={e=>setDraft({...draft,price:e.target.value})}/></label><label>Available stock<input type="number" min="0" step="1" required value={draft.stock} onChange={e=>setDraft({...draft,stock:e.target.value})}/></label><label className="studio-edit-wide">Description<textarea rows={4} required value={draft.description} onChange={e=>setDraft({...draft,description:e.target.value})}/></label><label className="studio-edit-wide">Product image URLs <textarea rows={3} value={draft.images} onChange={e=>setDraft({...draft,images:e.target.value})}/><small>One secure image URL per line, up to five.</small></label></div><div className="studio-edit-actions"><button type="button" className="studio-cancel" onClick={()=>{setEditing(null);setDraft(null)}}>Cancel</button><button className="studio-save" disabled={saving}>{saving?"Saving changes…":"Save changes"}</button></div></form>}
    </article>)}</div>}
  </section>
  <section className="studio-help"><div><span className="studio-help-icon">↗</span><div><b>Buyers contact you directly</b><p>Keep your WhatsApp number up to date so customers can ask questions and place orders with you.</p></div></div><Link href="/seller-settings">Review shop settings →</Link></section>
 </main>;
}
