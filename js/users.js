// js/users.js

// ── 1. Column metadata (table + filters only — form is static by design) ──────
const COLUMN_META = {
  id:          { label:"ID",          type:"text",  filterType:"number"  },
  username:    { label:"Username",    type:"text",  filterType:"text"    },
  name:        { label:"Name",        type:"text",  filterType:"text"    },
  email:       { label:"Email",       type:"text",  filterType:"text"    },
  phone:       { label:"Phone",       type:"text",  filterType:"text"    },
  position:    { label:"Position",    type:"text",  filterType:"text"    },
  department:  { label:"Department",  type:"text",  filterType:"select"  },
  work_type:   { label:"Work Type",   type:"text",  filterType:"select"  },
  salary:      { label:"Salary",      type:"text",  filterType:"number"  },
  start_date:  { label:"Start Date",  type:"date",  filterType:"date"    },
  is_active:   { label:"Active",      type:"bool",  filterType:"boolean" },
  created_at:  { label:"Created At",  type:"date",  filterType:"date"    },
};
const COLUMN_ORDER = Object.keys(COLUMN_META);


// ── 2. Page shell ─────────────────────────────────────────────────────────────
const page = document.getElementById("page-content");
page.innerHTML = `
  <section class="toolbar" id="mainToolbar">
    <div class="left">
      <button class="btn btn-light" id="toggleFilters">Filters</button>
      <button class="btn btn-light" id="clear">Clear</button>
    </div>
    <div style="display:flex; gap:10px;" id="toolbarRight">
      <button class="btn btn-dark" id="refresh">Refresh</button>
    </div>
  </section>

  <section class="card" id="filtersCard" style="display:none;">
    <div class="card-head">
      <h2>Filters</h2>
      <span class="muted small">All fields • Supports NULL / NOT NULL • Filters stack</span>
    </div>
    <div class="filters-grid" id="filtersGrid"></div>
  </section>

  <section class="card" id="tableCard">
    <div class="card-head">
      <h2>Users</h2>
      <span class="muted small" id="count">—</span>
    </div>
    <div class="table-wrap">
      <table class="table">
        <thead><tr id="theadRow"></tr></thead>
        <tbody id="rows"><tr><td class="muted">Loading...</td></tr></tbody>
      </table>
    </div>
  </section>

  <section class="card" id="allUsersSummaryView" style="display:none;">
    <div class="card-head" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
      <h2>Users Summary</h2>
      <button class="btn btn-light" id="backFromAllSummaryBtn">← Back to Users</button>
    </div>
    <div id="allUsersSummaryBody" style="padding:8px 0;">
      <div style="width:100%;max-width:600px;overflow-x:auto;">
        <canvas id="departmentSalaryChart"></canvas>
      </div>
    </div>
  </section>

  <section class="card" id="singleUserSummaryView" style="display:none;">
    <div class="card-head" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
      <h2 id="singleUserSummaryTitle">User Summary</h2>
      <button class="btn btn-light" id="backFromSingleSummaryBtn">← Back to Users</button>
    </div>
    <div id="singleUserSummaryBody" style="padding:8px 0;">
      <div style="display:grid; grid-template-columns:repeat(auto-fill,minmax(180px,1fr)); gap:20px; padding:16px 0;">
        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:16px 18px;">
          <div style="font-size:11px;font-weight:700;letter-spacing:0.07em;text-transform:uppercase;color:#8a9bb0;">Commission Money</div>
          <div id="userCommision" style="font-size:22px;font-weight:800;color:#1a2535;">—</div>
        </div>
        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:16px 18px;">
          <div style="font-size:11px;font-weight:700;letter-spacing:0.07em;text-transform:uppercase;color:#8a9bb0;">Projects</div>
          <div id="userProjects" style="font-size:22px;font-weight:800;color:#1a2535;">—</div>
        </div>
      </div>
    </div>
  </section>

  <div class="modal" id="modal" style="display:none;">
    <div class="modal-box">
      <div class="modal-head">
        <h2 id="modalTitle">Add User</h2>
        <button class="icon-btn" id="closeModalBtn">✕</button>
      </div>
      <form id="form" class="modal-body">
        <div class="form-grid">
          <div id="createFields">
            <label class="f-label">Username (required)</label>
            <input class="input" id="p_username" placeholder="e.g. john_doe">
          </div>
          <div id="createPasswordField">
            <label class="f-label">Password (required)</label>
            <input class="input" id="p_password" type="password" placeholder="••••••••">
          </div>
          <div id="createRoleField">
            <label class="f-label">Role (required)</label>
            <input class="input" id="p_role" placeholder="e.g. admin, user">
          </div>
          <div id="editFields" style="display:none; grid-column: 1 / -1;">
            <div class="form-grid">
              <div>
                <label class="f-label">Name</label>
                <input class="input" id="p_name" placeholder="e.g. John Doe">
              </div>
              <div>
                <label class="f-label">Email</label>
                <input class="input" id="p_email" placeholder="e.g. john@example.com">
              </div>
              <div>
                <label class="f-label">Phone</label>
                <input class="input" id="p_phone" type="text" placeholder="e.g. 010...">
              </div>
              <div>
                <label class="f-label">Position</label>
                <input class="input" id="p_position" placeholder="e.g. Manager">
              </div>
              <div>
                <label class="f-label">Department</label>
                <input class="input" id="p_department" placeholder="e.g. management, production">
              </div>
              <div>
                <label class="f-label">Work Type</label>
                <select class="input" id="p_work_type">
                  <option value="">(Select)</option>
                  <option value="onsite">onsite</option>
                  <option value="remote">remote</option>
                  <option value="hybrid">hybrid</option>
                </select>
              </div>
              <div>
                <label class="f-label">Salary</label>
                <input class="input" id="p_salary" type="number" step="0.01" placeholder="e.g. 5000.00">
              </div>
              <div>
                <label class="f-label">Start Date</label>
                <input class="input" id="p_start_date" type="date">
              </div>
              <div>
                <label class="f-label">Active</label>
                <select class="input" id="p_is_active">
                  <option value="">(leave as is)</option>
                  <option value="true">Active</option>
                  <option value="false">Inactive</option>
                </select>
              </div>
            </div>
          </div>
        </div>
        <div class="modal-actions">
          <button type="button" class="btn btn-light" id="cancelBtn">Cancel</button>
          <button type="submit" class="btn btn-dark" id="saveBtn">Save</button>
        </div>
        <p class="muted small" id="msg" style="margin-top:10px;"></p>
      </form>
    </div>
  </div>`;


