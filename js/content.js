/**
 * ============================================================
 * EDITABLE SITE DATA — update this file to change portfolio copy
 * Source of truth: CV (Shakhawath Hussain Kayes)
 * ============================================================
 */
window.SITE = {
  person: {
    name: "Shakhawath Hussain Kayes",
    shortName: "Kayes",
    role: "Full Stack Software Engineer",
    location: "Sylhet, Bangladesh",
    timezone: "Asia/Dhaka",
    timezoneLabel: "UTC+6",
    email: "kayes.root@gmail.com",
    linkedin: "https://www.linkedin.com/in/shakhawath-hussain-kayes/",
    github: "https://github.com/K4Y35",
    // Cloudflare Worker that forwards chat → Telegram (secrets stay on Worker)
    telegramEndpoint: "https://kayes-portfolio-telegram.kayesroot.workers.dev",
    cvPath: "assets/Shakhawath_Hussain_Kayes_CV.pdf",
    availability: "Available for remote work",
    tagline: "I build fintech, ecommerce and real-time WebRTC platforms, end to end.",
    building: "fintech, ecommerce and real-time platforms",
    proof: ["3+ years", "fintech", "ecommerce", "real-time"],
  },

  about:
    "Full Stack Software Engineer with 3+ years of experience building production fintech, ecommerce, POS and real-time communication platforms. Strong in React, Next.js, Node.js and SQL/NoSQL databases, with hands-on WebRTC and Socket.IO experience. Takes features end to end, from requirement analysis and API design to deployment and maintenance.",

  skills: {
    Frontend: ["React.js", "Next.js", "TypeScript", "JavaScript (ES6+)", "HTML5", "CSS3", "Tailwind CSS", "Framer Motion"],
    Backend: ["Node.js", "Express.js", "REST APIs", "Authentication & Authorization"],
    "Real-time": ["WebRTC", "Socket.IO", "WebSockets"],
    Databases: ["MySQL", "PostgreSQL", "MongoDB", "Database Design", "Query Optimization"],
    Tools: ["Git", "GitHub", "Nginx", "VPS and Cloud Deployment", "SQL"],
  },

  experience: [
    {
      hash: "a3f91c2",
      title: "Software Engineer",
      company: "R-Link",
      location: "United States",
      dates: "2025 – 2026",
      type: "Remote",
      bullets: [
        "Built a real-time video meeting platform comparable to Google Meet using WebRTC and Socket.IO.",
        "Developed video communication features and optimized real-time systems to support multiple concurrent users.",
      ],
    },
    {
      hash: "7e2b0d4",
      title: "Software Engineer",
      company: "Global Commercial Business",
      location: "Morocco",
      dates: "2023 – 2025",
      type: "Remote",
      bullets: [
        "Developed fintech and digital banking solutions covering money transfers, payments and digital services.",
        "Built web and mobile application features, including admin and agency management systems.",
        "Implemented secure authentication, third-party API integrations and scalable backend services.",
      ],
    },
    {
      hash: "c91e8a1",
      title: "Freelance Full Stack Developer",
      company: "Independent",
      location: "Remote",
      dates: "2023 – Present",
      type: "Freelance",
      bullets: [
        "Built ecommerce and POS products for clients (Recci BD, MOVR, Hasan Trade) with admin dashboards, inventory and order workflows.",
        "Owned full-stack delivery from UI to APIs and database design on remote engagements.",
      ],
    },
  ],

  projects: [
    {
      id: "recci",
      title: "Recci BD",
      subtitle: "Ecommerce platform",
      status: "shipped",
      problem: "Retail ops needed inventory and order management in one place.",
      role: "Full-stack build of storefront admin flows and APIs.",
      outcome: "Shipped ecommerce with products, stock, categories and orders.",
      blurb: "Ecommerce platform with inventory and order management, plus an admin dashboard for products, stock, categories and orders.",
      stack: ["Next.js", "React", "Node.js", "APIs"],
      // [PLACEHOLDER: real demo link / screenshot / metric]
      demo: null,
      repo: null,
    },
    {
      id: "movr",
      title: "MOVR",
      subtitle: "Gadget ecommerce",
      status: "shipped",
      problem: "Gadget seller needed storefront + admin for catalog and orders.",
      role: "Built responsive customer UI and admin workflows.",
      outcome: "Delivered storefront and admin panel for product and order management.",
      blurb: "Gadget ecommerce with customer storefront, admin panel, product management and order workflows — responsive for desktop and mobile.",
      stack: ["React", "Node.js", "Responsive UI"],
      demo: null,
      repo: null,
    },
    {
      id: "hasan",
      title: "Hasan Trade",
      subtitle: "Point of Sale (POS)",
      status: "shipped",
      problem: "Retail counter needed web POS for sales and stock.",
      role: "Implemented POS sales, inventory and admin workflows.",
      outcome: "Web POS for sales processing, inventory tracking and transactions.",
      blurb: "Web-based POS for retail: sales processing, inventory tracking, product management, transactions and admin workflows.",
      stack: ["Full Stack", "Admin UI", "Inventory"],
      demo: null,
      repo: null,
    },
    {
      id: "sfu",
      title: "Scalable video meeting platform",
      subtitle: "SFU / WebRTC",
      status: "coming-soon",
      problem: "Multi-party video needs SFU-scale media paths.",
      role: "Architecture and real-time media work (in progress).",
      outcome: "[PLACEHOLDER: outcome / metric when public]",
      blurb: "In progress: scalable multi-party video meetings focused on SFU architecture and real-time media paths.",
      stack: ["WebRTC", "Socket.IO", "SFU"],
      demo: null,
      repo: null,
    },
    {
      id: "ledger",
      title: "Fintech wallet ledger",
      subtitle: "Double-entry ledger",
      status: "coming-soon",
      problem: "Wallets need audit-friendly money movement.",
      role: "Ledger and API design (in progress).",
      outcome: "[PLACEHOLDER: outcome / metric when public]",
      blurb: "In progress: fintech wallet with a double-entry ledger for transfers, balances and audit-friendly money movement.",
      stack: ["Node.js", "PostgreSQL", "APIs"],
      demo: null,
      repo: null,
    },
  ],

  education: {
    degree: "BSc in Computer Science and Engineering",
    school: "Leading University",
    location: "Sylhet, Bangladesh",
    dates: "2022 – 2025",
  },
};
