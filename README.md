# Sociofy (`sociofy.online`)

Production single-page marketing website for **Sociofy.Online**, a social media marketing agency in Ormanjhi, Jharkhand, India.

Built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, and an interactive **Hairline** isometric crest sculpture (`hairline/hairline-sociofy.html` & `components/HairlineSociofy.tsx`) adopted from the Sociofy emblem.

---

## 1. Local Setup & Running

```bash
npm install
cp .env.example .env.local
# Fill in SMTP credentials in .env.local if testing live email sending
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## 2. Project Structure

```text
app/
  api/contact/route.ts      # Contact form POST handler (Nodemailer -> office.hellosociofyservices@gmail.com)
  api/newsletter/route.ts   # Newsletter signup POST handler
  globals.css               # OKLCH color tokens, typography rules, focus & marquee styles
  icon.svg                  # SVG favicon
  layout.tsx                # Fonts (Bricolage Grotesque + Plus Jakarta Sans), SEO, JSON-LD
  page.tsx                  # Single-page composition
  robots.ts                 # /robots.txt
  sitemap.ts                # /sitemap.xml
components/
  AboutSection.tsx
  AnnouncementBar.tsx
  BrandLogo.tsx             # Wordmark + /public/logo.svg swap point
  ContactSection.tsx
  Extras.tsx                # Cookie consent, Floating WhatsApp button, Back-to-top
  Footer.tsx
  HairlineSociofy.tsx       # Interactive isometric Sociofy crest in the Hero
  Header.tsx
  Hero.tsx
  InstaFeedsSection.tsx
  MotionProvider.tsx
  QuoteBanner.tsx
  ServicesMarquee.tsx
  ServicesSection.tsx
  TestimonialsSection.tsx
hairline/
  sociofy.js                # Source Hairline figure definition
  hairline-sociofy.html     # Standalone interactive Hairline figure deliverable
lib/
  siteConfig.ts             # Single source of truth for all copy, services, contact info, & feeds
public/
  logo.svg                  # Placeholder vector logo (replace with your final SVG)
  images/                   # Studio & InstaFeeds placeholder images
```

---

## 3. Editing Content & Swapping Images

1. **Copy, services, contact info, social URLs, testimonials, stats**:
   Edit `/lib/siteConfig.ts`. All phone (`+91 9155161614`), WhatsApp (`https://wa.me/919155161614`), email (`office.hellosociofyservices@gmail.com`), address, hours, services, and social links are centralized there.
2. **Logo**:
   Replace `/public/logo.svg` with your final vector logo, then set `brand.useSvgLogo: true` in `/lib/siteConfig.ts`.
3. **Photos**:
   Replace `/public/images/about-studio.png` and `/public/images/insta-1.png` through `insta-6.png` with your own agency photography, or update their paths in `/lib/siteConfig.ts`.
4. **Live Instagram Feed (`@sociofy.online`)**:
   - The site fetches your latest 6 posts via `/lib/instagram.ts` and `/app/api/instagram/route.ts` with 5-minute automatic revalidation so new Instagram posts appear live without redeploying.
   - Add **either** `INSTAGRAM_FEED_URL` (e.g. a free Behold.so JSON feed connected to `@sociofy.online`) **or** `INSTAGRAM_ACCESS_TOKEN` (official Instagram Graph API token) in `.env.local` / Vercel Environment Variables. Until a live credential is set, the 6 cards in `/lib/siteConfig.ts` serve as fallback content.

5. **Blogs & Private Writer Dashboard (`/admin`, `/blog`, `/blog/[slug]`)**:
   - **Local testing**: Works immediately out of the box using `/data/blogs.json` and `/public/uploads/blogs/` with default password `sociofy-admin`.
   - **Production setup (Supabase free tier — no credit card required)**:
     1. Create a free project at [supabase.com](https://supabase.com).
     2. Open **SQL Editor** in Supabase and run `/supabase/schema.sql` (creates the `blogs` table, read policies, and `blog-images` bucket).
     3. Add `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and `ADMIN_PASSWORD` to `.env.local` (and Vercel/Netlify Environment Variables).

---

## 4. Building & Deploying

### Production Build Check

```bash
npm run build
npm run start
```

### Option A: Deploy on Vercel (Recommended)

1. Push this repository to GitHub, GitLab, or Bitbucket.
2. Import the repository at [vercel.com/new](https://vercel.com/new).
3. Add environment variables from `.env.example` (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `CONTACT_TO_EMAIL`) in **Project Settings → Environment Variables**.
4. Click **Deploy**.
5. Go to **Project Settings → Domains** and add `sociofy.online` and `www.sociofy.online`.

### Option B: Deploy on Netlify

1. Connect the repository in Netlify (Next.js runtime is detected automatically).
2. Add the `.env.example` variables under **Site configuration → Environment variables**.
3. Deploy and add `sociofy.online` under **Domain management**.

### Pointing `sociofy.online` on GoDaddy to Your New Host

1. Sign in to **GoDaddy** → **My Products** → find `sociofy.online` → **DNS** (Manage Zones).
2. Delete any old GoDaddy Website Builder `A` records, parked IP records, or domain forwarding rules pointing to GoDaddy IPs.
3. **For Vercel**:
   - Add an `A` record: Host `@`, Value `76.76.21.21`, TTL `600 seconds`.
   - Add a `CNAME` record: Host `www`, Value `cname.vercel-dns.com`, TTL `600 seconds`.
4. **For Netlify** (if using Netlify instead):
   - Add an `A` record: Host `@`, Value `75.2.60.5`, TTL `600 seconds`.
   - Add a `CNAME` record: Host `www`, Value `<your-site-name>.netlify.app`, TTL `600 seconds`.
5. Wait 15–60 minutes for DNS propagation; Vercel/Netlify will automatically provision a free Let's Encrypt HTTPS certificate.

---

## 5. TODO Checklist Before Launch

- [ ] **Logo**: Replace `/public/logo.svg` with your final vector logo and set `useSvgLogo: true` in `/lib/siteConfig.ts`.
- [ ] **About Studio Photo**: Swap `/public/images/about-studio.png` with an authentic photo of your team or workspace.
- [ ] **Stats Counters**: Update the 3 placeholder numbers (`Brands Served`, `Posts Created`, `Campaigns Run`) in `/lib/siteConfig.ts` and set `isPlaceholder: false`.
- [ ] **InstaFeeds**: Connect the Instagram Graph API or replace `/public/images/insta-1.png`–`insta-6.png` and their captions in `/lib/siteConfig.ts`.
- [ ] **Testimonials**: Replace the 3 `[PLACEHOLDER]` reviews in `/lib/siteConfig.ts` with real client quotes, names, and companies (and set `isPlaceholder: false`).
- [ ] **Form & Newsletter Email Credentials**: Add `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, and `CONTACT_TO_EMAIL` in `.env.local` (or Vercel/Netlify environment variables) so `/api/contact` and `/api/newsletter` deliver emails to `office.hellosociofyservices@gmail.com`.
- [ ] **Offer Link**: Update `announcement.message` and `announcement.href` in `/lib/siteConfig.ts` whenever you run a new seasonal promotion.
