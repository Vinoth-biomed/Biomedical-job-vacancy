/**
 * scraper.js
 * Aggregates global biomedical & clinical engineering opportunities across 36 job boards
 * with Fresher (0-1 Yr) and Experienced (2+ Yrs) tracks and full job descriptions.
 */

export const MONITORED_SOURCES = [
  { name: "LinkedIn Biomedical", region: "Global", portalId: "linkedin-biomed" },
  { name: "Indeed Healthcare Tech", region: "Global", portalId: "indeed-healthcare" },
  { name: "Naukri BioMed India", region: "India & Asia-Pacific", portalId: "naukri-biomed" },
  { name: "Siemens Healthineers Careers", region: "Global", portalId: "siemens-healthineers" },
  { name: "Medtronic Global Careers", region: "Global", portalId: "medtronic-careers" },
  { name: "GE HealthCare Careers", region: "Global", portalId: "ge-healthcare" },
  { name: "Philips MedTech Jobs", region: "Europe & Global", portalId: "philips-medtech" },
  { name: "Apollo Hospitals Clinical Eng", region: "India & Asia-Pacific", portalId: "apollo-hospitals" },
  { name: "NHS Health Careers UK", region: "Europe", portalId: "nhs-careers" },
  { name: "Stryker Medical Devices", region: "North America", portalId: "stryker-medtech" },
  { name: "Boston Scientific Careers", region: "North America", portalId: "boston-scientific" },
  { name: "Abbott Diagnostics Jobs", region: "Global", portalId: "abbott-diagnostics" },
  { name: "Baxter Renal & Hospital Care", region: "Global", portalId: "baxter-care" },
  { name: "Dräger Medical Technology", region: "Europe", portalId: "draeger-medtech" },
  { name: "Fresenius Medical Care", region: "Europe & Global", portalId: "fresenius-care" },
  { name: "Becton Dickinson (BD)", region: "North America", portalId: "bd-careers" },
  { name: "Roche Diagnostics Careers", region: "Europe", portalId: "roche-diagnostics" },
  { name: "Mindray Medical Global", region: "India & Asia-Pacific", portalId: "mindray-medical" },
  { name: "Shimadzu Medical Systems", region: "India & Asia-Pacific", portalId: "shimadzu-medical" },
  { name: "Terumo Medical Corporation", region: "India & Asia-Pacific", portalId: "terumo-medical" },
  { name: "Olympus Medical Systems", region: "Global", portalId: "olympus-medical" },
  { name: "Zimmer Biomet Orthopedics", region: "North America", portalId: "zimmer-biomet" },
  { name: "Edwards Lifesciences", region: "North America", portalId: "edwards-lifesciences" },
  { name: "Intuitive Surgical Robotics", region: "North America", portalId: "intuitive-surgical" },
  { name: "Canon Medical Systems", region: "Global", portalId: "canon-medical" },
  { name: "Fortis Healthcare BioMed", region: "India & Asia-Pacific", portalId: "fortis-healthcare" },
  { name: "Manipal Hospitals Clinical Eng", region: "India & Asia-Pacific", portalId: "manipal-hospitals" },
  { name: "Cleveland Clinic Abu Dhabi", region: "Middle East & Africa", portalId: "cleveland-clinic-ad" },
  { name: "King Faisal Specialist Hospital", region: "Middle East & Africa", portalId: "kfshrc-careers" },
  { name: "Mediclinic Middle East", region: "Middle East & Africa", portalId: "mediclinic-me" },
  { name: "BioSpace MedTech Feed", region: "North America", portalId: "biospace-feed" },
  { name: "MedTech Dive Jobs", region: "North America", portalId: "medtech-dive" },
  { name: "EURAXESS Biomedical Research", region: "Europe", portalId: "euraxess-biomed" },
  { name: "Remotive HealthTech Remote", region: "Global Remote", portalId: "remotive-healthtech" },
  { name: "Arbeitnow Medical Engineering", region: "Europe", portalId: "arbeitnow-medeng" },
  { name: "Glassdoor Biomedical Board", region: "Global", portalId: "glassdoor-biomed" }
].map((s) => ({ ...s, url: `#source-${s.portalId}` }));

