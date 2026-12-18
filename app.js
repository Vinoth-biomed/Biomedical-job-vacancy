/**
 * app.js
 * Coordinates 5-minute automated global job polling, 75% & 85% resume match alerts,
 * Fresher vs Experienced filtering, full job details modal, and application tracking.
 */

import { fetchGlobalBiomedJobs, MONITORED_SOURCES } from "./scraper.js";
import { evaluateJobMatch, buildMatchAlertEmail } from "./matcher.js";

const STORAGE_KEYS = {
  PROFILE: "biomed_portal_profile_v2",
  APPLICATIONS: "biomed_portal_apps_v2",
  NOTIFIED_IDS: "biomed_portal_notified_v2"
};

const DEFAULT_PROFILE = {
  name: "Vinoth",
  email: "vinoth502575@gmail.com",
  headline: "Biomedical & Clinical Engineer",
  experienceYears: 0,
  education: "B.E. Biomedical Engineering",
  workHistory: "",
  skills: "Biomedical Instrumentation, Medical Imaging, MRI, CT, Dialysis, Patient Monitoring, IEC 60601, ISO 13485, Calibration, Preventive Maintenance",
  resumeText: "Biomedical Engineer skilled in hospital medical equipment maintenance, ICU ventilators, patient monitors, dialysis units, MRI/CT imaging fundamentals, calibration, and ISO 13485 / IEC 60601 standards.",
  cvFileName: "",
  photoDataUrl: ""
};

let state = {
  jobs: [],
  activeTab: "today",
  selectedJobId: null,
  secondsRemaining: 300,
  profile: loadJson(STORAGE_KEYS.PROFILE, DEFAULT_PROFILE),
  applications: loadJson(STORAGE_KEYS.APPLICATIONS, {}),
  notifiedIds: new Set(loadJson(STORAGE_KEYS.NOTIFIED_IDS, []))
};

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

function logActivity(message) {
  const logEl = document.getElementById("activityLog");
  if (!logEl) return;
  const now = new Date().toLocaleTimeString();
  const entry = document.createElement("div");
  entry.className = "log-entry";
  entry.innerHTML = `<span class="log-time">[${now}]</span> ${escapeHtml(message)}`;
  logEl.prepend(entry);
}

function showToast(message) {
  const container = document.getElementById("toastContainer");
  if (!container) return;
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 5000);
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function hydrateProfileForm() {
  const p = state.profile;
  document.getElementById("profName").value = p.name || "";
  document.getElementById("profEmail").value = p.email || "vinoth502575@gmail.com";
  document.getElementById("profHeadline").value = p.headline || "";
  document.getElementById("profExpYears").value = p.experienceYears ?? 0;
  document.getElementById("profEducation").value = p.education || "";
  document.getElementById("profWorkHistory").value = p.workHistory || "";
  document.getElementById("profSkills").value = p.skills || "";
  document.getElementById("profResumeText").value = p.resumeText || "";
  document.getElementById("statEmail").textContent = p.email || "vinoth502575@gmail.com";

  if (p.cvFileName) {
    document.getElementById("modalCvFileName").textContent = `Attached: ${p.cvFileName}`;
    document.getElementById("resumeStatusText").textContent = `Active CV: ${p.cvFileName} — Scoring all global jobs for >=75% & >=85% matches.`;
  }
  if (p.photoDataUrl) {
    document.getElementById("profilePhotoPreview").src = p.photoDataUrl;
  }
}

function scoreAndNotifyJobs(rawJobs, triggerAlerts = true) {
  const scored = rawJobs.map((job) => ({
    ...job,
    match: evaluateJobMatch(job, state.profile)
  }));

  scored.sort((a, b) => b.match.score - a.match.score);
  state.jobs = scored;

  const notify75 = document.getElementById("notify75Check")?.checked ?? true;
  const notify85 = document.getElementById("notify85Check")?.checked ?? true;

  if (triggerAlerts) {
    const new85 = scored.filter((j) => j.match.is85Plus && !state.notifiedIds.has(`85-${j.id}`));
    const new75 = scored.filter((j) => j.match.is75Plus && !j.match.is85Plus && !state.notifiedIds.has(`75-${j.id}`));

    if (notify85 && new85.length > 0) {
      new85.forEach((j) => state.notifiedIds.add(`85-${j.id}`));
      const digest = buildMatchAlertEmail(state.profile.email, new85, 85);
      logActivity(`🔥 TOP MATCH (>=85%): ${new85.length} role(s) queued for ${digest.to}`);
      showToast(`🔥 ${new85.length} Top Biomedical Match(es) >= 85% found!`);
    }

    if (notify75 && new75.length > 0) {
      new75.forEach((j) => state.notifiedIds.add(`75-${j.id}`));
      const digest = buildMatchAlertEmail(state.profile.email, new75, 75);
      logActivity(`✅ HIGH MATCH (>=75%): ${new75.length} role(s) queued for ${digest.to}`);
      showToast(`✅ ${new75.length} High Biomedical Match(es) >= 75% found!`);
    }

    saveJson(STORAGE_KEYS.NOTIFIED_IDS, Array.from(state.notifiedIds));
  }

  updateCountersAndRender();
}

