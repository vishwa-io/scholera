import React, { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Activity, ArrowDownUp, ArrowRight, Bell, BookOpen, CalendarDays, Check,
  CheckCircle2, ChevronDown, ChevronRight, CircleHelp, Clock3, CloudUpload,
  Download, File, FileArchive, FileImage, FileText, FileVideo, Folder,
  FolderOpen, GraduationCap, LayoutDashboard, Megaphone, MoreHorizontal,
  Plus, Search, Send, Settings, Upload, Users, X, AlertCircle, RefreshCw,
  Eye, Pencil, Trash2, Menu
} from "lucide-react";
import "./style.css";

const initialModules = [
  ["Foundations of Data Structures", "published", 10],
  ["Algorithm Analysis and Complexity", "published", 8],
  ["Arrays, Strings and Matrices", "published", 10],
  ["Linked Lists", "published", 8],
  ["Stacks and Queues", "published", 9],
  ["Recursion and Backtracking", "published", 8],
  ["Trees and Binary Search Trees", "published", 7],
  ["Tree Traversals and AVL Trees", "draft", 5],
  ["Heaps and Priority Queues", "published", 9],
  ["Hashing and Hash Tables", "published", 8],
  ["Graph Representations", "draft", 7],
  ["Graph Traversal Algorithms", "published", 9],
  ["Sorting Algorithms", "published", 9],
  ["Searching and Indexing", "draft", 6],
  ["Revision and Practice", "published", 7]
].map((m, i) => ({ id: i + 1, title: m[0], status: m[1], count: m[2], description: i === 6 ? "BST properties, insertions, deletions and balancing" : "Lecture notes, examples and practice materials" }));

const starterAnnouncements = [
  { id: 1, title: "Mid-term examination schedule", category: "Exam advisory", body: "The mid-term examination schedule is now available. Please review the dates and seating details before the examination week.", status: "Published", date: "Today · 9:30 AM", audience: 200 },
  { id: 2, title: "Updated lecture notes for Week 7", category: "Course update", body: "The revised lecture notes and worked examples have been added to Module 07.", status: "Published", date: "Yesterday · 4:15 PM", audience: 200 },
  { id: 3, title: "Lab session preparation", category: "Reminder", body: "Please bring your laptop and review the linked preparation material before the next lab.", status: "Draft", date: "Saved yesterday", audience: 200 }
];

