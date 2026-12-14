"use client";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {useSession,signOut} from "next-auth/react";
function Icon({name}:{name:string}){
 const paths:Record<string,React.ReactNode>={
 home:<><path d="m3 10 9-7 9 7"/><path d="M5 9v11h14V9M9 20v-6h6v6"/></>,
 search:<><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
 sell:<><path d="M12 3v18M3 12h18"/></>,
 user:<><circle cx="12" cy="8" r="4"/><path d="M5 21a7 7 0 0 1 14 0"/></>,
 shop:<><path d="M3 10h18l-1.3-6H4.3L3 10Z"/><path d="M5 10v10h14V10M9 20v-6h6v6"/></>,
 arrow:<><path d="M7 17 17 7M7 7h10v10"/></>
 };
 return <svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{paths[name]||paths.home}</svg>;
}
export default function Header(){
 const{data,status}=useSession();const pathname=usePathname();const active=(path:string)=>pathname===path?"active":"";
 const accountHref=status==="authenticated"?"/dashboard":"/login";
 return <>
 <header className="header"><div className="nav wrap">
  <Link href="/" className="logo" aria-label="Bazario home"><span className="logo-mark">b</span><span className="logo-word">baza<span>rio</span></span></Link>
  <nav className="desktop-nav" aria-label="Main navigation"><Link className={active("/")} href="/">Discover</Link><Link className={active("/sell")} href="/sell">Sell on Bazario</Link>{status==="authenticated"&&<Link className={active("/dashboard")} href="/dashboard"><Icon name="shop"/> My shop</Link>}</nav>
  <div className="nav-actions">{status==="authenticated"?<><Link className="nav-account" href="/dashboard"><Icon name="user"/><span>My account</span></Link><button className="nav-signout" onClick={()=>signOut({callbackUrl:"/"})}>Sign out</button></>:<><Link className="nav-signin" href="/login">Sign in</Link><Link className="btn nav-join" href="/register">Join free <Icon name="arrow"/></Link></>}</div>
 </div></header>
 <nav className="mobile-tabbar" aria-label="Mobile navigation">
  <Link className={active("/")} href="/"><Icon name="home"/><span>Home</span></Link>
  <Link href="/#discover"><Icon name="search"/><span>Discover</span></Link>
  <Link className="tab-sell" href="/sell"><span className="tab-plus"><Icon name="sell"/></span><span>Sell</span></Link>
  <Link className={active("/dashboard")} href={accountHref}><Icon name="shop"/><span>My shop</span></Link>
  <Link className={active("/seller-settings")} href={status==="authenticated"?"/seller-settings":"/login"}><Icon name="user"/><span>Account</span></Link>
 </nav>
 </>;
}
