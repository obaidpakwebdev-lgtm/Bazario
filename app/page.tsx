"use client";
import {useEffect,useState} from "react";
import Link from "next/link";
type Product={_id:string;title:string;price:number;category:string;images:string[];sellerName:string};
const categories=[
 {name:"Electronics",icon:"▣",tone:"mint",count:"Gadgets & tech"},
 {name:"Fashion",icon:"◇",tone:"peach",count:"Wear it your way"},
 {name:"Home & Living",icon:"⌂",tone:"blue",count:"Make it yours"},
 {name:"Beauty",icon:"✧",tone:"pink",count:"Everyday glow"},
 {name:"Sports",icon:"↗",tone:"yellow",count:"Move better"},
 {name:"Accessories",icon:"◈",tone:"lavender",count:"Little details"}
];
const money=(n:number)=>"Rs. "+Number(n||0).toLocaleString("en-PK");
function Icon({name}:{name:string}){const p:Record<string,React.ReactNode>={search:<><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,arrow:<><path d="M5 12h14M13 6l6 6-6 6"/></>,shield:<><path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/></>,zap:<><path d="m13 2-3 9h7L11 22l2-9H6l7-11Z"/></>,heart:<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z"/>,store:<><path d="M3 10h18l-1.5-6h-15L3 10Z"/><path d="M5 10v10h14V10M9 20v-6h6v6"/></>};return <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{p[name]||p.arrow}</svg>}
export default function Home(){
 const[products,setProducts]=useState<Product[]>([]),[query,setQuery]=useState(""),[loading,setLoading]=useState(true),[searched,setSearched]=useState(false);
 async function load(q=""){setLoading(true);setSearched(Boolean(q));try{const r=await fetch("/api/products?q="+encodeURIComponent(q)),d=await r.json();setProducts(Array.isArray(d)?d:[])}catch{setProducts([])}finally{setLoading(false)}}
 useEffect(()=>{load()},[]);
 return <main>
  <section className="market-hero"><div className="hero-glow hero-glow-one"/><div className="hero-glow hero-glow-two"/><div className="wrap hero-layout">
   <div className="hero-content"><div className="hero-pill"><span className="live-dot"/> PAKISTAN'S SOCIAL COMMERCE MARKETPLACE</div><h1>Find your next<br/><em>favourite thing.</em></h1><p className="hero-copy">Discover standout products from independent sellers. Love something? Connect with the seller directly.</p>
    <form className="hero-search" onSubmit={e=>{e.preventDefault();load(query);document.getElementById("discover")?.scrollIntoView({behavior:"smooth"})}}><Icon name="search"/><input aria-label="Search products" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search products, brands and more..."/><button type="submit">Search</button></form>
    <div className="hero-trust"><span><Icon name="shield"/> Direct seller connection</span><span><Icon name="zap"/> New finds every day</span></div>
   </div>
   <div className="hero-art" aria-label="Bazario marketplace highlights"><div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/><div className="art-main-card"><div className="art-topline"><span className="art-live"/> CURATED FOR YOU <span>✳</span></div><div className="art-tiles"><div className="art-tile art-tile-one"><span>STYLE</span><b>Make<br/>a move.</b><i>↗</i></div><div className="art-tile art-tile-two"><span>TECH</span><b>Smart<br/>living.</b><i>⌁</i></div><div className="art-tile art-tile-three"><span>HOME</span><b>Love your<br/>space.</b><i>⌂</i></div></div><div className="art-bottom"><span className="avatar-stack"><i>✦</i><i>✿</i><i>◈</i></span><span><b>Local sellers.</b><br/>One great marketplace.</span><span className="art-arrow">↗</span></div></div><div className="float-chip chip-top"><span>✦</span> Discover something new</div><div className="float-chip chip-bottom"><span>✓</span> Chat directly on WhatsApp</div></div>
  </div><div className="hero-bottom-line"><div className="wrap"><span>SHOP INDEPENDENT</span><i/><span>SUPPORT LOCAL SELLERS</span><i/><span>CONNECT DIRECTLY</span></div></div></section>
  <div className="wrap">
   <section className="category-section" id="categories"><div className="section-heading"><div><span className="eyebrow">A WORLD OF FINDS</span><h2>Explore by category</h2><p>Whatever you're looking for, start here.</p></div><Link href="#discover" className="text-link">Explore marketplace <Icon name="arrow"/></Link></div>
    <div className="category-grid">{categories.map(c=><button className="category-card" key={c.name} onClick={()=>{setQuery(c.name);load(c.name);document.getElementById("discover")?.scrollIntoView({behavior:"smooth"})}}><span className={"category-art "+c.tone}>{c.icon}</span><span className="category-meta"><b>{c.name}</b><small>{c.count}</small></span><span className="category-arrow">↗</span></button>)}</div>
   </section>
   <section className="products-section" id="discover"><div className="section-heading"><div><span className="eyebrow">{searched?"SEARCH RESULTS":"THE LATEST FINDS"}</span><h2>{searched?"Your search":"Fresh on Bazario"}</h2><p>{searched?"Products matching your search.":"New discoveries from independent sellers."}</p></div><Link href="/sell" className="text-link">Become a seller <Icon name="arrow"/></Link></div>
    {loading?<div className="loading-grid">{[1,2,3,4].map(x=><div className="skeleton" key={x}><i/><span/><span/></div>)}</div>:products.length?<div className="product-grid">{products.map(p=><Link className="product-card" href={"/product/"+p._id} key={p._id}><div className="product-image-wrap"><img src={p.images?.[0]||"https://placehold.co/600x450/f0f4f0/66806e?text=Bazario"} alt={p.title}/><span className="product-category">{p.category}</span><span className="product-open">↗</span></div><div className="product-card-body"><h3>{p.title}</h3><div className="product-card-bottom"><b>{money(p.price)}</b><span>View item ↗</span></div><p><span className="seller-dot"/> {p.sellerName||"Independent seller"}</p></div></Link>)}</div>:<div className="empty-state"><span className="empty-icon">✳</span><h3>{searched?"No matches just yet":"Your next favourite is almost here."}</h3><p>{searched?"Try another search or explore a category.":"Be among the first to discover something great. Sellers are getting ready to join."}</p><Link className="btn" href="/sell">List a product <Icon name="arrow"/></Link></div>}
   </section>
   <section className="seller-banner"><div className="seller-banner-icon"><Icon name="store"/></div><div className="seller-banner-copy"><span className="eyebrow">HAVE SOMETHING TO SELL?</span><h2>Your products deserve<br/>to be discovered.</h2><p>Open your free shop, showcase what you make, and chat with customers directly.</p><Link href="/sell" className="btn btn-light">Start selling for free <Icon name="arrow"/></Link></div><div className="banner-decoration">B.</div></section>
   <section className="promise-row"><div><span className="promise-icon"><Icon name="shield"/></span><b>Shop with confidence</b><small>Connect with sellers directly</small></div><div><span className="promise-icon"><Icon name="heart"/></span><b>Support small businesses</b><small>Discover independent shops</small></div><div><span className="promise-icon"><Icon name="zap"/></span><b>Simple conversations</b><small>Questions? Chat on WhatsApp</small></div></section>
  </div>
 </main>
}