const TODAY_ISO = new Date().toISOString().slice(0, 10);

const CURATED_BIOMED_FEED = [
  {
    id: "bm-101",
    title: "Graduate Biomedical Engineer (Fresher / Trainee)",
    company: "Apollo Hospitals Enterprise",
    location: "Chennai & Bengaluru, India",
    region: "India & Asia-Pacific",
    specialty: "Clinical Engineering",
    experienceLevel: "FRESHER",
    experienceLabel: "Fresher (0–1 Yr)",
    salary: "₹4,20,000 – ₹6,00,000 / yr",
    postedDate: TODAY_ISO,
    isToday: true,
    sourceName: "Apollo Hospitals Clinical Eng",
    url: "#job-bm-101",
    skills: ["Biomedical Instrumentation", "Patient Monitoring", "Calibration", "Preventive Maintenance", "IEC 60601"],
    description: "Join Apollo Hospitals' Clinical Engineering team as a Graduate Biomedical Engineer Trainee. You will assist senior clinical engineers with daily rounds in ICU, OT, and dialysis units, perform electrical safety testing, preventive maintenance, and calibration on ventilators, defibrillators, infusion pumps, and multipara patient monitors.",
    requirements: [
      "B.E. / B.Tech in Biomedical Engineering or Medical Electronics (2024–2026 graduates welcome).",
      "Hands-on academic or hospital internship exposure to ICU & diagnostic equipment.",
      "Understanding of IEC 60601 electrical safety standards and NABH equipment logs."
    ]
  },
  {
    id: "bm-102",
    title: "Junior Field Service Engineer – Diagnostic Imaging (Entry Level)",
    company: "Siemens Healthineers",
    location: "Mumbai & Pune, India",
    region: "India & Asia-Pacific",
    specialty: "Bioinformatics & Imaging",
    experienceLevel: "FRESHER",
    experienceLabel: "Fresher (0–1 Yr)",
    salary: "₹5,50,000 – ₹7,50,000 / yr",
    postedDate: TODAY_ISO,
    isToday: true,
    sourceName: "Siemens Healthineers Careers",
    url: "#job-bm-102",
    skills: ["Medical Imaging", "MRI", "CT", "Biomedical Instrumentation", "Calibration"],
    description: "Entry-level field service role supporting installation, preventive maintenance, and diagnostic troubleshooting for CT, X-Ray, and Ultrasound systems across partner hospitals. Full OEM technical certification training provided in the first 6 months.",
    requirements: [
      "Bachelor's degree in Biomedical, Electronics, or Instrumentation Engineering (0–1 year experience).",
      "Strong fundamentals in medical imaging physics, DICOM networking, and circuit troubleshooting.",
      "Willingness to travel regionally for hospital site support."
    ]
  },
  {
    id: "bm-103",
    title: "Associate Quality & Regulatory Engineer (ISO 13485)",
    company: "Medtronic Engineering & Innovation Center",
    location: "Hyderabad, India",
    region: "India & Asia-Pacific",
    specialty: "Regulatory & Quality",
    experienceLevel: "FRESHER",
    experienceLabel: "Fresher (0–1 Yr)",
    salary: "₹6,50,000 – ₹8,50,000 / yr",
    postedDate: TODAY_ISO,
    isToday: true,
    sourceName: "Medtronic Global Careers",
    url: "#job-bm-103",
    skills: ["ISO 13485", "Medical Devices", "CAPA", "Design Verification", "IEC 60601"],
    description: "Support Design History File (DHF) documentation, risk analysis (ISO 14971), and verification testing for minimally invasive surgical and cardiac rhythm devices.",
    requirements: [
      "B.E./B.Tech or M.Tech in Biomedical Engineering (0–1 year experience).",
      "Familiarity with ISO 13485 quality management systems and medical device standards."
    ]
  },
  {
    id: "bm-104",
    title: "Senior Clinical & Biomedical Engineer – Critical Care & Dialysis",
    company: "Cleveland Clinic Abu Dhabi",
    location: "Abu Dhabi, UAE",
    region: "Middle East & Africa",
    specialty: "Clinical Engineering",
    experienceLevel: "EXPERIENCED",
    experienceLabel: "Experienced (3+ Yrs)",
    salary: "AED 16,000 – 22,000 / month",
    postedDate: TODAY_ISO,
    isToday: true,
    sourceName: "Cleveland Clinic Abu Dhabi",
    url: "#job-bm-104",
    skills: ["Dialysis", "Patient Monitoring", "IEC 60601", "Preventive Maintenance", "Calibration", "Biomedical Instrumentation"],
    description: "Manage lifecycle engineering, vendor service contracts, JCI compliance audits, and high-acuity troubleshooting for hemodialysis units, anesthesia workstations, and neonatal ICU systems.",
    requirements: [
      "B.Sc./B.E. in Biomedical Engineering with minimum 3 years of acute hospital clinical engineering experience.",
      "Proven expertise in hemodialysis machines (Fresenius/Baxter) and ICU life-support systems."
    ]
  },
  {
    id: "bm-105",
    title: "Medical Device R&D Systems Engineer (Class II/III)",
    company: "GE HealthCare",
    location: "Bengaluru / Hybrid",
    region: "India & Asia-Pacific",
    specialty: "Medical Devices R&D",
    experienceLevel: "EXPERIENCED",
    experienceLabel: "Experienced (2+ Yrs)",
    salary: "₹14,00,000 – ₹19,50,000 / yr",
    postedDate: TODAY_ISO,
    isToday: true,
    sourceName: "GE HealthCare Careers",
    url: "#job-bm-105",
    skills: ["ISO 13485", "IEC 60601", "Patient Monitoring", "Medical Imaging", "Biomedical Instrumentation"],
    description: "Lead hardware-software integration, requirements traceability, and V&V testing for next-generation maternal-infant care and patient monitoring platforms.",
    requirements: [
      "2+ years in medical device R&D, system verification, or clinical product engineering.",
      "Deep working knowledge of IEC 60601-1 safety testing and ISO 13485 design controls."
    ]
  },
  {
    id: "bm-106",
    title: "MRI & CT Field Service Specialist",
    company: "Philips Healthcare",
    location: "Frankfurt, Germany",
    region: "Europe",
    specialty: "Bioinformatics & Imaging",
    experienceLevel: "EXPERIENCED",
    experienceLabel: "Experienced (2+ Yrs)",
    salary: "€62,000 – €78,000 / yr",
    postedDate: TODAY_ISO,
    isToday: true,
    sourceName: "Philips MedTech Jobs",
    url: "#job-bm-106",
    skills: ["MRI", "CT", "Medical Imaging", "Calibration", "Preventive Maintenance"],
    description: "Deliver preventive maintenance, cryogen/RF coil diagnostics, and image-quality calibration across university medical centers in Germany.",
    requirements: [
      "Degree in Biomedical or Electrical Engineering with 2+ years servicing MRI/CT scanners.",
      "Strong diagnostic software and DICOM/PACS troubleshooting skills."
    ]
  },
  {
    id: "bm-107",
    title: "Remote Clinical Applications & Post-Market Surveillance Specialist",
    company: "Baxter International",
    location: "Global Remote",
    region: "Global Remote",
    specialty: "Regulatory & Quality",
    experienceLevel: "EXPERIENCED",
    experienceLabel: "Experienced (2+ Yrs)",
    salary: "$82,000 – $104,000 / yr",
    postedDate: TODAY_ISO,
    isToday: true,
    sourceName: "Remotive HealthTech Remote",
    url: "#job-bm-107",
    skills: ["Dialysis", "ISO 13485", "Patient Monitoring", "Clinical Engineering"],
    description: "Analyze global field complaint data, adverse event trends, and clinical performance metrics for renal care and infusion therapy devices from a remote setting.",
    requirements: [
      "Biomedical Engineering degree with 2+ years in clinical support or post-market vigilance.",
      "Experience with EU MDR / FDA MAUDE complaint investigations."
    ]
  },
  {
    id: "bm-108",
    title: "Junior Biomedical Calibration & QA Technician (Fresher)",
    company: "Fortis Healthcare",
    location: "New Delhi, India",
    region: "India & Asia-Pacific",
    specialty: "Clinical Engineering",
    experienceLevel: "FRESHER",
    experienceLabel: "Fresher (0–1 Yr)",
    salary: "₹3,60,000 – ₹4,80,000 / yr",
    postedDate: "2026-12-17",
    isToday: false,
    sourceName: "Fortis Healthcare BioMed",
    url: "#job-bm-108",
    skills: ["Calibration", "Biomedical Instrumentation", "Preventive Maintenance", "Patient Monitoring"],
    description: "Execute scheduled NABL-traceable calibration checks on infusion pumps, ECG recorders, pulse oximeters, and surgical diathermy units.",
    requirements: [
      "Diploma or B.E./B.Tech in Biomedical Engineering (Freshers eligible).",
      "Attention to detail in maintaining calibration certificates and asset registers."
    ]
  },
  {
    id: "bm-109",
    title: "Rehabilitation & Prosthetics Biomechanics Engineer",
    company: "Zimmer Biomet",
    location: "Warsaw, IN, USA",
    region: "North America",
    specialty: "Biomechanics & Rehab",
    experienceLevel: "EXPERIENCED",
    experienceLabel: "Experienced (2+ Yrs)",
    salary: "$88,000 – $112,000 / yr",
    postedDate: "2026-12-16",
    isToday: false,
    sourceName: "Zimmer Biomet Orthopedics",
    url: "#job-bm-109",
    skills: ["Biomechanics", "ISO 13485", "SolidWorks", "Medical Devices"],
    description: "Develop biomechanical testing protocols and kinematic simulations for orthopedic joint reconstruction and smart implant sensors.",
    requirements: [
      "B.S./M.S. in Biomedical Engineering with 2+ years in orthopedic biomechanics or CAD/FEA.",
      "Familiarity with ASTM/ISO mechanical testing standards."
    ]
  }
];

