import React, { useEffect, useMemo, useState } from "react";

/***********************************
 * KUSH KERKON GJEN – DEMO REACT APP (Jobs + Candidates)
 * ------------------------------------------------------
 * Demo për TEST pa Firebase (ruajtje në localStorage):
 * - Brand + Header me logo inline
 * - Home: tab për Punë (Jobs) dhe Kandidatë (Candidates)
 * - Posto Njoftim (punëdhënës) + Posto CV (punëmarrës)
 * - Detaje për punë dhe kandidat
 * - Panel Admin i fshehur: moderim & redaktim për të dyja, Ads/Settings
 * Për PROD: zëvendëso layer-in e localStorage me Firestore + rules.
 ***********************************/

// ---- KONSTANTE ----
const ADMIN_SECRET_CODE = "ADMIN2024"; // kodi për të hapur UI-n e adminit (vetëm UI)

const KATEGORITE = [
  "Hoteleri-Turizëm",
  "IT & Teknologji",
  "Marketing & Shitje",
  "Ndërtim & Arkitekturë",
  "Shëndetësi & Farmaceutikë",
  "Administratë & Burime Njerëzore",
  "Financë & Bankë",
  "Edukimi & Trajnim",
  "Transport & Logjistikë",
  "Prodhim & Industri",
  "Tjetër",
];

const QARQET = [
  "Berat",
  "Dibër",
  "Durrës",
  "Elbasan",
  "Fier",
  "Gjirokastër",
  "Korçë",
  "Kukës",
  "Lezhë",
  "Shkodër",
  "Tiranë",
  "Vlorë",
];

// ---- UTIL ----
function timeSince(dateish) {
  const d = dateish instanceof Date ? dateish : new Date(dateish);
  const seconds = Math.floor((new Date() - d) / 1000);
  let interval = seconds / 31536000;
  if (interval > 1) return `${Math.floor(interval)} vite më parë`;
  interval = seconds / 2592000;
  if (interval > 1) return `${Math.floor(interval)} muaj më parë`;
  interval = seconds / 86400;
  if (interval > 1) return `${Math.floor(interval)} ditë më parë`;
  interval = seconds / 3600;
  if (interval > 1) return `${Math.floor(interval)} orë më parë`;
  interval = seconds / 60;
  if (interval > 1) return `${Math.floor(interval)} minuta më parë`;
  return "Sapo postuar";
}

function cls(...xs) {
  return xs.filter(Boolean).join(" ");
}

function uniqId() {
  if (window.crypto?.randomUUID) return crypto.randomUUID();
  return `id_${Math.random().toString(36).slice(2)}_${Date.now()}`;
}

// ---- DEMO STORAGE LAYER (localStorage) ----
const LS_KEY_JOBS = "kkg_demo_jobs_v2";
const LS_KEY_CANDS = "kkg_demo_candidates_v1";
const LS_ADS = "kkg_demo_ads_v1";
const LS_SETTINGS = "kkg_demo_settings_v2";

function loadLS(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}
function saveLS(key, val) {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {}
}

function seedJobsIfEmpty() {
  const existing = loadLS(LS_KEY_JOBS, null);
  if (existing && Array.isArray(existing) && existing.length) return existing;
  const now = new Date();
  const in20 = new Date(now.getTime() + 20 * 86400000);
  const in5 = new Date(now.getTime() + 5 * 86400000);
  const demo = [
    {
      id: uniqId(),
      status: "approved",
      companyName: "Agimi Press Point",
      nipt: "L22726202M",
      title: "Shitëse në dyqan librash",
      positionsOpen: 2,
      category: "Marketing & Shitje",
      location: { qarku: "Elbasan", qyteti: "Elbasan", adresa: "Qendra" },
      salary: "45,000–55,000 LEK",
      contractType: "Kohë e plotë",
      description:
        "Shërbim klienti, arka, sistemim raftesh. Preferohet eksperiencë me kasa fiskale.",
      requirements: { ageRange: "20-35", experience: "> 1 vit", education: "Mesme" },
      postedAt: now.toISOString(),
      expiresAt: in20.toISOString(),
      createdBy: "demo",
    },
    {
      id: uniqId(),
      status: "pending",
      companyName: "Infinert Plus",
      nipt: "M38724101C",
      title: "Operator magazinimi",
      positionsOpen: 1,
      category: "Prodhim & Industri",
      location: { qarku: "Tiranë", qyteti: "Tiranë", adresa: "Autostrada" },
      salary: "35,000 LEK + orë shtesë",
      contractType: "Kohë e plotë",
      description: "Ngarkim-shkarkim, inventar periodik, higjiena e vendit të punës.",
      requirements: { ageRange: "18-45", experience: "OK pa eksperiencë", education: "Mesme" },
      postedAt: now.toISOString(),
      expiresAt: in5.toISOString(),
      createdBy: "demo",
    },
  ];
  saveLS(LS_KEY_JOBS, demo);
  return demo;
}

function seedCandidatesIfEmpty() {
  const existing = loadLS(LS_KEY_CANDS, null);
  if (existing && Array.isArray(existing) && existing.length) return existing;
  const now = new Date();
  const in60 = new Date(now.getTime() + 60 * 86400000);
  const demo = [
    {
      id: uniqId(),
      status: "approved",
      fullName: "Elinor Bajraktari",
      title: "Financiere / Kontabiliste",
      category: "Financë & Bankë",
      location: { qarku: "Tiranë", qyteti: "Tiranë" },
      experienceYears: 5,
      skills: ["Kontabilitet", "TVSH", "Excel", "QuickBooks"],
      expectedSalary: "~ 80,000 LEK",
      availability: "Menjëherë",
      description:
        "Kontabiliste me 5 vite eksperiencë në raportime mujore/periodike, deklarime TVSH, TAP, bilance vjetore.",
      contact: { phone: "+355 69 000 0000", email: "elinor@example.com" },
      postedAt: now.toISOString(),
      expiresAt: in60.toISOString(),
      createdBy: "demo",
    },
  ];
  saveLS(LS_KEY_CANDS, demo);
  return demo;
}