function readSaved(key, fallback) {
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) : fallback; }
  catch { return fallback; }
}
function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}
function openFileStore() {
  return new Promise((resolve, reject) => {
    if (!("indexedDB" in window)) return reject(new Error("This browser does not support local file storage."));
    const request = indexedDB.open("scholera-materials", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("files");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error("Could not open local file storage."));
  });
}
async function storeMaterial(key, blob) {
  const db = await openFileStore();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("files", "readwrite");
    tx.objectStore("files").put(blob, key);
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = tx.onabort = () => { db.close(); reject(tx.error || new Error("Could not save this file.")); };
  });
}
async function getMaterial(key) {
  const db = await openFileStore();
  return new Promise((resolve, reject) => {
    const request = db.transaction("files", "readonly").objectStore("files").get(key);
    request.onsuccess = () => { db.close(); resolve(request.result || null); };
    request.onerror = () => { db.close(); reject(request.error || new Error("Could not retrieve this file.")); };
  });
}
function Icon({ name, size = 17 }) {
  const props = { size, strokeWidth: 1.8 };
  const icons = { dashboard: LayoutDashboard, modules: FolderOpen, upload: CloudUpload, announcements: Megaphone };
  const Component = icons[name] || FileText;
  return <Component {...props} />;
}
function ProfessorApp() {
  const [page, setPage] = useState("dashboard");
  const [modules, setModules] = useState(() => readSaved("scholera-modules", initialModules));
  const [announcements, setAnnouncements] = useState(() => readSaved("scholera-announcements", starterAnnouncements));
  const [files, setFiles] = useState(() => readSaved("scholera-files", []));
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState(7);
  const [showModuleForm, setShowModuleForm] = useState(false);
  const [newModule, setNewModule] = useState("");
  const [selectedModule, setSelectedModule] = useState("7");
  const [materialTitle, setMaterialTitle] = useState("");
  const [materialType, setMaterialType] = useState("Lecture notes");
  const [materialDescription, setMaterialDescription] = useState("");
  const [queue, setQueue] = useState([]);
  const [announcementForm, setAnnouncementForm] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState(null);
  const [announcementTitle, setAnnouncementTitle] = useState("");
  const [announcementBody, setAnnouncementBody] = useState("");
  const [announcementCategory, setAnnouncementCategory] = useState("Course update");
  const [announcementStatus, setAnnouncementStatus] = useState("Draft");
  const [publishingId, setPublishingId] = useState(() => announcements.find(a => a.status === "Publishing")?.id || null);
  const [notice, setNotice] = useState("");
  const [mobileNav, setMobileNav] = useState(false);
  const fileInput = useRef(null);

  useEffect(() => save("scholera-modules", modules), [modules]);
  useEffect(() => save("scholera-announcements", announcements), [announcements]);
  useEffect(() => save("scholera-files", files), [files]);
  useEffect(() => {
    if (!publishingId) return;
    const timer = setInterval(() => {
      setAnnouncements(old => old.map(a => {
        if (a.id !== publishingId || a.status !== "Publishing") return a;
        const progress = Math.min(100, (a.deliveryProgress || 0) + 20);
        return progress >= 100
          ? { ...a, status: "Published", deliveryProgress: 100, deliveryStatus: "Demo delivery complete", date: "Just now" }
          : { ...a, deliveryProgress: progress, deliveryStatus: "Sending demo notifications" };
      }));
    }, 450);
    return () => clearInterval(timer);
  }, [publishingId]);
  useEffect(() => {
    const current = announcements.find(a => a.id === publishingId);
    if (current?.status === "Published" && current.deliveryProgress === 100) {
      setPublishingId(null);
      setNotice("Demo publishing workflow completed for 200 students. No real notifications were sent.");
    }
  }, [announcements, publishingId]);
  useEffect(() => {
    if (!notice) return;
    const id = setTimeout(() => setNotice(""), 3200);
    return () => clearTimeout(id);
  }, [notice]);

  const totalMaterials = modules.reduce((sum, item) => sum + item.count, 0);
  const publishedModules = modules.filter(m => m.status === "published").length;
  const filteredModules = useMemo(() => modules.filter(m => (m.title + " " + m.id).toLowerCase().includes(query.toLowerCase())), [modules, query]);

  function addModule(e) {
    e.preventDefault();
    if (!newModule.trim()) return;
    setModules([...modules, { id: modules.length + 1, title: newModule.trim(), status: "draft", count: 0, description: "New course module" }]);
    setNewModule(""); setShowModuleForm(false); setNotice("Module added as a draft.");
  }
  function chooseFiles(list) {
    const chosen = Array.from(list || []);
    if (!chosen.length) return;
    const additions = chosen.map((file, index) => ({
      id: Date.now() + index, name: file.name, size: file.size,
      type: file.type || "application/octet-stream", status: "uploading", progress: 0,
      destination: selectedModule, title: materialTitle || file.name.replace(/\.[^.]+$/, ""),
      category: materialType, description: materialDescription, file
    }));
    setQueue(old => [...old, ...additions]);
    additions.forEach(item => processUpload(item.id, item.file));
    if (fileInput.current) fileInput.current.value = "";
  }
  function processUpload(id, file) {
    const reader = new FileReader();
    reader.onprogress = event => {
      if (event.lengthComputable) {
        const progress = Math.min(95, Math.round(event.loaded / event.total * 95));
        setQueue(old => old.map(f => f.id === id ? { ...f, progress } : f));
      }
    };
    reader.onerror = () => setQueue(old => old.map(f => f.id === id ? { ...f, status: "failed", error: "The file could not be read. Try selecting it again." } : f));
    reader.onload = async () => {
      try {
        await storeMaterial(String(id), new Blob([reader.result], { type: file.type || "application/octet-stream" }));
        setQueue(old => old.map(f => f.id === id ? { ...f, progress: 100, status: "success", error: "" } : f));
      } catch (error) {
        setQueue(old => old.map(f => f.id === id ? { ...f, status: "failed", error: error.message || "Could not save this file in browser storage." } : f));
      }
    };
    reader.readAsArrayBuffer(file);
  }
  function retryUpload(id) {
    const item = queue.find(f => f.id === id);
    if (!item?.file) {
      setQueue(old => old.map(f => f.id === id ? { ...f, status: "failed", error: "Please select this file again to retry." } : f));
      return;
    }
    setQueue(old => old.map(f => f.id === id ? { ...f, status: "uploading", progress: 0, error: "" } : f));
    processUpload(id, item.file);
  }
  async function downloadMaterial(file) {
    try {
      const blob = await getMaterial(file.storageKey);
      if (!blob) { setNotice("This file is no longer available in this browser."); return; }
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url; link.download = file.name; link.click();
      URL.revokeObjectURL(url);
    } catch {
      setNotice("Could not open this saved file.");
    }
  }
  function publishMaterials(action = "draft") {
    const ready = queue.filter(f => f.status === "success");
    if (!ready.length) { setNotice("Wait until the upload finishes before saving or publishing."); return; }
    const records = ready.map(({ file, ...f }) => ({
      ...f,
      storageKey: String(f.id),
      status: action === "publish" ? "Published" : "Draft",
      date: "Just now"
    }));
    const hasPublished = records.some(f => f.status === "Published");
    setFiles(old => [...records, ...old]);
    setModules(old => old.map(m => m.id === Number(selectedModule)
      ? { ...m, count: m.count + records.length, status: hasPublished ? "published" : m.status }
      : m));
    setQueue(old => old.filter(f => f.status !== "success"));
    setNotice(hasPublished
      ? records.filter(f => f.status === "Published").length + " material(s) published and visible in the student workspace."
      : records.length + " material(s) saved as drafts.");
    setMaterialTitle("");
    setMaterialDescription("");
    setPage("modules");
  }
  function openAnnouncement(item) {
    setEditingAnnouncement(item || null);
    setAnnouncementTitle(item?.title || "");
    setAnnouncementBody(item?.body || "");
    setAnnouncementCategory(item?.category || "Course update");
    setAnnouncementStatus(item?.status || "Draft");
    setAnnouncementForm(true);
  }
  function saveAnnouncement(status) {
    if (!announcementTitle.trim() || !announcementBody.trim()) { setNotice("Add a title and message before saving."); return; }
    const item = { id: editingAnnouncement?.id || Date.now(), title: announcementTitle.trim(), body: announcementBody.trim(), category: announcementCategory, status: status === "Published" ? "Publishing" : "Draft", audience: 200, date: status === "Published" ? "Preparing to send" : "Saved just now", deliveryProgress: status === "Published" ? 0 : undefined, deliveryStatus: status === "Published" ? "Preparing demo delivery" : undefined };
    setAnnouncements(old => editingAnnouncement ? old.map(a => a.id === item.id ? item : a) : [item, ...old]);
    setAnnouncementForm(false); setEditingAnnouncement(null);
    if (status === "Published") {
      setPublishingId(item.id);
      setNotice("Publishing workflow started for the 200-student demo audience.");
    } else setNotice("Announcement saved as a draft.");
  }
  function deleteAnnouncement(id) {
    setAnnouncements(old => old.filter(a => a.id !== id));
    setNotice("Announcement deleted.");
  }
  function publishMaterial(id) {
    const file = files.find(item => item.id === id);
    if (!file) return;
    setFiles(old => old.map(item => item.id === id ? { ...item, status: "Published", date: "Just now" } : item));
    setModules(old => old.map(module => module.id === Number(file.destination) ? { ...module, status: "published" } : module));
    setNotice("Material published to the student workspace.");
  }
  function publishModule(id) {
    setModules(old => old.map(m => m.id === id ? { ...m, status: "published" } : m));
    setNotice("Module published to enrolled students.");
  }
  const nav = [
    ["dashboard", "Dashboard", LayoutDashboard],
    ["modules", "Modules & content", FolderOpen],
    ["upload", "Upload material", Upload],
    ["announcements", "Announcements", Megaphone]
  ];
  const pageTitle = { dashboard: "Course overview", modules: "Modules & content", upload: "Upload materials", announcements: "Announcements" };

  return <div className="app-shell">
    <aside className={"sidebar " + (mobileNav ? "sidebar-open" : "")}>
      <div className="brand">
        <div className="brand-mark"><GraduationCap size={22}/></div>
        <div><div className="brand-name">scholera</div><div className="brand-sub">FACULTY WORKSPACE</div></div>
        <button className="icon-button close-nav" onClick={() => setMobileNav(false)} aria-label="Close navigation"><X size={18}/></button>
      </div>
      <div className="course-switch"><div className="course-avatar">CS</div><div className="course-meta"><b>CS 201 · Data Structures & Algorithms</b><span>Autumn semester · 2026</span></div><ChevronDown size={15}/></div>
      <div className="nav-label">WORKSPACE</div>
      <nav className="side-nav">{nav.map(([id, label, Ico]) => <button key={id} className={"nav-link " + (page === id ? "active" : "")} onClick={() => {setPage(id);setMobileNav(false);}}><Ico size={18}/><span>{label}</span>{id === "announcements" && <span className="nav-count">{announcements.filter(a => a.status === "Published").length}</span>}</button>)}</nav>
      <div className="sidebar-bottom">
        <div className="help-card"><div className="help-icon"><CircleHelp size={17}/></div><div><b>Need a hand?</b><span>Visit the help centre</span></div><ChevronRight size={15}/></div>
        <div className="profile"><div className="avatar">SS</div><div className="profile-meta"><b>Prof. Soumya Sen</b><span>Course instructor</span></div><MoreHorizontal size={18}/></div>
      </div>
    </aside>
    {mobileNav && <button className="nav-backdrop" onClick={() => setMobileNav(false)} aria-label="Close menu"/>}
    <main className="main-area">
      <header className="topbar">
        <div className="topbar-left"><button className="icon-button menu-button" onClick={() => setMobileNav(true)} aria-label="Open menu"><Menu size={20}/></button><span className="breadcrumb-muted">My courses</span><ChevronRight size={14}/><b>CS 201</b></div>
        <div className="topbar-right"><label className="global-search"><Search size={16}/><input placeholder="Search this course" value={query} onChange={e => setQuery(e.target.value)}/><kbd>⌘ K</kbd></label><button className="icon-button notification" onClick={() => setNotice("You’re all caught up.")} aria-label="Notifications"><Bell size={18}/><i/></button><div className="top-avatar">SS</div></div>
      </header>
      <div className="page-wrap">
        <div className="page-heading"><div><div className="eyebrow">COURSE MANAGEMENT <span>·</span> CS 201</div><h1>{pageTitle[page]}</h1><p>Introduction to Data Structures and Algorithms</p></div>
          <div className="heading-actions">{page === "dashboard" && <><button className="button secondary" onClick={() => setPage("modules")}><Folder size={16}/> Manage modules</button><button className="button primary" onClick={() => {setPage("announcements");openAnnouncement(null);}}><Plus size={16}/> New announcement</button></>}{page === "modules" && <button className="button primary" onClick={() => setShowModuleForm(true)}><Plus size={16}/> Add module</button>}{page === "upload" && <span className="audience-chip"><Users size={15}/> 200 enrolled students</span>}{page === "announcements" && <button className="button primary" onClick={() => openAnnouncement(null)}><Plus size={16}/> Create announcement</button>}</div>
        </div>

        {page === "dashboard" && <Dashboard modules={modules} publishedModules={publishedModules} totalMaterials={totalMaterials} announcements={announcements} setPage={setPage} openAnnouncement={openAnnouncement}/>}
        {page === "modules" && <section className="panel">
          <div className="panel-head"><div><h2>Course modules</h2><p>Organise the teaching sequence and manage student resources.</p></div><div className="module-summary"><b>{modules.length} modules</b><span>{totalMaterials} materials</span></div></div>
          {showModuleForm && <form className="new-module-form" onSubmit={addModule}><div className="field grow"><label>Module name</label><input autoFocus value={newModule} onChange={e => setNewModule(e.target.value)} placeholder="e.g. Dynamic Programming"/></div><button className="button primary" type="submit">Add module</button><button className="button secondary" type="button" onClick={() => setShowModuleForm(false)}>Cancel</button></form>}
          <div className="module-toolbar"><label className="search-field"><Search size={16}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Find a module"/></label><span className="muted small">Showing {filteredModules.length} of {modules.length}</span></div>
          <div className="module-list">{filteredModules.map(m => <div className="module-item" key={m.id}>
            <button className="module-row" onClick={() => setExpanded(expanded === m.id ? 0 : m.id)}><span className="module-number">{String(m.id).padStart(2,"0")}</span><span className="module-main"><b>{m.title}</b><small>{m.count} materials <span>·</span> {m.description}</small></span><span className={"status " + (m.status === "published" ? "status-published" : "status-draft")}>{m.status === "published" ? "Published" : "Draft"}</span><span className="row-chevron">{expanded === m.id ? <ChevronDown size={17}/> : <ChevronRight size={17}/>}</span></button>
            {expanded === m.id && <div className="module-expanded"><div className="expanded-info"><b>Module {String(m.id).padStart(2,"0")}</b><span>{m.description}</span></div><div className="expanded-actions">{m.status === "draft" && <button className="button primary small-button" onClick={() => publishModule(m.id)}>Publish module</button>}<button className="button secondary small-button" onClick={() => {setSelectedModule(String(m.id));setPage("upload");}}> <Plus size={14}/> Add material</button></div>{files.filter(f => Number(f.destination) === m.id).map(f => <div className="file-row" key={f.id}><FileText size={16}/><span>{f.title || f.name}</span><span className={"status " + (f.status === "Published" ? "status-published" : "status-draft")}>{f.status}</span>{f.status !== "Published" && <button className="button primary small-button" type="button" onClick={() => publishMaterial(f.id)}>Publish</button>}<button className="icon-button tiny" type="button" onClick={() => downloadMaterial(f)} title="Download saved file" aria-label={"Download " + f.name}><Download size={14}/></button></div>)}</div>}
          </div>)}</div>
        </section>}
        {page === "upload" && <div className="upload-layout">
          <section className="panel upload-main"><div className="panel-head"><div><h2>Add course materials</h2><p>Choose files, set their destination and decide when students can see them.</p></div><span className="step-label">STEP 1 OF 2</span></div>
            <div className="field"><label>Destination module</label><select value={selectedModule} onChange={e => setSelectedModule(e.target.value)}>{modules.map(m => <option value={m.id} key={m.id}>Module {String(m.id).padStart(2,"0")} · {m.title}</option>)}</select></div>
            <div className="dropzone" onDragOver={e => e.preventDefault()} onDrop={e => {e.preventDefault();chooseFiles(e.dataTransfer.files);}} onClick={() => fileInput.current?.click()}><input ref={fileInput} type="file" multiple hidden onChange={e => chooseFiles(e.target.files)}/><div className="drop-icon"><CloudUpload size={24}/></div><b>Drop your files here, or <span>browse</span></b><p>PDF, PPTX, DOCX, ZIP, MP4 or IPYNB · Up to 500 MB per file</p></div>
            <div className="form-grid"><div className="field full"><label>Material title</label><input value={materialTitle} onChange={e => setMaterialTitle(e.target.value)} placeholder="e.g. Lecture 08 · AVL tree rotations"/></div><div className="field"><label>Material type</label><select value={materialType} onChange={e => setMaterialType(e.target.value)}>{["Lecture notes","Slides","Reading","Assignment","Code / notebook","Recording","Other"].map(x => <option key={x}>{x}</option>)}</select></div><div className="field full"><label>Instructions for students <span className="optional">Optional</span></label><textarea rows="3" value={materialDescription} onChange={e => setMaterialDescription(e.target.value)} placeholder="Add a short note to help students understand this material."/></div></div>
          </section>
          <aside className="panel queue-panel"><div className="panel-head"><div><h2>Upload queue</h2><p>{queue.length} files in this session</p></div><span className="queue-count">{queue.length}</span></div>{queue.length === 0 ? <div className="queue-empty"><File size={24}/><b>No files selected yet</b><span>Files you add will appear here.</span></div> : <div className="queue-list">{queue.map(f => <div className="queue-file" key={f.id}><div className="queue-file-top"><div className="file-type-icon"><FileText size={17}/></div><div className="queue-file-info"><b title={f.name}>{f.name}</b><span>{formatSize(f.size)}</span></div><button className="icon-button tiny" onClick={() => setQueue(old => old.filter(x => x.id !== f.id))} aria-label="Remove file"><X size={15}/></button></div>{f.status === "uploading" && <><div className="progress-track"><span style={{width:f.progress+"%"}}/></div><div className="queue-meta"><span>Uploading</span><span>{f.progress}%</span></div></>}{f.status === "success" && <div className="queue-success"><CheckCircle2 size={14}/> Upload complete</div>}{f.status === "failed" && <div className="queue-error"><span><AlertCircle size={14}/> {f.error}</span><button onClick={() => retryUpload(f.id)}><RefreshCw size={13}/> Retry</button></div>}</div>)}</div>}
            <div className="queue-footer">
              <div className="queue-note"><CheckCircle2 size={16}/><span>Only completed files can be saved or published.</span></div>
              <div className="queue-actions">
                <button className="button secondary full-button" type="button" onClick={() => publishMaterials("draft")} disabled={!queue.some(f => f.status === "success")}>Save as draft</button>
                <button className="button primary full-button" type="button" onClick={() => publishMaterials("publish")} disabled={!queue.some(f => f.status === "success")}>Publish to students <ArrowRight size={16}/></button>
              </div>
            </div></aside>
        </div>}
        {page === "announcements" && <section className="panel"><div className="panel-head"><div><h2>Course announcements</h2><p>Keep the class informed about deadlines, changes and course updates.</p></div><span className="audience-chip"><Users size={15}/> 200 students</span></div>
          <div className="announcement-tabs"><span className="tab-active">All announcements <b>{announcements.length}</b></span><span>Published <b>{announcements.filter(a=>a.status==="Published").length}</b></span><span>Drafts <b>{announcements.filter(a=>a.status==="Draft").length}</b></span></div>
          <div className="announcement-list">{announcements.map(a => <article className="announcement-item" key={a.id}><div className="announcement-icon"><Megaphone size={18}/></div><div className="announcement-content"><div className="announcement-meta"><span>{a.category}</span><span>·</span><span>{a.date}</span></div><h3>{a.title}</h3><p>{a.body}</p><div className="announcement-bottom"><span className={"status " + (a.status === "Published" ? "status-published" : "status-draft")}>{a.status}</span><span className="audience-text"><Users size={14}/> {a.status === "Published" ? "Demo audience · " + a.audience : "Audience · " + a.audience + " students"}</span></div>{a.status === "Publishing" && <div className="delivery-progress"><div className="queue-meta"><span>{a.deliveryStatus || "Sending demo notifications"}</span><b>{a.deliveryProgress || 0}%</b></div><div className="progress-track"><span style={{width:(a.deliveryProgress || 0)+"%"}}/></div><small>Simulated delivery to 200 students — no real notifications are sent.</small></div>}{a.status === "Published" && a.deliveryProgress === 100 && <small className="delivery-complete">Demo workflow completed for 200 students · No real notifications sent</small>}</div><div className="announcement-actions"><button className="icon-button" onClick={() => openAnnouncement(a)} aria-label="Edit announcement"><Pencil size={16}/></button><button className="icon-button" onClick={() => deleteAnnouncement(a.id)} aria-label="Delete announcement"><Trash2 size={16}/></button></div></article>)}</div>
          {announcements.length === 0 && <div className="empty-state"><Megaphone size={26}/><h3>No announcements yet</h3><p>Create your first course update to reach all enrolled students.</p><button className="button primary" onClick={() => openAnnouncement(null)}>Create announcement</button></div>}
        </section>}
      </div>
      <footer className="footer"><span>Scholera <span>·</span> Faculty workspace</span><span>Course content is saved in this browser</span></footer>
    </main>
    {announcementForm && <div className="modal-backdrop" onMouseDown={e => {if(e.target === e.currentTarget)setAnnouncementForm(false);}}><form className="announcement-modal" onSubmit={e => {e.preventDefault();saveAnnouncement("Published");}}><div className="modal-head"><div><div className="eyebrow">COURSE COMMUNICATION</div><h2>{editingAnnouncement ? "Edit announcement" : "New announcement"}</h2></div><button type="button" className="icon-button" onClick={() => setAnnouncementForm(false)}><X size={19}/></button></div><div className="modal-body"><div className="field"><label>Announcement title</label><input autoFocus value={announcementTitle} onChange={e => setAnnouncementTitle(e.target.value)} placeholder="Give your announcement a clear title"/></div><div className="field"><label>Category</label><select value={announcementCategory} onChange={e => setAnnouncementCategory(e.target.value)}>{["Course update","Exam advisory","Reminder","Schedule change","Important notice"].map(x => <option key={x}>{x}</option>)}</select></div><div className="field"><label>Message</label><textarea rows="7" value={announcementBody} onChange={e => setAnnouncementBody(e.target.value)} placeholder="Write your message to students..."/></div><div className="recipient-box"><div className="recipient-icon"><Users size={17}/></div><div><b>All enrolled students</b><span>This announcement will be sent to the full course roster.</span></div><strong>200</strong></div></div><div className="modal-footer"><span className="muted small">Publishing is a simulated 200-student demo workflow.</span><button type="button" className="button secondary" onClick={() => saveAnnouncement("Draft")}>Save draft</button><button type="submit" className="button primary"><Send size={15}/> Start publishing</button></div></form></div>}
    {notice && <div className="toast"><CheckCircle2 size={17}/>{notice}<button onClick={() => setNotice("")}><X size={15}/></button></div>}
  </div>;
}


