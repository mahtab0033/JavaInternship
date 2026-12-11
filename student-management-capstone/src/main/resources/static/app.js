const state = {
  search: "",
  page: 0,
  size: 10,
  sortBy: "id",
  direction: "asc",
  viewMode: "table",
  rows: [],
  editingId: null,
  deletingId: null,
  selectedStudent: null,
};

const els = {
  apiStatusChip: document.getElementById("apiStatusChip"),
  apiStatusText: document.getElementById("apiStatusText"),
  themeToggleBtn: document.getElementById("themeToggleBtn"),
  themeLabel: document.getElementById("themeLabel"),
  exportCsvBtn: document.getElementById("exportCsvBtn"),
  addStudentBtn: document.getElementById("addStudentBtn"),
  navAddStudent: document.getElementById("navAddStudent"),
  totalStudentsCount: document.getElementById("totalStudentsCount"),
  matchingCount: document.getElementById("matchingCount"),
  filterHint: document.getElementById("filterHint"),
  pageAverage: document.getElementById("pageAverage"),
  pageAvgBar: document.getElementById("pageAvgBar"),
  topPerformerScore: document.getElementById("topPerformerScore"),
  topPerformerName: document.getElementById("topPerformerName"),
  courseCountSummary: document.getElementById("courseCountSummary"),
  courseBars: document.getElementById("courseBars"),
  searchInput: document.getElementById("searchInput"),
  clearSearchBtn: document.getElementById("clearSearchBtn"),
  sortBySelect: document.getElementById("sortBySelect"),
  directionSelect: document.getElementById("directionSelect"),
  pageSizeSelect: document.getElementById("pageSizeSelect"),
  viewTableBtn: document.getElementById("viewTableBtn"),
  viewCardsBtn: document.getElementById("viewCardsBtn"),
  tableViewWrap: document.getElementById("tableViewWrap"),
  cardsViewWrap: document.getElementById("cardsViewWrap"),
  statusBanner: document.getElementById("statusBanner"),
  studentsTbody: document.getElementById("studentsTbody"),
  paginationInfo: document.getElementById("paginationInfo"),
  pageNumberLabel: document.getElementById("pageNumberLabel"),
  prevPageBtn: document.getElementById("prevPageBtn"),
  nextPageBtn: document.getElementById("nextPageBtn"),
  detailBackdrop: document.getElementById("detailBackdrop"),
  drawerAvatar: document.getElementById("drawerAvatar"),
  drawerTitle: document.getElementById("drawerTitle"),
  drawerSubtitle: document.getElementById("drawerSubtitle"),
  drawerBody: document.getElementById("drawerBody"),
  closeDrawerBtn: document.getElementById("closeDrawerBtn"),
  drawerEditBtn: document.getElementById("drawerEditBtn"),
  drawerDeleteBtn: document.getElementById("drawerDeleteBtn"),
  studentModal: document.getElementById("studentModal"),
  modalTitle: document.getElementById("modalTitle"),
  closeModalBtn: document.getElementById("closeModalBtn"),
  cancelModalBtn: document.getElementById("cancelModalBtn"),
  studentForm: document.getElementById("studentForm"),
  formErrorBanner: document.getElementById("formErrorBanner"),
  saveStudentBtn: document.getElementById("saveStudentBtn"),
  deleteModal: document.getElementById("deleteModal"),
  closeDeleteBtn: document.getElementById("closeDeleteBtn"),
  cancelDeleteBtn: document.getElementById("cancelDeleteBtn"),
  confirmDeleteBtn: document.getElementById("confirmDeleteBtn"),
  deleteConfirmText: document.getElementById("deleteConfirmText"),
  toastContainer: document.getElementById("toastContainer"),
};