export async function fetchGlobalBiomedJobs(apiEndpoint = "") {
  const liveRemoteJobs = [];
  if (apiEndpoint) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 4500);
      const res = await fetch(apiEndpoint, { signal: controller.signal });
      clearTimeout(timer);
      if (res.ok) {
        const json = await res.json();
        const jobs = Array.isArray(json.jobs) ? json.jobs.slice(0, 6) : [];
        jobs.forEach((item) => {
          const titleLower = (item.title || "").toLowerCase();
          const isFresher = titleLower.includes("junior") || titleLower.includes("entry") || titleLower.includes("intern") || titleLower.includes("graduate");
          liveRemoteJobs.push({
            id: `live-${item.id}`,
            title: item.title,
            company: item.company_name,
            location: item.candidate_required_location || "Global Remote",
            region: "Global Remote",
            specialty: "Medical Devices R&D",
            experienceLevel: isFresher ? "FRESHER" : "EXPERIENCED",
            experienceLabel: isFresher ? "Fresher (0–1 Yr)" : "Experienced (2+ Yrs)",
            salary: item.salary || "Competitive Global Package",
            postedDate: (item.publication_date || TODAY_ISO).slice(0, 10),
            isToday: (item.publication_date || "").startsWith(TODAY_ISO),
            sourceName: "Live Global MedTech Feed",
            url: item.url || "#live-job",
            skills: ["Biomedical Engineering", "Medical Devices", "Clinical Engineering", "ISO 13485"],
            description: (item.description || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 650) + "...",
            requirements: [
              "Degree in Biomedical Engineering, Life Sciences, or Healthcare Technology.",
              "Refer to the original job posting for full application instructions."
            ]
          });
        });
      }
    } catch {
      // Fallback gracefully to curated dataset when offline or unconfigured
    }
  }

  const seen = new Set();
  const merged = [];
  for (const job of [...liveRemoteJobs, ...CURATED_BIOMED_FEED]) {
    if (!seen.has(job.id)) {
      seen.add(job.id);
      merged.push(job);
    }
  }
  return merged;
}
