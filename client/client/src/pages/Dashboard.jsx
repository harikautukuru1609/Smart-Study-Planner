
import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import { apiRequest } from "../services/api";

const emptyForm = {
  subject: "",
  topic: "",
  studyDate: "",
  duration: "",
  reminderTime: "",
};

function Dashboard() {
  const [sessions, setSessions] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  async function loadSessions() {
    try {
      const data = await apiRequest("/sessions");
      setSessions(Array.isArray(data) ? data : data.sessions || []);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSessions();
  }, []);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!form.subject.trim() || !form.topic.trim() ||
        !form.studyDate || !form.duration || !form.reminderTime) {
      setError("Please fill in all fields.");
      return;
    }

    try {
      const payload = {
        ...form,
        duration: Number(form.duration),
      };

      if (editingId) {
        await apiRequest(`/sessions/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      } else {
        await apiRequest("/sessions", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }

      setForm(emptyForm);
      setEditingId(null);
      await loadSessions();
    } catch (err) {
      setError(err.message);
    }
  }

  function startEdit(session) {
    setEditingId(session._id);

    setForm({
      subject: session.subject,
      topic: session.topic,
      studyDate: new Date(session.studyDate).toISOString().slice(0, 10),
      duration: String(session.duration),
      reminderTime: session.reminderTime,
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function deleteSession(id) {
    if (!window.confirm("Are you sure you want to delete this session?")) return;

    try {
      await apiRequest(`/sessions/${id}`, { method: "DELETE" });
      await loadSessions();
    } catch (err) {
      setError(err.message);
    }
  }

  async function toggleStatus(session) {
    const status = session.status === "Completed" ? "Pending" : "Completed";

    try {
      await apiRequest(`/sessions/${session._id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });

      await loadSessions();
    } catch (err) {
      setError(err.message);
    }
  }

  function cancelEdit() {
    setForm(emptyForm);
    setEditingId(null);
  }

  const today = new Date().toLocaleDateString("en-CA");
  const todaySessions = sessions.filter(
    (session) => new Date(session.studyDate).toLocaleDateString("en-CA") === today
  );

  const completedSessions = todaySessions.filter(
    (session) => session.status === "Completed"
  );

  const completedMinutes = completedSessions.reduce(
    (total, session) => total + Number(session.duration),
    0
  );

  const progress = todaySessions.length
    ? Math.round((completedSessions.length / todaySessions.length) * 100)
    : 0;

  const now = new Date();
  const pendingSessions = sessions.filter(
    (session) => session.status === "Pending"
  );

  function getSessionLabel(session) {
    const date = new Date(session.studyDate);
    const dateText = date.toLocaleDateString("en-CA");

    if (session.status === "Completed") return "Completed";
    if (dateText < today) return "Overdue";
    if (dateText === today && session.reminderTime <=
      `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`
    ) return "Due Now";

    return dateText === today ? "Today" : "Upcoming";
  }

  return (
    <div className="dashboard-page">
      <Navbar />

      <main className="dashboard-container">
        <section className="welcome-section">
          <div>
            <p className="eyebrow">YOUR LEARNING JOURNEY</p>
            <h1>Study Dashboard</h1>
            <p>Plan your sessions and stay consistent every day.</p>
          </div>
          <div className="date-card">
            <span>Today</span>
            <strong>{new Date().toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}</strong>
          </div>
        </section>

        {error && <div className="error-message">{error}</div>}

        <section className="stats-grid">
          <div className="stat-card">
            <span>Today's Sessions</span>
            <strong>{todaySessions.length}</strong>
          </div>
          <div className="stat-card">
            <span>Completed</span>
            <strong>{completedSessions.length}</strong>
          </div>
          <div className="stat-card">
            <span>Study Minutes</span>
            <strong>{completedMinutes}</strong>
          </div>
          <div className="stat-card">
            <span>Pending Sessions</span>
            <strong>{pendingSessions.length}</strong>
          </div>
        </section>

        <section className="progress-card">
          <div className="section-heading">
            <div>
              <h2>Daily Progress</h2>
              <p>Track your completed study sessions.</p>
            </div>
            <strong>{progress}%</strong>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${progress}%` }} />
          </div>
          <p>{completedSessions.length} of {todaySessions.length} sessions completed today</p>
        </section>

        <section className="content-grid">
          <div className="form-card">
            <h2>{editingId ? "Edit Study Session" : "Add Study Session"}</h2>
            <p>Organize your upcoming learning activities.</p>

            <form onSubmit={handleSubmit}>
              <label>Subject</label>
              <input
                name="subject"
                value={form.subject}
                onChange={handleChange}
                placeholder="e.g. Mathematics"
              />

              <label>Topic</label>
              <input
                name="topic"
                value={form.topic}
                onChange={handleChange}
                placeholder="e.g. Probability"
              />

              <label>Study Date</label>
              <input
                type="date"
                name="studyDate"
                value={form.studyDate}
                onChange={handleChange}
              />

              <label>Duration (minutes)</label>
              <input
                type="number"
                min="1"
                name="duration"
                value={form.duration}
                onChange={handleChange}
                placeholder="e.g. 60"
              />

              <label>Reminder Time</label>
              <input
                type="time"
                name="reminderTime"
                value={form.reminderTime}
                onChange={handleChange}
              />

              <button type="submit">
                {editingId ? "Update Session" : "Add Session"}
              </button>

              {editingId && (
                <button type="button" className="secondary-btn" onClick={cancelEdit}>
                  Cancel
                </button>
              )}
            </form>
          </div>

          <div className="sessions-card">
            <div className="section-heading">
              <div>
                <h2>My Study Sessions</h2>
                <p>Your scheduled learning activities.</p>
              </div>
              <span className="session-count">{sessions.length} total</span>
            </div>

            {loading ? (
              <p>Loading sessions...</p>
            ) : sessions.length === 0 ? (
              <div className="empty-state">
                <h3>No study sessions yet</h3>
                <p>Add your first session using the form.</p>
              </div>
            ) : (
              <div className="session-list">
                {sessions.map((session) => (
                  <article className="session-item" key={session._id}>
                    <div className="session-top">
                      <div>
                        <h3>{session.subject}</h3>
                        <p>{session.topic}</p>
                      </div>
                      <span className={`status-badge ${getSessionLabel(session).toLowerCase().replace(" ", "-")}`}>
                        {getSessionLabel(session)}
                      </span>
                    </div>

                    <div className="session-details">
                      <span>{new Date(session.studyDate).toLocaleDateString("en-IN")}</span>
                      <span>{session.duration} minutes</span>
                      <span>{session.reminderTime}</span>
                    </div>

                    <div className="session-actions">
                      <button onClick={() => toggleStatus(session)}>
                        {session.status === "Completed" ? "Mark Pending" : "Mark Completed"}
                      </button>
                      <button className="edit-btn" onClick={() => startEdit(session)}>
                        Edit
                      </button>
                      <button className="delete-btn" onClick={() => deleteSession(session._id)}>
                        Delete
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default Dashboard;
