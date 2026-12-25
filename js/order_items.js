// js/order_items.js

// ── 1. Column metadata ────────────────────────────────────────────────────────
const COLUMN_META = {
  id:          { label:"ID",           filterType:"number", formable:false },
  order_id:    { label:"رقم الطلب",           filterType:"text", formable:false },
  name:        { label:"الاسم",         type:"text",     filterType:"text", formable:false},
  category:    { label:"النوع",         type:"text",     filterType:"text", formable:false },
  color:       { label:"اللون",         type:"text",     filterType:"text", formable:false},
  size:        { label:"المقاس",        type:"text",     filterType:"text", formable:false },
  sold_price:  { label:"سعر البيع", type:"number",     filterType:"number", formable:true, required:true },
  quantity:    { label:"الكميه",         type:"number",     filterType:"number", formable:true, required:true },
  status:      { label:"الحالة",         type:"text",     filterType:"select", formable:true, required:true ,options:["مكتمل","مرتجع"]},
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
    <div style="display:flex; gap:10px;">
      <button class="btn btn-dark" id="createBtn">+ اضف</button>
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
      <h2>عناصر الطلب</h2>
      <span class="muted small" id="count">—</span>
    </div>
    <div class="table-wrap">
      <table class="table">
        <thead><tr id="theadRow"></tr></thead>
        <tbody id="rows">
          <tr><td class="muted">Loading...</td></tr>
        </tbody>
      </table>
    </div>
  </section>

  <!-- Create/Edit Modal — form-grid is populated dynamically by buildModalForm() -->
  <div class="modal" id="modal" style="display:none;">
    <div class="modal-box">
      <div class="modal-head">
        <h2 id="modalTitle">اضف</h2>
        <button class="icon-btn" id="closeModalBtn">✕</button>
      </div>
      <form id="form" class="modal-body">
        <div class="form-grid" id="formGrid"></div>
        <div class="modal-actions">
          <button type="button" class="btn btn-light" id="cancelBtn">Cancel</button>
          <button type="submit" class="btn btn-dark" id="saveBtn">Save</button>
        </div>
        <p class="muted small" id="msg" style="margin-top:10px;"></p>
      </form>
    </div>
  </div>
`;


// ── 3. Structural DOM refs ────────────────────────────────────────────────────
const rowsEl         = document.getElementById("rows");
const countEl        = document.getElementById("count");
const toggleFiltersBtn = document.getElementById("toggleFilters");
const filtersCard    = document.getElementById("filtersCard");
const clearBtn       = document.getElementById("clear");
const refreshBtn     = document.getElementById("refresh");
const createBtn      = document.getElementById("createBtn");
const modal          = document.getElementById("modal");
const modalTitle     = document.getElementById("modalTitle");
const closeModalBtn  = document.getElementById("closeModalBtn");
const cancelBtn      = document.getElementById("cancelBtn");
const form           = document.getElementById("form");
const msg            = document.getElementById("msg");
const saveBtn        = document.getElementById("saveBtn");
const mainToolbar    = document.getElementById("mainToolbar");
const tableCard      = document.getElementById("tableCard");

const cx = {};


// ── 4. State ──────────────────────────────────────────────────────────────────
let order_items             = [];
let schema             = null;
let visibleCols        = [];
let editableCols       = [];
let originalEditCloth  = null;
let mode               = "create";
let editingId          = null;


// ── 5. Value helpers ──────────────────────────────────────────────────────────
function text(v) {
  if (v === null || v === undefined || v === "") return "—";
  return String(v).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#x27;");
}
function isNull(v) { return v === null || v === undefined; }

function parseNum(v) {
  if (isNull(v) || v === "") return null;
  const n = Number(v);
  return Number.isNaN(n) ? null : n;
}
function numFromField(v) {
  if (isNull(v) || v === "") return null;
  const n = Number(v);
  return Number.isNaN(n) ? null : n;
}
function matchText(value, mode, query) {
  if (mode === "__NULL__")     return isNull(value);
  if (mode === "__NOT_NULL__") return !isNull(value);
  if (!query) return true;
  const s = String(value || "").toLowerCase();
  const q = String(query).toLowerCase();
  if (mode === "eq")         return s === q;
  if (mode === "startsWith") return s.startsWith(q);
  return s.includes(q);
}
function matchNumber(value, nullMode, min, max) {
  if (nullMode === "__NULL__")     return isNull(value);
  if (nullMode === "__NOT_NULL__") return !isNull(value);
  const v  = numFromField(value);
  const mi = parseNum(min);
  const ma = parseNum(max);
  if (mi === null && ma === null) return true;
  if (v === null) return false;
  if (mi !== null && v < mi) return false;
  if (ma !== null && v > ma) return false;
  return true;
}
function anyFieldNull(p) { return Object.values(p).some(v => v === null || v === undefined); }
function noFieldNull(p)  { return Object.values(p).every(v => v !== null && v !== undefined); }
function clothesBlob(p)   { return Object.values(p).map(v => isNull(v) ? "" : String(v)).join(" ").toLowerCase(); }

function normalizeFieldValue(key, raw) {
  const v = (raw === undefined || raw === null) ? "" : String(raw).trim();
  const numericKeys = new Set(["id"]);
  if (numericKeys.has(key)) return v === "" ? null : Number(v);
  return v === "" ? null : v;
}
function normalizeApiValue(key, valueFromApi) {
  if (valueFromApi === undefined || valueFromApi === null || valueFromApi === "") return null;
  const numericKeys = new Set(["id"]);
  if (numericKeys.has(key)) return Number(valueFromApi);
  return String(valueFromApi);
}


// ── 6. Filter HTML block builders ─────────────────────────────────────────────
function textFilterBlock(label, baseId) {
  return `
    <div class="f">
      <label class="f-label">${label}</label>
      <div style="display:flex; gap:10px; flex-wrap:wrap;">
        <select class="input" id="${baseId}_mode">
          <option value="contains">contains</option>
          <option value="eq">equals</option>
          <option value="startsWith">starts with</option>
          <option value="__NULL__">NULL</option>
          <option value="__NOT_NULL__">NOT NULL</option>
        </select>
        <input class="input" id="${baseId}_val" placeholder="text...">
      </div>
    </div>`;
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
function numberFilterBlock(label, baseId) {
  return `
    <div class="f">
      <label class="f-label">${label}</label>
      <div style="display:flex; gap:10px; flex-wrap:wrap;">
        <select class="input" id="${baseId}_null">
          <option value="">Any</option>
          <option value="__NULL__">NULL</option>
          <option value="__NOT_NULL__">NOT NULL</option>
        </select>
        <input class="input" id="${baseId}_min" type="number" step="0.01" placeholder="min">
        <input class="input" id="${baseId}_max" type="number" step="0.01" placeholder="max">
      </div>
    </div>`;
}


// ── 7. Dynamic UI builders ────────────────────────────────────────────────────

function buildToolbar(schema) {
  if (createBtn) createBtn.style.display = schema.can_create ? "" : "none";
}

function buildFiltersGrid(visibleCols) {
  const grid = document.getElementById("filtersGrid");
  if (!grid) return;

  let html = `
    <div class="f" style="grid-column: 1 / -1;">
      <label class="f-label">Search any field</label>
      <div style="display:flex; gap:10px; flex-wrap:wrap;">
        <input class="input" id="f_any_text" placeholder="contains in any field...">
        <select class="input" id="f_any_null_mode">
          <option value="">Ignore NULL rule</option>
          <option value="__ANY_NULL__">Any field is NULL</option>
          <option value="__NO_NULL__">No NULL fields (all filled)</option>
        </select>
      </div>
    </div>`;

  for (const col of visibleCols) {
    const meta = COLUMN_META[col];
    if (!meta) continue;
    const baseId = `f_${col}`;

    switch (meta.filterType) {
      case "number": html += numberFilterBlock(meta.label, baseId); break;
      case "select": html += selectFilterBlock(meta.label, baseId, []); break;
      default:       html += textFilterBlock(meta.label, baseId);   break;
    }
  }

  grid.innerHTML = html;

  grid.querySelectorAll("input, select").forEach(el => {
    el.addEventListener(el.tagName === "SELECT" ? "change" : "input", applyFilters);
  });
}

function buildTableHeader(visibleCols, schema) {
  const row = document.getElementById("theadRow");
  if (!row) return;

  let html = visibleCols.map(col => {
    const meta = COLUMN_META[col];
    return `<th>${meta ? meta.label : col}</th>`;
  }).join("");

  if (schema.can_edit) html += "<th>Actions</th>";

  row.innerHTML = html;
}

function buildFormField(col, meta) {
  const id       = `p_${col}`;
  const req      = meta.required ? " required" : "";
  const phHolder = meta.placeholder ? ` placeholder="${meta.placeholder}"` : "";
  const label    = `${meta.label}${meta.required ? " (required)" : ""}`;
  const wrap     = meta.fullWidth ? ` style="grid-column: 1 / -1;"` : "";
  
  if (meta.options) {
    const opts = meta.options.map(o => `<option value="${o}">${o}</option>`).join("");
    return `<div ${wrap}><label class="f-label">${label}</label>
      <select class="input" id="${id}">${opts}</select></div>`;
  }
  let inputHtml;
  if (meta.type === "textarea") {
    inputHtml = `<textarea class="input" id="${id}" rows="3"${phHolder}${req}></textarea>`;
  } else if(meta.type === "number"){
    inputHtml = `<input class="input" id="${id}" type="number"${phHolder}${req}>`;
  }else{
    inputHtml = `<input class="input" id="${id}" type="text"${phHolder}${req}>`;
  }

  return `<div${wrap}><label class="f-label">${label}</label>${inputHtml}</div>`;
}

function buildModalForm(schema) {
  const grid = document.getElementById("formGrid");
  if (!grid) return;

  const editableSet = new Set(schema.columns.filter(c => c.can_edit).map(c => c.column_name));

  const html = COLUMN_ORDER
    .filter(col => COLUMN_META[col]?.formable && editableSet.has(col))
    .map(col => buildFormField(col, COLUMN_META[col]))
    .join("");

  grid.innerHTML = html || `<p class="muted">No editable fields available.</p>`;
}


// ── 8. Core rendering ─────────────────────────────────────────────────────────
function render(list) {
  const hasActions = schema?.can_edit;
  const colspan = visibleCols.length + (hasActions ? 1 : 0) || 1;
  countEl.innerText = `${list.length} cloth(s)`;

  if (!list.length) {
    rowsEl.innerHTML = `<tr><td colspan="${colspan}" class="muted">No order_items found.</td></tr>`;
    return;
  }

  rowsEl.innerHTML = list.map(p => {
    const cells = visibleCols.map(col => {
      if (col === "name") return `<td><strong>${text(p[col])}</strong></td>`;
      if(col === "status") {
        if(text(p[col]) === "مكتمل"){
          return `<td style="background-color: #25f725;">${text(p[col])}</td>`
        }else if(text(p[col]) === "مرتجع"){
          return `<td style="background-color: #f72525;">${text(p[col])}</td>`
        }}
      return `<td>${text(p[col])}</td>`;
    }).join("");

    



    const actionsCell = hasActions
      ? `<td><div class="actions"><button class="action-btn" data-action="edit" data-id="${p.id}">Edit</button></div></td>`
      : "";

    return `<tr>${cells}${actionsCell}</tr>`;
  }).join("");
}

function applyFilters() {
  const q           = document.getElementById("f_any_text")?.value.trim().toLowerCase() ?? "";
  const anyNullMode = document.getElementById("f_any_null_mode")?.value ?? "";

  const filtered = order_items.filter(p => {
    if (anyNullMode === "__ANY_NULL__" && !anyFieldNull(p)) return false;
    if (anyNullMode === "__NO_NULL__"  && !noFieldNull(p))  return false;
    if (q && !clothesBlob(p).includes(q)) return false;

    for (const col of visibleCols) {
      const meta = COLUMN_META[col];
      if (!meta) continue;

      if (meta.filterType === "number") {
        const nullMode = document.getElementById(`f_${col}_null`)?.value ?? "";
        const min      = document.getElementById(`f_${col}_min`)?.value  ?? "";
        const max      = document.getElementById(`f_${col}_max`)?.value  ?? "";
        if (!matchNumber(p[col], nullMode, min, max)) return false;
      } else if (meta.filterType === "select") {
        const mode = document.getElementById(`f_${col}_mode`)?.value ?? "";
        const val  = document.getElementById(`f_${col}_val`)?.value  ?? "";
        if (mode === "__NULL__" || mode === "__NOT_NULL__") {
          if (!matchText(p[col], mode, "")) return false;
        } else if (val) {
          if (!matchText(p[col], mode, val)) return false;
        }
      }else {
        const mode = document.getElementById(`f_${col}_mode`)?.value ?? "";
        const val  = document.getElementById(`f_${col}_val`)?.value  ?? "";
        if (!matchText(p[col], mode, val)) return false;
      }
    }

    return true;
  });

  render(filtered);
}


// ── 9. Form helpers ───────────────────────────────────────────────────────────
function buildEditDiffPayload() {
  const diff = {};
  for (const k of editableCols) {
    if (!COLUMN_META[k]?.formable) continue;
    const el = document.getElementById(`p_${k}`);
    if (!el) continue;
    const newNorm = normalizeFieldValue(k, el.value);
    const oldNorm = normalizeApiValue(k, originalEditCloth?.[k]);
    if (oldNorm !== newNorm) diff[k] = newNorm;
  }
  return diff;
}

function resetForm() {
  form.reset();
  msg.innerText = "";
}

function fillForm(p) {
  for (const col of editableCols) {
    if (!COLUMN_META[col]?.formable) continue;
    const el = document.getElementById(`p_${col}`);
    if (!el) continue;
    el.value = p?.[col] ?? "";
  }
}

function openCreate() {
  if (!schema?.can_create) return;
  mode      = "create";
  editingId = null;
  resetForm();
  modalTitle.innerText = "اضف";
  saveBtn.innerText    = "Create";
  modal.style.display  = "flex";
}

function openEdit(cloth) {
  if (!schema?.can_edit) return;
  mode               = "edit";
  editingId          = cloth.id;
  originalEditCloth  = JSON.parse(JSON.stringify(cloth));
  resetForm();
  fillForm(cloth);
  modalTitle.innerText = `Edit قطعة #${cloth.id}`;
  saveBtn.innerText    = "Save Changes";
  modal.style.display  = "flex";
}

