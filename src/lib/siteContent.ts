import { doc, getDoc, setDoc } from "firebase/firestore";
import { db, isFirebaseConfigured } from "@/lib/firebase";

export interface SiteContent {
  hero: {
    headlineMain: string;
    headlineAccent: string;
    subtitle: string;
    primaryCta: string;
    secondaryCta: string;
    badges: string[];
    visualTopLeft: string;
    visualTopRight: string;
    visualBottomLeft: string;
    visualBottomRight: string;
    tagline: string;
    taglineRight: string;
  };
  ticker: {
    items: string[];
  };
  milestone: {
    badge: string;
    dateMain: string;
    dateYear: string;
    dateSub: string;
    headline: string;
    body: string;
    cta: string;
  };
  capabilities: {
    title: string;
    subtitle: string;
    scrollHint: string;
    items: {
      id: string;
      number: string;
      tag: string;
      title: string;
      points: string[];
      scope: string;
    }[];
  };
  audience: {
    title: string;
    heading: string;
    subheading: string;
    body: string;
    cta: string;
    cards: {
      id: string;
      title: string;
      desc: string;
    }[];
  };
  process: {
    title: string;
    subtitle: string;
    steps: {
      num: string;
      label: string;
      title: string;
      desc: string;
      graphicType: string;
      colSpan: string;
    }[];
  };
  pricing: {
    title: string;
    subtitle: string;
    tiers: {
      name: string;
      type: string;
      desc: string;
      popular: boolean;
    }[];
  };
  readiness: {
    titlePrefix: string;
    titleAccent: string;
    subtitle: string;
    questions: {
      id: string;
      text: string;
    }[];
  };
  whyNorvalor: {
    title: string;
    subtitle: string;
    experienceLabel: string;
    credentialsLabel: string;
    leadLabel: string;
    benefits: {
      num: string;
      tag: string;
      title: string;
      subtitle: string;
      points: string[];
    }[];
  };
  footer: {
    badge: string;
    heading: string;
    subtitle: string;
    linkedinUrl: string;
    email: string;
    assurances: string[];
    formTitle: string;
    formSubtitle: string;
    copyrightText: string;
  };
}

