"use client";

import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from "react";

type Entry = {
  id: string;
  date: string;
  text: string;
  createdAt: string;
};

type IconName = "sun" | "book" | "chart" | "download" | "upload" | "arrow-left" | "arrow-right" | "sparkle" | "leaf" | "close";

const STORAGE_KEY = "i-am-grateful.entries.v1";
const PROMPTS = [
  "What small moment made today feel a little brighter?",
  "Who brought a little kindness into your day?",
  "What is something your body helped you do today?",
  "What ordinary comfort are you glad to have?",
  "What did you learn about yourself today?",
  "When did you feel most at peace today?",
  "What is something you might have taken for granted yesterday?",
];
const REFLECTIONS = [
  "There is always something to notice, even on an ordinary day.",
  "Let the small good things be enough for this moment.",
  "A grateful heart makes room for a gentler kind of attention.",
  "You do not have to have it all figured out to find one good thing.",
  "Pause here. Notice what is already holding you.",
  "The everyday moments are often the ones that stay with us.",
  "A little appreciation can change the shape of a whole day.",
];

function Icon({ name, size = 18 }: { name: IconName; size?: number }) {
  const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true as const };
  const paths: Record<IconName, React.ReactNode> = {
    sun: <><circle cx="12" cy="12" r="3.5" /><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" /></>,
    book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22z" /><path d="M4 5.5v14A2.5 2.5 0 0 1 6.5 17H20M8 7h8m-8 4h7" /></>,
    chart: <><path d="M4 19V5m0 14h17" /><path d="m7 15 4-4 3 2 6-7" /><path d="M16 6h4v4" /></>,
    download: <><path d="M12 3v12m-5-5 5 5 5-5" /><path d="M5 17v3h14v-3" /></>,
    upload: <><path d="M12 16V4m-5 5 5-5 5 5" /><path d="M5 17v3h14v-3" /></>,
    "arrow-left": <><path d="m15 18-6-6 6-6" /></>,
    "arrow-right": <><path d="m9 18 6-6-6-6" /></>,
    sparkle: <><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" /><path d="m19 15 .9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9L19 15Z" /></>,
    leaf: <><path d="M20 4c-9 0-15 4-15 11a5 5 0 0 0 5 5c7 0 11-6 10-16Z" /><path d="M4 21c3-5 7-8 12-11" /></>,
    close: <><path d="m18 6-12 12M6 6l12 12" /></>,
  };
  return <svg {...common}>{paths[name]}</svg>;
}

function localDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function dateFromKey(key: string) {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export default function Page() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [selectedDate, setSelectedDate] = useState("");
  const [text, setText] = useState("");
  const [view, setView] = useState<"today" | "history" | "reports">("today");
  const [ready, setReady] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setSelectedDate(localDateKey(new Date()));
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setEntries(JSON.parse(saved));
    } catch {
      setEntries([]);
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  }, [entries, ready]);

  const dayEntries = useMemo(
    () => selectedDate ? entries.filter((entry) => entry.date === selectedDate).sort((a, b) => b.createdAt.localeCompare(a.createdAt)) : [],
    [entries, selectedDate]
  );
  const monthEntries = useMemo(
    () => selectedDate ? entries.filter((entry) => entry.date.startsWith(selectedDate.slice(0, 7))) : [],
    [entries, selectedDate]
  );
  const dates = useMemo(() => {
    const map = new Map<string, number>();
    entries.forEach((entry) => map.set(entry.date, (map.get(entry.date) || 0) + 1));
    return map;
  }, [entries]);

  const selected = selectedDate ? dateFromKey(selectedDate) : null;
  const monthStart = selected ? new Date(selected.getFullYear(), selected.getMonth(), 1) : null;
  const calendarDays = selected ? Array.from({ length: new Date(selected.getFullYear(), selected.getMonth() + 1, 0).getDate() }, (_, i) => i + 1) : [];
  const greetingHour = 12;
  const greeting = greetingHour < 12 ? "Good morning" : greetingHour < 17 ? "Good afternoon" : "Good evening";
  const prompt = PROMPTS[0];
  const reflection = REFLECTIONS[0];
  const monthLabel = selected ? selected.toLocaleDateString(undefined, { month: "long", year: "numeric" }) : "";
  const dayLabel = selected ? selected.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" }) : "";
  const monthDates = new Set(monthEntries.map((entry) => entry.date));
  const weekdayCounts = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((label, index) => ({
    label,
    count: monthEntries.filter((entry) => (dateFromKey(entry.date).getDay() + 6) % 7 === index).length,
  }));

  function addEntry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const clean = text.trim();
    if (!clean || !selectedDate) return;
    setEntries((current) => [...current, {
      id: typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
      date: selectedDate,
      text: clean,
      createdAt: new Date().toISOString(),
    }]);
    setText("");
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2600);
  }

  function removeEntry(id: string) {
    setEntries((current) => current.filter((entry) => entry.id !== id));
  }

  function changeDay(amount: number) {
    if (!selected) return;
    const date = new Date(selected);
    date.setDate(date.getDate() + amount);
    setSelectedDate(localDateKey(date));
  }

  function changeMonth(amount: number) {
    if (!selected) return;
    const date = new Date(selected.getFullYear(), selected.getMonth() + amount, 1);
    setSelectedDate(localDateKey(new Date(date.getFullYear(), date.getMonth(), Math.min(selected.getDate(), new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()))));
  }

  function exportData() {
    const blob = new Blob([JSON.stringify(entries, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `i-am-grateful-${selectedDate || "journal"}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  function importData(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = JSON.parse(String(reader.result));
        if (!Array.isArray(imported) || !imported.every((entry) => entry && typeof entry.date === "string" && typeof entry.text === "string")) throw new Error("Invalid backup");
        setEntries(imported);
      } catch {
        alert("This file does not contain a valid gratitude backup.");
      }
    };
    reader.readAsText(file);
    event.target.value = "";
  }

  if (!ready || !selectedDate) {
    return <main className="loading-shell"><span>I Am Grateful</span></main>;
  }

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <button className="brand" onClick={() => setView("today")} aria-label="I Am Grateful home">
          <span className="brand-mark"><Icon name="leaf" size={21} /></span>
          <span className="brand-copy"><strong>I Am Grateful</strong><small>A moment for what matters</small></span>
        </button>
        <div className="side-caption">YOUR SPACE</div>
        <nav aria-label="Main navigation">
          <button className={view === "today" ? "nav-active" : ""} onClick={() => setView("today")}><Icon name="sun" /><span>Today</span>{view === "today" && <i />}</button>
          <button className={view === "history" ? "nav-active" : ""} onClick={() => setView("history")}><Icon name="book" /><span>My entries</span>{view === "history" && <i />}</button>
          <button className={view === "reports" ? "nav-active" : ""} onClick={() => setView("reports")}><Icon name="chart" /><span>Reports</span>{view === "reports" && <i />}</button>
        </nav>
        <div className="sidebar-bottom">
          <div className="side-note"><span className="note-icon"><Icon name="sparkle" size={17} /></span><p>A little gratitude can make an ordinary day feel meaningful.</p></div>
          <button className="utility-button" onClick={exportData}><Icon name="download" size={16} /> Export backup</button>
          <label className="utility-button import-button"><Icon name="upload" size={16} /> Import backup<input type="file" accept="application/json" onChange={importData} /></label>
          <span className="privacy-note"><span /> Your journal stays on this device</span>
        </div>
      </aside>

      <section className="content" key={view}>
        {view === "today" && (
          <>
            <header className="page-header">
              <div><p className="eyebrow">A LITTLE SPACE FOR YOU</p><p className="greeting">{greeting}, take a breath.</p><h1>{dayLabel}</h1></div>
              <div className="day-controls" aria-label="Change journal date">
                <button aria-label="Previous day" onClick={() => changeDay(-1)}><Icon name="arrow-left" /></button>
                <button className="today-button" onClick={() => setSelectedDate(localDateKey(new Date()))}>Today</button>
                <button aria-label="Next day" onClick={() => changeDay(1)}><Icon name="arrow-right" /></button>
              </div>
            </header>

            <div className="reflection-banner"><span className="reflection-icon"><Icon name="sparkle" size={20} /></span><div><span className="reflection-label">A THOUGHT FOR TODAY</span><p>“{reflection}”</p></div></div>

            <div className="editor-card">
              <div className="editor-heading"><span className="editor-icon"><Icon name="leaf" size={21} /></span><div><p className="prompt">What are you grateful for?</p><span className="prompt-hint">There is no right answer. Just begin where you are.</span></div></div>
              <form onSubmit={addEntry}>
                <textarea value={text} onChange={(event) => setText(event.target.value)} placeholder={prompt} maxLength={500} aria-label="Write a gratitude entry" />
                <div className="editor-footer"><span className={text.length > 450 ? "counter counter-near" : "counter"}>{text.length}<span> / 500</span></span><button type="submit" disabled={!text.trim()}><span>Add gratitude</span><span className="button-sparkle"><Icon name="sparkle" size={16} /></span></button></div>
              </form>
            </div>

            <section className="entries-section">
              <div className="section-heading"><div><p className="eyebrow">SAVED WITH APPRECIATION</p><h2>Today&apos;s moments</h2></div><span className="entry-count">{dayEntries.length} {dayEntries.length === 1 ? "entry" : "entries"}</span></div>
              {dayEntries.length === 0 ? <div className="empty-state"><span className="empty-leaf"><Icon name="leaf" size={25} /></span><strong>Your page is waiting.</strong><p>Start with one small thing you are glad was part of today.</p></div> : <div className="entry-list">{dayEntries.map((entry, index) => <article className="entry-card" key={entry.id}><span className="entry-number">{String(dayEntries.length - index).padStart(2, "0")}</span><div className="entry-body"><p>{entry.text}</p><time>{new Date(entry.createdAt).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}</time></div><button className="delete-button" aria-label={`Delete entry: ${entry.text}`} onClick={() => removeEntry(entry.id)}><Icon name="close" size={17} /></button></article>)}</div>}
            </section>
            {savedNotice && <div className="toast" role="status"><span>✓</span> A moment of gratitude saved</div>}
          </>
        )}

        {view === "history" && selected && monthStart && (
          <>
            <header className="page-header"><div><p className="eyebrow">YOUR JOURNEY, DAY BY DAY</p><p className="greeting">Look how far you have come.</p><h1>My entries</h1></div></header>
            <section className="calendar-card">
              <div className="calendar-heading"><div><span className="calendar-kicker">BROWSE YOUR JOURNAL</span><h2>{monthLabel}</h2></div><div className="calendar-controls"><button aria-label="Previous month" onClick={() => changeMonth(-1)}><Icon name="arrow-left" /></button><button aria-label="Next month" onClick={() => changeMonth(1)}><Icon name="arrow-right" /></button></div></div>
              <div className="calendar-grid calendar-weekdays">{["M", "T", "W", "T", "F", "S", "S"].map((day, index) => <span key={`${day}-${index}`}>{day}</span>)}</div>
              <div className="calendar-grid">{Array.from({ length: (monthStart.getDay() + 6) % 7 }, (_, index) => <span className="calendar-blank" key={`blank-${index}`} />)}{calendarDays.map((day) => { const key = localDateKey(new Date(selected.getFullYear(), selected.getMonth(), day)); const count = dates.get(key) || 0; return <button key={key} className={`calendar-day ${selectedDate === key ? "calendar-selected" : ""} ${count ? "has-entry" : ""}`} onClick={() => { setSelectedDate(key); setView("today"); }} aria-label={`${day}${count ? `, ${count} entries` : ""}`}><span>{day}</span>{count > 0 && <i />}</button>; })}</div>
              <div className="calendar-legend"><span><i /> Days with gratitude</span><span>{monthEntries.length} moments this month</span></div>
            </section>
            <section className="history-section"><div className="section-heading"><div><p className="eyebrow">RECENTLY RECORDED</p><h2>Your moments</h2></div></div>
              {entries.length === 0 ? <div className="empty-state"><span className="empty-leaf"><Icon name="book" size={25} /></span><strong>Your story starts with one moment.</strong><p>Each gratitude you write will be kept here.</p></div> : <div className="history-list">{[...dates.keys()].sort((a, b) => b.localeCompare(a)).map((date) => <button className="history-day" key={date} onClick={() => { setSelectedDate(date); setView("today"); }}><span className="history-date"><small>{dateFromKey(date).toLocaleDateString(undefined, { weekday: "short" })}</small><strong>{dateFromKey(date).getDate()}</strong></span><span className="history-details"><strong>{dateFromKey(date).toLocaleDateString(undefined, { month: "long", year: "numeric" })}</strong><small>{dates.get(date)} {dates.get(date) === 1 ? "moment noted" : "moments noted"}</small></span><span className="history-preview">{entries.filter((entry) => entry.date === date).slice(0, 2).map((entry) => entry.text).join(" · ")}</span><Icon name="arrow-right" size={18} /></button>)}</div>}
            </section>
          </>
        )}

        {view === "reports" && (
          <>
            <header className="page-header"><div><p className="eyebrow">GENTLE REFLECTIONS</p><p className="greeting">Notice the good you have gathered.</p><h1>Your report</h1></div></header>
            <section className="report-card"><div className="report-top"><div><span className="calendar-kicker">A MONTH OF NOTICING</span><h2>{monthLabel}</h2></div><div className="calendar-controls"><button aria-label="Previous month" onClick={() => changeMonth(-1)}><Icon name="arrow-left" /></button><button aria-label="Next month" onClick={() => changeMonth(1)}><Icon name="arrow-right" /></button></div></div>
              <div className="report-stats"><div className="stat-card"><span className="stat-icon"><Icon name="sparkle" size={18} /></span><strong>{monthEntries.length}</strong><span>moments of gratitude</span></div><div className="stat-card"><span className="stat-icon"><Icon name="sun" size={18} /></span><strong>{monthDates.size}</strong><span>days you showed up</span></div><div className="stat-card"><span className="stat-icon"><Icon name="leaf" size={18} /></span><strong>{monthDates.size && selected ? Math.round((monthDates.size / new Date(selected.getFullYear(), selected.getMonth() + 1, 0).getDate()) * 100) : 0}%</strong><span>of the month noticed</span></div></div>
              <div className="chart-panel"><div className="chart-title"><div><h3>Your rhythm</h3><p>Gratitude entries by weekday</p></div><span className="chart-total">{monthEntries.length} total</span></div><div className="bar-chart">{weekdayCounts.map(({ label, count }) => <div className="bar-column" key={label}><span className="bar-value">{count || ""}</span><div className="bar-track"><i style={{ height: `${count ? Math.max(10, (count / Math.max(1, ...weekdayCounts.map((day) => day.count))) * 100) : 3}%` }} /></div><span className="bar-label">{label}</span></div>)}</div></div>
            </section>
            <section className="reflection-list"><p className="eyebrow">A FEW MOMENTS TO REMEMBER</p><h2>Your month in moments</h2>{monthEntries.length ? <div className="report-entries">{monthEntries.slice(-5).reverse().map((entry) => <article key={entry.id}><span>{dateFromKey(entry.date).toLocaleDateString(undefined, { month: "short", day: "numeric" })}</span><p>{entry.text}</p></article>)}</div> : <div className="empty-state"><span className="empty-leaf"><Icon name="sparkle" size={25} /></span><strong>Every reflection begins somewhere.</strong><p>Add a gratitude this month to see it take shape here.</p></div>}</section>
          </>
        )}
      </section>
      <style jsx>{`
        :global(*){box-sizing:border-box} :global(body){margin:0;background:#f6f5f0;color:#292d28;font-family:Arial,Helvetica,sans-serif;-webkit-font-smoothing:antialiased} :global(button),:global(textarea),:global(input){font:inherit} :global(button:focus-visible),:global(textarea:focus-visible),:global(label:focus-within){outline:3px solid rgba(198,160,103,.55);outline-offset:3px}
        .loading-shell{min-height:100vh;display:grid;place-items:center;background:#f6f5f0;color:#40574a;font-family:Georgia,serif}.app-shell{min-height:100vh;display:grid;grid-template-columns:264px minmax(0,1fr);background:radial-gradient(ellipse at 82% 4%,rgba(228,222,204,.24),transparent 30%),#f6f5f0}.sidebar{position:sticky;top:0;height:100vh;min-height:620px;padding:31px 20px 22px;background:#233b31;color:#f6f4ec;display:flex;flex-direction:column;border-right:1px solid rgba(255,255,255,.07)}.brand{border:0;background:none;color:inherit;display:flex;align-items:center;gap:12px;padding:0 7px;text-align:left;cursor:pointer}.brand-mark{width:42px;height:42px;display:grid;place-items:center;border:1px solid rgba(225,192,132,.3);border-radius:14px;background:#d7b273;color:#284035;box-shadow:0 5px 16px #132a2070}.brand-copy{display:grid;gap:4px}.brand-copy strong{font-family:Georgia,serif;font-size:19px;font-weight:500;letter-spacing:-.3px}.brand-copy small{color:#b4c0b7;font-size:10px;letter-spacing:.045em}.side-caption{margin:54px 0 13px 13px;color:#91a298;font-size:9px;font-weight:700;letter-spacing:.17em}nav{display:grid;gap:5px}nav button{position:relative;display:flex;align-items:center;gap:13px;width:100%;padding:12px 13px;border:1px solid transparent;border-radius:10px;background:transparent;color:#c4cfc7;text-align:left;font-size:13px;cursor:pointer;transition:background .2s,color .2s,transform .2s}nav button:hover{background:#ffffff0d;color:#fff;transform:translateX(2px)}nav button.nav-active{background:#f4f2e9;color:#2d4136;box-shadow:0 5px 15px #132a2038}nav button i{width:5px;height:5px;margin-left:auto;border-radius:50%;background:#c59f67}.sidebar-bottom{margin-top:auto}.side-note{display:flex;align-items:flex-start;gap:10px;padding:13px 11px;margin:0 0 15px;border:1px solid #ffffff16;border-radius:12px;background:#ffffff08}.note-icon{color:#d8b578;margin-top:1px}.side-note p{margin:0;color:#c7d0c8;font-family:Georgia,serif;font-size:12px;line-height:1.55}.utility-button{display:flex;width:100%;align-items:center;justify-content:center;gap:8px;margin-top:8px;padding:10px;border:1px solid #ffffff2b;border-radius:9px;background:transparent;color:#e5e9e3;font-size:11px;cursor:pointer;transition:background .2s,border .2s}.utility-button:hover{background:#ffffff12;border-color:#cdb07b}.import-button{position:relative}.import-button input{position:absolute;width:1px;height:1px;opacity:0;pointer-events:none}.privacy-note{display:flex;justify-content:center;align-items:center;gap:7px;margin-top:16px;color:#94a69a;font-size:9px}.privacy-note span{width:6px;height:6px;border-radius:50%;background:#9abd9c}
        .content{width:min(1010px,calc(100% - 88px));margin:0 auto;padding:63px 0 86px;animation:arrive .36s ease both}.page-header{display:flex;align-items:flex-end;justify-content:space-between;gap:20px;margin-bottom:26px}.eyebrow{color:#9a8055;letter-spacing:.16em;font-size:9px;margin:0 0 10px;font-weight:700}.greeting{margin:0 0 8px;color:#667368;font-family:Georgia,serif;font-size:17px;font-style:italic}.page-header h1{font-family:Georgia,"Times New Roman",serif;font-size:clamp(35px,4.7vw,55px);line-height:1.06;letter-spacing:-1.6px;margin:0;color:#2c332d;font-weight:400}.day-controls,.calendar-controls{display:flex;align-items:center;gap:7px}.day-controls button,.calendar-controls button{display:grid;place-items:center;min-width:40px;height:40px;border:1px solid #e3e1d8;border-radius:11px;background:#fff;color:#405448;cursor:pointer;transition:transform .18s,background .18s,box-shadow .18s}.day-controls button:hover,.calendar-controls button:hover{transform:translateY(-2px);box-shadow:0 5px 14px #2b3c2b12;background:#faf8f1}.day-controls .today-button{display:block;padding:0 13px;min-width:auto;color:#536456;font-size:11px}.reflection-banner{display:flex;align-items:center;gap:14px;padding:17px 20px;margin-bottom:17px;border:1px solid #e7e2d4;border-radius:13px;background:#efeee5}.reflection-icon,.editor-icon,.stat-icon{display:grid;place-items:center;flex:none;width:38px;height:38px;border-radius:12px;background:#e2d4b8;color:#866d43}.reflection-label,.calendar-kicker{display:block;color:#9a8055;font-size:9px;letter-spacing:.14em;font-weight:700}.reflection-banner p{margin:5px 0 0;color:#4a554c;font-family:Georgia,serif;font-size:15px;font-style:italic;line-height:1.4}.editor-card{padding:27px 30px 20px;border:1px solid #e7e3d9;border-radius:17px;background:#fffefa;box-shadow:0 16px 42px rgba(48,57,46,.055);transition:box-shadow .25s,border-color .25s}.editor-card:focus-within{border-color:#d6c6a6;box-shadow:0 18px 48px rgba(48,57,46,.09)}.editor-heading{display:flex;gap:13px;align-items:center}.editor-icon{width:43px;height:43px;background:#eaf0e9;color:#607b67}.prompt{font-family:Georgia,serif;font-size:22px;letter-spacing:-.3px;margin:0 0 4px;color:#30382f}.prompt-hint{color:#899188;font-size:11px}.editor-card form{margin-top:17px}textarea{display:block;width:100%;min-height:112px;resize:vertical;border:0;border-radius:8px;outline:0;padding:14px 15px;background:#faf9f5;color:#333b34;font-family:Georgia,serif;font-size:17px;line-height:1.6}textarea:focus{box-shadow:inset 0 0 0 1px #ded4bf}textarea::placeholder{color:#a1a39a;font-style:italic}.editor-footer{display:flex;justify-content:space-between;align-items:center;padding-top:14px}.counter{color:#778278;font-size:10px}.counter span{color:#afb1a9}.counter-near{color:#a36d42}.editor-footer button{display:flex;align-items:center;gap:11px;padding:11px 15px;border:0;border-radius:9px;background:#284638;color:#fff;font-size:11px;font-weight:700;cursor:pointer;box-shadow:0 4px 10px #2443341f;transition:transform .18s,background .18s,box-shadow .18s}.editor-footer button:hover:not(:disabled){transform:translateY(-2px);background:#355d49;box-shadow:0 7px 15px #2443342b}.editor-footer button:disabled{background:#e8e7df;color:#a6a99f;box-shadow:none;cursor:default}.button-sparkle{color:#dfc58e}.entries-section,.history-section,.reflection-list{margin-top:40px}.section-heading{display:flex;align-items:flex-end;justify-content:space-between;margin-bottom:14px}.section-heading .eyebrow{margin-bottom:7px}.section-heading h2,.reflection-list h2{margin:0;color:#30382f;font-family:Georgia,serif;font-weight:400;font-size:26px;letter-spacing:-.45px}.entry-count{padding:6px 10px;border:1px solid #e6e3d9;border-radius:20px;background:#fbfaf6;color:#788378;font-size:10px}.entry-list{display:grid;gap:10px}.entry-card{display:grid;grid-template-columns:38px 1fr 30px;align-items:start;gap:12px;padding:17px 18px;border:1px solid #e9e6de;border-radius:12px;background:#fffefa;box-shadow:0 3px 12px #25372806;animation:card-in .28s ease both;transition:transform .2s,box-shadow .2s,border-color .2s}.entry-card:hover{transform:translateY(-2px);border-color:#ddd4c2;box-shadow:0 9px 22px #2537280d}.entry-number{display:grid;place-items:center;width:30px;height:30px;border-radius:9px;background:#f0eee5;color:#9a8055;font-family:Georgia,serif;font-size:12px}.entry-body p{margin:2px 0 8px;color:#343b35;font-family:Georgia,serif;font-size:16px;line-height:1.55;white-space:pre-wrap;overflow-wrap:anywhere}.entry-body time{color:#9a9d94;font-size:9px}.delete-button{display:grid;place-items:center;width:29px;height:29px;border:0;border-radius:8px;background:transparent;color:#a1a49b;cursor:pointer;transition:background .18s,color .18s}.delete-button:hover{background:#f6e9e4;color:#a85c4c}.empty-state{display:flex;min-height:185px;flex-direction:column;align-items:center;justify-content:center;padding:25px;border:1px dashed #dcd9ce;border-radius:14px;background:#fbfaf6;text-align:center}.empty-leaf{display:grid;place-items:center;width:44px;height:44px;margin-bottom:12px;border-radius:50%;background:#edf0e8;color:#718470}.empty-state strong{color:#445148;font-family:Georgia,serif;font-weight:400;font-size:16px}.empty-state p{margin:7px 0 0;color:#8b9188;font-size:11px}.toast{position:fixed;right:28px;bottom:25px;z-index:5;display:flex;align-items:center;gap:10px;padding:13px 17px;border:1px solid #dfe5dc;border-radius:12px;background:#fffefa;color:#45574a;box-shadow:0 12px 34px #233b3126;font-size:12px;animation:toast-in .28s ease both}.toast span{display:grid;place-items:center;width:21px;height:21px;border-radius:50%;background:#e6eee5;color:#557254}
        .calendar-card,.report-card{padding:25px 27px;border:1px solid #e7e3d9;border-radius:16px;background:#fffefa;box-shadow:0 10px 30px #303d2d08}.calendar-heading,.report-top{display:flex;align-items:center;justify-content:space-between;margin-bottom:20px}.calendar-heading h2,.report-top h2{margin:6px 0 0;color:#30382f;font-family:Georgia,serif;font-size:24px;font-weight:400}.calendar-grid{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:5px}.calendar-weekdays{margin-bottom:7px}.calendar-weekdays span{padding:6px;text-align:center;color:#979a90;font-size:9px;font-weight:700}.calendar-day,.calendar-blank{position:relative;display:grid;place-items:center;min-height:47px;border:1px solid transparent;border-radius:10px;background:transparent;color:#525c53;font-size:12px}.calendar-day{cursor:pointer;transition:background .18s,border .18s,transform .18s}.calendar-day:hover{border-color:#e8e3d6;background:#f7f5ee;transform:translateY(-1px)}.calendar-day.has-entry{background:#eef1e9;color:#36513e}.calendar-day.calendar-selected{border-color:#c7ae7d;background:#eee8da;color:#34473a;font-weight:700}.calendar-day i,.calendar-legend i{position:absolute;bottom:5px;width:4px;height:4px;border-radius:50%;background:#bd9760}.calendar-legend{display:flex;justify-content:space-between;align-items:center;margin-top:16px;padding-top:14px;border-top:1px solid #eeece5;color:#81877d;font-size:10px}.calendar-legend span:first-child{display:flex;align-items:center;gap:7px}.calendar-legend i{position:static}.history-section{margin-top:37px}.history-list{display:grid;gap:8px}.history-day{display:grid;grid-template-columns:47px 150px 1fr 20px;align-items:center;gap:14px;width:100%;padding:12px 15px;border:1px solid #e9e6de;border-radius:11px;background:#fffefa;color:#424b43;text-align:left;cursor:pointer;transition:transform .18s,box-shadow .18s}.history-day:hover{transform:translateY(-2px);box-shadow:0 8px 20px #2537280d}.history-date{display:grid;place-items:center;width:42px;height:45px;border-radius:9px;background:#f0eee5}.history-date small{color:#9b8054;font-size:8px;text-transform:uppercase}.history-date strong{font-family:Georgia,serif;font-size:17px;font-weight:400}.history-details{display:grid;gap:4px}.history-details strong{font-family:Georgia,serif;font-size:13px;font-weight:400}.history-details small{color:#8e9389;font-size:9px}.history-preview{overflow:hidden;color:#788078;font-family:Georgia,serif;font-size:12px;text-overflow:ellipsis;white-space:nowrap}.history-day :global(svg){color:#9da398}.report-card{padding:27px}.report-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:11px;margin:23px 0}.stat-card{display:grid;justify-items:start;gap:7px;padding:17px;border:1px solid #ebe8df;border-radius:12px;background:#faf9f4}.stat-icon{width:30px;height:30px;border-radius:9px;background:#edf0e8;color:#687d68}.stat-card strong{color:#304337;font-family:Georgia,serif;font-size:32px;font-weight:400;line-height:1}.stat-card>span:last-child{color:#848b81;font-size:10px}.chart-panel{padding:20px 20px 15px;border:1px solid #ebe8df;border-radius:12px;background:#fff}.chart-title{display:flex;align-items:flex-start;justify-content:space-between}.chart-title h3{margin:0;color:#3b463c;font-family:Georgia,serif;font-weight:400;font-size:17px}.chart-title p{margin:5px 0 0;color:#92968d;font-size:10px}.chart-total{color:#8c8f86;font-size:10px}.bar-chart{display:grid;grid-template-columns:repeat(7,1fr);gap:12px;height:145px;margin-top:15px}.bar-column{display:grid;grid-template-rows:15px 1fr 16px;justify-items:center;gap:5px}.bar-value,.bar-label{color:#8f948b;font-size:9px}.bar-track{display:flex;align-items:flex-end;justify-content:center;width:100%;height:100%;max-width:28px;border-radius:6px;background:#f3f2ed}.bar-track i{display:block;width:100%;min-height:3px;border-radius:6px;background:#91a28e;transition:height .3s ease}.bar-column:nth-child(3n+2) .bar-track i{background:#c6a873}.reflection-list{margin-top:38px}.reflection-list>.eyebrow{margin-bottom:8px}.reflection-list h2{margin-bottom:15px}.report-entries{display:grid;gap:8px}.report-entries article{display:grid;grid-template-columns:70px 1fr;gap:14px;padding:15px 17px;border:1px solid #e9e6de;border-radius:10px;background:#fffefa}.report-entries article>span{color:#9a8055;font-size:10px}.report-entries p{margin:0;color:#465047;font-family:Georgia,serif;font-size:14px;line-height:1.5}.report-card+.reflection-list .empty-state{margin-top:14px}
        @keyframes arrive{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:translateY(0)}}@keyframes card-in{from{opacity:0;transform:translateY(7px)}to{opacity:1;transform:translateY(0)}}@keyframes toast-in{from{opacity:0;transform:translateY(9px)}to{opacity:1;transform:translateY(0)}}
        @media(max-width:900px){.app-shell{grid-template-columns:220px minmax(0,1fr)}.sidebar{padding-inline:15px}.content{width:calc(100% - 54px);padding-top:48px}.brand-copy strong{font-size:17px}.history-day{grid-template-columns:47px 130px 1fr 20px}}
        @media(max-width:650px){.app-shell{display:block}.sidebar{position:sticky;z-index:4;top:0;height:auto;min-height:0;padding:11px 14px;display:grid;grid-template-columns:1fr auto;align-items:center;box-shadow:0 5px 18px #192f2315}.brand{gap:9px;padding:0}.brand-mark{width:36px;height:36px;border-radius:11px}.brand-copy strong{font-size:16px}.brand-copy small{font-size:9px}.side-caption,.sidebar-bottom{display:none}nav{display:flex;gap:2px;margin:0}nav button{width:auto;gap:6px;padding:9px 8px;font-size:10px}nav button :global(svg){width:15px;height:15px}nav button i{position:absolute;right:5px;top:5px}.content{width:calc(100% - 32px);padding:33px 0 54px}.page-header{align-items:flex-start;flex-direction:column;gap:15px;margin-bottom:20px}.page-header h1{font-size:39px}.greeting{font-size:15px}.day-controls{align-self:flex-end;margin-top:-3px}.day-controls button{height:36px;min-width:36px}.reflection-banner{padding:14px;gap:10px}.reflection-icon{width:34px;height:34px}.reflection-banner p{font-size:13px}.editor-card{padding:19px 17px 16px}.prompt{font-size:19px}.prompt-hint{font-size:10px}.editor-icon{width:37px;height:37px}.editor-card form{margin-top:14px}textarea{min-height:105px;padding:12px;font-size:16px}.entries-section,.history-section,.reflection-list{margin-top:32px}.section-heading h2,.reflection-list h2{font-size:23px}.entry-card{grid-template-columns:31px 1fr 27px;gap:9px;padding:13px}.entry-number{width:28px;height:28px}.entry-body p{font-size:15px}.calendar-card,.report-card{padding:18px 15px}.calendar-day,.calendar-blank{min-height:41px}.calendar-grid{gap:3px}.calendar-legend{font-size:9px}.history-day{grid-template-columns:42px 1fr 20px;gap:10px;padding:10px}.history-preview{display:none}.history-date{width:39px;height:42px}.report-stats{grid-template-columns:1fr;gap:8px;margin:17px 0}.stat-card{grid-template-columns:30px 1fr;align-items:center;column-gap:11px;padding:12px}.stat-icon{grid-row:span 2}.stat-card strong{font-size:25px}.stat-card>span:last-child{font-size:9px}.chart-panel{padding:15px 10px}.bar-chart{gap:5px;height:125px}.report-entries article{grid-template-columns:55px 1fr;gap:9px;padding:13px}.toast{right:12px;bottom:14px;left:12px;justify-content:center}}
        @media(prefers-reduced-motion:reduce){:global(*),:global(*::before),:global(*::after){scroll-behavior:auto!important;animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}}
      `}</style>
    </main>
  );
}