// ── 3. DOM refs ───────────────────────────────────────────────────────────────
const rowsEl                 = document.getElementById("rows");
const countEl                = document.getElementById("count");
const filtersCard            = document.getElementById("filtersCard");
const mainToolbar            = document.getElementById("mainToolbar");
const tableCard              = document.getElementById("tableCard");
const allUsersSummaryView    = document.getElementById("allUsersSummaryView");
const allUsersSummaryBody    = document.getElementById("allUsersSummaryBody");
const singleUserSummaryView  = document.getElementById("singleUserSummaryView");
const singleUserSummaryTitle = document.getElementById("singleUserSummaryTitle");
const singleUserSummaryBody  = document.getElementById("singleUserSummaryBody");
const modal                  = document.getElementById("modal");
const modalTitle             = document.getElementById("modalTitle");
const form                   = document.getElementById("form");
const msg                    = document.getElementById("msg");
const saveBtn                = document.getElementById("saveBtn");

const cx = {
  createFields:       document.getElementById("createFields"),
  createPasswordField: document.getElementById("createPasswordField"),
  createRoleField:    document.getElementById("createRoleField"),
  editFields:         document.getElementById("editFields"),
};
const P = {
  username:   document.getElementById("p_username"),
  password:   document.getElementById("p_password"),
  role:       document.getElementById("p_role"),
  name:       document.getElementById("p_name"),
  email:      document.getElementById("p_email"),
  phone:      document.getElementById("p_phone"),
  position:   document.getElementById("p_position"),
  department: document.getElementById("p_department"),
  work_type:  document.getElementById("p_work_type"),
  salary:     document.getElementById("p_salary"),
  start_date: document.getElementById("p_start_date"),
  is_active:  document.getElementById("p_is_active"),
};