function updateCountersAndRender() {
  const todayJobs = state.jobs.filter((j) => j.isToday);
  const prevJobs = state.jobs.filter((j) => !j.isToday);
  const appliedJobs = state.jobs.filter((j) => state.applications[j.id] && state.applications[j.id].status !== "NOT_APPLIED");
  const fresherCount = state.jobs.filter((j) => j.experienceLevel === "FRESHER").length;
  const expCount = state.jobs.filter((j) => j.experienceLevel === "EXPERIENCED").length;
  const match75Count = state.jobs.filter((j) => j.match.is75Plus).length;
  const match85Count = state.jobs.filter((j) => j.match.is85Plus).length;

  document.getElementById("statToday").textContent = String(todayJobs.length);
  document.getElementById("statFreshers").textContent = String(fresherCount);
  document.getElementById("statExperienced").textContent = String(expCount);
  document.getElementById("statHighMatch").textContent = `${match75Count} / ${match85Count}`;

  document.getElementById("tabTodayCount").textContent = String(todayJobs.length);
  document.getElementById("tabPrevCount").textContent = String(prevJobs.length);
  document.getElementById("tabAppliedCount").textContent = String(appliedJobs.length);

  renderActiveView();
}

function renderActiveView() {
  const jobsSection = document.getElementById("jobsSection");
  const sourcesSection = document.getElementById("sourcesSection");
  const filtersPanel = document.getElementById("filtersPanel");

  if (state.activeTab === "sources") {
    jobsSection.classList.add("hidden");
    filtersPanel.classList.add("hidden");
    sourcesSection.classList.remove("hidden");
    renderSourcesGrid();
    return;
  }

  sourcesSection.classList.add("hidden");
  jobsSection.classList.remove("hidden");
  filtersPanel.classList.remove("hidden");

  let baseList = state.jobs;
  const headingEl = document.getElementById("sectionHeading");
  if (state.activeTab === "today") {
    baseList = state.jobs.filter((j) => j.isToday);
    headingEl.textContent = "Today's Newly Posted Biomedical Opportunities";
  } else if (state.activeTab === "previous") {
    baseList = state.jobs.filter((j) => !j.isToday);
    headingEl.textContent = "Previous Biomedical Job Archive";
  } else if (state.activeTab === "applied") {
    baseList = state.jobs.filter((j) => state.applications[j.id] && state.applications[j.id].status !== "NOT_APPLIED");
    headingEl.textContent = "Applied Roles & Employer Responses";
  }

  const query = (document.getElementById("searchInput").value || "").trim().toLowerCase();
  const expFilter = document.getElementById("experienceFilter").value;
  const regionFilter = document.getElementById("regionFilter").value;
  const specFilter = document.getElementById("specialtyFilter").value;
  const minMatch = Number(document.getElementById("matchFilter").value || 0);

  const filtered = baseList.filter((job) => {
    if (expFilter !== "ALL" && job.experienceLevel !== expFilter) return false;
    if (regionFilter !== "ALL" && job.region !== regionFilter) return false;
    if (specFilter !== "ALL" && job.specialty !== specFilter) return false;
    if (job.match.score < minMatch) return false;
    if (query) {
      const hay = `${job.title} ${job.company} ${job.location} ${job.sourceName} ${job.skills.join(" ")}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });

  document.getElementById("resultsCount").textContent = `${filtered.length} role${filtered.length === 1 ? "" : "s"} found`;
  renderJobCards(filtered);
}

function renderJobCards(jobs) {
  const grid = document.getElementById("jobList");
  if (jobs.length === 0) {
    grid.innerHTML = `<p class="muted-sm">No biomedical roles match the selected filters. Try switching tabs or adjusting experience/match filters.</p>`;
    return;
  }

  grid.innerHTML = jobs
    .map((job) => {
      const score = job.match.score;
      const matchClass = score >= 85 ? "match-top" : score >= 75 ? "match-high" : score >= 60 ? "match-mid" : "match-low";
      const cardHighlight = score >= 85 ? "top-match" : score >= 75 ? "high-match" : "";
      const levelClass = job.experienceLevel === "FRESHER" ? "level-fresher" : "level-exp";
      const appInfo = state.applications[job.id];
      const statusLabel = appInfo && appInfo.status !== "NOT_APPLIED" ? appInfo.status : "Not Applied";
      const statusClass = appInfo && appInfo.status !== "NOT_APPLIED" ? "status-pill status-applied" : "status-pill";

      return `
        <article class="job-card ${cardHighlight}">
          <div>
            <div class="job-badges-row">
              <span class="match-badge ${matchClass}">${score}% Resume Match</span>
              <span class="level-badge ${levelClass}">${escapeHtml(job.experienceLabel)}</span>
            </div>
            <h3 class="job-title" data-open-job="${escapeHtml(job.id)}" style="margin-top:8px;">${escapeHtml(job.title)}</h3>
            <p class="job-org">${escapeHtml(job.company)} &bull; ${escapeHtml(job.location)}</p>
            <p class="job-source-line">Posted via <strong>${escapeHtml(job.sourceName)}</strong> &bull; ${escapeHtml(job.postedDate)}</p>
            <p class="job-summary-snippet" style="margin-top:8px;">${escapeHtml(job.description)}</p>
            <div class="job-meta" style="margin-top:10px;">
              <span class="meta-pill">${escapeHtml(job.specialty)}</span>
              <span class="meta-pill">${escapeHtml(job.salary)}</span>
            </div>
          </div>
          <div class="job-footer">
            <span class="${statusClass}">${escapeHtml(statusLabel)}</span>
            <button type="button" class="btn btn-primary btn-sm" data-open-job="${escapeHtml(job.id)}">View Full Details &rarr;</button>
          </div>
        </article>
      `;
    })
    .join("");

  grid.querySelectorAll("[data-open-job]").forEach((el) => {
    el.addEventListener("click", () => openJobDetailModal(el.getAttribute("data-open-job")));
  });
}

function renderSourcesGrid() {
  const container = document.getElementById("sourcesGrid");
  container.innerHTML = MONITORED_SOURCES.map(
    (src) => `
      <div class="source-card">
        <div>
          <strong>${escapeHtml(src.name)}</strong>
          <div class="muted-sm">${escapeHtml(src.region)}</div>
        </div>
        <a href="${escapeHtml(src.url)}" target="_blank" rel="noopener noreferrer" class="apply-link">Visit &nearr;</a>
      </div>
    `
  ).join("");
}

function openJobDetailModal(jobId) {
  const job = state.jobs.find((j) => j.id === jobId);
  if (!job) return;
  state.selectedJobId = job.id;

  document.getElementById("detailSourceBadge").textContent = `Source: ${job.sourceName}`;
  document.getElementById("detailJobTitle").textContent = job.title;
  document.getElementById("detailCompanyLoc").textContent = `${job.company} • ${job.location} (${job.region})`;
  document.getElementById("detailPostedDate").textContent = job.postedDate;
  document.getElementById("detailExpTrack").textContent = job.experienceLabel;
  document.getElementById("detailSalary").textContent = job.salary;
  document.getElementById("detailMatchScore").textContent = `${job.match.score}% Match`;
  document.getElementById("detailProvenanceText").textContent = `Originally listed on ${job.sourceName} under ${job.specialty}.`;
  document.getElementById("detailOriginalLink").href = job.url;
  document.getElementById("detailDescription").textContent = job.description;
  document.getElementById("detailMatchBreakdown").textContent = job.match.summary;

  const reqList = document.getElementById("detailRequirementsList");
  reqList.innerHTML = job.requirements.map((r) => `<li>${escapeHtml(r)}</li>`).join("");

  const savedApp = state.applications[job.id] || { status: "NOT_APPLIED", note: "" };
  document.getElementById("detailAppStatus").value = savedApp.status;
  document.getElementById("detailEmployerNote").value = savedApp.note || "";

  document.getElementById("jobDetailModal").classList.remove("hidden");
}

async function runSync(manual = false) {
  logActivity(manual ? "Manual sync triggered across 36 global biomedical sources..." : "Scheduled 5-minute global biomedical scan running...");
  const jobs = await fetchGlobalBiomedJobs();
  scoreAndNotifyJobs(jobs, true);
  state.secondsRemaining = 300;
  logActivity(`Sync complete: ${jobs.length} biomedical opportunities indexed and scored.`);
}

function startFiveMinuteTimer() {
  setInterval(() => {
    state.secondsRemaining -= 1;
    if (state.secondsRemaining <= 0) {
      runSync(false);
      state.secondsRemaining = 300;
    }
    const mins = String(Math.floor(state.secondsRemaining / 60)).padStart(2, "0");
    const secs = String(state.secondsRemaining % 60).padStart(2, "0");
    const textEl = document.getElementById("countdownText");
    if (textEl) textEl.textContent = `5m Auto-Sync (${mins}:${secs})`;
  }, 1000);
}

function handleCvFileUpload(file) {
  if (!file) return;
  state.profile.cvFileName = file.name;
  const reader = new FileReader();
  reader.onload = () => {
    const text = typeof reader.result === "string" ? reader.result : "";
    if (text && text.trim().length > 20) {
      state.profile.resumeText = text.slice(0, 6000);
    }
    saveJson(STORAGE_KEYS.PROFILE, state.profile);
    hydrateProfileForm();
    scoreAndNotifyJobs(state.jobs, true);
    logActivity(`Uploaded CV "${file.name}" and re-scored all jobs.`);
    showToast(`CV "${file.name}" analyzed!`);
  };
  reader.readAsText(file);
}

function bindEvents() {
  document.getElementById("syncNowBtn").addEventListener("click", () => runSync(true));
  document.getElementById("openProfileBtn").addEventListener("click", () => {
    hydrateProfileForm();
    document.getElementById("profileModal").classList.remove("hidden");
  });
  document.getElementById("closeProfileModalBtn").addEventListener("click", () => {
    document.getElementById("profileModal").classList.add("hidden");
  });
  document.getElementById("closeDetailModalBtn").addEventListener("click", () => {
    document.getElementById("jobDetailModal").classList.add("hidden");
  });

  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");
      state.activeTab = btn.getAttribute("data-tab");
      renderActiveView();
    });
  });

  ["searchInput", "experienceFilter", "regionFilter", "specialtyFilter", "matchFilter"].forEach((id) => {
    const el = document.getElementById(id);
    el.addEventListener(id === "searchInput" ? "input" : "change", renderActiveView);
  });

  document.getElementById("quickCvInput").addEventListener("change", (e) => handleCvFileUpload(e.target.files[0]));
  document.getElementById("modalCvInput").addEventListener("change", (e) => handleCvFileUpload(e.target.files[0]));

  document.getElementById("photoInput").addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      state.profile.photoDataUrl = reader.result;
      document.getElementById("profilePhotoPreview").src = reader.result;
    };
    reader.readAsDataURL(file);
  });

  document.getElementById("profileForm").addEventListener("submit", (e) => {
    e.preventDefault();
    state.profile = {
      ...state.profile,
      name: document.getElementById("profName").value.trim(),
      email: document.getElementById("profEmail").value.trim(),
      headline: document.getElementById("profHeadline").value.trim(),
      experienceYears: Number(document.getElementById("profExpYears").value || 0),
      education: document.getElementById("profEducation").value.trim(),
      workHistory: document.getElementById("profWorkHistory").value.trim(),
      skills: document.getElementById("profSkills").value.trim(),
      resumeText: document.getElementById("profResumeText").value.trim()
    };
    saveJson(STORAGE_KEYS.PROFILE, state.profile);
    hydrateProfileForm();
    scoreAndNotifyJobs(state.jobs, true);
    document.getElementById("profileModal").classList.add("hidden");
    logActivity("Candidate profile updated and job match scores refreshed.");
    showToast("Profile saved & jobs re-scored!");
  });

  document.getElementById("sendTestAlertBtn").addEventListener("click", () => {
    const topJobs = state.jobs.filter((j) => j.match.is75Plus);
    const digest = buildMatchAlertEmail(state.profile.email, topJobs.length ? topJobs : state.jobs.slice(0, 2), 75);
    logActivity(`Test match digest prepared for ${digest.to}: "${digest.subject}"`);
    showToast(`Test alert preview logged for ${digest.to}`);
  });

  document.getElementById("saveAppStatusBtn").addEventListener("click", () => {
    if (!state.selectedJobId) return;
    const status = document.getElementById("detailAppStatus").value;
    const note = document.getElementById("detailEmployerNote").value.trim();
    state.applications[state.selectedJobId] = { status, note, updatedAt: new Date().toISOString() };
    saveJson(STORAGE_KEYS.APPLICATIONS, state.applications);
    updateCountersAndRender();
    logActivity(`Updated application status for ${state.selectedJobId} -> ${status}`);
    showToast("Application & response status saved!");
  });

  document.getElementById("clearLogsBtn").addEventListener("click", () => {
    document.getElementById("activityLog").innerHTML = "";
  });
}

hydrateProfileForm();
bindEvents();
runSync(false);
startFiveMinuteTimer();