function closeModal() { modal.style.display = "none"; }


// ── 10. Data loading ──────────────────────────────────────────────────────────
async function ensureAuth() {
  const me = await apiFetch("/me");
  return !me?.ok;
}

async function loadSchema(res) {
  if (!res?.ok) {
    console.error("Failed to load order_items schema — page may be limited.");
    schema       = { can_create: false, can_edit: false, columns: [] };
    visibleCols  = [];
    editableCols = [];
  } else {
    schema = res.data;

    const viewableSet = new Set(schema.columns.filter(c => c.can_view).map(c => c.column_name));
    const editableSet = new Set(schema.columns.filter(c => c.can_edit).map(c => c.column_name));
    visibleCols  = COLUMN_ORDER.filter(col => viewableSet.has(col));
    editableCols = COLUMN_ORDER.filter(col => editableSet.has(col));
  }

  buildToolbar(schema);
  buildFiltersGrid(visibleCols);
  buildTableHeader(visibleCols, schema);
  buildModalForm(schema);
}

async function loadClothes(x) {
  const colspan = visibleCols.length + 1 || 1;
  rowsEl.innerHTML = `<tr><td colspan="${colspan}" class="muted">Loading...</td></tr>`;
  countEl.innerText = "—";

  const res = await apiFetch("/order_items");
  if(x===1){await loadSchema(res);}
  if (!res?.ok) {
    rowsEl.innerHTML = `<tr><td colspan="${colspan}" class="muted">Failed to load order_items. Check GET /order_items</td></tr>`;
    return;
  }

  const payload = res.data;
  order_items = Array.isArray(payload.data) ? payload.data : [];

  applyFilters();
}


