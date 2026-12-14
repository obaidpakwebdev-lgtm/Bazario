"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
type Product={_id:string;title:string;price:number;category:string;images:string[]};
type Shop={_id:string;shopName:string;shopBio:string;whatsapp:string;products:Product[]};
export default function ShopPage(){
 const {id}=useParams<{id:string}>();const [shop,setShop]=useState<Shop|null>(null);const [loading,setLoading]=useState(true);
 useEffect(()=>{fetch("/api/seller/"+id).then(r=>r.json()).then(d=>setShop(d?._id?d:null)).catch(()=>setShop(null)).finally(()=>setLoading(false))},[id]);
 if(loading)return <main className="wrap section">Loading shop...</main>;
 if(!shop)return <main className="wrap section"><div className="empty"><h3>Shop not found</h3><p>This seller's shop may not be available.</p><Link className="btn" href="/">Explore marketplace</Link></div></main>;
 const wa="https://wa.me/"+shop.whatsapp+"?text="+encodeURIComponent("Hi "+shop.shopName+", I found your shop on Bazario and would like to know more.");
 return <main className="wrap section"><section className="seller-cta" style={{marginBottom:34}}><div><p className="section-kicker">INDEPENDENT SELLER</p><h1 style={{fontFamily:"Manrope",fontSize:34,margin:"0 0 9px"}}>{shop.shopName}</h1><p>{shop.shopBio}</p><p className="muted" style={{marginTop:12}}>{shop.products.length} products listed</p></div><a className="btn" href={wa} target="_blank" rel="noopener noreferrer">Chat with this seller on WhatsApp ↗</a></section><div className="section-head"><div><p className="section-kicker">SHOP COLLECTION</p><h2>Products from {shop.shopName}</h2></div></div>{shop.products.length?<div className="grid">{shop.products.map(p=><Link className="product" href={"/product/"+p._id} key={p._id}><img src={p.images?.[0]||"https://placehold.co/600x450/f0f4f0/66806e?text=Bazario"} alt={p.title}/><div className="product-body"><p className="muted" style={{margin:"0 0 7px"}}>{p.category}</p><h3>{p.title}</h3><div className="price">Rs. {Number(p.price).toLocaleString("en-PK")}</div></div></Link>)}</div>:<div className="empty"><h3>No products listed yet</h3><p>This seller will add products soon.</p></div>}</main>;
}