export const DEFAULT_SITE_CONTENT: SiteContent = {
  hero: {
    headlineMain: "Class I and Class Ir (reusable) medical device compliance.",
    headlineAccent: "Low risk, not low effort.",
    subtitle:
      "Fixed-fee quality and regulatory engineering support for surgical instrument legal manufacturers, medical device startups and contract manufacturers, built to grow with you from Class I or Class Ir into higher Class and new global markets.",
    primaryCta: "Book a free consultation",
    secondaryCta: "Take readiness check",
    badges: ["FDA QMSR Ready", "EU MDR 2017/745", "ISO 13485 · ISO 9001"],
    visualTopLeft: "GS1 compliant",
    visualTopRight: "[UDI GRADE A]",
    visualBottomLeft: "LASER DPM VERIFIED",
    visualBottomRight: "ISO/IEC 29158 · 4.0/A",
    tagline: "Your partner in quality, regulatory and growth",
    taglineRight: "NORVALOR · CLASS I & CLASS Ir",
  },
  ticker: {
    items: [
      "FDA QMSR 21 CFR",
      "IQ / OQ / PQ process validation",
      "EU technical documentation",
      "ISO 13485",
      "ISO 9001",
      "EU MDR 2017/745",
    ],
  },
  milestone: {
    badge: "Deadline to plan for",
    dateMain: "26 MAY",
    dateYear: "2027",
    dateSub: "EU MDR Reusable Class I Devices",
    headline:
      "UDI direct marking for reusable Class I devices applies from 26 May 2027 under EU MDR.",
    body: "We handle 2D Data Matrix marking, grading and process validation end to end.",
    cta: "Talk to us early",
  },
  capabilities: {
    title: "What we do.",
    subtitle:
      "One team for regulatory consulting, regulatory engineering, quality consulting, and quality engineering.",
    scrollHint: "Scroll to explore. Class I / Ir to higher Class scopes.",
    items: [
      {
        id: "regulatory-consulting",
        number: "01",
        tag: "REGULATORY · CONSULTING",
        title: "Regulatory Consulting",
        points: [
          "Internal audit conduct and support",
          "Gap assessments",
          "Audit preparation",
          "Remediation planning",
          "Product registration in the US, EU, Australia, and other countries globally",
          "Facility registration",
          "Act as PRRC — Person Responsible for Regulatory Compliance",
        ],
        scope: "Global QA/RA Advisory",
      },
      {
        id: "regulatory-engineering",
        number: "02",
        tag: "REGULATORY · ENGINEERING",
        title: "Regulatory Engineering",
        points: [
          "FDA, ISO, and EU MDR pathway planning",
          "Technical documentation build and upkeep",
          "Class I / Ir foundation with a Class II roadmap",
          "EUDAMED, GUDID, GS1, and other database management",
          "2D Data Matrix marking and validation",
          "Maintain GSPR — General Safety and Performance Requirements",
          "Ensure new and modified products meet applicable standards",
        ],
        scope: "Technical Files & UDI",
      },
      {
        id: "quality-consulting",
        number: "03",
        tag: "QUALITY · CONSULTING",
        title: "Quality Consulting",
        points: [
          "QMS build and implement",
          "Act as Management Representative of the company",
          "Risk assessment and implementation",
          "Conduct audits at supplier site",
        ],
        scope: "QMS & Supplier Audits",
      },
      {
        id: "quality-engineering",
        number: "04",
        tag: "QUALITY · ENGINEERING",
        title: "Quality Engineering",
        points: [
          "QMS maintenance and improvement",
          "CAPA, complaint handling, and nonconformance support",
          "Supplier and manufacturing quality",
          "Quality planning and documentation",
          "Early quality input into the design phase",
          "Process validations",
        ],
        scope: "IQ / OQ / PQ & CAPA",
      },
    ],
  },
  audience: {
    title: "Who We Serve.",
    heading: "Your Challenges. Our Expertise.",
    subheading: "Expert support for businesses at every stage.",
    body: "From early-stage development to established production environments, we deliver practical expertise when it matters most.",
    cta: "Talk to our team",
    cards: [
      {
        id: "legal-manufacturers",
        title: "Surgical instrument legal manufacturers",
        desc: "Quality, regulatory, operations and engineering support for Class I, Class Ir and higher products",
      },
      {
        id: "startups-smb",
        title: "Medical device startups and Small Business",
        desc: "A structured path to establish your quality and regulatory foundations without unnecessary complexity.",
      },
      {
        id: "oems-contract",
        title: "OEMs and contract manufacturers",
        desc: "Project-based or ongoing support for process, supplier, documentation, and the strict requirements of large medtech customers.",
      },
    ],
  },
  process: {
    title: "How an engagement works.",
    subtitle: "One partner from first assessment to ongoing compliance.",
    steps: [
      {
        num: "01",
        label: "PHASE",
        title: "Assess & gap review",
        desc: "Comprehensive gap review against FDA QMSR, ISO 13485, ISO 9001, EU MDR 2017/745 and your customers' quality requirements.",
        graphicType: "lines",
        colSpan: "lg:col-span-6",
      },
      {
        num: "02",
        label: "PHASE",
        title: "Quality system build",
        desc: "Audit-ready quality systems, technical documentation files and standard operating procedures.",
        graphicType: "dots",
        colSpan: "lg:col-span-6",
      },
      {
        num: "03",
        label: "PHASE",
        title: "Verification and Validation",
        desc: "Verification and validation of your product and process, fully documented and traceable.",
        graphicType: "network",
        colSpan: "lg:col-span-4",
      },
      {
        num: "04",
        label: "PHASE",
        title: "Risk & supplier controls",
        desc: "ISO 14971 risk management files, operations, engineering and supplier qualification for big medtech.",
        graphicType: "bars",
        colSpan: "lg:col-span-4",
      },
      {
        num: "05",
        label: "PHASE",
        title: "Sustain & grow",
        desc: "Retainer support, periodic post market surveillance updates and defined growth path into higher class products and new global market.",
        graphicType: "document",
        colSpan: "lg:col-span-4",
      },
    ],
  },
  pricing: {
    title: "Pricing you can plan around",
    subtitle:
      "Three ways to work with us. Scope and fees are agreed up front, in writing.",
    tiers: [
      {
        name: "Scoped projects",
        type: "Fixed fee",
        desc: "Defined deliverables and a set price for quality systems, technical files and validations.",
        popular: true,
      },
      {
        name: "Monthly support",
        type: "Retainer",
        desc: "Ongoing quality and regulatory coverage with a set number of hours each month.",
        popular: false,
      },
      {
        name: "On-demand consulting",
        type: "Hourly",
        desc: "Expert help for reviews, questions and urgent needs.",
        popular: false,
      },
    ],
  },
  readiness: {
    titlePrefix: "EU MDR 2017/745",
    titleAccent: "readiness check",
    subtitle: "Tick what you already have in place. Takes one minute.",
    questions: [
      { id: "qms", text: "QMS complying to ISO 13485 in place" },
      { id: "class", text: "Device classification and intended use documented" },
      { id: "mdr", text: "EU MDR technical documentation in place" },
      { id: "udi", text: "UDI is assigned and direct part marking process is validated" },
      { id: "rep", text: "EU REP and PRRC appointed" },
    ],
  },
  whyNorvalor: {
    title: "Why NORVALOR.",
    subtitle:
      "A focused alternative to large generalist consulting firms. Scroll to explore our core benefits.",
    experienceLabel: "10+ Years in MedTech",
    credentialsLabel: "B.S. ME · M.S. IE",
    leadLabel: "Founder direct lead",
    benefits: [
      {
        num: "01",
        tag: "SPECIALTY NICHE",
        title: "Deliberate Class I / Class Ir focus",
        subtitle:
          "An underserved niche handled as a dedicated specialty, not a scaled-down afterthought of higher-class work.",
        points: ["Dedicated Class I / Ir focus", "Lean, audit-ready systems", "Fixed-fee scope"],
      },
      {
        num: "02",
        tag: "STRATEGIC INTEGRATION",
        title: "Quality and regulatory strategic integration",
        subtitle:
          "We seamlessly integrate quality and regulatory strategies with your business objectives, our risk-based approach ensures compliance while enhancing operational efficiency.",
        points: ["Practical Solutions", "Drive growth", "Strengthen compliance"],
      },
      {
        num: "03",
        tag: "DIRECT ENGAGEMENT",
        title: "Hands-on, senior-led",
        subtitle:
          "10+ years across leading orthopedic and surgical medtech. B.S. Mechanical Engineering, M.S. Industrial Engineering.",
        points: ["Direct founder lead", "B.S. ME & M.S. IE credentials", "Zero delegate handoffs"],
      },
    ],
  },
  footer: {
    badge: "DIRECT FOUNDER ENGAGEMENT",
    heading: "Book your free consultation.",
    subtitle:
      "Tell us your device class, target markets and timeline. We will map your exact compliance roadmap.",
    linkedinUrl: "https://www.linkedin.com/",
    email: "info@norvalor.com",
    assurances: ["Fixed-fee scope", "Mutual NDA protected"],
    formTitle: "Send a Project Brief",
    formSubtitle: "Direct Principal Consultant",
    copyrightText: "NORVALOR. All rights reserved.",
  },
};

