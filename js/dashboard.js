// 1) Protect dashboard: must have token
if (!localStorage.getItem("token")) {
  window.location.href = "index.html";
}

// 2) Sidebar open/close for mobile
const sidebar = document.getElementById("sidebar");
const overlay = document.getElementById("overlay");
const menuBtn = document.getElementById("menuBtn");

function openSidebar() {
  sidebar.classList.add("open");
  overlay.classList.add("show");
}

function closeSidebar() {
  sidebar.classList.remove("open");
  overlay.classList.remove("show");
}

menuBtn?.addEventListener("click", openSidebar);
overlay?.addEventListener("click", closeSidebar);

// 3) Logout
document.getElementById("logoutBtn")?.addEventListener("click", () => {
  localStorage.removeItem("token");
  window.location.href = "index.html";
});

// 4) Load user + dashboard data
async function loadDashboard() {
  // Expect backend route that returns current user: {name, username, role, permissions:[]}
  const me = await apiFetch("/users/me");
  if (me?.ok) {
    const u = me.data;
    document.getElementById("userPill").innerText = u.data.name || u.data.username || "User";
    document.getElementById("roleText").innerText = `Role: ${u.data.role_id || "—"}`;
    document.getElementById("permText").innerText = `Permissions: ${(u.permissions || []).length}`;

    // Example: hide quick actions based on permissions (simple idea)
    // You can adjust later with real permission names
    // Suppose permissions include: "clients:create", "projects:create", "payroll:run", "reports:export"
    const actions = document.getElementById("quickActions");
    if (actions && Array.isArray(u.permissions)) {
      const map = {
        "➕ Add Client": "clients:create",
        "➕ Add Project": "projects:create",
        "🧾 Run Payroll": "payroll:run",
        "📤 Export Report": "reports:export",
      };

      [...actions.querySelectorAll("a")].forEach(a => {
        const need = map[a.innerText.trim()];
        if (need && !u.permissions.includes(need)) {
          a.style.display = "none";
        }
      });
    }
  }

  // Expect backend route: /dashboard that returns stats + activity + followups
  // Example response:
  // { stats:{clients, projects, revenue, profit}, activity:[...], followups:[...] }
  const dash = await apiFetch("/dashboard");
  if (dash?.ok) {
    const s = dash.data.stats || {};
    document.getElementById("statClients").innerText = s.clients ?? "0";
    document.getElementById("statProjects").innerText = s.projects ?? "0";
    document.getElementById("statRevenue").innerText = s.revenue ?? "0";
    document.getElementById("statProfit").innerText = s.profit ?? "0";

    renderList("activityList", dash.data.activity, "No recent activity.");
    renderList("followupsList", dash.data.followups, "No upcoming follow-ups.");
  } else {
    // If backend not ready yet, keep nice placeholders
    document.getElementById("activityList").innerHTML =
      `<li class="list-item muted">Backend not connected yet.</li>`;
    document.getElementById("followupsList").innerHTML =
      `<li class="list-item muted">Backend not connected yet.</li>`;
  }
}

function renderList(elementId, items, emptyText) {
  const el = document.getElementById(elementId);
  if (!el) return;

  if (!Array.isArray(items) || items.length === 0) {
    el.innerHTML = `<li class="list-item muted">${emptyText}</li>`;
    return;
  }

  el.innerHTML = items
    .slice(0, 6)
    .map((x) => {
      const title = x.title || "Item";
      const sub = x.subtitle || "";
      const right = x.right || "";
      return `
        <li class="list-item">
          <div style="display:flex; justify-content:space-between; gap:12px;">
            <div>
              <div style="font-weight:800; color:#111827;">${title}</div>
              <div class="muted small">${sub}</div>
            </div>
            <div class="muted small">${right}</div>
          </div>
        </li>
      `;
    })
    .join("");
}

loadDashboard();