import { useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import {
  Activity, AlertTriangle, ArrowDownRight, ArrowRight, AudioLines, BadgeCheck, Bell, BookOpen,
  Check, ChevronRight, Clock3, Command, Crosshair, FileSearch, FileText, Fingerprint, FolderOpen,
  Globe2, HardDrive, Inbox, LayoutDashboard, LockKeyhole, MapPinned, Menu, Network, Play, Radio, Mail, Monitor, Server, Paperclip, AlertCircle,
  Search, Shield, ShieldAlert, Terminal, X, BookmarkPlus, Lightbulb
} from "lucide-react";

type Mission = { id: number; title: string; subtitle: string; detail: string; icon: typeof Shield; tasks: string[] };
const missions: Mission[] = [
  { id: 1, title: "Découvrir l'incident", subtitle: "Comprendre le problème chez HexaTech", detail: "Sophie Martin vous demande de l'aide : les employés n'arrivent plus à ouvrir leurs documents. Découvrez ce qui s'est passé grâce aux premiers témoignages.", icon: FileSearch, tasks: ["Lire le message de Sophie Martin", "Écouter son témoignage", "Découvrir le rapport de l'entreprise", "Repérer les premiers signes de l'incident"] },
  { id: 2, title: "Remonter la piste", subtitle: "Comprendre ce qui s'est passé sur l'ordinateur", detail: "Vous avez repéré une pièce jointe suspecte. Suivez les événements enregistrés sur l'ordinateur de comptabilité pour comprendre ce qui s'est passé ensuite.", icon: Activity, tasks: ["Retrouver le nom de la pièce jointe", "Suivre les événements dans l'ordre", "Repérer le compte utilisé à un moment inhabituel", "Comparer les deux journaux fournis"] },
  { id: 3, title: "Suivre les communications", subtitle: "Découvrir avec qui l'ordinateur a échangé", detail: "Un ordinateur peut communiquer avec d'autres machines de l'entreprise ou avec des services extérieurs. Découvrez les échanges enregistrés pendant l'incident.", icon: Network, tasks: ["Lire le relevé des communications", "Distinguer les échanges internes et externes", "Repérer les communications liées à WS-FIN-07", "Résumer les échanges qui méritent une vérification"] },
  { id: 4, title: "Comprendre le message", subtitle: "Vérifier ce que signifie le nom LockBit", detail: "Le message découvert réclame de l'argent et affiche un nom connu. Vérifiez ce que les preuves permettent réellement d'affirmer.", icon: Fingerprint, tasks: ["Lire le message découvert sur l'ordinateur", "Découvrir ce qu'est un rançongiciel", "Comparer le message avec la fiche de contexte", "Distinguer ce qui est certain de ce qui reste à vérifier"] },
  { id: 5, title: "Raconter l'enquête", subtitle: "Présenter ce que vous avez découvert", detail: "Votre enquête touche à sa fin. Rassemblez les indices dans un récit clair, en séparant les faits observés des suppositions.", icon: FileText, tasks: ["Remettre les événements dans l'ordre", "Expliquer comment l'incident a pu commencer", "Présenter les indices les plus importants", "Rédiger une conclusion avec les questions encore ouvertes"] }
];
type Section = "overview" | "missions" | "mail" | "evidence" | "timeline" | "osint" | "terminal" | "notebook" | "workstations" | "report";
const nav: { id: Section; label: string; icon: typeof LayoutDashboard; group: string }[] = [
  { id: "overview", label: "Vue d'ensemble", icon: LayoutDashboard, group: "ESPACE DE TRAVAIL" },
  { id: "missions", label: "Missions", icon: Crosshair, group: "ESPACE DE TRAVAIL" },
  { id: "mail", label: "Messagerie", icon: Inbox, group: "OUTILS D'ENQUÊTE" },
  { id: "evidence", label: "Salle des preuves", icon: FolderOpen, group: "OUTILS D'ENQUÊTE" },
  { id: "timeline", label: "Chronologie", icon: Clock3, group: "OUTILS D'ENQUÊTE" },
  { id: "osint", label: "Explorateur OSINT", icon: Globe2, group: "OUTILS D'ENQUÊTE" },
  { id: "terminal", label: "Terminal", icon: Terminal, group: "OUTILS D'ENQUÊTE" },
  { id: "notebook", label: "Carnet d'enquête", icon: BookOpen, group: "OUTILS D'ENQUÊTE" },
  { id: "workstations", label: "Accès aux postes", icon: Monitor, group: "OUTILS D'ENQUÊTE" },
  { id: "report", label: "Rapport final", icon: FileText, group: "CLÔTURE" }
];
const initialTasks: Record<number, boolean[]> = { 1: [false, false, false, false], 2: [false, false, false, false], 3: [false, false, false, false], 4: [false, false, false, false], 5: [false, false, false, false] };

function App() {
  const [started, setStarted] = useState(() => localStorage.getItem("chronos-started") === "true");
  const [section, setSection] = useState<Section>("overview");
  const [completed, setCompleted] = useState<number[]>(() => JSON.parse(localStorage.getItem("chronos-completed") || "[]"));
  const [tasks, setTasks] = useState<Record<number, boolean[]>>(() => ({ ...initialTasks, ...JSON.parse(localStorage.getItem("chronos-tasks") || "{}") }));
  const [activeMission, setActiveMission] = useState(1);
  const [mobileNav, setMobileNav] = useState(false);
  const [search, setSearch] = useState("");
  const [terminalInput, setTerminalInput] = useState("");
  const [terminalLines, setTerminalLines] = useState<string[]>(["CHRONOS FORENSIC TERMINAL v1.0", "Environnement pédagogique isolé — aucune commande système réelle.", "Tapez « help » pour afficher les commandes disponibles."]);
  const [report, setReport] = useState(() => localStorage.getItem("chronos-report") || "");
  const [notebook, setNotebook] = useState<string[]>(() => JSON.parse(localStorage.getItem("chronos-notebook") || "[]"));
  const [notice, setNotice] = useState("");
  const progress = Math.round((completed.length / missions.length) * 100);
  const unlocked = 5;

  useEffect(() => { localStorage.setItem("chronos-started", String(started)); }, [started]);
  useEffect(() => { localStorage.setItem("chronos-completed", JSON.stringify(completed)); }, [completed]);
  useEffect(() => { localStorage.setItem("chronos-tasks", JSON.stringify(tasks)); }, [tasks]);
  useEffect(() => { localStorage.setItem("chronos-report", report); }, [report]);
  useEffect(() => { localStorage.setItem("chronos-notebook", JSON.stringify(notebook)); }, [notebook]);
  const addNotebookItem = (id: string, title: string) => setNotebook(prev => prev.includes(id + " — " + title) ? prev : [...prev, id + " — " + title]);

  const active = missions.find(m => m.id === activeMission) || missions[0];
  const allTasksDone = (id: number) => (tasks[id] || []).every(Boolean);
  const toggleTask = (id: number, index: number) => setTasks(prev => ({ ...prev, [id]: prev[id].map((v, i) => i === index ? !v : v) }));
  const finishMission = (id: number) => {
    if (!allTasksDone(id)) { setNotice("Terminez les objectifs de cette mission avant de la valider."); return; }
    if (!completed.includes(id)) setCompleted(prev => [...prev, id]);
    setNotice("Mission validée. Votre progression a été sauvegardée.");
  };
  const openMission = (id: number) => { setActiveMission(id); setSection("missions"); setMobileNav(false); };
  const groupedNav = useMemo(() => ["ESPACE DE TRAVAIL", "OUTILS D'ENQUÊTE", "CLÔTURE"].map(g => ({ group: g, items: nav.filter(n => n.group === g) })), []);

  if (!started) return <Landing onStart={() => { setStarted(true); setSection("overview"); }} />;

  return <div className="app-shell">
    <aside className={`sidebar ${mobileNav ? "sidebar-open" : ""}`}>
      <div className="agency-brand"><div className="agency-seal"><Shield size={24}/></div><div><strong>CYBER INVESTIGATION</strong><span>TRAINING &amp; EXERCISE PORTAL</span></div><button className="mobile-close" onClick={() => setMobileNav(false)}><X size={18}/></button></div>
      <div className="case-chip">DOSSIER ACTIF<b>LK-23-1104</b></div>
      <div className="nav-scroll">{groupedNav.map(group => <div className="nav-group" key={group.group}><div className="nav-label">{group.group}</div>{group.items.map(item => { const Icon = item.icon; return <button key={item.id} className={`nav-item ${section === item.id ? "active" : ""}`} onClick={() => { setSection(item.id); setMobileNav(false); }}><Icon size={17}/><span>{item.label}</span>{item.id === "mail" && <i className="unread-dot"/>}{item.id === "report" && completed.length < 5 && <LockKeyhole size={13} className="nav-lock"/>}</button>; })}</div>)}</div>
      <div className="sidebar-bottom"><div className="agent-avatar">AG</div><div className="agent-meta"><strong>Agent en formation</strong><span>Cellule Cyber • Junior</span></div><span className="online-dot"/></div>
    </aside>
    {mobileNav && <button className="mobile-backdrop" aria-label="Fermer le menu" onClick={() => setMobileNav(false)} />}
    <main className="main-area">
      <div className="training-banner app-banner"><span className="banner-label">TRAINING</span><span>SIMULATION PÉDAGOGIQUE — NON AFFILIÉE AU GOUVERNEMENT DES ÉTATS-UNIS</span></div><header className="topbar"><button className="mobile-menu" onClick={() => setMobileNav(true)}><Menu size={19}/></button><div className="breadcrumb">OPÉRATION CHRONOS <ChevronRight size={14}/><span>{nav.find(n => n.id === section)?.label.toUpperCase()}</span></div><div className="top-actions"><div className="secure-label">ENVIRONNEMENT DE FORMATION</div><button className="icon-button" title="Notifications" onClick={() => setNotice("Aucune nouvelle notification.")}><Bell size={17}/></button><div className="top-avatar">AG</div></div></header>
      <div className="page-content">
        {notice && <div className="notice"><BadgeCheck size={16}/>{notice}<button onClick={() => setNotice("")}><X size={14}/></button></div>}
        {section === "overview" && <Overview progress={progress} completed={completed} onMission={openMission} onNavigate={setSection}/>}
        {section === "missions" && <MissionPage mission={active} activeMission={activeMission} tasks={tasks} completed={completed} unlocked={unlocked} toggleTask={toggleTask} onSelect={setActiveMission} onFinish={finishMission}/>}
        {section === "mail" && <MailPage />}
        {section === "evidence" && <EvidencePage search={search} setSearch={setSearch} onCollect={addNotebookItem} notebook={notebook}/>}
        {section === "notebook" && <NotebookPage items={notebook} onRemove={item => setNotebook(prev => prev.filter(value => value !== item))}/> }
        {section === "workstations" && <WorkstationsPage onCollect={addNotebookItem} notebook={notebook}/> }
        {section === "timeline" && <TimelinePage />}
        {section === "osint" && <OsintPage />}
        {section === "terminal" && <TerminalPage value={terminalInput} setValue={setTerminalInput} lines={terminalLines} setLines={setTerminalLines}/>}
        {section === "report" && <ReportPage report={report} setReport={setReport} completed={completed}/>}
      </div>
      <footer className="app-footer"><span>OPERATION CHRONOS <i>•</i> SIMULATION PÉDAGOGIQUE</span><span>Inspiré d'événements publics de 2023 · Environnement fictif</span></footer>
    </main>
  </div>;
}

function Landing({ onStart }: { onStart: () => void }) {
  return <div className="landing">
    <div className="training-banner"><span className="banner-label">TRAINING</span><span>ENVIRONNEMENT DE FORMATION — SIMULATION FICTIVE, NON AFFILIÉE AU GOUVERNEMENT DES ÉTATS-UNIS</span></div>
    <header className="landing-top">
      <div className="agency-brand"><div className="agency-seal"><Shield size={27}/></div><div><strong>CYBER INVESTIGATION</strong><span>TRAINING &amp; EXERCISE PORTAL</span></div></div>
      <div className="landing-tag">DOSSIER PÉDAGOGIQUE · 2023</div>
    </header>
    <main className="landing-main">
      <div className="landing-breadcrumb">ACCUEIL <ChevronRight size={13}/> EXERCICES <ChevronRight size={13}/> OPÉRATION CHRONOS</div>
      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow">EXERCICE D'INVESTIGATION CYBER</div>
          <h1>Opération Chronos</h1>
          <p className="hero-lead">Dossier d'incident : HexaTech Industries</p>
          <p className="hero-desc">Novembre 2023. HexaTech Industries signale une cyberattaque ayant perturbé l'accès à plusieurs systèmes et fichiers de l'entreprise. Votre équipe est chargée d'examiner les éléments disponibles, de reconstituer les événements et de rédiger un rapport d'investigation.</p>
          <div className="case-summary">
            <div><span>RÉFÉRENCE DU DOSSIER</span><strong>LK-23-1104</strong></div>
            <div><span>ORGANISATION CONCERNÉE</span><strong>HexaTech Industries</strong></div>
            <div><span>TYPE D'EXERCICE</span><strong>Analyse d'incident ransomware</strong></div>
          </div>
          <button className="primary-button" onClick={onStart}>Accéder au dossier <ArrowRight size={16}/></button>
          <div className="hero-meta"><span><Clock3 size={14}/> Durée estimée : 45–60 min</span><span><BookOpen size={14}/> 5 étapes d'investigation</span></div>
        </div>
        <aside className="hero-aside">
          <div className="aside-heading">INFORMATIONS SUR L'EXERCICE</div>
          <div className="aside-row"><span>Statut</span><strong className="status-text">Prêt à commencer</strong></div>
          <div className="aside-row"><span>Public</span><strong>Formation / enseignement</strong></div>
          <div className="aside-row"><span>Environnement</span><strong>Simulation locale</strong></div>
          <div className="aside-note"><AlertTriangle size={17}/><p>Les entreprises, personnes et éléments de preuve présentés dans ce scénario sont fictifs. Les données ne doivent pas être considérées comme des renseignements opérationnels.</p></div>
        </aside>
      </section>
    </main>
    <footer className="landing-bottom"><span>OPÉRATION CHRONOS · SIMULATION PÉDAGOGIQUE</span><span>Scénario fictif inspiré de faits publics liés à LockBit.</span></footer>
  </div>;
}

function PageHeading({ eyebrow, title, desc, action }: { eyebrow: string; title: string; desc: string; action?: ReactNode }) {
  return <div className="page-heading"><div><div className="section-eyebrow">{eyebrow}</div><h1>{title}</h1><p>{desc}</p></div>{action}</div>;
}
function Overview({ progress, completed, onMission, onNavigate }: { progress: number; completed: number[]; onMission: (n: number) => void; onNavigate: (s: Section) => void }) {
  return <><PageHeading eyebrow="CENTRE D'OPÉRATIONS / 04 NOVEMBRE 2023" title="Vue d’ensemble de l’enquête" desc="Retrouvez les éléments du dossier, suivez les pistes et consultez l’avancement de votre analyse." action={<span className="live-pill"><span className="status-dot"/> ENQUÊTE EN COURS</span>}/><div className="stats-grid"><Stat icon={Crosshair} label="MISSIONS VALIDÉES" value={`${completed.length}/5`} detail="Objectifs d'investigation"/><Stat icon={FolderOpen} label="DOSSIER" value="LK-23-1104" detail="HexaTech Industries"/><Stat icon={Activity} label="PROGRESSION" value={`${progress}%`} detail="Avancement global"/></div><div className="overview-grid"><section className="panel incident-panel"><div className="panel-head"><div><span className="section-eyebrow">BRIEFING PRIORITAIRE</span><h2>Incident ransomware</h2></div><span className="severity"><i/> SÉVÉRITÉ ÉLEVÉE</span></div><p>Plusieurs employés de HexaTech Industries signalent l'impossibilité d'accéder à leurs fichiers. Quelques minutes plus tard, un message de rançon apparaît sur plusieurs postes.</p><div className="incident-facts"><div><span>ENTREPRISE</span><b>HexaTech Industries</b></div><div><span>CONTACT</span><b>Sophie Martin · DSI</b></div><div><span>PREMIERS SIGNAUX</span><b>04 nov. 2023 · 08:45</b></div></div><div className="panel-actions"><button className="text-button" onClick={() => onNavigate("mail")}>Consulter le signalement <ArrowRight size={15}/></button><button className="secondary-button" onClick={() => onNavigate("evidence")}>Ouvrir les preuves</button></div></section><section className="panel progress-panel"><div className="panel-head"><div><span className="section-eyebrow">VOTRE PARCOURS</span><h2>Progression</h2></div><span className="progress-number">{progress}%</span></div><div className="progress-track"><span style={{width: progress + "%"}}/></div><p>{completed.length === 0 ? "Commencez par examiner le signalement et les premiers éléments du dossier." : `${completed.length} mission(s) validée(s). Continuez votre investigation.`}</p><div className="mini-mission-list">{missions.map(m => <button key={m.id} onClick={() => onMission(m.id)} className="mini-mission"><span className={completed.includes(m.id) ? "mission-check done" : "mission-check"}>{completed.includes(m.id) ? <Check size={13}/> : String(m.id).padStart(2,"0")}</span><span>{m.title}</span><ChevronRight size={14}/></button>)}</div></section></div><div className="section-row"><div><span className="section-eyebrow">À EXPLORER</span><h2>Votre mission</h2></div><button className="text-button" onClick={() => onNavigate("missions")}>Voir les cinq étapes <ArrowRight size={15}/></button></div><div className="mission-cards">{missions.slice(0,3).map(m => <MissionTile key={m.id} mission={m} done={completed.includes(m.id)} onClick={() => onMission(m.id)}/>)}</div></>;
}
function Stat({ icon: Icon, label, value, detail }: { icon: typeof Activity; label: string; value: string; detail: string }) { return <div className="stat-card"><div className="stat-icon"><Icon size={17}/></div><div><span>{label}</span><strong>{value}</strong><small>{detail}</small></div></div>; }
function MissionTile({ mission, done, onClick }: { mission: Mission; done: boolean; onClick: () => void }) { const Icon = mission.icon; return <button className="mission-tile" onClick={onClick}><div className="tile-top"><span className="tile-icon"><Icon size={19}/></span><span className={done ? "tile-status complete" : "tile-status"}>{done ? "VALIDÉE" : "MISSION"}</span></div><h3>{String(mission.id).padStart(2,"0")} / {mission.title}</h3><p>{mission.subtitle}</p><span className="tile-link">Ouvrir la mission <ArrowRight size={14}/></span></button>; }

const missionChallenges: Record<number, { question: string; options: string[]; answer: number; hint: string; explanation: string }> = {
  1: { question: "Quel est le premier problème signalé chez HexaTech ?", options: ["Les employés ne peuvent plus ouvrir certains fichiers", "Le site internet est inaccessible", "Les téléphones ne fonctionnent plus"], answer: 0, hint: "Reprenez le message de Sophie Martin : elle décrit ce que les employés constatent.", explanation: "Sophie signale que plusieurs employés ne peuvent plus accéder à leurs documents et que des dossiers partagés ne répondent plus." },
  2: { question: "Quel nom porte la pièce jointe ouverte sur le poste de Hugo ?", options: ["Rapport_Incident.pdf", "Facture_Novembre.docm", "Planning_Equipe.xlsx"], answer: 1, hint: "Cherchez le nom du document dans le signalement et les notes de l'équipe IT.", explanation: "Le document mentionné dans les éléments du dossier est Facture_Novembre.docm. C'est un indice à rapprocher des événements enregistrés sur WS-FIN-07." },
  3: { question: "Comment reconnaître une communication externe ?", options: ["Elle relie deux postes de la même entreprise", "Elle implique un service ou une adresse située hors du réseau de l'entreprise", "Elle est forcément malveillante"], answer: 1, hint: "Une communication externe sort du réseau interne. Cela ne signifie pas automatiquement qu'elle est dangereuse.", explanation: "Une communication externe implique un interlocuteur hors du réseau de l'entreprise. Il faut examiner son contexte avant de conclure qu'elle est suspecte." },
  4: { question: "Le nom LockBit affiché dans le message suffit-il à prouver qui a mené l'attaque ?", options: ["Oui, le nom affiché constitue une preuve", "Non, c'est une revendication qui doit être vérifiée", "Oui, si les fichiers sont bloqués"], answer: 1, hint: "Distinguez ce que le message affirme de ce que les preuves indépendantes démontrent.", explanation: "Un nom affiché dans un message ne prouve pas à lui seul l'identité de l'auteur. Le dossier invite à distinguer les faits et l'attribution." },
  5: { question: "Quelle formulation est la plus rigoureuse dans un rapport ?", options: ["LockBit a forcément mené l'attaque", "Les indices sont compatibles avec un rançongiciel, mais l'attribution reste à confirmer", "L'équipe connaît exactement l'identité de l'attaquant"], answer: 1, hint: "Choisissez la conclusion qui sépare les observations de ce qui reste incertain.", explanation: "Une conclusion fiable présente les indices observés et précise les limites de l'enquête. Elle ne transforme pas une hypothèse en certitude." }
};
function ChallengePanel({ missionId, onCorrect }: { missionId:number; onCorrect:(value:boolean)=>void }) {
  const challenge = missionChallenges[missionId];
  const [choice,setChoice] = useState<number|null>(null);
  const [checked,setChecked] = useState(false);
  const [hint,setHint] = useState(false);
  useEffect(()=>{setChoice(null);setChecked(false);setHint(false);},[missionId]);
  const correct = checked && choice === challenge.answer;
  return <div className="challenge-panel">
    <div className="challenge-kicker"><Lightbulb size={16}/> MINI-DÉFI DE MISSION</div>
    <h3>{challenge.question}</h3>
    <div className="challenge-options">{challenge.options.map((option,index)=><button key={option} className={choice===index?"challenge-option selected":"challenge-option"} onClick={()=>{setChoice(index);setChecked(false);onCorrect(false);}}><span>{String.fromCharCode(65+index)}</span>{option}</button>)}</div>
    <div className="challenge-actions"><button className="hint-button" onClick={()=>setHint(v=>!v)}><Lightbulb size={14}/>{hint?"Masquer l'indice":"Afficher un indice"}</button><button className="primary-button small" disabled={choice===null} onClick={()=>{setChecked(true);onCorrect(choice===challenge.answer);}}>Vérifier ma réponse <ArrowRight size={14}/></button></div>
    {hint && <div className="challenge-hint">{challenge.hint}</div>}
    {checked && <div className={correct?"challenge-feedback success":"challenge-feedback"}><b>{correct?"Bonne réponse":"Pas tout à fait"}</b><p>{correct?challenge.explanation:"Réessayez. Vous pouvez consulter les indices ou demander un indice avant de répondre à nouveau."}</p></div>}
  </div>;
}

function WorkstationsPage({ onCollect, notebook }: { onCollect:(id:string,title:string)=>void; notebook:string[] }) {
  const [selected,setSelected] = useState("WS-FIN-07");
  const [tab,setTab] = useState<"overview"|"mail"|"activity">("overview");
  const devices = [
    { id:"WS-FIN-07", user:"Hugo Morel", login:"h.morel", department:"Comptabilité", type:"Poste employé", status:"Poste à examiner en priorité", tone:"danger", detail:"C'est le premier ordinateur cité dans le signalement. La pièce jointe Facture_Novembre.docm y a été ouverte le 3 novembre à 18:39.", facts:["Pièce jointe ouverte : 03/11 à 18:39","Alerte de sécurité : 03/11 à 18:42","Compte svc_backup utilisé : 03/11 à 18:52","Documents modifiés : 04/11 à partir de 08:46"] },
    { id:"FILE-SRV-01", user:"Service de fichiers 1", login:"—", department:"Stockage partagé", type:"Serveur de fichiers", status:"Accès indisponible", tone:"warning", detail:"Un espace de stockage partagé devenu inaccessible. Le compte svc_backup a tenté de s'y connecter le 4 novembre à 08:57 ; la tentative a été refusée.", facts:["Tentative svc_backup : 04/11 à 08:57","Résultat : refusée","Espace partagé déconnecté par l'équipe IT à 09:00"] },
    { id:"FILE-SRV-02", user:"Service de fichiers 2", login:"—", department:"Stockage partagé", type:"Serveur de fichiers", status:"Accès indisponible", tone:"warning", detail:"Un second espace de stockage partagé devenu inaccessible. Le compte svc_backup a tenté de s'y connecter le 4 novembre à 08:58 ; la tentative a été refusée.", facts:["Tentative svc_backup : 04/11 à 08:58","Résultat : refusée","Espace partagé déconnecté par l'équipe IT à 09:00"] }
  ];
  const device=devices.find(d=>d.id===selected)||devices[0];
  const saved=notebook.some(item=>item.startsWith("PC-"+device.id+" —"));
  return <><PageHeading eyebrow="ENVIRONNEMENT HEXATECH / POSTES ET SERVEURS" title="Accès aux postes" desc="Explorez les équipements cités dans le dossier. Sélectionnez un ordinateur pour consulter les éléments disponibles et reconstituer les événements."/>
    <div className="workstation-layout">
      <aside className="panel workstation-list"><div className="workstation-list-head"><span className="section-eyebrow">ÉQUIPEMENTS IDENTIFIÉS</span><b>3 équipements</b></div>
        {devices.map(d=><button key={d.id} className={selected===d.id?"device-select active":"device-select"} onClick={()=>{setSelected(d.id);setTab("overview");}}><span className={d.type==="Poste employé"?"device-icon employee":"device-icon server"}>{d.type==="Poste employé"?<Monitor size={19}/>:<Server size={19}/>}</span><span className="device-copy"><b>{d.id}</b><small>{d.user}</small><em className={d.tone}>{d.status}</em></span><ChevronRight size={15}/></button>)}
        <div className="device-legend"><span><i className="legend-dot red"/> Poste employé</span><span><i className="legend-dot amber"/> Serveur partagé</span></div>
      </aside>
      <section className="panel workstation-detail">
        <div className="device-detail-head"><div><span className="section-eyebrow">{device.type.toUpperCase()}</span><h2>{device.id}</h2><p>{device.user} · {device.department}</p></div><span className={"device-status "+device.tone}>{device.status}</span></div>
        <p className="device-description">{device.detail}</p>
        <div className="device-tabs"><button className={tab==="overview"?"active":""} onClick={()=>setTab("overview")}>Vue générale</button>{device.id==="WS-FIN-07"&&<button className={tab==="mail"?"active":""} onClick={()=>setTab("mail")}><Mail size={14}/> Messagerie</button>}<button className={tab==="activity"?"active":""} onClick={()=>setTab("activity")}>Activité</button></div>
        {tab==="overview"&&<><div className="device-facts-grid">{device.facts.map((fact,i)=><div className="device-fact" key={fact}><span>{String(i+1).padStart(2,"0")}</span><b>{fact}</b></div>)}</div><div className="device-callout"><AlertCircle size={17}/><p>{device.id==="WS-FIN-07"?"Les preuves disponibles désignent ce poste comme point de départ de l'analyse. Cela ne suffit pas, à lui seul, à établir toute la chaîne de l'incident.":"Ces équipements sont des serveurs de fichiers, pas des ordinateurs personnels. Ils sont concernés par l'incident car les dossiers partagés sont devenus inaccessibles."}</p></div></>}
        {tab==="mail"&&<div className="suspicious-mail"><div className="mail-reconstruction"><AlertCircle size={15}/> RECONSTITUTION PÉDAGOGIQUE — LE COURRIEL ORIGINAL N'EST PAS FOURNI</div><div className="suspicious-mail-meta"><div><span>EXPÉDITEUR</span><b>Non identifié dans les preuves disponibles</b></div><div><span>DESTINATAIRE</span><b>Hugo Morel · h.morel</b></div><div><span>DATE D'OUVERTURE DE LA PIÈCE JOINTE</span><b>03 novembre 2023 · 18:39</b></div><div><span>OBJET</span><b>Facture_Novembre</b></div></div><div className="mail-message-body"><p>Bonjour,</p><p>Veuillez trouver ci-joint le document relatif à la facture de novembre.</p><p>Cordialement,</p><p className="mail-redacted">[Contenu reconstitué pour l'exercice — texte original inconnu]</p></div><div className="suspicious-attachment"><Paperclip size={19}/><div><b>Facture_Novembre.docm</b><small>Document bureautique · pièce jointe mentionnée dans E-001, E-003 et E-006</small></div><span className="attachment-warning">SUSPECTE</span></div><button className="collect-evidence" onClick={()=>onCollect("PC-"+device.id,"Courriel suspect et pièce jointe Facture_Novembre.docm")}>{saved?<Check size={15}/>:<BookmarkPlus size={15}/>} {saved?"Ajouté au carnet":"Ajouter cet indice au carnet"}</button><p className="device-caution">Le texte ci-dessus est une illustration et non une copie du courriel reçu. Les preuves confirment le nom de la pièce jointe et son ouverture, mais ne donnent ni l'expéditeur ni l'objet exact.</p></div>}
        {tab==="activity"&&<div className="device-activity"><div className="activity-intro">Événements documentés dans les journaux E-005 et E-006</div>{(device.id==="WS-FIN-07"?[["03/11 · 18:39","Ouverture de Facture_Novembre.docm","E-006"],["03/11 · 18:40","Word lance PowerShell","E-006"],["03/11 · 18:42","Alerte de sécurité","E-006"],["03/11 · 18:52","Connexion du compte svc_backup","E-005 / E-006"],["03/11 · 18:53","Droits supplémentaires accordés","E-005 / E-006"],["04/11 · 08:46","Des documents changent de nom","E-006"],["04/11 · 08:48","De nombreux fichiers sont modifiés","E-006"]]:device.facts.map((fact,i)=>[fact.split(": ")[0],fact,"E-005"])).map((event,i)=><div className="device-event" key={i}><span className="event-dot"/><time>{event[0]}</time><b>{event[1]}</b><small>{event[2]}</small></div>)}</div>}
      </section>
    </div>
    <div className="device-source-note"><Shield size={15}/><span>Les trois équipements affichés sont les seuls identifiés dans les preuves actuellement disponibles : un poste utilisateur et deux serveurs de fichiers. Aucun autre PC employé n'est explicitement nommé dans le dossier.</span></div>
  </>;
}

function NotebookPage({ items, onRemove }: { items:string[]; onRemove:(item:string)=>void }) {
  return <><PageHeading eyebrow="OUTILS D'ENQUÊTE / NOTES" title="Carnet d'enquête" desc="Rassemblez les preuves importantes au fil de votre exploration. Le carnet est sauvegardé automatiquement sur cet appareil."/><div className="notebook-layout"><section className="panel notebook-main"><div className="panel-head"><div><span className="section-eyebrow">ÉLÉMENTS CONSERVÉS</span><h2>{items.length} indice{items.length>1?"s":""} ajouté{items.length>1?"s":""}</h2></div><BookOpen size={20}/></div>{items.length===0?<div className="notebook-empty"><BookmarkPlus size={28}/><b>Votre carnet est encore vide</b><p>Ouvrez la salle des preuves et utilisez « Ajouter au carnet d'enquête » pour conserver les pièces utiles.</p></div>:<div className="notebook-items">{items.map(item=><div className="notebook-item" key={item}><span><BookmarkPlus size={16}/></span><b>{item}</b><button onClick={()=>onRemove(item)} aria-label={"Retirer "+item}><X size={15}/></button></div>)}</div>}</section><aside className="panel notebook-side"><span className="section-eyebrow">CONSEIL D'ENQUÊTE</span><h2>Fait ou hypothèse ?</h2><p>Une preuve indique ce qui a été observé. Une hypothèse propose une explication qui doit encore être vérifiée.</p><p>Gardez cette distinction en tête lorsque vous préparerez votre rapport final.</p></aside></div></>;
}

function MissionPage({ mission, activeMission, tasks, completed, unlocked, toggleTask, onSelect, onFinish }: { mission: Mission; activeMission: number; tasks: Record<number, boolean[]>; completed: number[]; unlocked: number; toggleTask: (id: number, i: number) => void; onSelect: (id: number) => void; onFinish: (id: number) => void }) {
  const Icon = mission.icon; const done = completed.includes(mission.id); const count = (tasks[mission.id] || []).filter(Boolean).length; const [challengePassed,setChallengePassed] = useState(false);
  useEffect(()=>{setChallengePassed(false);},[mission.id]);
  return <><PageHeading eyebrow="PARCOURS D'INVESTIGATION" title="Centre des missions" desc="Suivez les étapes d’analyse et consignez vos constatations au fil de l’enquête."/><div className="mission-layout"><div className="panel mission-list-panel"><div className="panel-title">LES 5 ÉTAPES <span>{completed.length}/5</span></div>{missions.map(m => { const locked = m.id > unlocked; const MIcon = m.icon; return <button key={m.id} disabled={locked} onClick={() => onSelect(m.id)} className={`mission-select ${activeMission === m.id ? "selected" : ""} ${locked ? "locked" : ""}`}><span className="mission-index">{completed.includes(m.id) ? <Check size={15}/> : locked ? <LockKeyhole size={14}/> : String(m.id).padStart(2,"0")}</span><span className="mission-select-copy"><b>{m.title}</b><small>{m.subtitle}</small></span><MIcon size={17}/></button>; })}</div><section className="panel mission-detail"><div className="mission-detail-top"><span className="tile-icon large"><Icon size={22}/></span><span className={done ? "tile-status complete" : "tile-status"}>{done ? "MISSION VALIDÉE" : `MISSION ${String(mission.id).padStart(2,"0")}`}</span></div><h2>{mission.title}</h2><p>{mission.detail}</p><div className="task-heading"><b>OBJECTIFS À ACCOMPLIR</b><span>{count}/{mission.tasks.length}</span></div><div className="task-progress"><span style={{width: count / mission.tasks.length * 100 + "%"}}/></div><div className="task-list">{mission.tasks.map((task, i) => <label key={task} className={`task-row ${tasks[mission.id][i] ? "checked" : ""}`}><input type="checkbox" checked={tasks[mission.id][i]} onChange={() => toggleTask(mission.id, i)}/><span className="custom-check">{tasks[mission.id][i] && <Check size={13}/>}</span><span>{task}</span></label>)}</div><ChallengePanel key={mission.id} missionId={mission.id} onCorrect={value=>setChallengePassed(value)}/><div className="mission-bottom"><span><Clock3 size={14}/> Exploration libre · mini-défi requis</span><button className="primary-button small" disabled={done || count !== mission.tasks.length || !challengePassed} onClick={() => onFinish(mission.id)}>{done ? "MISSION VALIDÉE" : "VALIDER LES OBJECTIFS"} <ArrowRight size={15}/></button></div></section></div></>;
}
function MailPage() {
  const [selected, setSelected] = useState(0);
  const emails = [{from:"Sophie Martin",role:"Responsable informatique · HexaTech",subject:"URGENT — Incident de sécurité majeur",time:"04 nov. 2023 · 09:14",body:"Bonjour,\n\nNous faisons face à un incident de sécurité majeur depuis ce matin. Plusieurs collaborateurs ne peuvent plus accéder à leurs fichiers et certains serveurs semblent indisponibles. Un message de rançon mentionnant LockBit est apparu sur plusieurs postes.\n\nHier soir déjà, un collaborateur nous avait signalé une activité inhabituelle sur son ordinateur. Nous ne savons pas encore si les deux événements sont liés.\n\nVous trouverez en pièces jointes notre premier rapport d'incident ainsi que les notes de l'équipe informatique. Nous avons besoin de votre aide pour comprendre ce qui s'est passé.\n\nCordialement,\nSophie Martin",attachment:["rapport_incident.txt","notes_equipe_it.txt"]},{from:"Direction de la cellule Cyber",role:"Coordination des opérations",subject:"Consignes — Ouverture de l'affaire LK-23-1104",time:"04 nov. 2023 · 09:32",body:"Agents,\n\nVotre équipe est affectée à l'affaire HexaTech Industries. Votre objectif est de documenter les faits et de distinguer les éléments vérifiés des hypothèses.\n\nSuivez les cinq étapes du parcours : examiner l'incident, reconstituer l'intrusion, étudier l'infrastructure, croiser les indices et rédiger le rapport final.\n\nConservez chaque élément utile dans la salle des preuves. Une revendication affichée dans un message ne suffit pas à établir l'identité d'un acteur.\n\nBonne enquête." ,attachment:["ordre_mission.pdf"]}];
  return <><PageHeading eyebrow="OUTILS D'ENQUÊTE / COMMUNICATION" title="Messagerie sécurisée" desc="Les communications reçues par votre cellule sont regroupées ici."/><div className="mail-layout panel"><div className="mail-list"><div className="mail-list-head"><b>BOÎTE DE RÉCEPTION</b><span>2 messages</span></div>{emails.map((e,i) => <button key={e.subject} onClick={() => setSelected(i)} className={`mail-item ${selected===i?"selected":""}`}><span className="mail-unread"/><b>{e.from}</b><strong>{e.subject}</strong><small>{e.time}</small></button>)}</div><article className="mail-reading"><div className="mail-toolbar"><span><Inbox size={15}/> MESSAGE ORIGINAL</span><span>CONFIDENTIEL</span></div><div className="mail-subject">{emails[selected].subject}</div><div className="mail-sender"><div className="sender-avatar">{emails[selected].from.split(" ").map(s=>s[0]).join("")}</div><div><b>{emails[selected].from}</b><small>{emails[selected].role}</small></div><time>{emails[selected].time}</time></div><div className="mail-body">{emails[selected].body.split("\n").map((line,i)=><p key={i}>{line || " "}</p>)}</div><div className="attachments"><b>PIÈCES JOINTES</b>{emails[selected].attachment.map(a=><div className="attachment" key={a}><FileText size={16}/><span>{a}</span><small>DOCUMENT</small></div>)}</div>{selected===0 && <div className="audio-box"><div className="audio-icon"><AudioLines size={18}/></div><div><b>Message vocal de Sophie Martin</b><small>Enregistrement joint au signalement</small></div><audio controls preload="none" src="/audio/Sophie_Martin.mp3">Votre navigateur ne prend pas en charge l'audio.</audio></div>}</article></div></>;
}
function EvidencePage({ search, setSearch, onCollect, notebook }: { search: string; setSearch: (s:string)=>void; onCollect: (id:string,title:string)=>void; notebook: string[] }) {
  const files: {id:string;name:string;type:string;desc:string;date:string;mission:number[];path?:string;kind?:string;content?:string}[] = [
    {id:"E-001",name:"Courriel de Sophie Martin",type:"Message",desc:"Le premier appel à l'aide : des employés ne peuvent plus ouvrir leurs documents.",date:"04 nov. 2023 · 09:14",mission:[1],kind:"message",content:"Bonjour,\n\nDepuis ce matin, plusieurs collègues m'indiquent qu'ils ne peuvent plus ouvrir leurs documents. Deux dossiers partagés ne répondent plus et un message demandant de l'argent est apparu sur certains ordinateurs. Il affiche le nom LockBit.\n\nHier soir, Hugo, du service comptabilité, m'avait déjà parlé d'un problème après avoir ouvert une pièce jointe appelée « Facture_Novembre.docm ». Une fenêtre inhabituelle s'était affichée sur son écran.\n\nJe ne sais pas si ces événements sont liés. Pouvez-vous nous aider à comprendre ce qui s'est passé ?\n\nMerci,\nSophie Martin\nResponsable informatique — HexaTech Industries"},
    {id:"E-002",name:"rapport_incident.txt",type:"Rapport",desc:"Le résumé de Sophie : les problèmes observés, les premiers horaires et les questions sans réponse.",date:"04 nov. 2023 · 09:14",mission:[1,5],path:"/evidence/E-002_rapport_incident.txt"},
    {id:"E-003",name:"notes_equipe_it.txt",type:"Note de l'équipe",desc:"Les premières vérifications des informaticiens et les questions qu'ils vous confient.",date:"04 nov. 2023 · 09:05",mission:[1,2],path:"/evidence/E-003_notes_equipe_it.txt"},
    {id:"E-004",name:"Message vocal de Sophie Martin",type:"Audio",desc:"Témoignage joint au signalement initial.",date:"04 nov. 2023 · 09:14",mission:[1],kind:"audio",path:"/audio/Sophie_Martin.mp3"},
    {id:"E-005",name:"historique_des_connexions.csv",type:"Historique des connexions",desc:"Qui s'est connecté, sur quel ordinateur et à quel moment ? Les explications sont indiquées dans la dernière colonne.",date:"03–04 nov. 2023",mission:[2],path:"/evidence/E-005_journal_authentification.csv"},
    {id:"E-006",name:"activité_ordinateur_comptabilite.csv",type:"Historique de l'ordinateur",desc:"Ce que l'ordinateur a enregistré après l'ouverture de la pièce jointe, expliqué ligne par ligne.",date:"03–04 nov. 2023",mission:[2],path:"/evidence/E-006_journal_poste_WS-FIN-07.csv"},
    {id:"E-007",name:"communications_de_l_ordinateur.csv",type:"Historique des communications",desc:"Les échanges de l'ordinateur avec les autres machines de l'entreprise et avec l'extérieur.",date:"03–04 nov. 2023",mission:[3],path:"/evidence/E-007_traces_reseau.csv"},
    {id:"E-008",name:"message_affiche_sur_ordinateur.txt",type:"Message découvert",desc:"Le texte affiché sur l'écran de l'ordinateur de comptabilité et ce qu'il permet — ou non — de conclure.",date:"04 nov. 2023 · 09:06",mission:[4],path:"/evidence/E-008_note_rancon.txt"},
    {id:"E-009",name:"fiche_comprendre_lockbit.txt",type:"Fiche explicative",desc:"Une courte fiche pour comprendre le rançongiciel et ne pas confondre un nom affiché avec une preuve.",date:"04 nov. 2023",mission:[4,5],path:"/evidence/E-009_fiche_renseignement.txt"}
  ];
  const folders = [
    {id:1,title:"Prise de connaissance",subtitle:"Signalement et premiers éléments",color:"blue"},
    {id:2,title:"Reconstitution de l'intrusion",subtitle:"Journaux et activité du poste",color:"violet"},
    {id:3,title:"Infrastructure réseau",subtitle:"Connexions et indicateurs",color:"teal"},
    {id:4,title:"Analyse et attribution",subtitle:"Note de rançon et renseignement",color:"amber"},
    {id:5,title:"Rapport de synthèse",subtitle:"Éléments utiles aux conclusions",color:"slate"}
  ];
  const [activeFolder,setActiveFolder] = useState(1);
  const [selectedId,setSelectedId] = useState("E-001");
  const [preview,setPreview] = useState("");
  const [loading,setLoading] = useState(false);
  const [loadError,setLoadError] = useState("");
  const visible = files.filter(file=>file.mission.includes(activeFolder) && (file.name+" "+file.id+" "+file.type+" "+file.desc).toLowerCase().includes(search.toLowerCase()));
  const selected = files.find(file=>file.id===selectedId) || visible[0];
  useEffect(()=>{
    let cancelled=false;
    setPreview(""); setLoadError("");
    if(!selected || !selected.path || selected.kind==="audio"){setLoading(false);return;}
    setLoading(true);
    fetch(selected.path).then(response=>{if(!response.ok)throw new Error("Fichier indisponible");return response.text();})
      .then(content=>{if(!cancelled)setPreview(content);})
      .catch(()=>{if(!cancelled)setLoadError("Impossible de charger cette pièce. Vérifiez que les fichiers sont présents dans public/evidence.");})
      .finally(()=>{if(!cancelled)setLoading(false);});
    return ()=>{cancelled=true;};
  },[selectedId]);
  const csv = selected?.name.endsWith(".csv") || false;
  const rows = csv && preview ? preview.trim().split(/\r?\n/).map(line=>line.split(",")) : [];
  return <><PageHeading eyebrow="OUTILS D'ENQUÊTE / COLLECTE" title="Explorateur des preuves" desc="Ouvrez les dossiers de chaque mission, consultez les pièces et confrontez les éléments directement dans votre espace de travail."/>
    <div className="evidence-explorer">
      <aside className="evidence-folders">
        <div className="explorer-sidebar-title"><FolderOpen size={17}/> DOSSIERS DE L'ENQUÊTE</div>
        <div className="explorer-search"><Search size={15}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Rechercher un fichier..."/></div>
        {folders.map(folder=>{
          const count=files.filter(file=>file.mission.includes(folder.id)).length;
          return <button key={folder.id} className={activeFolder===folder.id?"folder-button active":"folder-button"} onClick={()=>{setActiveFolder(folder.id);const first=files.find(file=>file.mission.includes(folder.id));if(first)setSelectedId(first.id);}}>
            <FolderOpen size={19}/><span><b>Mission {folder.id}</b><small>{folder.title}</small></span><em>{count}</em>
          </button>;
        })}
        <div className="folder-total"><HardDrive size={15}/> 9 pièces au total</div>
      </aside>
      <section className="evidence-file-list">
        <div className="file-list-heading"><div><span className="section-eyebrow">DOSSIER SÉLECTIONNÉ</span><h2>Mission {activeFolder}</h2><p>{folders[activeFolder-1].subtitle}</p></div><span>{visible.length} fichier{visible.length>1?"s":""}</span></div>
        <div className="file-list-items">
          {visible.map(file=><button key={file.id} className={selectedId===file.id?"evidence-file active":"evidence-file"} onClick={()=>setSelectedId(file.id)}>
            <span className="file-type-icon">{file.kind==="audio"?<AudioLines size={19}/>:file.name.endsWith(".csv")?<Activity size={19}/>:<FileText size={19}/>}</span>
            <span className="file-main"><b>{file.name}</b><small>{file.id} · {file.type}</small></span>
            <ChevronRight size={16}/>
          </button>)}
          {!visible.length && <div className="file-empty">Aucun fichier ne correspond à cette recherche dans ce dossier.</div>}
        </div>
      </section>
      <section className="evidence-preview">
        {selected ? <><div className="preview-toolbar"><div><span className="section-eyebrow">APERÇU DE LA PIÈCE</span><h2>{selected.name}</h2></div><span className="preview-id">{selected.id}</span></div>
          <p className="preview-description">{selected.desc}</p>
          <div className="preview-meta"><span>{selected.type}</span><span>{selected.date}</span><span>Mission {selected.mission.join(" / ")}</span></div><button className="collect-evidence" onClick={() => onCollect(selected.id, selected.name)}>{notebook.some(item => item.startsWith(selected.id + " —")) ? <Check size={15}/> : <BookmarkPlus size={15}/>} {notebook.some(item => item.startsWith(selected.id + " —")) ? "Ajouté au carnet" : "Ajouter au carnet d’enquête"}</button>
          <div className="preview-content">
            {selected.kind==="audio" ? <div className="audio-preview"><AudioLines size={30}/><b>Enregistrement de Sophie Martin</b><p>Écoutez le témoignage associé au signalement initial.</p><audio controls preload="none" src={selected.path}/><div className="audio-transcript"><b>À propos de cette pièce</b><p>Écoutez le message et notez les informations que Sophie donne sur le premier ordinateur touché et sur les problèmes rencontrés le lendemain.</p><small>Le fichier audio original est conservé. Aucun texte de transcription n'est fourni pour le moment.</small></div></div>
            : selected.kind==="message" ? <pre className="document-preview">{selected.content}</pre>
            : loading ? <div className="preview-loading">Chargement de la pièce…</div>
            : loadError ? <div className="preview-error">{loadError}</div>
            : csv ? <div className="csv-preview"><div className="csv-label"><Activity size={15}/> TABLEAU DE DONNÉES · {Math.max(0,rows.length-1)} LIGNES</div><div className="csv-table-wrap"><table><thead><tr>{(rows[0]||[]).map((cell,i)=><th key={i}>{cell}</th>)}</tr></thead><tbody>{rows.slice(1).map((row,i)=><tr key={i}>{row.map((cell,j)=><td key={j}>{cell}</td>)}</tr>)}</tbody></table></div></div>
            : <pre className="document-preview">{preview || "Aucun contenu disponible."}</pre>}
          </div>
          {selected.path && selected.kind!=="audio" && <a className="download-evidence" href={selected.path} download><ArrowDownRight size={15}/> Télécharger la pièce originale</a>}
        </> : <div className="file-empty">Sélectionnez un fichier pour afficher son contenu.</div>}
      </section>
    </div>
    <div className="evidence-footnote"><Shield size={15}/><span>Tous les noms, comptes, domaines et événements techniques de ce dossier sont fictifs. Les adresses IP utilisées appartiennent à des plages réservées à la documentation.</span></div>
  </>;
}

function TimelinePage() {
 const events=[["03 NOV. · SOIR","Signalement d'une activité inhabituelle","Un employé remarque un comportement inhabituel sur son ordinateur."],["04 NOV. · 08:45","Premiers problèmes d'accès","Plusieurs collaborateurs ne peuvent plus accéder à leurs fichiers."],["04 NOV. · MATIN","Message de rançon découvert","Des postes affichent un message mentionnant LockBit et une demande de rançon."],["04 NOV. · 09:14","Signalement transmis","Sophie Martin contacte la cellule d'investigation."],["04 NOV. · 09:32","Ouverture de l'affaire","Votre équipe reçoit ses consignes et commence l'analyse."]];
 return <><PageHeading eyebrow="OUTILS D'ENQUÊTE / RECONSTITUTION" title="Chronologie de l'incident" desc="Une première chronologie basée sur le signalement initial. Les horaires restent à confirmer par les preuves techniques."/><div className="panel timeline-panel"><div className="timeline-note"><AlertTriangle size={16}/> Les heures de découverte ne correspondent pas nécessairement au début réel de l'intrusion.</div><div className="timeline">{events.map((e,i)=><div className="timeline-event" key={e[0]}><div className="timeline-marker">{i+1}</div><div className="timeline-time">{e[0]}</div><div className="timeline-copy"><b>{e[1]}</b><p>{e[2]}</p></div><span className="timeline-tag">{i===0?"À CONFIRMER":"SIGNALÉ"}</span></div>)}</div></div></>;
}
function OsintPage() {
 const [query,setQuery]=useState("185.220.101.42"); const [searched,setSearched]=useState(false);
 return <><PageHeading eyebrow="OUTILS D'ENQUÊTE / RENSEIGNEMENT" title="Explorateur OSINT" desc="Interface de recherche simulée. Les résultats sont fictifs et conçus pour les exercices du jeu."/><div className="panel osint-panel"><div className="osint-search"><div className="search-box"><Search size={16}/><input value={query} onChange={e=>{setQuery(e.target.value);setSearched(false);}} placeholder="Adresse IP ou domaine"/></div><button className="primary-button small" onClick={()=>setSearched(true)}>RECHERCHER <ArrowRight size={15}/></button></div>{searched && <div className="osint-result"><div className="result-head"><Globe2 size={18}/><b>Résultat de démonstration</b><span>BASE LOCALE</span></div><h2>{query}</h2><p>Cette interface est un prototype pédagogique. Les données de renseignement réelles seront ajoutées dans une prochaine étape, avec des sources clairement identifiées.</p><div className="result-grid"><div><span>TYPE</span><b>Indicateur à examiner</b></div><div><span>GÉOLOCALISATION</span><b>Non vérifiée</b></div><div><span>RÉPUTATION</span><b>En attente d'analyse</b></div></div></div>}<div className="osint-empty"><MapPinned size={26}/><b>Votre espace de renseignement</b><p>Recherchez un indicateur fourni dans les preuves de l'affaire. N'attribuez jamais une identité à partir d'une adresse IP seule.</p></div></div></>;
}
function TerminalPage({ value,setValue,lines,setLines }: { value:string; setValue:(s:string)=>void; lines:string[]; setLines:(v:string[])=>void }) {
 const run=()=>{const cmd=value.trim().toLowerCase(); if(!cmd)return; const responses:Record<string,string[]>={help:["Commandes disponibles : help, whoami, case, evidence, logs, clear"],whoami:["agent-trainee — cellule d'investigation CHRONOS"],case:["Affaire : LK-23-1104","Organisation : HexaTech Industries","Statut : investigation en cours"],evidence:["E-001  Courriel de Sophie Martin","E-002  rapport_incident.txt","E-003  notes_equipe_it.txt","E-004  Message vocal"],logs:["E-005 : journal d'authentification Active Directory — 10 événements.","E-006 : journal du poste WS-FIN-07 — pièce jointe, processus et activité fichiers.","E-007 : traces réseau — connexions externes et accès SMB.","Données fictives locales : confrontez les pièces E-005 à E-007 pour établir une chronologie."],clear:[]}; setLines(cmd==="clear"?[]:[...lines,"> "+value,...(responses[cmd]||["Commande inconnue. Tapez « help » pour la liste des commandes."])]);setValue("");};
 return <><PageHeading eyebrow="OUTILS D'ENQUÊTE / ENVIRONNEMENT SIMULÉ" title="Terminal forensique" desc="Un terminal pédagogique isolé. Les commandes disponibles servent uniquement à explorer les données du scénario."/><div className="terminal-window"><div className="terminal-bar"><div><i/><i/><i/></div><span><Terminal size={13}/> chronos@forensic-lab: ~</span><span>SIMULATION</span></div><div className="terminal-output">{lines.map((line,i)=><div key={i} className={line.startsWith(">")?"terminal-command":""}>{line}</div>)}<div className="terminal-prompt"><span>agent@chronos:~$</span><input value={value} onChange={e=>setValue(e.target.value)} onKeyDown={e=>e.key==="Enter"&&run()} placeholder="saisir une commande..." autoComplete="off"/><button onClick={run}><ArrowRight size={15}/></button></div></div></div><div className="terminal-hint"><Command size={15}/> Essayez <button onClick={()=>setValue("help")}>help</button>, <button onClick={()=>setValue("case")}>case</button> ou <button onClick={()=>setValue("evidence")}>evidence</button>.</div></>;
}
function ReportPage({ report,setReport,completed }: { report:string; setReport:(s:string)=>void; completed:number[] }) {
 const ready=completed.length===5;
 return <><PageHeading eyebrow="CLÔTURE / SYNTHÈSE" title="Rapport d'investigation" desc="Rédigez vos conclusions à partir des éléments collectés pendant l'enquête." action={<span className={ready?"live-pill":"locked-pill"}>{ready?"DOSSIER COMPLET":"DOSSIER EN COURS"}</span>}/><div className="report-layout"><section className="panel report-editor"><div className="panel-head"><div><span className="section-eyebrow">DOCUMENT DE SYNTHÈSE</span><h2>Rapport final — LK-23-1104</h2></div><FileText size={20}/></div><div className="report-meta"><span>HEXATECH INDUSTRIES</span><span>CONFIDENTIEL · USAGE PÉDAGOGIQUE</span></div><label className="report-label" htmlFor="report">CONCLUSIONS DE L'ÉQUIPE</label><textarea id="report" value={report} onChange={e=>setReport(e.target.value)} placeholder="1. Résumé de l'incident&#10;Que s'est-il passé ?&#10;&#10;2. Vecteur d'introduction&#10;Quels éléments permettent de comprendre le point d'entrée ?&#10;&#10;3. Indices et attribution&#10;Quels faits soutiennent ou fragilisent la piste LockBit ?&#10;&#10;4. Conclusion et recommandations..."/><div className="report-footer"><span>{report.trim().split(/\s+/).filter(Boolean).length} mots · Sauvegarde automatique</span><button className="secondary-button" onClick={()=>window.print()}>Imprimer / PDF <ArrowDownRight size={14}/></button></div></section><aside className="panel report-checklist"><h3>ÉTAT DE L'ENQUÊTE</h3>{missions.map(m=><div className="report-step" key={m.id}><span className={completed.includes(m.id)?"mission-check done":"mission-check"}>{completed.includes(m.id)?<Check size={12}/>:m.id}</span><span>{m.title}</span></div>)}<div className="report-tip"><Shield size={16}/><p>{ready?"Toutes les missions sont validées. Relisez vos conclusions avant de clôturer le dossier.":"Validez les cinq missions pour compléter le dossier d'investigation."}</p></div></aside></div></>;
}
export default App;