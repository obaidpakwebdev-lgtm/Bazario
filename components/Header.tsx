"use client";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";

export default function Header() {
  const { data } = useSession();
  return <header className="header"><div className="nav wrap">
    <Link href="/" className="logo">baza<span>rio</span></Link>
    <nav aria-label="Main navigation">
      <Link href="/">Shop</Link>
      <Link href="/sell">Sell on Bazario</Link>
      <Link href="/cart">Cart</Link>
      {data ? <><Link href="/dashboard">My account</Link><button className="link-button" onClick={() => signOut({ callbackUrl: "/" })}>Sign out</button></> : <Link href="/login">Sign in</Link>}
    </nav>
  </div></header>;
}