const FIELDS = ["firstName", "lastName", "email", "phone", "course", "age", "percentage"];
const AVATAR_PALETTE = [
  "linear-gradient(135deg, #4f46e5, #6366f1)",
  "linear-gradient(135deg, #0284c7, #38bdf8)",
  "linear-gradient(135deg, #059669, #34d399)",
  "linear-gradient(135deg, #d97706, #fbbf24)",
  "linear-gradient(135deg, #db2777, #f472b6)",
  "linear-gradient(135deg, #7c3aed, #a78bfa)",
];
let searchTimer = null;

function initTheme() {
  const saved = localStorage.getItem("edupulse_theme") || "light";
  applyTheme(saved);
}

function applyTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem("edupulse_theme", theme);
  els.themeLabel.textContent = theme === "dark" ? "Light Mode" : "Dark Mode";
}

function showToast(message, type = "success") {
  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  els.toastContainer.appendChild(toast);
  setTimeout(() => toast.remove(), 3500);
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function initialsOf(first, last) {
  return `${(first || "?")[0] || ""}${(last || "")[0] || ""}`.toUpperCase();
}

function avatarStyleFor(id) {
  const idx = Math.abs(Number(id) || 0) % AVATAR_PALETTE.length;
  return AVATAR_PALETTE[idx];
}

function formatDate(iso) {
  if (!iso) return "--";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

function formatDateTime(iso) {
  if (!iso) return "--";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function scoreTier(pct) {
  if (pct >= 85) return { cls: "tier-distinction", color: "#16a34a", label: "Distinction" };
  if (pct >= 70) return { cls: "tier-merit", color: "#0ea5e9", label: "Merit" };
  if (pct >= 50) return { cls: "tier-pass", color: "#d97706", label: "Pass" };
  return { cls: "tier-low", color: "#dc2626", label: "Needs Focus" };
}

function setApiStatus(online) {
  els.apiStatusChip.classList.toggle("is-online", online);
  els.apiStatusChip.classList.toggle("is-offline", !online);
  els.apiStatusText.textContent = online ? "API Connected" : "API Offline";
}

async function apiFetch(url, options = {}) {
  const response = await fetch(url, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options,
  });

  if (response.status === 204) return null;

  const contentType = response.headers.get("content-type") || "";
  const data = contentType.includes("application/json") ? await response.json() : null;

  if (!response.ok) {
    const err = new Error(data?.message || data?.error || `Request failed (${response.status})`);
    err.status = response.status;
    err.data = data;
    throw err;
  }
  return data;
}

async function loadSummary() {
  try {
    const summary = await apiFetch("/api/dashboard/summary");
    els.totalStudentsCount.textContent = summary.totalStudents ?? 0;
    setApiStatus(true);
  } catch {
    els.totalStudentsCount.textContent = "--";
    setApiStatus(false);
  }
}

async function loadStudents() {
  els.statusBanner.hidden = true;
  const params = new URLSearchParams({
    page: String(state.page),
    size: String(state.size),
    sortBy: state.sortBy,
    direction: state.direction,
  });
  if (state.search.trim()) {
    params.set("search", state.search.trim());
  }

  try {
    const pageData = await apiFetch(`/api/students?${params.toString()}`);
    setApiStatus(true);
    renderDashboard(pageData);
  } catch (err) {
    setApiStatus(false);
    els.statusBanner.textContent = err.message || "Unable to connect to backend API.";
    els.statusBanner.hidden = false;
    els.studentsTbody.innerHTML = '<tr><td colspan="8" class="table-state">Unable to load records.</td></tr>';
    els.cardsViewWrap.innerHTML = '<div class="table-state">Unable to load records.</div>';
  }
}

function renderDashboard(pageData) {
  const rows = pageData.content || [];
  state.rows = rows;

  const totalElements = pageData.totalElements ?? 0;
  const totalPages = Math.max(pageData.totalPages ?? 1, 1);
  const currentPage = pageData.number ?? 0;

  els.matchingCount.textContent = totalElements;
  els.filterHint.textContent = state.search.trim()
    ? `Filter: "${state.search.trim()}"`
    : "Showing all records";

  if (rows.length > 0) {
    const avg = rows.reduce((sum, s) => sum + Number(s.percentage || 0), 0) / rows.length;
    els.pageAverage.textContent = `${avg.toFixed(1)}%`;
    els.pageAvgBar.style.width = `${Math.min(100, Math.max(0, avg))}%`;

    const top = rows.reduce((best, s) => (Number(s.percentage) > Number(best.percentage) ? s : best), rows[0]);
    els.topPerformerScore.textContent = `${Number(top.percentage).toFixed(1)}%`;
    els.topPerformerName.textContent = `${top.firstName} ${top.lastName} • ${top.course}`;
  } else {
    els.pageAverage.textContent = "--";
    els.pageAvgBar.style.width = "0%";
    els.topPerformerScore.textContent = "--";
    els.topPerformerName.textContent = "No records on page";
  }

  renderCourseBreakdown(rows);
  renderSortIndicators();
  renderTableRows(rows);
  renderCardGrid(rows);

  const start = totalElements === 0 ? 0 : currentPage * state.size + 1;
  const end = currentPage * state.size + rows.length;
  els.paginationInfo.textContent = `Showing ${start}-${end} of ${totalElements} students`;
  els.pageNumberLabel.textContent = `Page ${currentPage + 1} of ${totalPages}`;
  els.prevPageBtn.disabled = Boolean(pageData.first);
  els.nextPageBtn.disabled = Boolean(pageData.last) || totalElements === 0;
}

function renderCourseBreakdown(rows) {
  if (rows.length === 0) {
    els.courseCountSummary.textContent = "0 courses";
    els.courseBars.innerHTML = '<div class="empty-insight">Add or load students to view course distribution.</div>';
    return;
  }

  const counts = new Map();
  for (const s of rows) {
    const course = s.course || "Unassigned";
    counts.set(course, (counts.get(course) || 0) + 1);
  }

  const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  els.courseCountSummary.textContent = `${sorted.length} ${sorted.length === 1 ? "course" : "courses"}`;

  els.courseBars.innerHTML = sorted
    .slice(0, 4)
    .map(([course, count]) => {
      const pct = Math.round((count / rows.length) * 100);
      return `
        <div class="course-bar-item">
          <div class="course-bar-top">
            <span>${escapeHtml(course)}</span>
            <span>${count} (${pct}%)</span>
          </div>
          <div class="course-bar-track">
            <div class="course-bar-fill" style="width: ${pct}%"></div>
          </div>
        </div>
      `;
    })
    .join("");
}

function renderSortIndicators() {
  document.querySelectorAll(".th-sort").forEach((btn) => {
    const indicator = btn.querySelector(".sort-indicator");
    if (btn.dataset.sort === state.sortBy) {
      indicator.textContent = state.direction === "asc" ? "▲" : "▼";
    } else {
      indicator.textContent = "";
    }
  });
}

function renderTableRows(rows) {
  if (rows.length === 0) {
    const msg = state.search.trim()
      ? "No students match your search query."
      : "No students enrolled yet. Click 'Add Student' to create the first record.";
    els.studentsTbody.innerHTML = `<tr><td colspan="8" class="table-state">${escapeHtml(msg)}</td></tr>`;
    return;
  }

  els.studentsTbody.innerHTML = rows
    .map((s) => {
      const fullName = `${s.firstName} ${s.lastName}`;
      const pct = Number(s.percentage ?? 0);
      const tier = scoreTier(pct);
      return `
        <tr data-row-id="${s.id}">
          <td>#${escapeHtml(s.id)}</td>
          <td>
            <div class="student-cell">
              <div class="avatar" style="background: ${avatarStyleFor(s.id)}">${escapeHtml(initialsOf(s.firstName, s.lastName))}</div>
              <div>
                <div class="student-name">${escapeHtml(fullName)}</div>
                <div class="student-sub">${escapeHtml(tier.label)}</div>
              </div>
            </div>
          </td>
          <td>
            <div>${escapeHtml(s.email)}</div>
            <div class="student-sub">${escapeHtml(s.phone || "No phone")}</div>
          </td>
          <td><span class="course-badge">${escapeHtml(s.course)}</span></td>
          <td>${escapeHtml(s.age)} yrs</td>
          <td>
            <div class="score-cell">
              <span class="tier-pill ${tier.cls}">${pct.toFixed(1)}%</span>
              <div class="score-track">
                <div class="score-fill" style="width: ${Math.min(100, Math.max(0, pct))}%; background: ${tier.color};"></div>
              </div>
            </div>
          </td>
          <td>${escapeHtml(formatDate(s.createdAt))}</td>
          <td class="actions-col">
            <div class="row-actions">
              <button class="btn btn-surface btn-sm" type="button" data-action="edit" data-id="${s.id}">Edit</button>
              <button class="btn btn-danger-outline btn-sm" type="button" data-action="delete" data-id="${s.id}" data-name="${escapeHtml(fullName)}">Delete</button>
            </div>
          </td>
        </tr>
      `;
    })
    .join("");
}

function renderCardGrid(rows) {
  if (rows.length === 0) {
    els.cardsViewWrap.innerHTML = '<div class="table-state">No students to display.</div>';
    return;
  }

  els.cardsViewWrap.innerHTML = rows
    .map((s) => {
      const fullName = `${s.firstName} ${s.lastName}`;
      const pct = Number(s.percentage ?? 0);
      const tier = scoreTier(pct);
      return `
        <article class="student-card" data-row-id="${s.id}">
          <div class="student-card-top">
            <div class="student-cell">
              <div class="avatar" style="background: ${avatarStyleFor(s.id)}">${escapeHtml(initialsOf(s.firstName, s.lastName))}</div>
              <div>
                <div class="student-name">${escapeHtml(fullName)}</div>
                <div class="student-sub">#${escapeHtml(s.id)} • ${escapeHtml(s.email)}</div>
              </div>
            </div>
            <span class="tier-pill ${tier.cls}">${pct.toFixed(1)}%</span>
          </div>
          <div><span class="course-badge">${escapeHtml(s.course)}</span></div>
          <div class="student-card-meta">
            <span>Age: <strong>${escapeHtml(s.age)}</strong></span>
            <span>Phone: <strong>${escapeHtml(s.phone || "--")}</strong></span>
          </div>
          <div class="student-card-actions">
            <button class="btn btn-surface btn-sm" type="button" data-action="edit" data-id="${s.id}">Edit</button>
            <button class="btn btn-danger-outline btn-sm" type="button" data-action="delete" data-id="${s.id}" data-name="${escapeHtml(fullName)}">Delete</button>
          </div>
        </article>
      `;
    })
    .join("");
}

function setViewMode(mode) {
  state.viewMode = mode;
  const isTable = mode === "table";
  els.viewTableBtn.classList.toggle("is-active", isTable);
  els.viewCardsBtn.classList.toggle("is-active", !isTable);
  els.tableViewWrap.hidden = !isTable;
  els.cardsViewWrap.hidden = isTable;
}

function openDrawer(student) {
  state.selectedStudent = student;
  const fullName = `${student.firstName} ${student.lastName}`;
  const pct = Number(student.percentage ?? 0);
  const tier = scoreTier(pct);

  els.drawerAvatar.textContent = initialsOf(student.firstName, student.lastName);
  els.drawerAvatar.style.background = avatarStyleFor(student.id);
  els.drawerTitle.textContent = fullName;
  els.drawerSubtitle.textContent = `Student ID #${student.id} • ${tier.label}`;

  els.drawerBody.innerHTML = `
    <div class="detail-item">
      <div class="detail-label">Academic Course</div>
      <div class="detail-value">${escapeHtml(student.course)}</div>
    </div>
    <div class="detail-item">
      <div class="detail-label">Performance Score</div>
      <div class="detail-value">${pct.toFixed(1)}% (${escapeHtml(tier.label)})</div>
    </div>
    <div class="detail-item">
      <div class="detail-label">Email Address</div>
      <div class="detail-value">${escapeHtml(student.email)}</div>
    </div>
    <div class="detail-item">
      <div class="detail-label">Phone Number</div>
      <div class="detail-value">${escapeHtml(student.phone || "Not provided")}</div>
    </div>
    <div class="detail-item">
      <div class="detail-label">Age</div>
      <div class="detail-value">${escapeHtml(student.age)} years</div>
    </div>
    <div class="detail-item">
      <div class="detail-label">Created / Updated</div>
      <div class="detail-value">${escapeHtml(formatDateTime(student.createdAt))}<br><span class="student-sub">Updated: ${escapeHtml(formatDateTime(student.updatedAt))}</span></div>
    </div>
  `;

  els.detailBackdrop.hidden = false;
}

function closeDrawer() {
  els.detailBackdrop.hidden = true;
  state.selectedStudent = null;
}

function clearFormErrors() {
  els.formErrorBanner.hidden = true;
  els.formErrorBanner.textContent = "";
  for (const field of FIELDS) {
    const errEl = document.querySelector(`[data-error-for="${field}"]`);
    if (errEl) errEl.textContent = "";
  }
}

function openStudentModal(student = null) {
  clearFormErrors();
  els.studentForm.reset();

  if (student) {
    state.editingId = student.id;
    els.modalTitle.textContent = `Edit Student #${student.id}`;
    els.saveStudentBtn.textContent = "Update Student";
    for (const field of FIELDS) {
      els.studentForm.elements[field].value = student[field] ?? "";
    }
  } else {
    state.editingId = null;
    els.modalTitle.textContent = "Enroll New Student";
    els.saveStudentBtn.textContent = "Save Student";
  }

  els.studentModal.hidden = false;
  els.studentForm.elements.firstName.focus();
}

function closeStudentModal() {
  els.studentModal.hidden = true;
  state.editingId = null;
}

function openDeleteModal(id, name) {
  state.deletingId = id;
  els.deleteConfirmText.textContent = `Delete "${name}" (#${id}) permanently from the registry?`;
  els.deleteModal.hidden = false;
}

function closeDeleteModal() {
  els.deleteModal.hidden = true;
  state.deletingId = null;
}

function readFormPayload() {
  const form = els.studentForm.elements;
  const phoneRaw = form.phone.value.trim();
  return {
    firstName: form.firstName.value.trim(),
    lastName: form.lastName.value.trim(),
    email: form.email.value.trim(),
    phone: phoneRaw ? phoneRaw : null,
    course: form.course.value.trim(),
    age: form.age.value === "" ? null : Number(form.age.value),
    percentage: form.percentage.value === "" ? null : Number(form.percentage.value),
  };
}

function validateClient(payload) {
  const errors = {};
  if (!payload.firstName) errors.firstName = "First name is required.";
  if (!payload.lastName) errors.lastName = "Last name is required.";
  if (!payload.email) errors.email = "Email is required.";
  if (payload.phone && !/^[0-9+() -]{7,20}$/.test(payload.phone)) {
    errors.phone = "Phone must contain 7 to 20 valid characters.";
  }
  if (!payload.course) errors.course = "Course is required.";
  if (payload.age === null || Number.isNaN(payload.age) || payload.age < 15 || payload.age > 100) {
    errors.age = "Age must be between 15 and 100.";
  }
  if (
    payload.percentage === null ||
    Number.isNaN(payload.percentage) ||
    payload.percentage < 0 ||
    payload.percentage > 100
  ) {
    errors.percentage = "Percentage must be between 0 and 100.";
  }
  return errors;
}

function displayFieldErrors(details) {
  for (const [field, message] of Object.entries(details)) {
    const errEl = document.querySelector(`[data-error-for="${field}"]`);
    if (errEl) errEl.textContent = message;
  }
}

async function handleFormSubmit(event) {
  event.preventDefault();
  clearFormErrors();

  const payload = readFormPayload();
  const clientErrors = validateClient(payload);
  if (Object.keys(clientErrors).length > 0) {
    displayFieldErrors(clientErrors);
    return;
  }

  els.saveStudentBtn.disabled = true;
  try {
    if (state.editingId !== null) {
      await apiFetch(`/api/students/${state.editingId}`, {
        method: "PUT",
        body: JSON.stringify(payload),
      });
      showToast("Student updated successfully.");
    } else {
      await apiFetch("/api/students", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      showToast("Student enrolled successfully.");
    }

    closeStudentModal();
    await Promise.all([loadSummary(), loadStudents()]);
  } catch (err) {
    if (err.data?.details) {
      displayFieldErrors(err.data.details);
    } else {
      els.formErrorBanner.textContent = err.message || "Could not save student.";
      els.formErrorBanner.hidden = false;
    }
  } finally {
    els.saveStudentBtn.disabled = false;
  }
}

async function handleRecordAction(event) {
  const actionBtn = event.target.closest("button[data-action]");
  if (actionBtn) {
    event.stopPropagation();
    const id = Number(actionBtn.dataset.id);
    if (actionBtn.dataset.action === "edit") {
      try {
        const student = await apiFetch(`/api/students/${id}`);
        openStudentModal(student);
      } catch (err) {
        showToast(err.message || "Failed to load student.", "error");
      }
    } else if (actionBtn.dataset.action === "delete") {
      openDeleteModal(id, actionBtn.dataset.name || "student");
    }
    return;
  }

  const rowEl = event.target.closest("[data-row-id]");
  if (rowEl) {
    const id = Number(rowEl.dataset.rowId);
    const localMatch = state.rows.find((s) => s.id === id);
    if (localMatch) {
      openDrawer(localMatch);
    }
  }
}

async function handleDeleteConfirm() {
  if (state.deletingId === null) return;
  els.confirmDeleteBtn.disabled = true;
  try {
    await apiFetch(`/api/students/${state.deletingId}`, { method: "DELETE" });
    showToast("Student record deleted.");
    if (state.selectedStudent?.id === state.deletingId) {
      closeDrawer();
    }
    closeDeleteModal();
    if (state.rows.length === 1 && state.page > 0) {
      state.page -= 1;
    }
    await Promise.all([loadSummary(), loadStudents()]);
  } catch (err) {
    showToast(err.message || "Delete failed.", "error");
  } finally {
    els.confirmDeleteBtn.disabled = false;
  }
}

function exportCurrentViewCsv() {
  if (state.rows.length === 0) {
    showToast("No student records on this page to export.", "error");
    return;
  }
  const headers = ["ID", "First Name", "Last Name", "Email", "Phone", "Course", "Age", "Percentage", "Created At"];
  const csvLines = [
    headers.join(","),
    ...state.rows.map((s) =>
      [s.id, s.firstName, s.lastName, s.email, s.phone || "", s.course, s.age, s.percentage, s.createdAt || ""]
        .map((v) => `"${String(v).replaceAll('"', '""')}"`)
        .join(",")
    ),
  ];
  const blob = new Blob([csvLines.join("\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `students-page-${state.page + 1}.csv`;
  a.click();
  URL.revokeObjectURL(url);
  showToast("Exported current page to CSV.");
}

function bindEvents() {
  els.themeToggleBtn.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme");
    applyTheme(current === "dark" ? "light" : "dark");
  });

  els.exportCsvBtn.addEventListener("click", exportCurrentViewCsv);
  els.addStudentBtn.addEventListener("click", () => openStudentModal(null));
  els.navAddStudent.addEventListener("click", () => openStudentModal(null));

  els.searchInput.addEventListener("input", () => {
    const value = els.searchInput.value;
    els.clearSearchBtn.hidden = value.length === 0;
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      state.search = value;
      state.page = 0;
      loadStudents();
    }, 240);
  });

  els.clearSearchBtn.addEventListener("click", () => {
    els.searchInput.value = "";
    els.clearSearchBtn.hidden = true;
    state.search = "";
    state.page = 0;
    loadStudents();
  });

  els.sortBySelect.addEventListener("change", () => {
    state.sortBy = els.sortBySelect.value;
    state.page = 0;
    loadStudents();
  });

  els.directionSelect.addEventListener("change", () => {
    state.direction = els.directionSelect.value;
    state.page = 0;
    loadStudents();
  });

  els.pageSizeSelect.addEventListener("change", () => {
    state.size = Number(els.pageSizeSelect.value);
    state.page = 0;
    loadStudents();
  });

  document.querySelectorAll(".th-sort").forEach((btn) => {
    btn.addEventListener("click", () => {
      const col = btn.dataset.sort;
      if (state.sortBy === col) {
        state.direction = state.direction === "asc" ? "desc" : "asc";
      } else {
        state.sortBy = col;
        state.direction = "asc";
      }
      els.sortBySelect.value = state.sortBy;
      els.directionSelect.value = state.direction;
      state.page = 0;
      loadStudents();
    });
  });

  els.viewTableBtn.addEventListener("click", () => setViewMode("table"));
  els.viewCardsBtn.addEventListener("click", () => setViewMode("cards"));

  els.prevPageBtn.addEventListener("click", () => {
    if (state.page > 0) {
      state.page -= 1;
      loadStudents();
    }
  });

  els.nextPageBtn.addEventListener("click", () => {
    state.page += 1;
    loadStudents();
  });

  els.studentsTbody.addEventListener("click", handleRecordAction);
  els.cardsViewWrap.addEventListener("click", handleRecordAction);

  els.closeDrawerBtn.addEventListener("click", closeDrawer);
  els.detailBackdrop.addEventListener("click", (e) => {
    if (e.target === els.detailBackdrop) closeDrawer();
  });
  els.drawerEditBtn.addEventListener("click", () => {
    if (!state.selectedStudent) return;
    const student = state.selectedStudent;
    closeDrawer();
    openStudentModal(student);
  });
  els.drawerDeleteBtn.addEventListener("click", () => {
    if (!state.selectedStudent) return;
    const s = state.selectedStudent;
    openDeleteModal(s.id, `${s.firstName} ${s.lastName}`);
  });

  document.querySelectorAll(".chip-btn").forEach((chip) => {
    chip.addEventListener("click", () => {
      els.studentForm.elements.course.value = chip.dataset.course;
    });
  });

  els.closeModalBtn.addEventListener("click", closeStudentModal);
  els.cancelModalBtn.addEventListener("click", closeStudentModal);
  els.studentForm.addEventListener("submit", handleFormSubmit);

  els.closeDeleteBtn.addEventListener("click", closeDeleteModal);
  els.cancelDeleteBtn.addEventListener("click", closeDeleteModal);
  els.confirmDeleteBtn.addEventListener("click", handleDeleteConfirm);

  document.addEventListener("keydown", (event) => {
    if (event.key === "/" && document.activeElement?.tagName !== "INPUT") {
      event.preventDefault();
      els.searchInput.focus();
    } else if (event.key === "Escape") {
      if (!els.deleteModal.hidden) closeDeleteModal();
      else if (!els.studentModal.hidden) closeStudentModal();
      else if (!els.detailBackdrop.hidden) closeDrawer();
    }
  });
}

initTheme();
bindEvents();
Promise.all([loadSummary(), loadStudents()]);
