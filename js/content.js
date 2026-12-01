/**
 * Site content — edit this file to update the portfolio.
 * Source of truth: CV (Shakhawath Hussain Kayes). No invented metrics.
 */
window.SITE = {
  person: {
    name: "Shakhawath Hussain Kayes",
    shortName: "Kayes",
    initials: "SK",
    role: "Full Stack Software Engineer",
    location: "Sylhet, Bangladesh",
    timezone: "Asia/Dhaka",
    timezoneLabel: "UTC+6",
    email: "kayes.root@gmail.com",
    linkedin: "https://www.linkedin.com/in/shakhawath-hussain-kayes/",
    github: "https://github.com/K4Y35",
    // Optional click-to-chat fallback (wa.me). Not shown on the page.
    whatsapp: "8801973491171",
    // Cloudflare Worker URL that forwards chat → Telegram (see telegram-worker/README.md)
    // Example: "https://kayes-portfolio-telegram.YOUR_SUBDOMAIN.workers.dev"
    telegramEndpoint: "https://kayes-portfolio-telegram.kayesroot.workers.dev",
    cvPath: "assets/Shakhawath_Hussain_Kayes_CV.pdf",
    availability: "Available for remote work",
    building: "scalable fintech, ecommerce and real-time platforms",
  },

  about: `Full Stack Software Engineer with 3+ years building production fintech, ecommerce, POS, and real-time communication platforms. Strong in React, Next.js, Node.js, and SQL/NoSQL databases, with hands-on WebRTC and Socket.IO experience. Ships features end to end — requirements and API design through deployment and maintenance.`,

  skills: {
    Frontend: ["React.js", "Next.js", "TypeScript", "JavaScript (ES6+)", "HTML5", "CSS3", "Tailwind CSS", "Framer Motion"],
    Backend: ["Node.js", "Express.js", "REST APIs", "Authentication & Authorization"],
    "Real-time": ["WebRTC", "Socket.IO", "WebSockets"],
    Databases: ["MySQL", "PostgreSQL", "MongoDB", "Database Design", "Query Optimization"],
    "DevOps & Tools": ["Git", "GitHub", "Nginx", "VPS and Cloud Deployment", "SQL"],
  },

  experience: [
    {
      id: "rlink",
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
      id: "gcb",
      title: "Software Engineer",
      company: "Global Commercial Business",
      location: "Morocco",
      dates: "2023 – 2025",
      type: "Remote",
      bullets: [
        "Developed fintech and digital banking solutions covering money transfers, payments, and digital services.",
        "Built web and mobile application features, including admin and agency management systems.",
        "Implemented secure authentication, third-party API integrations, and scalable backend services.",
      ],
    },
    {
      id: "freelance",
      title: "Freelance Full Stack Developer",
      company: "Independent",
      location: "Remote",
      dates: "2023 – Present",
      type: "Freelance",
      bullets: [
        "Delivered ecommerce and POS products for clients (Recci BD, MOVR, Hasan Trade) with admin dashboards, inventory, and order workflows.",
        "Owned full-stack delivery from UI to APIs and database design on remote engagements.",
      ],
    },
  ],

  projects: [
    {
      title: "Recci BD",
      subtitle: "Ecommerce Platform",
      blurb: "Inventory and order management ecommerce with an admin dashboard for products, stock, categories, and orders.",
      stack: ["Next.js", "React", "Node.js", "APIs"],
      image: "assets/img/project-ecommerce.jpg",
      imageCredit: "Unsplash",
      status: "shipped",
      links: {
        demo: null, // [PLACEHOLDER: public demo URL]
        repo: null, // [PLACEHOLDER: public repo if allowed]
      },
    },
    {
      title: "MOVR",
      subtitle: "Gadget Ecommerce",
      blurb: "Customer storefront plus admin panel for product management and order workflows, built responsive for desktop and mobile.",
      stack: ["React", "Node.js", "Responsive UI"],
      image: "assets/img/project-gadgets.jpg",
      imageCredit: "Unsplash",
      status: "shipped",
      links: {
        demo: null, // [PLACEHOLDER: public demo URL]
        repo: null,
      },
    },
    {
      title: "Hasan Trade",
      subtitle: "Point of Sale (POS)",
      blurb: "Web-based POS for retail: sales processing, inventory tracking, product management, transactions, and admin workflows.",
      stack: ["Full Stack", "Admin UI", "Inventory"],
      image: "assets/img/project-pos.jpg",
      imageCredit: "Unsplash",
      status: "shipped",
      links: {
        demo: null, // [PLACEHOLDER: public demo URL]
        repo: null,
      },
    },
    {
      title: "Scalable Video Meetings",
      subtitle: "SFU / WebRTC",
      blurb: "Production multi-party video meeting platform with SFU architecture and real-time media paths (WebRTC + Socket.IO).",
      stack: ["WebRTC", "Socket.IO", "SFU"],
      image: "assets/img/project-webrtc.jpg",
      imageCredit: "Unsplash",
      status: "shipped",
      links: {
        demo: null, // [PLACEHOLDER: public demo URL]
        repo: null,
      },
    },
    {
      title: "Fintech Wallet Ledger",
      subtitle: "Double-entry ledger",
      blurb: "Production fintech wallet with a double-entry ledger for transfers, balances, and audit-friendly money movement.",
      stack: ["Node.js", "PostgreSQL", "APIs"],
      image: "assets/img/project-fintech.jpg",
      imageCredit: "Unsplash",
      status: "shipped",
      links: {
        demo: null, // [PLACEHOLDER: public demo URL]
        repo: null,
      },
    },
  ],

  education: {
    degree: "BSc in Computer Science and Engineering",
    school: "Leading University",
    location: "Sylhet, Bangladesh",
    dates: "2022 – 2025",
  },

  seo: {
    title: "Shakhawath Hussain Kayes — Full Stack Software Engineer",
    description:
      "Full Stack Software Engineer in Sylhet building fintech, ecommerce, and real-time WebRTC platforms with Next.js, React, Node.js, and TypeScript. Open to remote roles.",
    url: "https://kayesroot.github.io/",
    ogImage: "assets/img/og.svg",
  },
};