function App() {
  const [role, setRole] = useState(() => localStorage.getItem("scholera-role") || "");
  const chooseRole = (next) => { localStorage.setItem("scholera-role", next); setRole(next); };
  if (!role) return <div className="role-gate"><div className="role-brand"><GraduationCap size={22}/> scholera</div><div className="role-content"><span className="eyebrow">YOUR LEARNING SPACE</span><h1>Welcome to Scholera</h1><p>Choose how you’d like to enter your course workspace.</p><div className="role-cards"><button onClick={() => chooseRole("professor")} className="role-card"><span className="role-card-icon"><LayoutDashboard size={24}/></span><b>Professor</b><span>Manage modules, upload course materials and communicate with your students.</span><strong>Enter faculty workspace <ArrowRight size={16}/></strong></button><button onClick={() => chooseRole("student")} className="role-card"><span className="role-card-icon"><GraduationCap size={24}/></span><b>Student</b><span>Explore your courses, find lecture notes and keep up with announcements.</span><strong>Enter student workspace <ArrowRight size={16}/></strong></button></div></div><div className="role-foot">Scholera · Course learning and management</div></div>;
  const backToRolePicker = () => {
    localStorage.removeItem("scholera-role");
    setRole("");
  };
  return <><div className="workspace-switch-bar"><button className="role-switch" onClick={backToRolePicker}>← Change workspace</button></div>{role === "student" ? <iframe title="Student workspace" className="student-frame" src="/student.html"/> : <ProfessorApp/>}</>;
}

