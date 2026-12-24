/* Site-level copy (DESIGN.md section 11). Bracketed or ALL-CAPS "YOUR ..."
   values are placeholders until real content is supplied. */
export const site = {
  name: "NICK.ODE",
  role: "Full Stack Developer",
  bio: "CS student and freelance developer from Batangas. I build websites, apps and automations.",
  /* SEO. Canonical is the non-www host; point www at it with a redirect in the
     Vercel domain settings. */
  url: "https://cjnickode.com",
  /* Google Tag Manager container (loaded once in app/layout.tsx, production only). */
  gtmId: "GTM-T9CZZNKH",
  author: "CJ Nicko Rosales",
  title: "CJ Nicko Rosales (NICK.ODE) | Full Stack Developer in Batangas, PH",
  description:
    "Portfolio of CJ Nicko Rosales, a full stack developer in Batangas, Philippines. Websites, apps and software built end to end, with case studies, certificates and experience.",
} as const;

/* Titles divider (DESIGN.md 7.3): job titles, certifications and awards.
   `solid` scrolls left, `outline` scrolls right. Placeholder structure from
   the Figma frame. */
export const titles = {
  solid: [
    "ITEQs Manager",
    "Associate Data Engineer in SQL",
    "Full Stack Developer",
    "Software Engineer",
    "Microsoft Student Ambassador",
    "Devcon Volunteer",
    "DysrupIT Mentee",
  ],
  outline: [
    "ITEQs Manager",
    "Associate Data Engineer in SQL",
    "Full Stack Developer",
    "Software Engineer",
    "Microsoft Student Ambassador",
    "Devcon Volunteer",
    "DysrupIT Mentee",
  ],
} as const;
