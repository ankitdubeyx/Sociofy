// =============================================================================
// Sociofy Centralized Site Configuration & Editable Content
// =============================================================================
// All contact details, copy, services, stats, social feeds, and testimonials
// live here so you can update content without touching React components.
// Search for `TODO:` comments below to find placeholder items to replace.
// =============================================================================

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
  iconName:
    | "Share2"
    | "Clapperboard"
    | "TrendingUp"
    | "SearchCheck"
    | "Users"
    | "Compass"
    | "Sparkles";
  ctaLabel: string;
  href: string;
  actionType: "email" | "phone";
}

export interface StatCounterItem {
  id: string;
  label: string;
  value: number;
  suffix: string;
  /** TODO: Replace placeholder values with verified agency metrics */
  isPlaceholder: boolean;
}

export interface InstaFeedItem {
  id: string;
  /** TODO: Supply `image` from live Instagram Graph API / embed for all 6 cards */
  image?: string;
  alt: string;
  category: string;
  headline?: string;
  caption: string;
  detailPoints?: string[];
  likesLabel: string;
  dateLabel: string;
  permalink: string;
}

export interface TestimonialItem {
  id: string;
  /** TODO: Replace with real client quote, name, role, and company */
  isPlaceholder: boolean;
  quote: string;
  author: string;
  role: string;
  company: string;
}

