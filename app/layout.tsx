import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Plus_Jakarta_Sans } from "next/font/google";
import { siteConfig } from "@/lib/siteConfig";
import { AstryxProvider } from "@/components/AstryxProvider";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-bricolage",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: siteConfig.brand.themeColor,
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.brand.domain),
  title: "Sociofy | Social Media Marketing Agency in Ormanjhi, Jharkhand",
  description: siteConfig.brand.description,
  keywords: [
    "Sociofy",
    "Sociofy.Online",
    "social media marketing agency",
    "Ormanjhi",
    "Jharkhand",
    "Ranchi digital marketing",
    "content marketing",
    "performance marketing",
    "influencer marketing",
    "SEO",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: siteConfig.brand.domain,
    title: "Sociofy | Social Media Marketing Agency in Ormanjhi, Jharkhand",
    description: siteConfig.brand.description,
    siteName: siteConfig.brand.legalName,
    locale: "en_IN",
    images: [
      {
        url: "/logo.jpg",
        width: 1024,
        height: 1024,
        alt: "Sociofy — Ideas, Content, Growth — A Digital Marketing Agency",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Sociofy | Social Media Marketing Agency in Ormanjhi, Jharkhand",
    description: siteConfig.brand.description,
    images: ["/logo.jpg"],
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "MarketingAgency",
  name: siteConfig.brand.legalName,
  alternateName: siteConfig.brand.name,
  url: siteConfig.brand.domain,
  logo: `${siteConfig.brand.domain}/logo.jpg`,
  image: `${siteConfig.brand.domain}/logo.jpg`,
  description: siteConfig.brand.description,
  telephone: siteConfig.contact.phoneFormatted,
  email: siteConfig.contact.email,
  address: {
    "@type": "PostalAddress",
    streetAddress: siteConfig.contact.streetAddress,
    addressLocality: siteConfig.contact.city,
    addressRegion: siteConfig.contact.region,
    addressCountry: "IN",
  },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      opens: "09:00",
      closes: "17:00",
    },
  ],
  sameAs: [
    siteConfig.socials.facebook,
    siteConfig.socials.instagram,
    siteConfig.socials.linkedin,
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${bricolage.variable} ${jakarta.variable}`}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <AstryxProvider>{children}</AstryxProvider>
      </body>
    </html>
  );
}