// ── 11. Event wiring ──────────────────────────────────────────────────────────
toggleFiltersBtn.addEventListener("click", () => {
  filtersCard.style.display = (filtersCard.style.display === "none") ? "block" : "none";
});

clearBtn.addEventListener("click", () => {
  document.querySelectorAll("#filtersCard input, #filtersCard select").forEach(el => el.value = "");
  render(order_items);
});

refreshBtn.addEventListener("click", loadClothes);
createBtn.addEventListener("click", openCreate);

closeModalBtn.addEventListener("click", closeModal);
cancelBtn.addEventListener("click", closeModal);
modal.addEventListener("click", (e) => { if (e.target === modal) closeModal(); });

rowsEl.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-action]");
  if (!btn) return;
  const id = btn.dataset.id;
  const p  = order_items.find(x => String(x.id) === String(id));
  if (!p) return;
  if (btn.dataset.action === "edit" && schema?.can_edit) openEdit(p);
});

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  loadingBox(1);
  let res;

  if (mode === "create") {
    const nameEl = document.getElementById("p_name");
    if (nameEl && !nameEl.value.trim()) {
      msg.innerText = "Name is required.";
      loadingBox(0);
      return;
    }

    const payload = {};
    for (const col of editableCols) {
      if (!COLUMN_META[col]?.formable) continue;
      const el = document.getElementById(`p_${col}`);
      if (el) payload[col] = normalizeFieldValue(col, el.value);
    }

    res = await apiFetch("/order_items", { method: "POST", body: JSON.stringify(payload) });

  } else {
    const diff = buildEditDiffPayload();
    if (Object.keys(diff).length === 0) {
      msg.innerText = "No changes to save.";
      loadingBox(0);
      return;
    }
    res = await apiFetch(`/order_items/${editingId}`, { method: "PUT", body: JSON.stringify(diff) });
  }

  if (!res?.ok) {
    msg.innerText = res?.data?.error || res?.data?.err || res?.data?.message || "Request failed.";
    loadingBox(0);
    return;
  }
  loadingBox(0);
  closeModal();
  await loadClothes();
});


// ── 12. Boot ──────────────────────────────────────────────────────────────────
(async function init() {
  await loadClothes(1);
})();
