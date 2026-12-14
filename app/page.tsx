"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

type Product = { _id: string; title: string; price: number; category: string; images: string[]; sellerName: string };

const categories = [
  { name: "Electronics", icon: "⌁", tone: "mint" },
  { name: "Fashion", icon: "✳", tone: "peach" },
  { name: "Home & Living", icon: "⌂", tone: "blue" },
  { name: "Beauty", icon: "✧", tone: "pink" },
  { name: "Sports", icon: "↗", tone: "yellow" },
  { name: "Accessories", icon: "◇", tone: "lavender" },
];

export default function Home() {
  const [products, setProducts] = useState<Product[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  async function load(search = "") {
    setLoading(true);
    try {
      const response = await fetch("/api/products?q=" + encodeURIComponent(search));
      const data = await response.json();
      setProducts(Array.isArray(data) ? data : []);
    } catch { setProducts([]); }
    finally { setLoading(false); }
  }
  useEffect(() => { load(); }, []);
  return <>
    <section className="hero">
      <div className="wrap">
        <p style={{fontSize:12,fontWeight:800,letterSpacing:2,textTransform:"uppercase",color:"#a9e6bd",marginBottom:18}}>Pakistan's online marketplace</p>
        <h1>Find your next favourite thing.</h1>
        <p>Discover great products from independent sellers across Pakistan. Shop with confidence, or turn your passion into a business.</p>
        <form className="search" onSubmit={event => { event.preventDefault(); load(query); }}>
          <input aria-label="Search products" value={query} onChange={event => setQuery(event.target.value)} placeholder="Search for products, brands and more..." />
          <button className="btn" type="submit">Search products</button>
        </form>
        <div style={{display:"flex",gap:22,flexWrap:"wrap",marginTop:25,color:"#d5e9dc",fontSize:13}}>
          <span>✓ Cash on Delivery</span><span>✓ Independent local sellers</span><span>✓ Easy online shopping</span>
        </div>
      </div>
    </section>
    <main className="wrap">
      <section className="section" style={{paddingBottom:20}}>
        <div className="section-head"><div><p className="muted" style={{textTransform:"uppercase",letterSpacing:1.5,fontWeight:800,margin:"0 0 7px"}}>Explore the marketplace</p><h2>Shop by category</h2></div></div>
        <div className="grid" style={{gridTemplateColumns:"repeat(6,minmax(0,1fr))"}}>
          {categories.map((category,index)=><button key={category.name} onClick={()=>{setQuery(category.name);load(category.name)}} style={{border:"1px solid #e7ece8",borderRadius:15,padding:"20px 10px",background:"#fff",cursor:"pointer",textAlign:"center",color:"#24372b"}}>
            <span style={{display:"grid",placeItems:"center",width:48,height:48,borderRadius:15,margin:"0 auto 12px",background:["#e8f6ed","#fff0e8","#eaf2ff","#fcecf3","#fff6df","#f1edff"][index],fontSize:25}}>{category.icon}</span>
            <strong style={{fontSize:13}}>{category.name}</strong>
          </button>)}
        </div>
      </section>
      <section className="section">
        <div className="section-head"><div><p className="muted" style={{textTransform:"uppercase",letterSpacing:1.5,fontWeight:800,margin:"0 0 7px"}}>Handpicked for you</p><h2>Latest products</h2></div><Link className="btn secondary" href="/sell">Start selling</Link></div>
        {loading ? <p className="muted">Loading products...</p> : products.length ? <div className="grid">
          {products.map(product=><Link className="product" href={"/product/"+product._id} key={product._id}>
            <img src={product.images?.[0]||"https://placehold.co/600x450/f0f4f0/66806e?text=Bazario"} alt={product.title}/>
            <div className="product-body"><p className="muted" style={{margin:"0 0 7px"}}>{product.category}</p><h3>{product.title}</h3><div className="price">Rs. {Number(product.price).toLocaleString("en-PK")}</div><p className="muted" style={{margin:"9px 0 0"}}>Sold by {product.sellerName}</p></div>
          </Link>)}
        </div> : <div className="empty"><h3>No products found yet</h3><p>Be the first to discover or list something great on Bazario.</p><Link className="btn" href="/sell">List your first product</Link></div>}
      </section>
      <section style={{padding:"0 0 64px"}}>
        <div style={{background:"#eaf4ed",borderRadius:20,padding:"34px 38px",display:"flex",alignItems:"center",justifyContent:"space-between",gap:24,flexWrap:"wrap"}}>
          <div><p className="muted" style={{textTransform:"uppercase",letterSpacing:1.4,fontWeight:800,margin:"0 0 8px"}}>Grow with Bazario</p><h2 style={{fontFamily:"Manrope",fontSize:27,letterSpacing:-1,margin:"0 0 8px"}}>Have something to sell?</h2><p style={{margin:0,color:"#63736a"}}>Open your shop and reach customers across Pakistan.</p></div>
          <Link href="/sell" className="btn">Become a seller <span aria-hidden>→</span></Link>
        </div>
      </section>
    </main>
  </>;
}