function useDemoBackend() {
  const [jobs, setJobs] = useState(() => seedJobsIfEmpty());
  const [cands, setCands] = useState(() => seedCandidatesIfEmpty());
  const [ads, setAds] = useState(
    () => loadLS(LS_ADS, { topBanner: "", sideBanner: "" })
  );
  const [settings, setSettings] = useState(
    () => loadLS(LS_SETTINGS, {
      publicExpireDays: 30,
      adminExpireDays: 120,
      candidateExpireDaysPublic: 60,
      candidateExpireDaysAdmin: 180,
    })
  );

  useEffect(() => saveLS(LS_KEY_JOBS, jobs), [jobs]);
  useEffect(() => saveLS(LS_KEY_CANDS, cands), [cands]);
  useEffect(() => saveLS(LS_ADS, ads), [ads]);
  useEffect(() => saveLS(LS_SETTINGS, settings), [settings]);

  // JOBS
  const addJob = async (job, { treatAsAdmin }) => {
    const now = new Date();
    const expires = new Date();
    expires.setDate(
      expires.getDate() + (treatAsAdmin ? settings.adminExpireDays : settings.publicExpireDays)
    );
    const newJob = {
      ...job,
      id: uniqId(),
      status: treatAsAdmin ? "approved" : "pending",
      postedAt: now.toISOString(),
      expiresAt: expires.toISOString(),
      createdBy: "demo-user",
    };
    setJobs((j) => [newJob, ...j]);
    return newJob.id;
  };
  const updateJob = async (id, patch) => {
    setJobs((arr) => arr.map((j) => (j.id === id ? { ...j, ...patch } : j)));
  };
  const removeJob = async (id) => {
    setJobs((arr) => arr.map((j) => (j.id === id ? { ...j, status: "deleted" } : j)));
  };

  // CANDIDATES
  const addCandidate = async (cand, { treatAsAdmin }) => {
    const now = new Date();
    const expires = new Date();
    expires.setDate(
      expires.getDate() + (treatAsAdmin ? settings.candidateExpireDaysAdmin : settings.candidateExpireDaysPublic)
    );
    const newCand = {
      ...cand,
      id: uniqId(),
      status: treatAsAdmin ? "approved" : "pending",
      postedAt: now.toISOString(),
      expiresAt: expires.toISOString(),
      createdBy: "demo-user",
    };
    setCands((c) => [newCand, ...c]);
    return newCand.id;
  };
  const updateCandidate = async (id, patch) => {
    setCands((arr) => arr.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  };
  const removeCandidate = async (id) => {
    setCands((arr) => arr.map((c) => (c.id === id ? { ...c, status: "deleted" } : c)));
  };

  return {
    jobs,
    candidates: cands,
    addJob,
    updateJob,
    removeJob,
    addCandidate,
    updateCandidate,
    removeCandidate,
    ads,
    setAds,
    settings,
    setSettings,
  };
}

// ---- IKONA (SVG) ----
const MapPinIcon = (props) => (
  <svg
    {...props}
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
);

const BriefcaseIcon = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect width="20" height="14" x="2" y="7" rx="2" ry="2" />
    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
  </svg>
);

const DollarSignIcon = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="12" x2="12" y1="2" y2="22" />
    <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
  </svg>
);

const PlusCircleIcon = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <line x1="12" x2="12" y1="8" y2="16" />
    <line x1="8" x2="16" y1="12" y2="12" />
  </svg>
);

const SearchIcon = (props) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"></circle>
    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
  </svg>
);

// ---- LOGO INLINE (për header) ----
function LogoInline({ className }) {
  return (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 64">
      <defs>
        <linearGradient id="g" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#4f46e5" />
          <stop offset="1" stopColor="#7c3aed" />
        </linearGradient>
      </defs>
      <rect rx="12" width="64" height="64" fill="url(#g)" />
      <g fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round">
        <circle cx="30" cy="26" r="10" />
        <path d="M37 33l9 9" />
      </g>
      <text x="80" y="42" fontFamily="Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial" fontSize="28" fontWeight="700" fill="#111827">
        KushKerkonGjen
      </text>
    </svg>
  );
}

// ---- APLIKACIONI KRYESOR ----
export default function App() {
  const backend = useDemoBackend();
  const [page, setPage] = useState("home");
  const [selectedJob, setSelectedJob] = useState(null);
  const [selectedCand, setSelectedCand] = useState(null);
  const [adminUI, setAdminUI] = useState(false);

  useEffect(() => {
    setAdminUI(localStorage.getItem("kkg_admin_ui") === "1");
  }, []);

  const navigateToJobDetail = (job) => {
    setSelectedJob(job);
    setPage("jobDetail");
  };
  const navigateToCandDetail = (cand) => {
    setSelectedCand(cand);
    setPage("candidateDetail");
  };

  return (
    <div className="bg-gray-50 min-h-screen font-sans">
      <Header setPage={setPage} adminUI={adminUI} setAdminUI={setAdminUI} />
      <main className="container mx-auto p-4 md:p-6">
        {page === "home" && (
          <HomePage
            jobs={backend.jobs}
            candidates={backend.candidates}
            ads={backend.ads}
            navigateToJobDetail={navigateToJobDetail}
            navigateToCandidateDetail={navigateToCandDetail}
          />
        )}
        {page === "postJob" && (
          <PostJobPage
            addJob={backend.addJob}
            settings={backend.settings}
            onPosted={() => setPage("home")}
            adminUI={adminUI}
          />
        )}
        {page === "postCandidate" && (
          <PostCandidatePage
            addCandidate={backend.addCandidate}
            settings={backend.settings}
            onPosted={() => setPage("home")}
            adminUI={adminUI}
          />
        )}
        {page === "jobDetail" && selectedJob && <JobDetailPage job={selectedJob} />}
        {page === "candidateDetail" && selectedCand && <CandidateDetailPage cand={selectedCand} />}
        {page === "admin" && (
          <AdminPanel
            jobs={backend.jobs}
            updateJob={backend.updateJob}
            removeJob={backend.removeJob}
            candidates={backend.candidates}
            updateCandidate={backend.updateCandidate}
            removeCandidate={backend.removeCandidate}
            ads={backend.ads}
            setAds={backend.setAds}
            settings={backend.settings}
            setSettings={backend.setSettings}
          />
        )}
      </main>
      <Footer />
    </div>
  );
}

