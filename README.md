# BioMed Careers Global — 5-Min Live Job Monitor & AI Resume Matcher

A complete front-end + Node.js back-end Biomedical Engineering job portal tailored for **Vinoth (vinoth502575@gmail.com)**, ready to publish on GitHub & GitHub Pages.

## Key Features
1. **5-Minute Automated Global Job Monitor**:
   - Live 5-minute countdown scanner in the browser across 36 global biomedical job boards & MedTech career portals (LinkedIn, Indeed, Naukri, Siemens Healthineers, Medtronic, GE HealthCare, Philips, Apollo Hospitals, NHS, Remotive, etc.).
   - Zero-dependency Node.js worker (`backend-monitor.mjs`) that polls live feeds every 5 minutes, stores jobs in `biomed-jobs-db.json`, and triggers **>=75%** and **>=85%** resume match alerts.
2. **75% & 85% AI Resume & CV Matcher**:
   - Upload your CV (`.pdf`, `.doc`, `.docx`, `.txt`), profile photo, degree/education details, years of experience, work history, and skills.
   - Automatically calculates a percentage match score for every job and highlights **>=75% High Matches** and **>=85% Top Matches**.
3. **Fresher & Experienced Tracks + Full Job Details**:
   - Dedicated filters for **Freshers / Entry-Level (0–1 Yr)** and **Experienced (2+ Yrs)**.
   - Separate tabs for **Today's New Jobs**, **Previous Archive**, **Applied & Responses**, and **36 Monitored Sources**.
   - Clicking any job opens a complete details modal showing where the job was originally posted, direct application URL, full job description, required qualifications, and resume match breakdown.

## Project Files
- `index.html` — Semantic portal UI with live 5-min timer, CV upload banner, Fresher/Experienced filters, and Full Job Details modal.
- `styles.css` — Clean, responsive medical-tech UI design.
- `app.js` — Main front-end controller managing state, 5-minute timer, CV parsing, and application/response tracking.
- `scraper.js` — 36-source global biomedical job aggregator with Fresher & Experienced opportunities.
- `matcher.js` — Resume & skill percentage matching engine (`>=75%` and `>=85%` alert builder).
- `backend-monitor.mjs` — Node.js 18+ background monitor daemon (`node backend-monitor.mjs`).
