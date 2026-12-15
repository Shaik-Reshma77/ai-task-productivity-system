import { useEffect, useMemo, useState } from "react";
import api from "./api";

const blankTask = { title: "", description: "", category: "General", priority: "Medium", status: "Pending", deadline: "" };
const resetParams = new URLSearchParams(window.location.search);

export default function App() {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("task_user") || "null"));
  const [authMode, setAuthMode] = useState(resetParams.get("token") ? "reset" : "login");
  const [auth, setAuth] = useState({ name: "", email: resetParams.get("email") || "", password: "", confirmPassword: "" });
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({ total: 0, completed: 0, inProgress: 0, pending: 0 });
  const [form, setForm] = useState(blankTask);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [sort, setSort] = useState("newest");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiSteps, setAiSteps] = useState([]);
  const [authLoading, setAuthLoading] = useState(false);

  async function loadData() {
    try {
      setLoading(true);
      const [taskRes, statsRes] = await Promise.all([
        api.get("/tasks", { params: { search, status: statusFilter, priority: priorityFilter, sort } }),
        api.get("/tasks/stats")
      ]);
      setTasks(taskRes.data); setStats(statsRes.data);
    } catch (e) { setError(e.response?.data?.message || "Could not load tasks. Please sign in again."); }
    finally { setLoading(false); }
  }
  useEffect(() => { if (user) loadData(); }, [user, search, statusFilter, priorityFilter, sort]);

  async function handleAuth(e) {
    e.preventDefault(); setError(""); setMessage(""); setAuthLoading(true);
    try {
      if (authMode === "forgot") {
        const { data } = await api.post("/auth/forgot-password", { email: auth.email });
        setMessage(data.message || "If an account exists for that email, a reset link has been sent.");
      } else if (authMode === "reset") {
        if (auth.password !== auth.confirmPassword) throw new Error("Passwords do not match.");
        const { data } = await api.post("/auth/reset-password", { email: auth.email, token: resetParams.get("token"), password: auth.password });
        setMessage(data.message || "Password updated. You can now sign in.");
        window.history.replaceState({}, document.title, window.location.pathname);
        setAuthMode("login"); setAuth(old => ({ ...old, password: "", confirmPassword: "" }));
      } else {
        const endpoint = authMode === "login" ? "/auth/login" : "/auth/register";
        const payload = authMode === "register" ? { name: auth.name, email: auth.email, password: auth.password } : { email: auth.email, password: auth.password };
        const { data } = await api.post(endpoint, payload);
        localStorage.setItem("task_token", data.token); localStorage.setItem("task_user", JSON.stringify(data.user));
        setUser(data.user); setAuth({ name: "", email: "", password: "", confirmPassword: "" });
      }
    } catch (e) { setError(e.response?.data?.message || e.message || "Something went wrong. Please try again."); }
    finally { setAuthLoading(false); }
  }
  function logout() {
    localStorage.removeItem("task_token"); localStorage.removeItem("task_user");
    setUser(null); setTasks([]); setStats({ total: 0, completed: 0, inProgress: 0, pending: 0 });
  }
  async function saveTask(e) {
    e.preventDefault(); setError(""); setMessage("");
    try {
      if (editingId) await api.put(`/tasks/${editingId}`, form); else await api.post("/tasks", form);
      setForm(blankTask); setEditingId(null); setAiSteps([]); setMessage(editingId ? "Task updated successfully." : "Your task has been created."); await loadData();
    } catch (e) { setError(e.response?.data?.message || "Could not save task. Check the form and try again."); }
  }
  function editTask(task) {
    setEditingId(task._id); setForm({ title: task.title, description: task.description || "", category: task.category || "General", priority: task.priority, status: task.status, deadline: task.deadline ? task.deadline.slice(0, 10) : "" });
    setAiSteps(task.steps || []); window.scrollTo({ top: 0, behavior: "smooth" });
  }
  async function deleteTask(id) {
    if (!window.confirm("Delete this task?")) return;
    try { await api.delete(`/tasks/${id}`); setMessage("Task deleted."); await loadData(); }
    catch (e) { setError(e.response?.data?.message || "Delete failed."); }
  }
  async function generateAI() {
    setError(""); setAiLoading(true);
    try { const { data } = await api.post("/ai/generate-plan", { title: form.title }); setForm(old => ({ ...old, description: data.description })); setAiSteps(data.steps); setMessage("AI task plan generated."); }
    catch (e) { setError(e.response?.data?.message || "AI generation failed."); }
    finally { setAiLoading(false); }
  }
  async function changeStatus(task, status) {
    try { await api.put(`/tasks/${task._id}`, { status }); await loadData(); }
    catch (e) { setError(e.response?.data?.message || "Could not update status."); }
  }

  const visibleTasks = useMemo(() => tasks, [tasks]);

  if (!user) return <AuthScreen mode={authMode} setMode={(mode) => { setAuthMode(mode); setError(""); setMessage(""); }} auth={auth} setAuth={setAuth} onSubmit={handleAuth} error={error} message={message} loading={authLoading} />;

  const completion = stats.total ? Math.round((stats.completed / stats.total) * 100) : 0;
  const today = new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });
  return <div className="app-shell">
    <aside className="sidebar">
      <a className="brand" href="#top"><span className="brand-symbol">✦</span><span>TaskFlow<span className="brand-ai"> AI</span></span></a>
      <div className="nav-caption">WORKSPACE</div><div className="nav-item active"><span>▦</span> Overview</div><div className="nav-caption nav-caption-spaced">YOUR SPACE</div><div className="nav-item"><span>✓</span> My tasks <b>{stats.total}</b></div>
      <div className="sidebar-tip"><div className="tip-spark">✧</div><strong>Small steps add up.</strong><p>Stay focused, keep moving, and celebrate every win.</p></div>
      <div className="profile"><div className="avatar">{user.name?.[0]?.toUpperCase() || "U"}</div><div className="profile-copy"><strong>{user.name}</strong><small>{user.email}</small></div><button className="logout-icon" title="Log out" onClick={logout}>↗</button></div>
    </aside>
    <main className="main-content" id="top">
      <header className="topbar"><div><p className="eyebrow">{today.toUpperCase()} · YOUR PRODUCTIVITY SPACE</p><h1>Good day, {user.name?.split(" ")[0]} <span className="wave">✦</span></h1><p className="subtitle">A little progress each day adds up to big results.</p></div><div className="top-actions"><span className="today-pill">◷ &nbsp; {today}</span><button className="logout-button" onClick={logout}>Log out <span>↗</span></button></div></header>
      {error && <p className="alert error"><b>Something needs your attention</b>{error}</p>}{message && <p className="alert success">✓ &nbsp;{message}</p>}
      <section className="welcome-banner"><div><span className="banner-kicker">YOUR DAILY SNAPSHOT</span><h2>Make today count.</h2><p>You have {stats.pending} pending {stats.pending === 1 ? "task" : "tasks"}. Keep your momentum going!</p></div><div className="banner-art"><div className="art-orbit orbit-one"></div><div className="art-orbit orbit-two"></div><div className="art-star">✦</div><div className="art-dot dot-one"></div><div className="art-dot dot-two"></div></div></section>
      <section className="stats-grid">
        <Stat label="Total tasks" value={stats.total} icon="▤" tone="violet" note="Your task list" />
        <Stat label="Completed" value={stats.completed} icon="✓" tone="green" note="Great work!" />
        <Stat label="In progress" value={stats.inProgress} icon="◷" tone="blue" note="Keep it moving" />
        <Stat label="Pending" value={stats.pending} icon="○" tone="orange" note="Ready when you are" />
      </section>
      <section className="progress-card"><div className="progress-heading"><div><span className="eyebrow">YOUR MOMENTUM</span><h3>You're making progress</h3></div><div className="progress-percent">{completion}<small>%</small></div></div><div className="progress-track"><div style={{ width: `${completion}%` }} /></div><div className="progress-foot"><span>{stats.completed} of {stats.total} tasks completed</span><span>{completion === 100 && stats.total ? "All done — amazing!" : "Every task counts ✨"}</span></div></section>
      <div className="content-grid">
        <section className="panel task-panel"><div className="panel-heading"><div><p className="eyebrow">TASK ORGANIZER</p><h2>{editingId ? "Update your task" : "Create a task"}</h2><p className="panel-subtitle">Turn your to-dos into done.</p></div><span className="heading-icon">✎</span></div>
          <form onSubmit={saveTask} className="stack">
            <label>Task title<input required maxLength="120" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="e.g. Prepare for Java interview" /></label>
            <label>Description<textarea rows="4" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Add a few details about what needs to get done..." /></label>
            <button type="button" className="ai-button" disabled={aiLoading || !form.title.trim()} onClick={generateAI}><span>✦</span>{aiLoading ? "Creating your plan..." : "Generate a plan with Mock AI"}<span className="ai-arrow">↗</span></button>
            {aiSteps.length > 0 && <div className="ai-result"><strong>✦ Suggested action steps</strong>{aiSteps.map((step, i) => <div key={i}><span>✓</span>{step}</div>)}</div>}
            <div className="form-row"><label>Category<input value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} placeholder="Work, Personal, Study..." /></label><label>Deadline<input type="date" value={form.deadline} onChange={e => setForm({ ...form, deadline: e.target.value })} /></label></div>
            <div className="form-row"><label>Priority<select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}><option>Low</option><option>Medium</option><option>High</option></select></label><label>Status<select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}><option>Pending</option><option>In Progress</option><option>Completed</option></select></label></div>
            <div className="button-row"><button className="primary">{editingId ? "Save changes" : "＋ Add task"}</button>{editingId && <button type="button" className="outline" onClick={() => { setEditingId(null); setForm(blankTask); setAiSteps([]); }}>Cancel</button>}</div>
          </form>
        </section>
        <section className="panel list-panel"><div className="panel-heading"><div><p className="eyebrow">YOUR TO-DO LIST</p><h2>My tasks <span className="count">{visibleTasks.length}</span></h2><p className="panel-subtitle">One thing at a time. You've got this.</p></div><span className="heading-icon list-icon">☷</span></div>
          <div className="search-wrap"><span>⌕</span><input className="search" placeholder="Search your tasks..." value={search} onChange={e => setSearch(e.target.value)} /></div>
          <div className="filters"><select aria-label="Filter by status" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}><option>All</option><option>Pending</option><option>In Progress</option><option>Completed</option></select><select aria-label="Filter by priority" value={priorityFilter} onChange={e => setPriorityFilter(e.target.value)}><option>All</option><option>Low</option><option>Medium</option><option>High</option></select><select aria-label="Sort tasks" value={sort} onChange={e => setSort(e.target.value)}><option value="newest">Newest</option><option value="oldest">Oldest</option><option value="deadline">Deadline</option></select></div>
          {loading ? <p className="empty">Loading your tasks...</p> : visibleTasks.length === 0 ? <div className="empty"><div className="empty-art">✧</div><strong>No tasks found</strong><p>Create your first task or try changing your filters.</p></div> : <div className="task-list">{visibleTasks.map(task => <article className="task-item" key={task._id}><div className="task-top"><div><h3>{task.title}</h3><p>{task.description || "No description added."}</p></div><button className="delete" title="Delete task" onClick={() => deleteTask(task._id)}>×</button></div><div className="task-meta"><span className={`priority ${task.priority.toLowerCase()}`}>{task.priority} priority</span><span className="category">{task.category}</span>{task.deadline && <span className="date">Due {new Date(task.deadline).toLocaleDateString()}</span>}</div><div className="task-bottom"><select value={task.status} onChange={e => changeStatus(task, e.target.value)} aria-label={`Status for ${task.title}`}><option>Pending</option><option>In Progress</option><option>Completed</option></select><button className="link" onClick={() => editTask(task)}>Edit task ↗</button></div>{task.steps?.length > 0 && <details><summary>View AI action steps</summary><ul>{task.steps.map((s, i) => <li key={i}>{s}</li>)}</ul></details>}</article>)}</div>}
        </section>
      </div>
      <footer><span>✦ TaskFlow AI</span><span>Built with React · Express · MongoDB · Mock AI</span><span>© 2026</span></footer>
    </main>
  </div>;
}

