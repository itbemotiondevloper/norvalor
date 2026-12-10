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
  privacy: LegalPageContent;
  terms: LegalPageContent;
}

export interface LegalSection {
  heading: string;
  body: string;
}

export interface LegalPageContent {
  badge: string;
  title: string;
  lastUpdated: string;
  sections: LegalSection[];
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
  privacy: {
    badge: "LEGAL · DATA PRIVACY",
    title: "Privacy Policy",
    lastUpdated: "Last Updated: November 2026 · Norvalor Medical Device Consulting",
    sections: [
      {
        heading: "1. Commitment to Client Confidentiality & NDA",
        body: "Norvalor (\"we,\" \"us,\" or \"our\") provides specialized Class I and Class II medical device quality management system (QMS) implementation, EU MDR technical documentation authoring, and shop-floor engineering consulting. We understand that our clients entrust us with proprietary medical device designs, manufacturing processes, clinical data, and regulatory filing strategies.\n\nAll proprietary technical documentation, DHR/DMR files, device blueprints, and consultation inquiries are treated under strict confidentiality standards, governed by mutual non-disclosure agreements (NDAs) executed prior to or during our engagements.",
      },
      {
        heading: "2. Information We Collect",
        body: "We only collect information necessary to provide our consulting services and respond to project inquiries:\n\n• Contact Information: Name, professional email address, company name, phone number, and job title submitted via our consultation request forms.\n• Diagnostic & Readiness Data: Responses voluntarily provided through the Class I Readiness Check (e.g., target regulatory jurisdictions, device classification status, laser marking validation readiness).\n• Technical & Log Data: Non-identifying analytics such as browser type, operating system, and referral URLs collected automatically to ensure website security and performance.",
      },
      {
        heading: "3. How We Use Your Information",
        body: "We use collected data solely for legitimate business operations:\n\n• To evaluate device classification and draft transparent fixed-fee proposals.\n• To communicate regarding scheduled technical consultations.\n• To fulfill regulatory consulting deliverables under active contracts.\n• To maintain website security and prevent fraudulent inquiries.\n\nWe never sell, rent, or monetize your contact or proprietary device information to third parties.",
      },
      {
        heading: "4. Data Protection & Security Standards",
        body: "We implement industry-standard administrative, physical, and technical safeguards to protect your personal and proprietary technical information against unauthorized access, disclosure, or destruction. Communications and project deliverables are stored in encrypted, access-controlled repositories adhering to ISO 27001 and SOC 2 aligned protocols.",
      },
      {
        heading: "5. Cookies & Tracking",
        body: "Our website uses only essential session cookies and local storage tokens strictly required for website functionality (such as remembering your dark/light theme preference). We do not employ invasive cross-site advertising trackers or third-party behavioral profiling scripts.",
      },
      {
        heading: "6. Your Rights (GDPR & US Regulations)",
        body: "Depending on your location, you have rights under the EU General Data Protection Regulation (GDPR), California Consumer Privacy Act (CCPA), and applicable US state privacy laws, including the right to request access, correction, or deletion of your personal data.\n\nTo exercise these rights, please contact our privacy compliance officer directly at: info@norvalor.com",
      },
      {
        heading: "7. Contact Us",
        body: "If you have any questions about this Privacy Policy or our client confidentiality protocols, please contact:\n\nNORVALOR Medical Device Engineering & Consulting\nQuality, Regulatory & Manufacturing Practice\ninfo@norvalor.com",
      },
    ],
  },
  terms: {
    badge: "LEGAL · TERMS OF SERVICE",
    title: "Terms of Service",
    lastUpdated: "Last Updated: November 2026 · Norvalor Medical Device Consulting",
    sections: [
      {
        heading: "1. Acceptance of Terms",
        body: "By accessing the website of Norvalor (\"we,\" \"us,\" or \"our\") or engaging our medical device regulatory, quality assurance, and manufacturing engineering services, you agree to be bound by these Terms of Service. If you do not agree with any part of these terms, you should not access this website or contract our services.",
      },
      {
        heading: "2. Scope of Professional Consulting Services",
        body: "Norvalor provides advisory and hands-on consulting services specializing in Class I and Class II medical devices, including but not limited to:\n\n• FDA QMSR (21 CFR Part 820) and ISO 13485:2016 quality management system build-out and gap assessments.\n• EU MDR (Regulation 2017/745) Annex II/III technical documentation authoring and GSPR compilation.\n• Unique Device Identification (UDI) 2D Data Matrix laser direct part marking and verification.\n• ISO 14971 risk management files and IQ/OQ/PQ manufacturing process validation.\n\nAll formal consulting engagements are governed by an executed Master Services Agreement (MSA) or formal Statement of Work (SOW), which supersedes these general website terms in the event of any conflict.",
      },
      {
        heading: "3. Regulatory & Legal Disclaimers",
        body: "Advisory Nature: Norvalor provides expert technical, regulatory, and quality consulting based on our professional engineering judgment and applicable standards. While we build defensible, audit-ready quality systems and technical files, final regulatory clearance, CE marking, Notified Body approvals, and FDA decisions remain within the sole discretion of the respective regulatory authorities.\n\nNot Legal Counsel: Our consulting deliverables and regulatory assessments do not constitute formal legal advice. Clients are encouraged to consult qualified legal counsel for statutory legal disputes or corporate compliance interpretations.",
      },
      {
        heading: "4. Client Responsibilities & Technical Accuracy",
        body: "Client acknowledges that the efficacy of regulatory documentation and quality systems relies on the accuracy and completeness of technical data, manufacturing specifications, material certifications, and testing reports provided by the client. Client represents that all technical inputs provided to Norvalor are true, accurate, and non-infringing.",
      },
      {
        heading: "5. Intellectual Property Rights",
        body: "Client Work Product: Upon receipt of full payment under an executed SOW, all customized technical files, device master records (DMR), SOPs, and project documentation created specifically for the client belong exclusively to the client.\n\nPre-existing Frameworks: Norvalor retains ownership of our pre-existing proprietary templates, audit checklists, diagnostic algorithms, and methodology frameworks utilized across engagements.",
      },
      {
        heading: "6. Fixed-Fee Proposals & Payment Terms",
        body: "Norvalor champions transparent, predictable fixed-fee scopes. Specific milestone payment schedules, deliverables, and review rounds are detailed in each executed proposal or SOW. Out-of-scope work requires written mutual agreement prior to execution.",
      },
      {
        heading: "7. Limitation of Liability",
        body: "To the maximum extent permitted by applicable law, in no event shall Norvalor, its founders, or affiliates be liable for indirect, incidental, punitive, or consequential damages resulting from regulatory audits, manufacturing downtime, or commercial product launches. Norvalor's aggregate liability arising out of any engagement shall not exceed the total fees paid by the client under the applicable SOW.",
      },
      {
        heading: "8. Contact Information",
        body: "For legal inquiries regarding these terms or commercial service contracts:\n\nNORVALOR Legal & Contracts Department\nEmail: info@norvalor.com\nWebsite: https://norvalor.com",
      },
    ],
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
      privacy: { ...DEFAULT_SITE_CONTENT.privacy, ...data.privacy },
      terms: { ...DEFAULT_SITE_CONTENT.terms, ...data.terms },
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