// ── 4. State ──────────────────────────────────────────────────────────────────
let users            = [];
let schema           = null;
let visibleCols      = [];
let originalEditUser = null;
let mode             = "create";
let editingId        = null;
let viewMode         = "table";


// ── 5. Value helpers ──────────────────────────────────────────────────────────
function text(v) {
  if (v === null || v === undefined || v === "") return "—";
  return String(v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#x27;");
}
function dateOnly(v) { return v ? String(v).slice(0, 10) : "—"; }
function isNull(v)   { return v === null || v === undefined; }
function parseNum(v) { if (isNull(v) || v === "") return null; const n = Number(v); return Number.isNaN(n) ? null : n; }
function numFromField(v) { return parseNum(v); }
function dateKey(v)  { if (isNull(v) || v === "") return null; return String(v).slice(0, 10); }

function activeBadge(v) {
  if (v === true)  return `<span class="badge paid">Active</span>`;
  if (v === false) return `<span class="badge unpaid">Inactive</span>`;
  return `<span class="badge">—</span>`;
}

function matchText(value, mode, query) {
  if (mode === "__NULL__")     return isNull(value);
  if (mode === "__NOT_NULL__") return !isNull(value);
  if (!query) return true;
  const s = String(value || "").toLowerCase(), q = String(query).toLowerCase();
  if (mode === "eq")         return s === q;
  if (mode === "startsWith") return s.startsWith(q);
  return s.includes(q);
}
function matchNumber(value, nullMode, min, max) {
  if (nullMode === "__NULL__")     return isNull(value);
  if (nullMode === "__NOT_NULL__") return !isNull(value);
  const v = numFromField(value), mi = parseNum(min), ma = parseNum(max);
  if (mi === null && ma === null) return true;
  if (v === null) return false;
  if (mi !== null && v < mi) return false;
  if (ma !== null && v > ma) return false;
  return true;
}
function matchDate(value, nullMode, from, to) {
  if (nullMode === "__NULL__")     return isNull(value);
  if (nullMode === "__NOT_NULL__") return !isNull(value);
  const d = dateKey(value);
  if (!from && !to) return true;
  if (!d) return false;
  if (from && d < from) return false;
  if (to   && d > to)   return false;
  return true;
}
function anyFieldNull(p) { return Object.values(p).some(v => v === null || v === undefined); }
function noFieldNull(p)  { return Object.values(p).every(v => v !== null && v !== undefined); }
function usersBlob(p)    { return Object.values(p).map(v => isNull(v) ? "" : String(v)).join(" ").toLowerCase(); }

function normalizeFieldValue(key, raw) {
  const v = (raw === undefined || raw === null) ? "" : String(raw).trim();
  if (key === "is_active") { if (v === "") return null; return v === "true"; }
  if (key === "salary")    return v === "" ? null : Number(v);
  return v === "" ? null : v;
}
function normalizeApiValue(key, valueFromApi) {
  if (valueFromApi === undefined || valueFromApi === null || valueFromApi === "") return null;
  if (key === "start_date") return String(valueFromApi).slice(0, 10);
  if (key === "is_active")  return valueFromApi === true;
  if (key === "salary")     return Number(valueFromApi);
  return String(valueFromApi);
}


// ── 6. Filter block builders ──────────────────────────────────────────────────
function textFilterBlock(label, baseId) {
  return `<div class="f"><label class="f-label">${label}</label>
    <div style="display:flex;gap:10px;flex-wrap:wrap;">
      <select class="input" id="${baseId}_mode">
        <option value="contains">contains</option><option value="eq">equals</option>
        <option value="startsWith">starts with</option>
        <option value="__NULL__">NULL</option><option value="__NOT_NULL__">NOT NULL</option>
      </select>
      <input class="input" id="${baseId}_val" placeholder="text...">
    </div></div>`;
}
function selectFilterBlock(label, baseId, options = []) {
  const opts = options.map(o => `<option value="${o}">${o}</option>`).join("");
  return `<div class="f"><label class="f-label">${label}</label>
    <div style="display:flex;gap:10px;flex-wrap:wrap;">
      <select class="input" id="${baseId}_mode">
        <option value="contains">contains</option><option value="eq">equals</option>
        <option value="__NULL__">NULL</option><option value="__NOT_NULL__">NOT NULL</option>
      </select>
      <select class="input" id="${baseId}_val"><option value="">(any)</option>${opts}</select>
    </div></div>`;
}
function dateFilterBlock(label, baseId) {
  return `<div class="f"><label class="f-label">${label}</label>
    <div style="display:flex;gap:10px;flex-wrap:wrap;">
      <select class="input" id="${baseId}_null">
        <option value="">Any</option><option value="__NULL__">NULL</option><option value="__NOT_NULL__">NOT NULL</option>
      </select>
      <input class="input" id="${baseId}_from" type="date">
      <input class="input" id="${baseId}_to"   type="date">
    </div></div>`;
}
function numberFilterBlock(label, baseId) {
  return `<div class="f"><label class="f-label">${label}</label>
    <div style="display:flex;gap:10px;flex-wrap:wrap;">
      <select class="input" id="${baseId}_null">
        <option value="">Any</option><option value="__NULL__">NULL</option><option value="__NOT_NULL__">NOT NULL</option>
      </select>
      <input class="input" id="${baseId}_min" type="number" step="0.01" placeholder="min">
      <input class="input" id="${baseId}_max" type="number" step="0.01" placeholder="max">
    </div></div>`;
}
function booleanFilterBlock(label, baseId) {
  return `<div class="f"><label class="f-label">${label}</label>
    <select class="input" id="${baseId}">
      <option value="">All</option>
      <option value="true">Active</option>
      <option value="false">Inactive</option>
      <option value="__NULL__">NULL</option>
      <option value="__NOT_NULL__">NOT NULL</option>
    </select></div>`;
}


// ── 7. Dynamic UI builders ────────────────────────────────────────────────────
function buildToolbar(schema) {
  const right   = document.getElementById("toolbarRight");
  const refresh = document.getElementById("refresh");
  if (!right || !refresh) return;
  if (schema.summaries?.users_summary) {
    const btn = document.createElement("button");
    btn.className = "btn btn-light";
    btn.id        = "usersSummaryBtn";
    btn.innerText = "Users Summary";
    right.insertBefore(btn, refresh);
  }
  if (schema.can_create) {
    const btn = document.createElement("button");
    btn.className = "btn btn-dark";
    btn.id        = "createBtn";
    btn.innerText = "+ Add User";
    right.insertBefore(btn, refresh);
  }
}

function buildFiltersGrid(visibleCols) {
  const grid = document.getElementById("filtersGrid");
  if (!grid) return;
  let html = `<div class="f" style="grid-column:1/-1;">
    <label class="f-label">Search any field</label>
    <div style="display:flex;gap:10px;flex-wrap:wrap;">
      <input class="input" id="f_any_text" placeholder="contains in any field...">
      <select class="input" id="f_any_null_mode">
        <option value="">Ignore NULL rule</option>
        <option value="__ANY_NULL__">Any field is NULL</option>
        <option value="__NO_NULL__">No NULL fields (all filled)</option>
      </select>
    </div></div>`;
  for (const col of visibleCols) {
    const meta = COLUMN_META[col];
    if (!meta) continue;
    const baseId = `f_${col}`;
    switch (meta.filterType) {
      case "number":  html += numberFilterBlock(meta.label, baseId);  break;
      case "date":    html += dateFilterBlock(meta.label, baseId);    break;
      case "select":  html += selectFilterBlock(meta.label, baseId, []); break;
      case "boolean": html += booleanFilterBlock(meta.label, baseId); break;
      default:        html += textFilterBlock(meta.label, baseId);    break;
    }
  }
  grid.innerHTML = html;
  grid.querySelectorAll("input, select").forEach(el => {
    el.addEventListener(el.tagName === "SELECT" ? "change" : "input", applyFilters);
  });
}

function buildTableHeader(visibleCols) {
  const row = document.getElementById("theadRow");
  if (!row) return;
  const headers = visibleCols.map(col => {
    const meta = COLUMN_META[col];
    return `<th>${meta ? meta.label : col}</th>`;
  });
  headers.push("<th>Actions</th>");
  row.innerHTML = headers.join("");
}


// ── 8. Core rendering ─────────────────────────────────────────────────────────
function render(list) {
  const colspan = visibleCols.length + 1;
  countEl.innerText = `${list.length} user(s)`;
  if (!list.length) {
    rowsEl.innerHTML = `<tr><td colspan="${colspan}" class="muted">No users found.</td></tr>`;
    return;
  }
  rowsEl.innerHTML = list.map(p => {
    const cells = visibleCols.map(col => {
      const meta = COLUMN_META[col];
      if (col === "is_active")  return `<td>${activeBadge(p[col])}</td>`;
      if (meta?.type === "date") return `<td>${dateOnly(p[col])}</td>`;
      if (col === "username")   return `<td><strong>${text(p[col])}</strong></td>`;
      return `<td>${text(p[col])}</td>`;
    }).join("");
    const editBtn    = schema?.can_edit                   ? `<button class="action-btn" data-action="edit"    data-id="${p.id}">Edit</button>`    : "";
    const summaryBtn = schema?.summaries?.user_summary    ? `<button class="action-btn" data-action="summary" data-id="${p.id}">Summary</button>` : "";
    return `<tr>${cells}<td><div class="actions">${editBtn}${summaryBtn}</div></td></tr>`;
  }).join("");
}

function applyFilters() {
  const q           = document.getElementById("f_any_text")?.value.trim().toLowerCase() ?? "";
  const anyNullMode = document.getElementById("f_any_null_mode")?.value                  ?? "";
  const filtered = users.filter(p => {
    if (anyNullMode === "__ANY_NULL__" && !anyFieldNull(p)) return false;
    if (anyNullMode === "__NO_NULL__"  && !noFieldNull(p))  return false;
    if (q && !usersBlob(p).includes(q)) return false;
    for (const col of visibleCols) {
      const meta = COLUMN_META[col];
      if (!meta) continue;
      if (meta.filterType === "number") {
        if (!matchNumber(p[col],
          document.getElementById(`f_${col}_null`)?.value ?? "",
          document.getElementById(`f_${col}_min`)?.value  ?? "",
          document.getElementById(`f_${col}_max`)?.value  ?? "")) return false;
      } else if (meta.filterType === "date") {
        if (!matchDate(p[col],
          document.getElementById(`f_${col}_null`)?.value ?? "",
          document.getElementById(`f_${col}_from`)?.value ?? "",
          document.getElementById(`f_${col}_to`)?.value   ?? "")) return false;
      } else if (meta.filterType === "select") {
        const mode = document.getElementById(`f_${col}_mode`)?.value ?? "";
        const val  = document.getElementById(`f_${col}_val`)?.value  ?? "";
        if (mode === "__NULL__" || mode === "__NOT_NULL__") {
          if (!matchText(p[col], mode, "")) return false;
        } else if (val) {
          if (!matchText(p[col], mode, val)) return false;
        }
      } else if (meta.filterType === "boolean") {
        const sel = document.getElementById(`f_${col}`)?.value ?? "";
        if (sel) {
          if (sel === "__NULL__"     && !isNull(p[col]))   return false;
          if (sel === "__NOT_NULL__" && isNull(p[col]))    return false;
          if (sel === "true"         && p[col] !== true)  return false;
          if (sel === "false"        && p[col] !== false) return false;
        }
      } else {
        const mode = document.getElementById(`f_${col}_mode`)?.value ?? "";
        const val  = document.getElementById(`f_${col}_val`)?.value  ?? "";
        if (!matchText(p[col], mode, val)) return false;
      }
    }
    return true;
  });
  render(filtered);
}


// ── 9. Summary views ──────────────────────────────────────────────────────────
async function createcolumnCharts(labels, values, canvas, totalWord) {
  const ctx = canvas.getContext("2d");
  new Chart(ctx, {
    type: "bar",
    data: {
      labels,
      datasets: [{ label: totalWord, data: values, borderWidth: 1 }],
    },
    options: {
      scales: {
        y: { beginAtZero: true },
        x: { ticks: { autoSkip: false, maxRotation: 0, minRotation: 0 } },
      },
    },
  });
}

function showTableView() {
  viewMode = "table";
  tableCard.style.display             = "";
  filtersCard.style.display           = "none";
  allUsersSummaryView.style.display   = "none";
  singleUserSummaryView.style.display = "none";
  mainToolbar.style.display           = "";
}

async function showAllUsersSummary() {
  viewMode = "allSummary";
  tableCard.style.display             = "none";
  filtersCard.style.display           = "none";
  singleUserSummaryView.style.display = "none";
  allUsersSummaryView.style.display   = "";
  mainToolbar.style.display           = "none";
  const res = await apiFetch("/users/summary");
  if (!res?.ok) { allUsersSummaryBody.innerHTML = `<p class="muted">Failed to load summary.</p>`; return; }
  const data   = res.data?.data ?? res.data ?? {};
  const labels = data.map(row => row.department);
  const values = data.map(row => Number(row.total_salary));
  const canvas = document.getElementById("departmentSalaryChart");
  const existing = Chart.getChart(canvas);
  if (existing) existing.destroy();
  await createcolumnCharts(labels, values, canvas, "Departments Salary");
}

async function showSingleUserSummary(user) {
  viewMode = "singleSummary";
  tableCard.style.display             = "none";
  filtersCard.style.display           = "none";
  allUsersSummaryView.style.display   = "none";
  singleUserSummaryView.style.display = "";
  mainToolbar.style.display           = "none";
  const label = user.name || user.username || `#${user.id}`;
  singleUserSummaryTitle.innerText = `User Summary – ${label}`;
  const res = await apiFetch(`/users/${user.id}/summary`);
  if (!res?.ok) { singleUserSummaryBody.innerHTML = `<p class="muted">Failed to load summary.</p>`; return; }
  const data = res.data?.data ?? res.data ?? {};
  document.getElementById("userCommision").innerText = data.comission;
  document.getElementById("userProjects").innerText  = data.total_projects;
}


// ── 10. Modal helpers ─────────────────────────────────────────────────────────
function resetForm() { form.reset(); msg.innerText = ""; }

function fillForm(p) {
  P.name.value       = p?.name       ?? "";
  P.email.value      = p?.email      ?? "";
  P.phone.value      = p?.phone      ?? "";
  P.position.value   = p?.position   ?? "";
  P.department.value = p?.department ?? "";
  P.work_type.value  = p?.work_type  ?? "";
  P.salary.value     = p?.salary     ?? "";
  P.start_date.value = p?.start_date ? String(p.start_date).slice(0, 10) : "";
  P.is_active.value  = (p?.is_active === true) ? "true" : (p?.is_active === false ? "false" : "");
}

function openCreate() {
  mode = "create";
  editingId = null;
  resetForm();
  cx.createFields.style.display        = "";
  cx.createPasswordField.style.display = "";
  cx.createRoleField.style.display     = "";
  cx.editFields.style.display          = "none";
  P.username.required = true;
  P.password.required = true;
  P.role.required     = true;
  modalTitle.innerText = "Add User";
  saveBtn.innerText    = "Create";
  modal.style.display  = "flex";
}

function openEdit(user) {
  mode = "edit";
  editingId = user.id;
  originalEditUser = JSON.parse(JSON.stringify(user));
  resetForm();
  fillForm(user);
  cx.createFields.style.display        = "none";
  cx.createPasswordField.style.display = "none";
  cx.createRoleField.style.display     = "none";
  cx.editFields.style.display          = "";
  P.username.required = false;
  P.password.required = false;
  P.role.required     = false;
  modalTitle.innerText = `Edit User #${user.id}`;
  saveBtn.innerText    = "Save Changes";
  modal.style.display  = "flex";
}

function closeModal() { modal.style.display = "none"; }

function buildEditDiffPayload() {
  const keys = ["name","email","phone","position","department","work_type","salary","start_date","is_active"];
  const diff = {};
  for (const k of keys) {
    const el = P[k];
    if (!el) continue;
    const newNorm = normalizeFieldValue(k, el.value);
    const oldNorm = normalizeApiValue(k, originalEditUser?.[k]);
    if (oldNorm !== newNorm) diff[k] = newNorm;
  }
  return diff;
}


// ── 11. Data loading ──────────────────────────────────────────────────────────
async function ensureAuth() {
  const me = await apiFetch("/me");
  return !me?.ok;
}

async function loadSchema(res) {
  if (!res?.ok) {
    schema      = { can_create: false, can_edit: false, columns: [], summaries: {} };
    visibleCols = [];
  } else {
    schema = res.data;
    const viewableSet = new Set(schema.columns.filter(c => c.can_view).map(c => c.column_name));
    visibleCols = COLUMN_ORDER.filter(col => viewableSet.has(col));
  }
  buildToolbar(schema);
  buildFiltersGrid(visibleCols);
  buildTableHeader(visibleCols);
  wireEvents();
}

async function loadUsers(x) {
  const colspan = visibleCols.length + 1;
  rowsEl.innerHTML  = `<tr><td colspan="${colspan}" class="muted">Loading...</td></tr>`;
  countEl.innerText = "—";
  const res = await apiFetch("/users");
  if(x===1){await loadSchema(res);}
  if (!res?.ok) {
    rowsEl.innerHTML = `<tr><td colspan="${colspan}" class="muted">Failed to load users.</td></tr>`;
    return;
  }
  users = Array.isArray(res.data?.data) ? res.data.data : [];

  const departments = [...new Set(users.map(x => x.department).filter(Boolean))].sort();
  const deptEl = document.getElementById("f_department_val");
  if (deptEl) deptEl.innerHTML = `<option value="">(any)</option>` + departments.map(d => `<option value="${d}">${d}</option>`).join("");

  const workTypes = [...new Set(users.map(x => x.work_type).filter(Boolean))].sort();
  const wtEl = document.getElementById("f_work_type_val");
  if (wtEl) wtEl.innerHTML = `<option value="">(any)</option>` + workTypes.map(w => `<option value="${w}">${w}</option>`).join("");

  applyFilters();
}


// ── 12. Event wiring ──────────────────────────────────────────────────────────
function wireEvents() {
  document.getElementById("toggleFilters")?.addEventListener("click", () => {
    filtersCard.style.display = filtersCard.style.display === "none" ? "block" : "none";
  });
  document.getElementById("clear")?.addEventListener("click", () => {
    document.querySelectorAll("#filtersCard input, #filtersCard select").forEach(el => el.value = "");
    render(users);
  });
  document.getElementById("refresh")?.addEventListener("click", loadUsers);
  document.getElementById("createBtn")?.addEventListener("click", openCreate);
  document.getElementById("usersSummaryBtn")?.addEventListener("click", showAllUsersSummary);
  document.getElementById("backFromAllSummaryBtn")?.addEventListener("click", showTableView);
  document.getElementById("backFromSingleSummaryBtn")?.addEventListener("click", showTableView);

  document.getElementById("closeModalBtn")?.addEventListener("click", closeModal);
  document.getElementById("cancelBtn")?.addEventListener("click", closeModal);
  modal?.addEventListener("click", e => { if (e.target === modal) closeModal(); });

  rowsEl?.addEventListener("click", e => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;
    const id = btn.dataset.id;
    const p  = users.find(x => String(x.id) === String(id));
    if (!p) return;
    if (btn.dataset.action === "edit"    && schema?.can_edit)                openEdit(p);
    if (btn.dataset.action === "summary" && schema?.summaries?.user_summary) showSingleUserSummary(p);
  });

  form?.addEventListener("submit", async e => {
    e.preventDefault();
    loadingBox(1);
    let res;
    if (mode === "create") {
      if (!P.username.value.trim() || !P.password.value || !P.role.value.trim()) {
        msg.innerText = "Username, password, and role are required.";
        return;
      }
      const payload = {
        username: P.username.value.trim(),
        password: P.password.value,
        role:     P.role.value.trim(),
      };
      res = await apiFetch("/auth/register", { method: "POST", body: JSON.stringify(payload) });
    } else {
      const diff = buildEditDiffPayload();
      if (Object.keys(diff).length === 0) { msg.innerText = "No changes to save."; return; }
      res = await apiFetch(`/users/${editingId}`, { method: "PUT", body: JSON.stringify(diff) });
    }
    if (!res?.ok) {
    loadingBox(0); msg.innerText = res?.data?.error || res?.data?.err || "Request failed."; return; }
    closeModal();
    loadingBox(0);
    await loadUsers();
  });
}


// ── 13. Boot ──────────────────────────────────────────────────────────────────
(async function init() {
  await loadUsers(1);
})();
