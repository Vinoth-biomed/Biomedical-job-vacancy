#!/usr/bin/env node
/**
 * backend-monitor.mjs
 * Zero-dependency Node.js 18+ background worker that polls global biomedical job feeds
 * every 5 minutes (300,000 ms), saves unseen listings to biomed-jobs-db.json,
 * and evaluates >=75% and >=85% resume matches for vinoth502575@gmail.com.
 *
 * Usage: BIOMED_FEED_URL="<your-feed-endpoint>" node backend-monitor.mjs
 */

import fs from "node:fs";
import path from "node:path";

const POLL_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes
const DB_PATH = path.resolve("./biomed-jobs-db.json");
const ALERT_EMAIL = process.env.ALERT_EMAIL || "vinoth502575@gmail.com";
const FEED_URL = process.env.BIOMED_FEED_URL || "";

const CANDIDATE_SKILLS = [
  "biomedical", "clinical", "medical device", "imaging", "mri", "ct",
  "dialysis", "patient monitoring", "iec 60601", "iso 13485", "calibration", "maintenance"
];

function loadDb() {
  try {
    return JSON.parse(fs.readFileSync(DB_PATH, "utf8"));
  } catch {
    return { seenIds: [], jobs: [] };
  }
}

function saveDb(db) {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
}

function computeMatchScore(text) {
  const lower = text.toLowerCase();
  const hits = CANDIDATE_SKILLS.filter((skill) => lower.includes(skill));
  return Math.min(99, Math.round(45 + (hits.length / CANDIDATE_SKILLS.length) * 55));
}

async function pollOnce() {
  const db = loadDb();
  const seen = new Set(db.seenIds);
  const newHighMatches = [];

  if (FEED_URL) {
    try {
      const res = await fetch(FEED_URL);
      if (res.ok) {
        const data = await res.json();
        for (const job of data.jobs || []) {
          const id = `feed-${job.id}`;
          if (seen.has(id)) continue;
          seen.add(id);

          const score = computeMatchScore(`${job.title} ${job.description}`);
          const isFresher = /junior|entry|intern|graduate/i.test(job.title);
          const record = {
            id,
            title: job.title,
            company: job.company_name,
            location: job.candidate_required_location || "Global Remote",
            experienceTrack: isFresher ? "FRESHER (0-1 Yr)" : "EXPERIENCED (2+ Yrs)",
            matchScore: score,
            url: job.url,
            discoveredAt: new Date().toISOString()
          };
          db.jobs.unshift(record);
          if (score >= 75) newHighMatches.push(record);
        }
      }
    } catch (err) {
      console.error(`[${new Date().toISOString()}] Feed poll error:`, err.message);
    }
  }

  db.seenIds = Array.from(seen);
  saveDb(db);

  console.log(`[${new Date().toISOString()}] 5-min check complete. Total stored: ${db.jobs.length}. New >=75% matches: ${newHighMatches.length}`);
  for (const m of newHighMatches) {
    const tier = m.matchScore >= 85 ? ">=85% TOP MATCH" : ">=75% HIGH MATCH";
    console.log(`  -> ALERT [${tier}] (${m.matchScore}%) for ${ALERT_EMAIL}: ${m.title} @ ${m.company}`);
  }
}

console.log(`Starting BioMed Careers Global 5-Minute Monitor for ${ALERT_EMAIL}...`);
await pollOnce();
setInterval(pollOnce, POLL_INTERVAL_MS);