export const siteConfig = {
  brand: {
    name: "Sociofy",
    legalName: "Sociofy.Online",
    tagline: "Let Your Brand Socially Fly!",
    description:
      "Sociofy is your brand's hype squad: digital growth marketing, content, performance marketing, SEO, influencer marketing and brand strategy. Let your brand socially fly!",
    domain: "https://sociofy.online",
    themeColor: "#111214",
    logoPath: "/logo-mark.png",
    logoDarkPath: "/logo-mark-dark.png",
    fullLogoPath: "/logo-mark.png",
    fullLogoDarkPath: "/logo-mark-dark.png",
    useSvgLogo: true,
  },

  contact: {
    // Note: Unified to India (+91) across all tel: and WhatsApp links
    phoneDisplay: "9155161614",
    phoneFormatted: "+91 9155161614",
    phoneHref: "tel:+919155161614",
    whatsappNumber: "919155161614",
    whatsappUrl: "https://wa.me/919155161614",
    whatsappPrefilledUrl:
      "https://wa.me/919155161614?text=Hi%20Sociofy%2C%20I%20would%20love%20to%20discuss%20growing%20my%20brand!",
    email: "office.hellosociofyservices@gmail.com",
    emailHref: "mailto:office.hellosociofyservices@gmail.com",
    addressLines: ["Sociofy.Online", "Thana Chowk, NH-33, Ormanjhi, Jharkhand, India"],
    streetAddress: "Thana Chowk, NH-33, Ormanjhi",
    city: "Ormanjhi",
    region: "Jharkhand",
    country: "India",
    hours: "09:00 am – 05:00 pm",
    // Ormanjhi, Jharkhand coordinates (23°28'57.3"N 85°28'41.5"E)
    coordinatesLabel: "23°28'57.3\"N 85°28'41.5\"E",
    mapUrl: "https://maps.google.com/?q=23.482583,85.478194",
    mapEmbedUrl:
      "https://maps.google.com/maps?q=23.482583,85.478194&t=&z=16&ie=UTF8&iwloc=&output=embed",
  },

  socials: {
    facebook: "https://www.facebook.com/703114032881389",
    instagram: "https://www.instagram.com/sociofy.online/",
    linkedin: "https://www.linkedin.com/company/107495985/",
  },

  navigation: [
    { label: "Home", href: "#home" },
    { label: "About", href: "#about" },
    { label: "Services", href: "#services" },
    { label: "Insights", href: "#insights" },
    { label: "Blogs", href: "#blogs" },
    { label: "Testimonials", href: "#testimonials" },
    { label: "Contact", href: "#contact" },
  ],

  announcement: {
    message: "Welcome! Check out our new OFFER!",
    ctaLabel: "Learn more",
    href: "#contact",
  },

  hero: {
    subtext: "Welcome to Sociofy",
    headline: "Let Your Brand Socially Fly!",
    supportingCopy:
      "Your brand's hype squad, creative besties, and growth gurus crafting strategies that stick and campaigns people share.",
    primaryCtaLabel: "Get Started Now",
    secondaryCtaLabel: "Learn More",
  },

  about: {
    heading: "Who We Are",
    paragraphs: [
      "Sociofy is your brand's hype squad, your creative besties, and your growth gurus — all rolled into one. Born out of a passion for creativity and an obsession with results, we craft strategies that stick, stories that sell, and campaigns that people can't help but share.",
      "From catchy captions to scroll-stopping reels, we know how to make your brand shine in the ever-changing digital world.",
    ],
    // TODO: Swap /public/images/about-studio.jpg with your real agency / team studio photo
    image: "/images/about-studio.jpg",
    imageAlt:
      "Sociofy creative studio table with camera gear, lush indoor plants, and campaign storyboards",
    stats: [
      {
        id: "brands",
        label: "Brands Served",
        value: 45,
        suffix: "+",
        // TODO: Replace 45+ with your real number of brands served
        isPlaceholder: true,
      },
      {
        id: "posts",
        label: "Posts Created",
        value: 1800,
        suffix: "+",
        // TODO: Replace 1800+ with your real number of posts created
        isPlaceholder: true,
      },
      {
        id: "campaigns",
        label: "Campaigns Run",
        value: 120,
        suffix: "+",
        // TODO: Replace 120+ with your real number of campaigns run
        isPlaceholder: true,
      },
    ] as StatCounterItem[],
  },

  services: {
    heading: "OUR SERVICES",
    subheading: "Everything your brand needs to stand out, engage, and convert online.",
    items: [
      {
        id: "social-media-marketing",
        title: "Digital Growth Marketing",
        description:
          "Social media marketing + Content Strategy + Performance marketing (Meta Ad’s) + Online reputation management + Influencer Marketing",
        iconName: "Share2",
        ctaLabel: "Find out more",
        href: "mailto:office.hellosociofyservices@gmail.com?subject=Enquiry%3A%20Digital%20Growth%20Marketing",
        actionType: "email",
      },
      {
        id: "content-marketing",
        title: "Content Marketing",
        description:
          "Captivating visuals, killer copy, and videos that grab attention. We create content that makes people stop scrolling and start caring.",
        iconName: "Clapperboard",
        ctaLabel: "Find out more",
        href: "mailto:office.hellosociofyservices@gmail.com?subject=Enquiry%3A%20Content%20Marketing",
        actionType: "email",
      },
      {
        id: "performance-marketing",
        title: "Performance Marketing",
        description:
          "From Facebook ads to Google campaigns, we help you reach the right audience at the right time — and track every click, view, and conversion.",
        iconName: "TrendingUp",
        ctaLabel: "Find out more",
        href: "mailto:office.hellosociofyservices@gmail.com?subject=Enquiry%3A%20Performance%20Marketing",
        actionType: "email",
      },
      {
        id: "seo-web-optimization",
        title: "SEO & Web Optimization",
        description:
          "Because what's the point of a stunning website if no one sees it? We optimize for visibility, so your brand gets the attention it deserves.",
        iconName: "SearchCheck",
        ctaLabel: "Find out more",
        href: "mailto:office.hellosociofyservices@gmail.com?subject=Enquiry%3A%20SEO%20%26%20Web%20Optimization",
        actionType: "email",
      },
      {
        id: "influencer-marketing",
        title: "Influencer Marketing",
        description:
          "From nano to mega influencers, we find the right faces and voices to get your brand the buzz it deserves. We handle everything from outreach to content coordination.",
        iconName: "Users",
        ctaLabel: "Find out more",
        href: "mailto:office.hellosociofyservices@gmail.com?subject=Enquiry%3A%20Influencer%20Marketing",
        actionType: "email",
      },
      {
        id: "brand-strategy-consulting",
        title: "Brand Strategy & Consulting",
        description:
          "Let's build a brand that's unforgettable. We'll help you define your voice, vibe, and vision.",
        iconName: "Compass",
        ctaLabel: "Find out more",
        href: "mailto:office.hellosociofyservices@gmail.com?subject=Enquiry%3A%20Brand%20Strategy%20%26%20Consulting",
        actionType: "email",
      },
      {
        id: "other-services",
        title: "Other Services",
        description: "Graphic Designing, Video Editing, E-invites, etc.",
        iconName: "Sparkles",
        ctaLabel: "Find out more",
        href: "tel:+919155161614",
        actionType: "phone",
      },
    ] as ServiceItem[],
  },

  instaFeeds: {
    heading: "InstaFeeds",
    subheading: "Buzz, Trends, and Tips—Sociofy Style!",
    followCtaLabel: "Follow us on Instagram",
    followUrl: "https://www.instagram.com/sociofy.online/",
    // TODO: Connect live Instagram Graph API / embed widget here or replace the 6 placeholder posts below
    posts: [
      {
        id: "post-1",
        image: "/images/insta-1.jpg",
        alt: "Smartphone social feed layout on deep green creative desk",
        category: "Reels Hook",
        caption: "3-second visual hooks that make scrollers stop and watch till the end.",
        likesLabel: "Feed",
        dateLabel: "@sociofy.online",
        permalink: "https://www.instagram.com/sociofy.online/",
      },
      {
        id: "post-2",
        image: "/images/insta-2.jpg",
        alt: "Behind-the-scenes studio reel shoot with ring light and product set",
        category: "Studio BTS",
        caption: "Lighting, framing, and pacing from our latest product reel shoot.",
        likesLabel: "BTS",
        dateLabel: "@sociofy.online",
        permalink: "https://www.instagram.com/sociofy.online/",
      },
      {
        id: "post-3",
        // TODO: Swap placeholder graphic with your real Instagram carousel photo
        image: "/images/insta-3-brand.png",
        alt: "Editorial studio mockup: Brand Voice & Visual System Kit on desk with smartphone preview",
        category: "Brand Voice",
        headline: "Consistency beats chasing every weekly trend.",
        caption: "Build one recognizable tone and visual cadence your audience spots in half a second.",
        detailPoints: ["Clear brand palette", "Distinct caption voice", "Repeatable formats"],
        likesLabel: "Carousel",
        dateLabel: "@sociofy.online",
        permalink: "https://www.instagram.com/sociofy.online/",
      },
      {
        id: "post-4",
        image: "/images/insta-camera.jpg",
        alt: "Mirrorless camera on tripod beside sunlit deep green studio wall and brand swatches",
        category: "Reels Production",
        caption: "3-second visual hooks and clean camera framing that hold viewer retention.",
        likesLabel: "Reel BTS",
        dateLabel: "@sociofy.online",
        permalink: "https://www.instagram.com/sociofy.online/",
      },
      {
        id: "post-5",
        image: "/images/insta-moodboard.jpg",
        alt: "Creative moodboards, fabric swatches, and camera lens laid out on wooden studio table",
        category: "Brand Strategy",
        caption: "From physical moodboards and color palettes to cohesive Instagram grids.",
        likesLabel: "Strategy",
        dateLabel: "@sociofy.online",
        permalink: "https://www.instagram.com/sociofy.online/",
      },
      {
        id: "post-6",
        // TODO: Swap placeholder graphic with your real creator campaign photo
        image: "/images/insta-6-creator.png",
        alt: "Creator Drops playbook visual covering nano and micro creator briefing steps",
        category: "Creator Drops",
        headline: "Briefing nano and micro creators cleanly.",
        caption: "Give creators a clear angle and lighting note instead of a stiff word-for-word script.",
        detailPoints: ["Product hook in hand", "Daylight window angle", "Honest first-take cut"],
        likesLabel: "Playbook",
        dateLabel: "@sociofy.online",
        permalink: "https://www.instagram.com/sociofy.online/",
      },
    ] as InstaFeedItem[],
  },

  quote: {
    text: "Content is fire, social media is gasoline.",
    author: "Jay Baer",
  },

  testimonials: {
    heading: "See What Our Clients Are Saying!",
    ctaBannerText:
      "Maximize your potential with Sociofy.Online, Get free consultation for your Brand",
    ctaBannerButtonLabel: "Get Free Consultation on WhatsApp",
    // TODO: Replace these 3 clearly marked placeholder testimonials with real client reviews
    items: [
      {
        id: "t1",
        isPlaceholder: true,
        quote:
          "Sociofy completely transformed how our brand shows up on Instagram. Their reels and ad strategy brought steady local walk-ins and genuine DMs every week.",
        author: "Sample Client 01",
        role: "Founder",
        company: "Sample Retail Brand, Ranchi",
      },
      {
        id: "t2",
        isPlaceholder: true,
        quote:
          "From brand voice to our website SEO refresh, the Sociofy team felt like an in-house creative squad that actually cared about measurable results.",
        author: "Sample Client 02",
        role: "Co-Founder",
        company: "Sample Hospitality Studio, Jharkhand",
      },
      {
        id: "t3",
        isPlaceholder: true,
        quote:
          "Coordinating regional creators and Meta performance campaigns used to eat up our entire week. Sociofy streamlined the whole funnel cleanly.",
        author: "Sample Client 03",
        role: "Marketing Lead",
        company: "Sample D2C Label",
      },
    ] as TestimonialItem[],
  },

  contactSection: {
    heading: "Contact Us",
    subheading: "Let's Get Started",
    description:
      "Take the first step, and contact us to discuss your marketing and business goals. Send us a message, and we will get back to you soon.",
    whatsappButtonLabel: "Get in touch on WhatsApp",
  },

  footer: {
    tagline: "Your brand's hype squad, creative besties, and growth gurus.",
    newsletterHeading: "SUBSCRIBE – Stay up to date on the latest marketing ideas!",
    newsletterButtonLabel: "Sign up",
  },

  cookieConsent: {
    message:
      "This website uses cookies. We use cookies to analyze website traffic and optimize your website experience. By accepting our use of cookies, your data will be aggregated with all other user data.",
    acceptLabel: "Accept",
  },
} as const;
