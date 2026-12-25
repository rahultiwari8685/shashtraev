// export const keys = ['hero', 'search', 'used', 'brands', 'loan', 'services', 'recommended', 'categories', 'blog', 'benefits', 'testimonials', 'advertisements'];
// export function safeLink(s) {
//     if (!s) return true;
//     if (/[\\\s\u0000-\u001f\u007f]/.test(s)) return false;
//     if (s.startsWith('/')) return !s.startsWith('//') && !/^\/(?:%2f|%5c)/i.test(s);
//     try { const u = new URL(s); return ['https:', 'http:'].includes(u.protocol) && !u.username && !u.password; } catch { return false; }
// }
// export const defaults = { sections: [['hero', ''], ['search', ''], ['used', 'Used Cars By Body Type'], ['brands', 'What would you like to find?'], ['loan', 'Auto Loan Calculator'], ['services', 'Find your dream car, easily and quickly'], ['recommended', 'Recommended Used Cars For You'], ['categories', 'Search by body'], ['blog', 'Car reviews and buying advice'], ['benefits', ''], ['testimonials', 'Customer testimonials'], ['advertisements', 'Featured offers']].map(([id, title]) => ({ id, title, active: !['testimonials', 'advertisements'].includes(id), subtitle: id === 'services' ? 'Explore vehicles from leading brands and make your next move with confidence.' : id === 'loan' ? 'Estimate your monthly payments before you choose your next vehicle.' : '' })), sliders: [], services: [['search', 'Browse inventory', 'Find the right car for your budget and lifestyle.', '/listings'], ['handshake', 'Get an offer', 'List your vehicle and start your next chapter.', '/add-listing'], ['wallet', 'Apply for financing', 'Explore your options and plan your purchase.', '/contact?subject=Financing'], ['wrench', 'Expert service', 'Connect with our team for vehicle assistance.', '/contact?subject=Service']].map(([icon, title, text, href]) => ({ id: icon, icon, title, text, href, active: true, image: '', button: 'Learn more' })), benefits: [['shield', 'Shop with confidence', 'Transparent vehicle information'], ['car', 'A wide selection', 'Find a vehicle that fits'], ['pin', 'Connect with dealers', 'Explore your local options'], ['arrow', 'Compare easily', 'Make an informed choice']].map(([icon, title, text]) => ({ id: icon, icon, title, text, active: true, image: '', href: '', button: '' })), testimonials: [], advertisements: [], pages: [], settings: { name: 'ShashtraEV', tagline: 'YOUR NEXT DRIVE', logo: '', favicon: '', email: '', phone: '', address: '', footerText: 'Discover a better way to buy and sell your next car.', copyright: '', replaceHeaderLinks: false, replaceFooterLinks: false, footerHeading: '', footerTagline: 'Find your next drive.', headerLinks: [], footerLinks: [], social: [], seoTitle: 'ShashtraEV | Find your next drive', seoDescription: 'Explore new and used vehicles, compare cars and estimate financing.', seoImage: '' } };
// export function publicContent(content) { return { ...content, sections: content.sections.filter(x => x.active), sliders: content.sliders.filter(x => x.active), services: content.services.filter(x => x.active), benefits: content.benefits.filter(x => x.active), testimonials: content.testimonials.filter(x => x.active), advertisements: content.advertisements.filter(x => x.active), pages: content.pages.filter(x => x.active), settings: { ...content.settings, headerLinks: content.settings.headerLinks.filter(x => x.active), footerLinks: content.settings.footerLinks.filter(x => x.active), social: content.settings.social.filter(x => x.active) } }; }
// export function imageType(b) { if (!Buffer.isBuffer(b) || b.length < 16) return null; if (b[0] === 255 && b[1] === 216 && b[2] === 255 && b.at(-2) === 255 && b.at(-1) === 217) return 'image/jpeg'; if (b.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) && b.toString('ascii', 12, 16) === 'IHDR') return 'image/png'; if (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') return 'image/webp'; return null; }