function Dashboard({ modules, publishedModules, totalMaterials, announcements, setPage, openAnnouncement }) {
  const recent = announcements.filter(a => a.status === "Published").slice(0,2);
  return <div className="dashboard-content">
    <section className="welcome-strip"><div><span className="eyebrow">AUTUMN SEMESTER · 2026</span><h2>Good morning, Professor.</h2><p>Here’s what’s happening in your course today.</p></div><div className="welcome-date"><CalendarDays size={17}/><span>Week 14 · Course wrap-up</span></div></section>
    <div className="stats-grid"><Stat icon={FolderOpen} label="Total modules" value={modules.length} sub="Across this course"/><Stat icon={CheckCircle2} label="Published modules" value={publishedModules} sub="Visible to students"/><Stat icon={FileText} label="Course materials" value={totalMaterials} sub="Files and resources"/><Stat icon={Users} label="Enrolled students" value="200" sub="Active course roster"/></div>
    <div className="dashboard-grid"><section className="panel overview-panel"><div className="panel-head"><div><h2>Module overview</h2><p>Track the progress of your course content.</p></div><button className="text-button" onClick={() => setPage("modules")}>View all <ArrowRight size={15}/></button></div><div className="overview-bar"><div><b>Course content</b><span>{publishedModules} of {modules.length} modules published</span></div><strong>{Math.round(publishedModules / Math.max(modules.length,1) * 100)}%</strong></div><div className="progress-track overview-progress"><span style={{width:(publishedModules / Math.max(modules.length,1) * 100)+"%"}}/></div><div className="focus-list">{modules.slice(6,9).map(m => <div className="focus-row" key={m.id}><span className="module-number">{String(m.id).padStart(2,"0")}</span><div className="focus-copy"><b>{m.title}</b><span>{m.count} materials</span></div><span className={"status " + (m.status==="published"?"status-published":"status-draft")}>{m.status==="published"?"Published":"Draft"}</span><button className="icon-button" onClick={() => setPage("modules")}><ChevronRight size={17}/></button></div>)}</div></section>
      <section className="panel quick-panel"><div className="panel-head"><div><h2>Quick actions</h2><p>Common course tasks</p></div></div><button className="quick-action" onClick={() => setPage("upload")}><span className="quick-icon"><Upload size={17}/></span><span><b>Upload material</b><small>Add files to a course module</small></span><ChevronRight size={16}/></button><button className="quick-action" onClick={() => setPage("modules")}><span className="quick-icon"><Plus size={17}/></span><span><b>Create a module</b><small>Organise the course sequence</small></span><ChevronRight size={16}/></button><button className="quick-action" onClick={() => openAnnouncement(null)}><span className="quick-icon"><Megaphone size={17}/></span><span><b>Post an announcement</b><small>Reach all 200 enrolled students</small></span><ChevronRight size={16}/></button></section>
      <section className="panel recent-panel"><div className="panel-head"><div><h2>Recent announcements</h2><p>Latest updates shared with your class.</p></div><button className="text-button" onClick={() => setPage("announcements")}>See all <ArrowRight size={15}/></button></div>{recent.length ? recent.map(a => <div className="recent-announcement" key={a.id}><div className="recent-icon"><Megaphone size={16}/></div><div><b>{a.title}</b><span>{a.date} · {a.audience} students</span></div></div>) : <div className="muted small">No published announcements yet.</div>}</section>
    </div>
  </div>;
}
function Stat({ icon: Ico, label, value, sub }) {
  return <div className="stat-card"><div className="stat-top"><span>{label}</span><span className="stat-icon"><Ico size={17}/></span></div><strong>{value}</strong><small>{sub}</small></div>;
}
function formatSize(bytes) {
  if (!bytes) return "0 KB";
  return bytes > 1024*1024 ? (bytes/1024/1024).toFixed(1)+" MB" : Math.max(1,Math.round(bytes/1024))+" KB";
}
createRoot(document.getElementById("root")).render(<App/>);