// ---- HEADER ----
function Header({ setPage, adminUI, setAdminUI }) {
  const openAdminGate = () => {
    const code = prompt("Shkruani kodin e adminit:");
    if (code && code.trim() === ADMIN_SECRET_CODE) {
      localStorage.setItem("kkg_admin_ui", "1");
      setAdminUI(true);
      setPage("admin");
    } else {
      alert("Kodi i adminit është i pasaktë.");
    }
  };
  return (
    <header className="bg-white shadow-md sticky top-0 z-50">
      <nav className="container mx-auto px-4 md:px-6 py-3 flex justify-between items-center">
        <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setPage("home")}>
          <LogoInline className="h-10 w-auto" />
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setPage("postJob")}
            className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 flex items-center space-x-2"
          >
            <PlusCircleIcon className="w-5 h-5" />
            <span>Posto Njoftim</span>
          </button>
          <button
            onClick={() => setPage("postCandidate")}
            className="bg-violet-600 text-white px-4 py-2 rounded-md hover:bg-violet-700 flex items-center space-x-2"
          >
            <PlusCircleIcon className="w-5 h-5" />
            <span>Posto CV</span>
          </button>
          {adminUI ? (
            <button onClick={() => setPage("admin")} className="px-3 py-2 rounded-md border text-sm hover:bg-gray-50">
              Paneli i Adminit
            </button>
          ) : (
            <button onClick={openAdminGate} className="px-3 py-2 rounded-md border text-sm hover:bg-gray-50">
              Admin
            </button>
          )}
        </div>
      </nav>
    </header>
  );
}

