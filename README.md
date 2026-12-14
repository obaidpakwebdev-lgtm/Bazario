# Bazario

Multi-vendor marketplace built with Next.js, MongoDB Atlas, Auth.js, and Cloudinary.

## Features
- Google sign-in and email/password registration
- Product browsing and search
- Seller product listing with Cloudinary image uploads
- Shopping cart and Cash on Delivery checkout
- Buyer/seller order dashboard

## Local setup
1. Copy `.env.example` to `.env.local` and fill in the credentials.
2. Run `npm install`.
3. Run `npm run dev` and open http://localhost:3000.

Google OAuth local redirect URI: `http://localhost:3000/api/auth/callback/google`. For production, add `https://YOUR_DOMAIN/api/auth/callback/google` in Google Cloud Console.

Add all environment variables in Vercel Project Settings before deploying. Never commit `.env.local` or expose the Cloudinary API Secret.
