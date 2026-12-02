"use client";

import { useEffect, useMemo, useState } from "react";

type Entry = {
  id: string;
  date: string;
  text: string;
  createdAt: string;
};

const STORAGE_KEY = "i-am-grateful.entries.v1";

function localDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function dateFromKey(key: string) {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function monthKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

export default function Page() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [selectedDate, setSelectedDate] = useState(localDateKey());
  const [text, setText] = useState("");
  const [view, setView] = useState<"today" | "history" | "reports">("today");
  const [ready, setReady] = useState(false);

  useEffect(() => {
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
    () => entries.filter((entry) => entry.date === selectedDate).sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [entries, selectedDate]
  );

  const monthEntries = useMemo(() => {
    const prefix = selectedDate.slice(0, 7);
    return entries.filter((entry) => entry.date.startsWith(prefix));
  }, [entries, selectedDate]);

  const dates = useMemo(() => {
    const map = new Map<string, number>();
    entries.forEach((entry) => map.set(entry.date, (map.get(entry.date) || 0) + 1));
    return map;
  }, [entries]);

  const selected = dateFromKey(selectedDate);

  function addEntry(event: React.FormEvent) {
    event.preventDefault();
    const clean = text.trim();
    if (!clean) return;
    setEntries((current) => [
      ...current,
      {
        id: crypto.randomUUID(),
        date: selectedDate,
        text: clean,
        createdAt: new Date().toISOString(),
      },
    ]);
    setText("");
  }

  function removeEntry(id: string) {
    setEntries((current) => current.filter((entry) => entry.id !== id));
  }

  function changeDay(amount: number) {
    const date = dateFromKey(selectedDate);
    date.setDate(date.getDate() + amount);
    setSelectedDate(localDateKey(date));
  }

  function exportData() {
    const blob = new Blob([JSON.stringify(entries, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `i-am-grateful-${localDateKey()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  function importData(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const imported = JSON.parse(String(reader.result));
        if (!Array.isArray(imported)) throw new Error("Invalid backup");
        setEntries(imported);
      } catch {
        alert("This file does not contain a valid gratitude backup.");
      }
    };
    reader.readAsText(file);
    event.target.value = "";
  }

  const monthLabel = selected.toLocaleDateString(undefined, { month: "long", year: "numeric" });
  const dayLabel = selected.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" });

  return (
    <main className="app-shell">
      <aside className="sidebar">
        <button className="brand" onClick={() => setView("today")}>
          <span className="brand-mark">♥</span>
          <span>I am grateful</span>
        </button>
        <nav>
          <button className={view === "today" ? "nav-active" : ""} onClick={() => setView("today")}>Today</button>
          <button className={view === "history" ? "nav-active" : ""} onClick={() => setView("history")}>My entries</button>
          <button className={view === "reports" ? "nav-active" : ""} onClick={() => setView("reports")}>Reports</button>
        </nav>
        <div className="sidebar-actions">
          <button onClick={exportData}>Export backup</button>
          <label>
            Import backup
            <input type="file" accept="application/json" onChange={importData} />
          </label>
        </div>
      </aside>

      <section className="content">
        {view === "today" && (
          <>
            <header className="page-header">
              <div>
                <p className="eyebrow">YOUR GRATITUDE JOURNAL</p>
                <h1>{dayLabel}</h1>
              </div>
              <div className="day-controls">
                <button aria-label="Previous day" onClick={() => changeDay(-1)}>‹</button>
                <button aria-label="Return to today" onClick={() => setSelectedDate(localDateKey())}>Today</button>
                <button aria-label="Next day" onClick={() => changeDay(1)}>›</button>
              </div>
            </header>

            <div className="editor-card">
              <p className="prompt">What are you grateful for?</p>
              <form onSubmit={addEntry}>
                <textarea
                  value={text}
                  onChange={(event) => setText(event.target.value)}
                  placeholder="A person, a moment, a kindness, or something ordinary that mattered..."
                  maxLength={500}
                />
                <div className="editor-footer">
                  <span>{text.length}/500</span>
                  <button type="submit" disabled={!text.trim()}>Add gratitude</button>
                </div>
              </form>
            </div>

            <section className="entries-section">
              <div className="section-heading">
                <h2>Today&apos;s moments</h2>
                <span>{dayEntries.length} {dayEntries.length === 1 ? "entry" : "entries"}</span>
              </div>
              {dayEntries.length === 0 ? (
                <div className="empty-state">Nothing added yet. Start with the smallest good thing.</div>
              ) : (
                <div className="entry-list">
                  {dayEntries.map((entry, index) => (
                    <article className="entry-card" key={entry.id}>
                      <span className="entry-number">{String(index + 1).padStart(2, "0")}</span>
                      <p>{entry.text}</p>
                      <button aria-label="Delete entry" onClick={() => removeEntry(entry.id)}>×</button>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {view === "history" && (
          <>
            <header className="page-header"><div><p className="eyebrow">YOUR JOURNEY</p><h1>My entries</h1></div></header>
            <section className="history-grid">
              {[...dates.keys()].sort((a, b) => b.localeCompare(a)).map((date) => (
                <button
                  className="history-card"
                  key={date}
                  onClick={() => { setSelectedDate(date); setView("today"); }}
                >
                  <span>{dateFromKey(date).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}</span>
                  <strong>{dates.get(date)} {dates.get(date) === 1 ? "gratitude" : "gratitudes"}</strong>
                </button>
              ))}
            </section>
            {dates.size === 0 && <div className="empty-state">Your gratitude history will appear here.</div>}
          </>
        )}

        {view === "reports" && (
          <>
            <header className="page-header"><div><p className="eyebrow">REFLECTIONS</p><h1>Monthly report</h1></div></header>
            <section className="report-card">
              <p className="report-kicker">{monthLabel}</p>
              <div className="report-stats">
                <div><strong>{monthEntries.length}</strong><span>Gratitudes</span></div>
                <div><strong>{new Set(monthEntries.map((entry) => entry.date)).size}</strong><span>Days recorded</span></div>
              </div>
              <h2>Your month in moments</h2>
              {monthEntries.length ? (
                <ul>{monthEntries.slice(-8).reverse().map((entry) => <li key={entry.id}>{entry.text}</li>)}</ul>
              ) : (
                <p className="muted">Add gratitude entries this month to begin your reflection.</p>
              )}
            </section>
          </>
        )}
      </section>

      <style jsx>{`
        :global(*) { box-sizing: border-box; }
        :global(body) { margin: 0; background: #f7f5ef; color: #232820; font-family: Georgia, "Times New Roman", serif; }
        :global(button), :global(textarea), :global(input) { font: inherit; }
        .app-shell { min-height: 100vh; display: grid; grid-template-columns: 230px 1fr; }
        .sidebar { position: sticky; top: 0; height: 100vh; padding: 28px 22px; background: #263b32; color: #fff; display: flex; flex-direction: column; }
        .brand { border: 0; background: transparent; color: #fff; display: flex; align-items: center; gap: 10px; font-size: 20px; cursor: pointer; text-align: left; }
        .brand-mark { width: 36px; height: 36px; display: grid; place-items: center; border-radius: 50%; background: #dba85a; color: #263b32; }
        nav { display: grid; gap: 6px; margin-top: 48px; }
        nav button { border: 0; background: transparent; color: #d5ded8; padding: 12px 14px; border-radius: 8px; text-align: left; cursor: pointer; }
        nav button.nav-active { background: #fff; color: #263b32; }
        .sidebar-actions { margin-top: auto; display: grid; gap: 8px; }
        .sidebar-actions button, .sidebar-actions label { border: 1px solid #718078; background: transparent; color: #fff; border-radius: 7px; padding: 9px 10px; text-align: center; font-size: 12px; cursor: pointer; }
        .sidebar-actions input { display: none; }
        .content { width: min(860px, calc(100% - 56px)); margin: 0 auto; padding: 58px 0 80px; }
        .page-header { display: flex; align-items: flex-end; justify-content: space-between; margin-bottom: 28px; }
        .eyebrow { color: #9a7a48; letter-spacing: .16em; font-size: 11px; margin: 0 0 10px; font-family: Arial, sans-serif; font-weight: 700; }
        h1 { font-size: clamp(34px, 5vw, 52px); line-height: 1; margin: 0; font-weight: 500; }
        .day-controls { display: flex; gap: 6px; }
        .day-controls button { height: 38px; min-width: 38px; border: 1px solid #d8d4c8; background: #fff; color: #263b32; border-radius: 8px; cursor: pointer; }
        .editor-card { background: #fff; border: 1px solid #e3dfd3; border-radius: 16px; padding: 28px; box-shadow: 0 12px 40px rgba(52, 61, 49, .05); }
        .prompt { font-size: 24px; margin: 0 0 16px; }
        textarea { width: 100%; min-height: 145px; resize: vertical; border: 0; outline: 0; font-size: 20px; line-height: 1.5; color: #232820; background: transparent; }
        textarea::placeholder { color: #aaa99f; }
        .editor-footer { display: flex; justify-content: space-between; align-items: center; border-top: 1px solid #eeece5; padding-top: 16px; color: #999b92; font-family: Arial, sans-serif; font-size: 12px; }
        .editor-footer button { border: 0; background: #dba85a; color: #263b32; border-radius: 8px; padding: 12px 18px; font-family: Arial, sans-serif; font-weight: 700; cursor: pointer; }
        .editor-footer button:disabled { opacity: .45; cursor: default; }
        .entries-section { margin-top: 38px; }
        .section-heading { display: flex; align-items: baseline; justify-content: space-between; }
        .section-heading h2 { font-size: 26px; font-weight: 500; }
        .section-heading span { color: #8c8f85; font-family: Arial, sans-serif; font-size: 12px; }
        .entry-list { display: grid; gap: 10px; }
        .entry-card { display: grid; grid-template-columns: 42px 1fr 32px; align-items: start; gap: 10px; background: #fff; border: 1px solid #e7e3d8; border-radius: 10px; padding: 18px; }
        .entry-card p { margin: 0; line-height: 1.5; }
        .entry-number { color: #b4a27f; font-family: Arial, sans-serif; font-size: 12px; padding-top: 3px; }
        .entry-card button { border: 0; background: transparent; color: #a1a398; cursor: pointer; font-size: 20px; }
        .empty-state { padding: 32px; text-align: center; border: 1px dashed #d8d4c8; border-radius: 12px; color: #85887e; }
        .history-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(180px, 1fr)); gap: 12px; }
        .history-card { min-height: 120px; border: 1px solid #e3dfd3; background: #fff; border-radius: 12px; padding: 18px; text-align: left; cursor: pointer; display: flex; flex-direction: column; justify-content: space-between; color: #232820; }
        .history-card span { color: #85887e; font-family: Arial, sans-serif; font-size: 12px; }
        .history-card strong { font-size: 18px; }
        .report-card { background: #263b32; color: #fff; border-radius: 18px; padding: 34px; }
        .report-kicker { color: #dba85a; letter-spacing: .12em; text-transform: uppercase; font-family: Arial, sans-serif; font-size: 12px; }
        .report-stats { display: grid; grid-template-columns: repeat(2, 150px); gap: 12px; margin: 24px 0 36px; }
        .report-stats div { display: grid; }
        .report-stats strong { font-size: 42px; }
        .report-stats span { color: #bcc8c1; font-family: Arial, sans-serif; font-size: 12px; }
        .report-card h2 { font-weight: 500; }
        .report-card ul { padding-left: 20px; line-height: 1.8; }
        .muted { color: #bcc8c1; }
        @media (max-width: 760px) {
          .app-shell { grid-template-columns: 1fr; }
          .sidebar { position: relative; height: auto; padding: 14px 16px; flex-direction: row; align-items: center; }
          .brand span:last-child { display: none; }
          nav { margin: 0 0 0 auto; display: flex; }
          nav button { padding: 9px; font-size: 12px; }
          .sidebar-actions { display: none; }
          .content { width: calc(100% - 32px); padding-top: 36px; }
          .page-header { align-items: flex-start; }
          h1 { font-size: 34px; }
          .day-controls { margin-top: 4px; }
          .editor-card { padding: 20px; }
          .prompt { font-size: 20px; }
          textarea { font-size: 18px; }
        }
      `}</style>
    </main>
  );
}