const CONTENT_DOC_PATH = ["site_content", "main"] as const;

export async function getSiteContent(): Promise<SiteContent> {
  if (!isFirebaseConfigured || !db) {
    return DEFAULT_SITE_CONTENT;
  }
  try {
    const snap = await getDoc(doc(db, CONTENT_DOC_PATH[0], CONTENT_DOC_PATH[1]));
    if (!snap.exists()) {
      return DEFAULT_SITE_CONTENT;
    }
    const data = snap.data() as Partial<SiteContent>;
    return {
      hero: { ...DEFAULT_SITE_CONTENT.hero, ...data.hero },
      ticker: { ...DEFAULT_SITE_CONTENT.ticker, ...data.ticker },
      milestone: { ...DEFAULT_SITE_CONTENT.milestone, ...data.milestone },
      capabilities: { ...DEFAULT_SITE_CONTENT.capabilities, ...data.capabilities },
      audience: { ...DEFAULT_SITE_CONTENT.audience, ...data.audience },
      process: { ...DEFAULT_SITE_CONTENT.process, ...data.process },
      pricing: { ...DEFAULT_SITE_CONTENT.pricing, ...data.pricing },
      readiness: { ...DEFAULT_SITE_CONTENT.readiness, ...data.readiness },
      whyNorvalor: { ...DEFAULT_SITE_CONTENT.whyNorvalor, ...data.whyNorvalor },
      footer: { ...DEFAULT_SITE_CONTENT.footer, ...data.footer },
    };
  } catch (err) {
    console.error("Failed to fetch site content from Firestore:", err);
    return DEFAULT_SITE_CONTENT;
  }
}

export async function saveSiteContent(content: SiteContent): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    throw new Error("Firebase is not configured. Add NEXT_PUBLIC_FIREBASE_* to .env.local.");
  }
  await setDoc(doc(db, CONTENT_DOC_PATH[0], CONTENT_DOC_PATH[1]), {
    ...content,
    updatedAt: new Date().toISOString(),
  });
}