// ---- HOME (Jobs + Candidates) ----
function HomePage({ jobs, candidates, ads, navigateToJobDetail, navigateToCandidateDetail }) {
  const [mode, setMode] = useState("jobs"); // jobs | candidates
  const [filters, setFilters] = useState({ keyword: "", location: "", category: "" });

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const filteredJobs = useMemo(() => {
    const now = new Date();
    return jobs
      .filter((j) => j.status === "approved")
      .filter((job) => {
        const ex = job.expiresAt ? new Date(job.expiresAt) : null;
        const stillActive = ex ? ex > now : true;
        if (!stillActive) return false;
        const kw = filters.keyword.trim().toLowerCase();
        const keywordMatch = !kw
          ? true
          : (job.title + " " + job.companyName).toLowerCase().includes(kw);
        const locationMatch = !filters.location || job.location?.qarku === filters.location;
        const categoryMatch = !filters.category || job.category === filters.category;
        return keywordMatch && locationMatch && categoryMatch;
      });
  }, [jobs, filters]);

  const filteredCands = useMemo(() => {
    const now = new Date();
    return candidates
      .filter((c) => c.status === "approved")
      .filter((c) => {
        const ex = c.expiresAt ? new Date(c.expiresAt) : null;
        const stillActive = ex ? ex > now : true;
        if (!stillActive) return false;
        const kw = filters.keyword.trim().toLowerCase();
        const inText = [c.fullName, c.title, (c.skills || []).join(" ")]
          .join(" ")
          .toLowerCase();
        const keywordMatch = !kw ? true : inText.includes(kw);
        const locationMatch = !filters.location || c.location?.qarku === filters.location;
        const categoryMatch = !filters.category || c.category === filters.category;
        return keywordMatch && locationMatch && categoryMatch;
      });
  }, [candidates, filters]);

  return (
    <div>
      {/* Top banner (Ads) */}
      {ads?.topBanner ? (
        <div className="mb-4 bg-white p-3 rounded shadow" dangerouslySetInnerHTML={{ __html: ads.topBanner }} />
      ) : null}

      <div className="bg-indigo-700 text-white rounded-lg p-8 mb-8 text-center">
        <div className="flex justify-center mb-4 gap-2">
          <button
            className={cls(
              "px-4 py-2 rounded-md",
              mode === "jobs" ? "bg-white text-indigo-700 font-semibold" : "bg-indigo-600 text-white"
            )}
            onClick={() => setMode("jobs")}
          >
            Kërkoj të punësoj (PUNË)
          </button>
          <button
            className={cls(
              "px-4 py-2 rounded-md",
              mode === "candidates" ? "bg-white text-indigo-700 font-semibold" : "bg-indigo-600 text-white"
            )}
            onClick={() => setMode("candidates")}
          >
            Kërkoj punë (KANDIDATË)
          </button>
        </div>

        <h1 className="text-3xl md:text-4xl font-bold mb-2">
          {mode === "jobs" ? "Gjej Kandidatin Ideal" : "Gjej Punën të Përshtatshme"}
        </h1>
        <p className="text-indigo-200 mb-6">
          {mode === "jobs"
            ? "Filtro njoftimet e punës sipas fjalëve kyçe, qarkut dhe kategorisë."
            : "Filtro kandidatët sipas aftësive, vendndodhjes dhe kategorisë."}
        </p>

        <div className="bg-white p-4 rounded-lg shadow-lg grid grid-cols-1 md:grid-cols-4 gap-4">
          <input
            type="text"
            name="keyword"
            placeholder={mode === "jobs" ? "Fjalë kyçe (p.sh. Kamarier)" : "Fjalë kyçe (aftësi, emër, rol)"}
            className="col-span-1 md:col-span-2 p-3 border border-gray-300 rounded-md text-gray-800 focus:ring-2 focus:ring-indigo-500"
            onChange={handleFilterChange}
            value={filters.keyword}
          />
          <select
            name="location"
            className="p-3 border border-gray-300 rounded-md text-gray-800 focus:ring-2 focus:ring-indigo-500"
            onChange={handleFilterChange}
            value={filters.location}
          >
            <option value="">Të gjitha Qarqet</option>
            {QARQET.map((q) => (
              <option key={q} value={q}>
                {q}
              </option>
            ))}
          </select>
          <select
            name="category"
            className="p-3 border border-gray-300 rounded-md text-gray-800 focus:ring-2 focus:ring-indigo-500"
            onChange={handleFilterChange}
            value={filters.category}
          >
            <option value="">Të gjitha Kategoritë</option>
            {KATEGORITE.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {mode === "jobs" ? (
        <>
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Njoftimet e Fundit</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredJobs.length > 0 ? (
              filteredJobs.map((job) => <JobCard key={job.id} job={job} onJobClick={navigateToJobDetail} />)
            ) : (
              <p className="col-span-full text-center text-gray-500">Nuk u gjet asnjë njoftim sipas filtrave tuaj.</p>
            )}
          </div>
        </>
      ) : (
        <>
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Kandidatët e Fundit</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCands.length > 0 ? (
              filteredCands.map((c) => <CandidateCard key={c.id} cand={c} onClick={navigateToCandidateDetail} />)
            ) : (
              <p className="col-span-full text-center text-gray-500">Nuk u gjet asnjë kandidat sipas filtrave tuaj.</p>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function JobCard({ job, onJobClick }) {
  return (
    <div
      onClick={() => onJobClick(job)}
      className="bg-white border border-gray-200 rounded-lg shadow-sm p-6 cursor-pointer hover:shadow-lg hover:border-indigo-500 transition-all duration-300 flex flex-col justify-between"
    >
      <div>
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="text-xl font-bold text-gray-900">{job.title}</h3>
            <p className="text-gray-600">{job.companyName}</p>
          </div>
          <span className="bg-indigo-100 text-indigo-800 text-xs font-semibold px-2.5 py-0.5 rounded-full">
            {job.contractType}
          </span>
        </div>
        <div className="space-y-3 text-sm text-gray-700">
          <div className="flex items-center space-x-2">
            <MapPinIcon className="w-4 h-4 text-gray-400" />
            <span>
              {job.location?.qyteti}, {job.location?.qarku}
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <BriefcaseIcon className="w-4 h-4 text-gray-400" />
            <span>{job.category}</span>
          </div>
          <div className="flex items-center space-x-2">
            <DollarSignIcon className="w-4 h-4 text-gray-400" />
            <span>{job.salary}</span>
          </div>
        </div>
      </div>
      <div className="mt-6 pt-4 border-t border-gray-100 text-right">
        <p className="text-xs text-gray-500">Postuar: {timeSince(job.postedAt)}</p>
      </div>
    </div>
  );
}

function CandidateCard({ cand, onClick }) {
  return (
    <div
      onClick={() => onClick(cand)}
      className="bg-white border border-gray-200 rounded-lg shadow-sm p-6 cursor-pointer hover:shadow-lg hover:border-indigo-500 transition-all duration-300 flex flex-col justify-between"
    >
      <div>
        <div className="flex items-start justify-between mb-2">
          <h3 className="text-xl font-bold text-gray-900">{cand.fullName}</h3>
          <span className="bg-violet-100 text-violet-800 text-xs font-semibold px-2.5 py-0.5 rounded-full">
            {cand.category}
          </span>
        </div>
        <p className="text-gray-700 font-medium">{cand.title}</p>
        <div className="space-y-2 text-sm text-gray-700 mt-2">
          <div className="flex items-center space-x-2">
            <MapPinIcon className="w-4 h-4 text-gray-400" />
            <span>
              {cand.location?.qyteti}, {cand.location?.qarku}
            </span>
          </div>
          <div className="text-gray-600">Eksperiencë: {cand.experienceYears}+ vite</div>
          {Array.isArray(cand.skills) && cand.skills.length > 0 && (
            <div className="text-gray-600 truncate">Aftësi: {cand.skills.join(", ")}</div>
          )}
        </div>
      </div>
      <div className="mt-6 pt-4 border-t border-gray-100 text-right">
        <p className="text-xs text-gray-500">Postuar: {timeSince(cand.postedAt)}</p>
      </div>
    </div>
  );
}

function JobDetailPage({ job }) {
  return (
    <div className="bg-white p-8 rounded-lg shadow-lg max-w-4xl mx-auto">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{job.title}</h1>
          <p className="text-xl text-gray-600 mt-1">{job.companyName}</p>
          <div className="flex items-center space-x-2 mt-2 text-gray-500">
            <MapPinIcon className="w-5 h-5" />
            <span>
              {job.location?.qyteti}, {job.location?.qarku}
            </span>
          </div>
        </div>
        <div className="text-right">
          <p className="text-2xl font-semibold text-indigo-600">{job.salary}</p>
          <p className="text-sm text-gray-500">{job.contractType}</p>
        </div>
      </div>

      <div className="mt-8 border-t pt-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Përshkrimi i Punës</h2>
        <p className="text-gray-700 whitespace-pre-wrap">{job.description}</p>
      </div>

      <div className="mt-8">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Kërkesat</h2>
        <ul className="list-disc list-inside space-y-2 text-gray-700">
          <li>
            <strong>Eksperienca:</strong> {job.requirements?.experience}
          </li>
          <li>
            <strong>Mosha:</strong> {job.requirements?.ageRange}
          </li>
          {job.requirements?.education && (
            <li>
              <strong>Arsimi:</strong> {job.requirements?.education}
            </li>
          )}
        </ul>
      </div>

      <div className="mt-8 border-t pt-6 text-center">
        <p className="text-gray-600">
          Për të aplikuar, ndiqni udhëzimet e kontaktit të specifikuara nga kompania.
        </p>
      </div>
    </div>
  );
}

function CandidateDetailPage({ cand }) {
  return (
    <div className="bg-white p-8 rounded-lg shadow-lg max-w-4xl mx-auto">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">{cand.fullName}</h1>
          <p className="text-xl text-gray-600 mt-1">{cand.title}</p>
          <div className="flex items-center space-x-2 mt-2 text-gray-500">
            <MapPinIcon className="w-5 h-5" />
            <span>
              {cand.location?.qyteti}, {cand.location?.qarku}
            </span>
          </div>
        </div>
        <div className="text-right">
          <p className="text-2xl font-semibold text-violet-600">{cand.expectedSalary}</p>
          <p className="text-sm text-gray-500">Disponueshmëria: {cand.availability}</p>
        </div>
      </div>

      <div className="mt-8 border-t pt-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Profili</h2>
        <p className="text-gray-700 whitespace-pre-wrap">{cand.description}</p>
      </div>

      <div className="mt-8">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Aftësi & Eksperiencë</h2>
        <ul className="list-disc list-inside space-y-2 text-gray-700">
          <li>
            <strong>Eksperienca:</strong> {cand.experienceYears}+ vite
          </li>
          {Array.isArray(cand.skills) && cand.skills.length > 0 && (
            <li>
              <strong>Aftësi:</strong> {cand.skills.join(", ")}
            </li>
          )}
        </ul>
      </div>

      <div className="mt-8 border-t pt-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Kontakt</h2>
        <p className="text-gray-700">
          {cand.contact?.phone && (
            <>
              Tel: <a className="text-indigo-600 underline" href={`tel:${cand.contact.phone}`}>{cand.contact.phone}</a>
              <br />
            </>
          )}
          {cand.contact?.email && (
            <>Email: <a className="text-indigo-600 underline" href={`mailto:${cand.contact.email}`}>{cand.contact.email}</a></>
          )}
        </p>
      </div>
    </div>
  );
}

// ---- POSTO NJOFTIM (JOB) ----
function PostJobPage({ addJob, settings, onPosted, adminUI }) {
  const [formData, setFormData] = useState({
    companyName: "",
    nipt: "",
    title: "",
    positionsOpen: 1,
    category: KATEGORITE[0],
    location: { qarku: QARQET[0], qyteti: "", adresa: "" },
    salary: "",
    contractType: "Kohë e plotë",
    description: "",
    requirements: { ageRange: "", experience: "", education: "" },
    adminCode: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.includes(".")) {
      const [parent, child] = name.split(".");
      setFormData((prev) => ({ ...prev, [parent]: { ...prev[parent], [child]: value } }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    const treatAsAdmin = adminUI || formData.adminCode === ADMIN_SECRET_CODE;

    try {
      await addJob(
        { ...formData, adminCode: undefined },
        { treatAsAdmin }
      );
      setSuccess(treatAsAdmin ? "Njoftimi u publikua!" : "Njoftimi u dërgua për miratim.");
      setTimeout(() => onPosted && onPosted(), 900);
    } catch (err) {
      console.error(err);
      setError("Pati një gabim gjatë postimit. Ju lutem provoni përsëri.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white p-8 rounded-lg shadow-lg">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Krijo një Njoftim të Ri Pune</h2>
      <form onSubmit={handleSubmit} className="space-y-6">
        <fieldset className="border p-4 rounded-md">
          <legend className="text-sm font-medium text-gray-700 px-2">Të Dhënat e Subjektit</legend>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="companyName" className="block text-sm font-medium text-gray-700">
                Emri i Subjektit
              </label>
              <input
                type="text"
                name="companyName"
                id="companyName"
                value={formData.companyName}
                onChange={handleChange}
                required
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              />
            </div>
            <div>
              <label htmlFor="nipt" className="block text-sm font-medium text-gray-700">
                NIPT
              </label>
              <input
                type="text"
                name="nipt"
                id="nipt"
                value={formData.nipt}
                onChange={handleChange}
                required
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              />
            </div>
          </div>
        </fieldset>

        <fieldset className="border p-4 rounded-md">
          <legend className="text-sm font-medium text-gray-700 px-2">Detajet e Njoftimit</legend>
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-gray-700">
              Titulli i Pozicionit
            </label>
            <input
              type="text"
              name="title"
              id="title"
              value={formData.title}
              onChange={handleChange}
              required
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
            <div>
              <label htmlFor="category" className="block text-sm font-medium text-gray-700">
                Kategoria
              </label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
              >
                {KATEGORITE.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="positionsOpen" className="block text-sm font-medium text-gray-700">
                Vende të Lira
              </label>
              <input
                type="number"
                name="positionsOpen"
                id="positionsOpen"
                value={formData.positionsOpen}
                onChange={handleChange}
                min="1"
                required
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              />
            </div>
          </div>
        </fieldset>

        <fieldset className="border p-4 rounded-md">
          <legend className="text-sm font-medium text-gray-700 px-2">Vendndodhja</legend>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="location.qarku" className="block text-sm font-medium text-gray-700">
                Qarku
              </label>
              <select
                id="location.qarku"
                name="location.qarku"
                value={formData.location.qarku}
                onChange={handleChange}
                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
              >
                {QARQET.map((q) => (
                  <option key={q}>{q}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="location.qyteti" className="block text-sm font-medium text-gray-700">
                Qyteti
              </label>
              <input
                type="text"
                name="location.qyteti"
                id="location.qyteti"
                value={formData.location.qyteti}
                onChange={handleChange}
                required
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              />
            </div>
          </div>
        </fieldset>

        <fieldset className="border p-4 rounded-md">
          <legend className="text-sm font-medium text-gray-700 px-2">Kushtet</legend>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="requirements.experience" className="block text-sm font-medium text-gray-700">
                Eksperienca
              </label>
              <input
                type="text"
                name="requirements.experience"
                id="requirements.experience"
                placeholder="p.sh. Mbi 2 vjet"
                value={formData.requirements.experience}
                onChange={handleChange}
                required
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              />
            </div>
            <div>
              <label htmlFor="requirements.ageRange" className="block text-sm font-medium text-gray-700">
                Mosha
              </label>
              <input
                type="text"
                name="requirements.ageRange"
                id="requirements.ageRange"
                placeholder="p.sh. 25-35 vjeç"
                value={formData.requirements.ageRange}
                onChange={handleChange}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
              />
            </div>
          </div>
          <div className="mt-4">
            <label htmlFor="requirements.education" className="block text-sm font-medium text-gray-700">
              Arsimi (Opsionale)
            </label>
            <input
              type="text"
              name="requirements.education"
              id="requirements.education"
              placeholder="p.sh. I lartë, Master"
              value={formData.requirements.education}
              onChange={handleChange}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            />
          </div>
        </fieldset>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="salary" className="block text-sm font-medium text-gray-700">
              Paga
            </label>
            <input
              type="text"
              name="salary"
              id="salary"
              placeholder="p.sh. 50,000 LEK / E negociueshme"
              value={formData.salary}
              onChange={handleChange}
              required
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
            />
          </div>
          <div>
            <label htmlFor="contractType" className="block text-sm font-medium text-gray-700">
              Lloji i Kontratës
            </label>
            <select
              id="contractType"
              name="contractType"
              value={formData.contractType}
              onChange={handleChange}
              className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
            >
              <option>Kohë e plotë</option>
              <option>Kohë e pjesshme</option>
              <option>Sezonale</option>
              <option>Praktikë / Internship</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700">
            Përshkrimi i Plotë i Punës
          </label>
          <textarea
            id="description"
            name="description"
            rows={4}
            value={formData.description}
            onChange={handleChange}
            required
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
          />
        </div>

        <div>
          <label htmlFor="adminCode" className="block text-sm font-medium text-gray-700">
            Kodi i Adminit (Opsionale)
          </label>
          <input
            type="password"
            name="adminCode"
            id="adminCode"
            value={formData.adminCode}
            onChange={handleChange}
            placeholder="Plotësojeni vetëm nëse jeni admin"
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
          />
          <p className="text-xs text-gray-500 mt-1">Admini ka skadim më të gjatë dhe publikim të menjëhershëm.</p>
        </div>

        {error && <p className="text-red-500 text-sm">{error}</p>}
        {success && <p className="text-green-500 text-sm">{success}</p>}

        <div className="text-right">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex justify-center py-2 px-6 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-300"
          >
            {loading ? "Duke Postuar..." : "Posto Njoftimin"}
          </button>
        </div>
      </form>
    </div>
  );
}

// ---- POSTO CV (CANDIDATE) ----
function PostCandidatePage({ addCandidate, settings, onPosted, adminUI }) {
  const [formData, setFormData] = useState({
    fullName: "",
    title: "",
    category: KATEGORITE[0],
    location: { qarku: QARQET[0], qyteti: "" },
    experienceYears: 0,
    skillsText: "", // do ta ndajmë në array
    expectedSalary: "",
    availability: "Menjëherë",
    description: "",
    contact: { phone: "", email: "" },
    adminCode: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.includes(".")) {
      const [parent, child] = name.split(".");
      setFormData((prev) => ({ ...prev, [parent]: { ...prev[parent], [child]: value } }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");

    const treatAsAdmin = adminUI || formData.adminCode === ADMIN_SECRET_CODE;

    try {
      const payload = { ...formData, adminCode: undefined };
      payload.skills = payload.skillsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      delete payload.skillsText;

      await addCandidate(payload, { treatAsAdmin });
      setSuccess(treatAsAdmin ? "Profili u publikua!" : "Profili u dërgua për miratim.");
      setTimeout(() => onPosted && onPosted(), 900);
    } catch (err) {
      console.error(err);
      setError("Pati një gabim gjatë postimit. Ju lutem provoni përsëri.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white p-8 rounded-lg shadow-lg">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Krijo Profil Kandidati (CV)</h2>
      <form onSubmit={handleSubmit} className="space-y-6">
        <fieldset className="border p-4 rounded-md">
          <legend className="text-sm font-medium text-gray-700 px-2">Të Dhënat Personale</legend>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="fullName" className="block text-sm font-medium text-gray-700">Emri i plotë</label>
              <input type="text" name="fullName" id="fullName" value={formData.fullName} onChange={handleChange} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
            </div>
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700">Pozicioni i dëshiruar</label>
              <input type="text" name="title" id="title" value={formData.title} onChange={handleChange} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
            </div>
          </div>
        </fieldset>

        <fieldset className="border p-4 rounded-md">
          <legend className="text-sm font-medium text-gray-700 px-2">Profili profesional</legend>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="category" className="block text-sm font-medium text-gray-700">Kategoria</label>
              <select id="category" name="category" value={formData.category} onChange={handleChange} className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md">
                {KATEGORITE.map((c) => (<option key={c}>{c}</option>))}
              </select>
            </div>
            <div>
              <label htmlFor="experienceYears" className="block text-sm font-medium text-gray-700">Vitet e eksperiencës</label>
              <input type="number" name="experienceYears" id="experienceYears" min="0" value={formData.experienceYears} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
            </div>
          </div>
          <div className="mt-4">
            <label htmlFor="skillsText" className="block text-sm font-medium text-gray-700">Aftësi (ndarë me presje)</label>
            <input type="text" name="skillsText" id="skillsText" placeholder="p.sh. Excel, QuickBooks, JavaScript" value={formData.skillsText} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
          </div>
        </fieldset>

        <fieldset className="border p-4 rounded-md">
          <legend className="text-sm font-medium text-gray-700 px-2">Vendndodhja</legend>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="location.qarku" className="block text-sm font-medium text-gray-700">Qarku</label>
              <select id="location.qarku" name="location.qarku" value={formData.location.qarku} onChange={handleChange} className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md">
                {QARQET.map((q) => (<option key={q}>{q}</option>))}
              </select>
            </div>
            <div>
              <label htmlFor="location.qyteti" className="block text-sm font-medium text-gray-700">Qyteti</label>
              <input type="text" name="location.qyteti" id="location.qyteti" value={formData.location.qyteti} onChange={handleChange} required className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
            </div>
          </div>
        </fieldset>

        <fieldset className="border p-4 rounded-md">
          <legend className="text-sm font-medium text-gray-700 px-2">Detaje</legend>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="expectedSalary" className="block text-sm font-medium text-gray-700">Pritshmëri page</label>
              <input type="text" name="expectedSalary" id="expectedSalary" placeholder="p.sh. 70,000 LEK" value={formData.expectedSalary} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
            </div>
            <div>
              <label htmlFor="availability" className="block text-sm font-medium text-gray-700">Disponueshmëria</label>
              <input type="text" name="availability" id="availability" placeholder="p.sh. Menjëherë / Pas 2 javësh" value={formData.availability} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
            </div>
          </div>
          <div className="mt-4">
            <label htmlFor="description" className="block text-sm font-medium text-gray-700">Bio / Përshkrimi</label>
            <textarea id="description" name="description" rows={4} value={formData.description} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
          </div>
        </fieldset>

        <fieldset className="border p-4 rounded-md">
          <legend className="text-sm font-medium text-gray-700 px-2">Kontakt</legend>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="contact.phone" className="block text-sm font-medium text-gray-700">Telefon</label>
              <input type="text" name="contact.phone" id="contact.phone" value={formData.contact.phone} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
            </div>
            <div>
              <label htmlFor="contact.email" className="block text-sm font-medium text-gray-700">Email</label>
              <input type="email" name="contact.email" id="contact.email" value={formData.contact.email} onChange={handleChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
            </div>
          </div>
        </fieldset>

        <div>
          <label htmlFor="adminCode" className="block text-sm font-medium text-gray-700">
            Kodi i Adminit (Opsionale)
          </label>
          <input
            type="password"
            name="adminCode"
            id="adminCode"
            value={formData.adminCode}
            onChange={handleChange}
            placeholder="Plotësojeni vetëm nëse jeni admin"
            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
          />
          <p className="text-xs text-gray-500 mt-1">Admini ka skadim më të gjatë dhe publikim të menjëhershëm.</p>
        </div>

        {error && <p className="text-red-500 text-sm">{error}</p>}
        {success && <p className="text-green-500 text-sm">{success}</p>}

        <div className="text-right">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex justify-center py-2 px-6 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-violet-600 hover:bg-violet-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-violet-500 disabled:bg-violet-300"
          >
            {loading ? "Duke Postuar..." : "Posto Profilin"}
          </button>
        </div>
      </form>
    </div>
  );
}

// ---- ADMIN PANEL ----
function AdminPanel({ jobs, updateJob, removeJob, candidates, updateCandidate, removeCandidate, ads, setAds, settings, setSettings }) {
  const [tab, setTab] = useState("pending_jobs"); // pending_jobs | approved_jobs | hidden_jobs | expired_jobs | pending_cands | approved_cands | hidden_cands | expired_cands

  const group = tab.split("_")[1]; // jobs or cands
  const state = tab.split("_")[0]; // pending/approved/hidden/expired

  const filteredJobs = useMemo(() => {
    const now = new Date();
    return jobs.filter((j) => {
      const ex = j.expiresAt ? new Date(j.expiresAt) : null;
      const isExpired = ex ? ex < now : false;
      if (state === "expired") return isExpired && j.status !== "deleted";
      if (isExpired) return false;
      return j.status === state;
    });
  }, [jobs, tab]);

  const filteredCands = useMemo(() => {
    const now = new Date();
    return candidates.filter((c) => {
      const ex = c.expiresAt ? new Date(c.expiresAt) : null;
      const isExpired = ex ? ex < now : false;
      if (state === "expired") return isExpired && c.status !== "deleted";
      if (isExpired) return false;
      return c.status === state;
    });
  }, [candidates, tab]);

  const approveJob = (id) => updateJob(id, { status: "approved" });
  const hideJob = (id) => updateJob(id, { status: "hidden" });
  const delJob = (id) => removeJob(id);

  const approveCand = (id) => updateCandidate(id, { status: "approved" });
  const hideCand = (id) => updateCandidate(id, { status: "hidden" });
  const delCand = (id) => removeCandidate(id);

  const saveAds = () => alert("Ads u ruajtën (DEMO)");
  const saveSettings = () => alert("Settings u ruajtën (DEMO)");

  const tabs = [
    ["pending_jobs", "Jobs: PENDING"],
    ["approved_jobs", "Jobs: APPROVED"],
    ["hidden_jobs", "Jobs: HIDDEN"],
    ["expired_jobs", "Jobs: EXPIRED"],
    ["pending_cands", "Candidates: PENDING"],
    ["approved_cands", "Candidates: APPROVED"],
    ["hidden_cands", "Candidates: HIDDEN"],
    ["expired_cands", "Candidates: EXPIRED"],
  ];

  const list = group === "jobs" ? filteredJobs : filteredCands;

  return (
    <div className="container mx-auto p-4 md:p-6">
      <h1 className="text-2xl font-bold mb-4">Paneli i Adminit</h1>

      <div className="flex flex-wrap gap-2 mb-6">
        {tabs.map(([key, label]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={cls("px-3 py-2 rounded border", tab === key ? "bg-indigo-600 text-white" : "bg-white")}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid gap-4">
        {list.map((item) => (
          <div key={item.id} className="bg-white border rounded p-4">
            <div className="flex justify-between items-start">
              <div>
                {group === "jobs" ? (
                  <>
                    <div className="font-semibold text-lg">
                      {item.title} <span className="text-sm text-gray-500">({item.companyName})</span>
                    </div>
                    <div className="text-sm text-gray-600">
                      {item.location?.qyteti}, {item.location?.qarku} — {item.category} — {item.contractType}
                    </div>
                    <div className="text-sm text-gray-600">Paga: {item.salary}</div>
                  </>
                ) : (
                  <>
                    <div className="font-semibold text-lg">
                      {item.fullName} <span className="text-sm text-gray-500">({item.title})</span>
                    </div>
                    <div className="text-sm text-gray-600">
                      {item.location?.qyteti}, {item.location?.qarku} — {item.category}
                    </div>
                    <div className="text-sm text-gray-600">
                      Eksperiencë: {item.experienceYears}+ vite{Array.isArray(item.skills)&&item.skills.length>0?` — Aftësi: ${item.skills.join(", ")}`:\"\"}
                    </div>
                  </>
                )}
              </div>
              <div className="flex gap-2">
                {group === "jobs" ? (
                  <>
                    {item.status !== "approved" && (
                      <button onClick={() => approveJob(item.id)} className="px-3 py-1 rounded bg-green-600 text-white text-sm">Approve</button>
                    )}
                    {item.status !== "hidden" && (
                      <button onClick={() => hideJob(item.id)} className="px-3 py-1 rounded bg-yellow-500 text-white text-sm">Hide</button>
                    )}
                    <button onClick={() => delJob(item.id)} className="px-3 py-1 rounded bg-red-600 text-white text-sm">Delete</button>
                  </>
                ) : (
                  <>
                    {item.status !== "approved" && (
                      <button onClick={() => approveCand(item.id)} className="px-3 py-1 rounded bg-green-600 text-white text-sm">Approve</button>
                    )}
                    {item.status !== "hidden" && (
                      <button onClick={() => hideCand(item.id)} className="px-3 py-1 rounded bg-yellow-500 text-white text-sm">Hide</button>
                    )}
                    <button onClick={() => delCand(item.id)} className="px-3 py-1 rounded bg-red-600 text-white text-sm">Delete</button>
                  </>
                )}
              </div>
            </div>

            {/* Redaktim i shpejtë */}
            {group === "jobs" ? (
              <div className="grid md:grid-cols-2 gap-2 mt-3">
                <input defaultValue={item.title} onBlur={(e) => updateJob(item.id, { title: e.target.value })} className="border rounded px-3 py-2" />
                <input defaultValue={item.salary} onBlur={(e) => updateJob(item.id, { salary: e.target.value })} className="border rounded px-3 py-2" />
                <input defaultValue={item.contractType} onBlur={(e) => updateJob(item.id, { contractType: e.target.value })} className="border rounded px-3 py-2" />
                <input defaultValue={item.category} onBlur={(e) => updateJob(item.id, { category: e.target.value })} className="border rounded px-3 py-2" />
                <textarea defaultValue={item.description} onBlur={(e) => updateJob(item.id, { description: e.target.value })} className="border rounded px-3 py-2 md:col-span-2" />
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-2 mt-3">
                <input defaultValue={item.fullName} onBlur={(e) => updateCandidate(item.id, { fullName: e.target.value })} className="border rounded px-3 py-2" />
                <input defaultValue={item.title} onBlur={(e) => updateCandidate(item.id, { title: e.target.value })} className="border rounded px-3 py-2" />
                <input defaultValue={item.expectedSalary || ""} onBlur={(e) => updateCandidate(item.id, { expectedSalary: e.target.value })} className="border rounded px-3 py-2" />
                <textarea defaultValue={item.description} onBlur={(e) => updateCandidate(item.id, { description: e.target.value })} className="border rounded px-3 py-2 md:col-span-2" />
              </div>
            )}

            <div className="mt-3 text-sm text-gray-500">
              <span className="mr-2">Status: {item.status}</span>
              <span className="mr-2">Postuar: {timeSince(item.postedAt)}</span>
              {item.expiresAt && <span>Skadon: {new Date(item.expiresAt).toLocaleDateString()}</span>}
            </div>
          </div>
        ))}
        {list.length === 0 && <div className="text-gray-500">Asnjë rekord në këtë tab.</div>}
      </div>

      {/* Ads & Settings */}
      <div className="mt-10 grid md:grid-cols-2 gap-6">
        <div className="bg-white border rounded p-4">
          <div className="font-semibold mb-2">Ads</div>
          <input
            placeholder="Top banner embed/HTML"
            value={ads.topBanner}
            onChange={(e) => setAds({ ...ads, topBanner: e.target.value })}
            className="w-full border rounded px-3 py-2 mb-2"
          />
          <input
            placeholder="Side banner embed/HTML"
            value={ads.sideBanner}
            onChange={(e) => setAds({ ...ads, sideBanner: e.target.value })}
            className="w-full border rounded px-3 py-2 mb-2"
          />
          <button onClick={saveAds} className="px-3 py-2 rounded bg-indigo-600 text-white">
            Ruaj Ads
          </button>
        </div>
        <div className="bg-white border rounded p-4">
          <div className="font-semibold mb-2">Settings</div>
          <label className="text-sm">Ditë skadimi për publikun (Jobs)</label>
          <input
            type="number"
            value={settings.publicExpireDays}
            onChange={(e) => setSettings({ ...settings, publicExpireDays: +e.target.value })}
            className="w-full border rounded px-3 py-2 mb-2"
          />
          <label className="text-sm">Ditë skadimi për adminët (Jobs)</label>
          <input
            type="number"
            value={settings.adminExpireDays}
            onChange={(e) => setSettings({ ...settings, adminExpireDays: +e.target.value })}
            className="w-full border rounded px-3 py-2 mb-4"
          />
          <label className="text-sm">Ditë skadimi për publikun (Candidates)</label>
          <input
            type="number"
            value={settings.candidateExpireDaysPublic}
            onChange={(e) => setSettings({ ...settings, candidateExpireDaysPublic: +e.target.value })}
            className="w-full border rounded px-3 py-2 mb-2"
          />
          <label className="text-sm">Ditë skadimi për adminët (Candidates)</label>
          <input
            type="number"
            value={settings.candidateExpireDaysAdmin}
            onChange={(e) => setSettings({ ...settings, candidateExpireDaysAdmin: +e.target.value })}
            className="w-full border rounded px-3 py-2 mb-4"
          />
          <button onClick={saveSettings} className="px-3 py-2 rounded bg-indigo-600 text-white">
            Ruaj Settings
          </button>
        </div>
      </div>
    </div>
  );
}

// ---- FOOTER ----
function Footer() {
  return (
    <footer className="bg-white mt-12 border-t">
      <div className="container mx-auto py-6 px-4 md:px-6 text-center text-gray-500">
        <p>&copy; {new Date().getFullYear()} KushKerkonGjen – Portali i Punës. Të gjitha të drejtat të rezervuara.</p>
        <p className="text-sm mt-2">Ndërtuar për të lidhur talentet me mundësitë.</p>
      </div>
    </footer>
  );
}