function AuthScreen({ mode, setMode, auth, setAuth, onSubmit, error, message, loading }) {
  const isRegister = mode === "register", isForgot = mode === "forgot", isReset = mode === "reset";
  const title = isRegister ? "Create your account" : isForgot ? "Reset your password" : isReset ? "Choose a new password" : "Welcome back";
  const description = isRegister ? "Start building better habits, one task at a time." : isForgot ? "Enter the email linked to your account. We'll send you a secure reset link." : isReset ? "Make it strong and memorable. You're nearly there." : "Your focus space is ready when you are.";
  return <main className="auth-page"><div className="auth-showcase"><a className="brand auth-brand" href="#"><span className="brand-symbol">✦</span><span>TaskFlow<span className="brand-ai"> AI</span></span></a><div className="showcase-copy"><span className="showcase-pill">✦ &nbsp; A calmer way to get things done</span><h1>Make space for<br/><em>your best work.</em></h1><p>Plan your day, find your focus, and turn your goals into meaningful progress.</p><div className="showcase-card"><div className="mini-card-top"><span>✦ &nbsp; TODAY'S FOCUS</span><span className="mini-live">● LIVE</span></div><div className="mini-task"><span className="mini-check">✓</span><div><strong>Make progress, not pressure</strong><small>One task at a time</small></div><span className="mini-star">✧</span></div><div className="mini-progress"><span></span></div><small className="mini-foot">Your next great day starts here.</small></div></div><div className="showcase-bottom">FOCUS ON WHAT MATTERS <span>✦</span> LET THE REST FOLLOW</div></div>
    <section className="auth-side"><div className="auth-card"><div className="auth-mobile-brand"><span>✦</span> TaskFlow AI</div><div className="auth-icon">{isForgot || isReset ? "↻" : isRegister ? "✧" : "✦"}</div><p className="eyebrow">{isForgot ? "ACCOUNT RECOVERY" : isReset ? "SECURE YOUR ACCOUNT" : isRegister ? "GET STARTED" : "YOUR PERSONAL WORKSPACE"}</p><h2>{title}</h2><p className="auth-description">{description}</p>
      <form onSubmit={onSubmit} className="stack auth-form">
        {isRegister && <label>Full name<input required autoComplete="name" value={auth.name} onChange={e => setAuth({ ...auth, name: e.target.value })} placeholder="Your name" /></label>}
        <label>Email address<input required type="email" autoComplete="email" value={auth.email} onChange={e => setAuth({ ...auth, email: e.target.value })} placeholder="you@example.com" disabled={isReset} /></label>
        {!isForgot && <label>Password<input required minLength="6" type="password" autoComplete={isRegister || isReset ? "new-password" : "current-password"} value={auth.password} onChange={e => setAuth({ ...auth, password: e.target.value })} placeholder={isReset ? "New password (6+ characters)" : "Enter your password"} /></label>}
        {isReset && <label>Confirm new password<input required minLength="6" type="password" autoComplete="new-password" value={auth.confirmPassword} onChange={e => setAuth({ ...auth, confirmPassword: e.target.value })} placeholder="Re-enter your new password" /></label>}
        {error && <p className="alert error">{error}</p>}{message && <p className="alert success">{message}</p>}
        <button className="primary full auth-submit" disabled={loading}>{loading ? "Please wait..." : isRegister ? "Create account →" : isForgot ? "Send reset link →" : isReset ? "Update password →" : "Sign in →"}</button>
      </form>
      {mode === "login" && <div className="forgot-row"><button className="link" onClick={() => setMode("forgot")}>Forgot password?</button></div>}
      <p className="switch">{isRegister ? "Already have an account?" : isForgot || isReset ? "Remembered your password?" : "New to TaskFlow?"} <button className="link" onClick={() => setMode(isRegister || isForgot || isReset ? "login" : "register")}>{isRegister || isForgot || isReset ? "Sign in" : "Create an account"}</button></p>
      <p className="auth-privacy">Protected workspace · Your tasks stay yours</p>
    </div></section></main>;
}

function Stat({ label, value, icon, tone, note }) {
  return <div className={`stat-card ${tone}`}><div className="stat-top"><span className="stat-icon">{icon}</span><span className="stat-decoration">✧</span></div><p>{label}</p><strong>{value}</strong><small>{note}</small></div>;
}