export const keys = [
  "hero",
  "search",
  "used",
  "brands",
  "loan",
  "services",
  "recommended",
  "categories",
  "blog",
  "benefits",
  "testimonials",
  "advertisements",
];
export function safeLink(s) {
  if (!s) return true;
  if (/[\\\s\u0000-\u001f\u007f]/.test(s)) return false;
  if (s.startsWith("/"))
    return !s.startsWith("//") && !/^\/(?:%2f|%5c)/i.test(s);
  try {
    const u = new URL(s);
    return (
      ["https:", "http:"].includes(u.protocol) && !u.username && !u.password
    );
  } catch {
    return false;
  }
}
export const defaults = {
  sections: [
    ["hero", ""],
    ["search", ""],
    ["used", "Used Cars By Body Type"],
    ["brands", "What would you like to find?"],
    ["loan", "Auto Loan Calculator"],
    ["services", "Find your dream car, easily and quickly"],
    ["recommended", "Recommended Used Cars For You"],
    ["categories", "Search by body"],
    ["blog", "Car reviews and buying advice"],
    ["benefits", ""],
    ["testimonials", "Customer testimonials"],
    ["advertisements", "Featured offers"],
  ].map(([id, title]) => ({
    id,
    title,
    active: !["testimonials", "advertisements"].includes(id),
    subtitle:
      id === "services"
        ? "Explore vehicles from leading brands and make your next move with confidence."
        : id === "loan"
          ? "Estimate your monthly payments before you choose your next vehicle."
          : "",
  })),
  sliders: [],
  services: [
    [
      "search",
      "Browse inventory",
      "Find the right car for your budget and lifestyle.",
      "/listings",
    ],
    [
      "handshake",
      "Get an offer",
      "List your vehicle and start your next chapter.",
      "/add-listing",
    ],
    [
      "wallet",
      "Apply for financing",
      "Explore your options and plan your purchase.",
      "/contact?subject=Financing",
    ],
    [
      "wrench",
      "Expert service",
      "Connect with our team for vehicle assistance.",
      "/contact?subject=Service",
    ],
  ].map(([icon, title, text, href]) => ({
    id: icon,
    icon,
    title,
    text,
    href,
    active: true,
    image: "",
    button: "Learn more",
  })),
  benefits: [
    ["shield", "Shop with confidence", "Transparent vehicle information"],
    ["car", "A wide selection", "Find a vehicle that fits"],
    ["pin", "Connect with dealers", "Explore your local options"],
    ["arrow", "Compare easily", "Make an informed choice"],
  ].map(([icon, title, text]) => ({
    id: icon,
    icon,
    title,
    text,
    active: true,
    image: "",
    href: "",
    button: "",
  })),
  testimonials: [],
  advertisements: [],
  pages: [],
  settings: {
    name: "ShashtraEV",
    tagline: "YOUR NEXT DRIVE",
    logo: "",
    favicon: "",
    email: "",
    phone: "",
    address: "",
    footerText: "Discover a better way to buy and sell your next car.",
    copyright: "",
    replaceHeaderLinks: false,
    replaceFooterLinks: false,
    footerHeading: "",
    footerTagline: "Find your next drive.",
    headerLinks: [],
    footerLinks: [],
    social: [],
    seoTitle: "ShashtraEV | Find your next drive",
    seoDescription:
      "Explore new and used vehicles, compare cars and estimate financing.",
    seoImage: "",
  },
};
export function publicContent(content) {
  return {
    ...content,
    sections: content.sections.filter((x) => x.active),
    sliders: content.sliders.filter((x) => x.active),
    services: content.services.filter((x) => x.active),
    benefits: content.benefits.filter((x) => x.active),
    testimonials: content.testimonials.filter((x) => x.active),
    advertisements: content.advertisements.filter((x) => x.active),
    pages: content.pages.filter((x) => x.active),
    settings: {
      ...content.settings,
      headerLinks: content.settings.headerLinks.filter((x) => x.active),
      footerLinks: content.settings.footerLinks.filter((x) => x.active),
      social: content.settings.social.filter((x) => x.active),
    },
  };
}
export function imageType(b) {
  if (!Buffer.isBuffer(b) || b.length < 16) return null;
  if (
    b[0] === 255 &&
    b[1] === 216 &&
    b[2] === 255 &&
    b.at(-2) === 255 &&
    b.at(-1) === 217
  )
    return "image/jpeg";
  if (
    b.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) &&
    b.toString("ascii", 12, 16) === "IHDR"
  )
    return "image/png";
  if (
    b.toString("ascii", 0, 4) === "RIFF" &&
    b.toString("ascii", 8, 12) === "WEBP"
  )
    return "image/webp";
  return null;
}
