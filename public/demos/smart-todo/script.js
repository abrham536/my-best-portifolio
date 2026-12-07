(function () {
  "use strict";

  const USERS_KEY = "smart-todo-users-v1";
  const ACTIVE_USER_KEY = "smart-todo-active-user-v1";
  const THEME_KEY = "smart-todo-theme-v1";

  const PRIORITY_RANK = { high: 3, medium: 2, low: 1 };
  const PRIORITY_CYCLE = { low: "medium", medium: "high", high: "low" };

  let users = loadUsers();
  let activeUser = loadActiveUser();
  let tasks = [];
  let notifications = [];

  let currentFilter = "all";
  let categoryFilter = "all";
  let searchQuery = "";
  let sortBy = "due";
  let editingTaskId = null;
  const expandedTaskIds = new Set();

  let undoSnapshot = null;
  let toastTimer = null;

  /* =========================================
     DOM Elements
     ========================================= */
  const root = document.documentElement;
  const themeToggle = document.getElementById("theme-toggle");
  const todayDateEl = document.getElementById("today-date");

  const notifToggleBtn = document.getElementById("notif-toggle");
  const notifPanelEl = document.getElementById("notif-panel");
  const notifUnreadBadgeEl = document.getElementById("notif-unread-badge");
  const notifListEl = document.getElementById("notif-list");
  const notifEmptyEl = document.getElementById("notif-empty");
  const enableBrowserNotifBtn = document.getElementById("enable-browser-notif-btn");
  const markAllReadBtn = document.getElementById("mark-all-read-btn");
  const clearReadNotifBtn = document.getElementById("clear-read-notif-btn");

  const accountBtn = document.getElementById("account-btn");
  const userAvatarEl = document.getElementById("user-avatar");
  const currentUserLabelEl = document.getElementById("current-user-label");

  const countTotalEl = document.getElementById("count-total");
  const countPendingEl = document.getElementById("count-pending");
  const countCompletedEl = document.getElementById("count-completed");
  const countOverdueEl = document.getElementById("count-overdue");
  const overduePillEl = document.getElementById("overdue-pill");
  const progressFillEl = document.getElementById("progress-fill");
  const progressTextEl = document.getElementById("progress-text");

  const taskForm = document.getElementById("task-form");
  const taskInput = document.getElementById("task-input");
  const taskDescriptionInput = document.getElementById("task-description");
  const taskDueInput = document.getElementById("task-due");
  const taskStatusInput = document.getElementById("task-status");
  const taskPriorityInput = document.getElementById("task-priority");
  const taskCategoryInput = document.getElementById("task-category");
  const formError = document.getElementById("form-error");

  const filterTabs = document.querySelectorAll(".tab-btn");
  const searchInput = document.getElementById("search-input");
  const categoryFilterEl = document.getElementById("category-filter");
  const sortSelect = document.getElementById("sort-select");

  const taskListEl = document.getElementById("task-list");
  const emptyStateEl = document.getElementById("empty-state");
  const emptyTitleEl = document.getElementById("empty-title");
  const emptySubtitleEl = document.getElementById("empty-subtitle");

  const toggleAllBtn = document.getElementById("toggle-all-btn");
  const clearCompletedBtn = document.getElementById("clear-completed-btn");
  const exportBtn = document.getElementById("export-btn");
  const importBtn = document.getElementById("import-btn");
  const importFileInput = document.getElementById("import-file");

  // Edit Modal
  const editModalBackdrop = document.getElementById("edit-modal");
  const editModalCloseBtn = document.getElementById("edit-modal-close");
  const editCancelBtn = document.getElementById("edit-cancel-btn");
  const editTaskForm = document.getElementById("edit-task-form");
  const editTaskIdLabel = document.getElementById("edit-task-id-label");
  const editTitleInput = document.getElementById("edit-title");
  const editDescriptionInput = document.getElementById("edit-description");
  const editDueInput = document.getElementById("edit-due");
  const editStatusInput = document.getElementById("edit-status");
  const editPriorityInput = document.getElementById("edit-priority");
  const editCategoryInput = document.getElementById("edit-category");
  const editFormError = document.getElementById("edit-form-error");

  // Account Modal
  const accountModalBackdrop = document.getElementById("account-modal");
  const accountModalCloseBtn = document.getElementById("account-modal-close");
  const accountListEl = document.getElementById("account-list");
  const registerUserForm = document.getElementById("register-user-form");
  const newUsernameInput = document.getElementById("new-username");
  const accountFormError = document.getElementById("account-form-error");

  // Toast
  const toastEl = document.getElementById("toast");
  const toastMessageEl = document.getElementById("toast-message");
  const toastUndoBtn = document.getElementById("toast-undo-btn");

  /* =========================================
     Date Helpers
     ========================================= */
  function toIsoDate(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function getTodayIso() {
    return toIsoDate(new Date());
  }

  function getTomorrowIso() {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return toIsoDate(d);
  }

  function formatDueDate(isoDate) {
    if (!isoDate) return "";
    const parts = isoDate.split("-");
    if (parts.length !== 3) return isoDate;
    const date = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    return date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  }

  function formatTimestamp(ms) {
    return new Date(ms).toLocaleString(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  /* =========================================
     Theme & Header Date
     ========================================= */
  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    if (themeToggle) {
      themeToggle.setAttribute(
        "aria-label",
        theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
      );
    }
  }

  const savedTheme = localStorage.getItem(THEME_KEY);
  const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme(savedTheme || (prefersDark ? "dark" : "light"));

  themeToggle.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
    localStorage.setItem(THEME_KEY, next);
  });

  if (todayDateEl) {
    todayDateEl.textContent = new Date().toLocaleDateString(undefined, {
      weekday: "long",
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  // Default new task due date to tomorrow so users can submit quickly or adjust
  taskDueInput.value = getTomorrowIso();

  /* =========================================
     Users & Per-User Storage (Section 5 & 7)
     ========================================= */
  function loadUsers() {
    try {
      const raw = localStorage.getItem(USERS_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    } catch {
      // ignore parse errors
    }
    const defaults = ["Demo User"];
    localStorage.setItem(USERS_KEY, JSON.stringify(defaults));
    return defaults;
  }

  function saveUsers() {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  function loadActiveUser() {
    const stored = localStorage.getItem(ACTIVE_USER_KEY);
    if (stored && users.includes(stored)) return stored;
    localStorage.setItem(ACTIVE_USER_KEY, users[0]);
    return users[0];
  }

  function userTasksKey(username) {
    return `smart-todo-tasks-v2:${username}`;
  }

  function userNotifsKey(username) {
    return `smart-todo-notifs-v2:${username}`;
  }

  function createStarterTasks() {
    const today = getTodayIso();
    const tomorrow = getTomorrowIso();
    return [
      {
        id: "TSK-101",
        title: "Present Smart To-Do List System",
        description: "Demonstrate adding, updating, deleting, and deadline notifications.",
        dueDate: tomorrow,
        status: "Pending",
        priority: "high",
        category: "Academic",
        createdAt: Date.now() - 120000,
        subtasks: [
          { id: "SUB-1", title: "Verify FR-01 through FR-04", done: true },
          { id: "SUB-2", title: "Check deadline notifications", done: false },
        ],
      },
      {
        id: "TSK-102",
        title: "Review SRS Acceptance Criteria",
        description: "Confirm title & due date validation and task status persistence.",
        dueDate: today,
        status: "Pending",
        priority: "medium",
        category: "Academic",
        createdAt: Date.now() - 240000,
        subtasks: [],
      },
      {
        id: "TSK-103",
        title: "Prepare Project Files (HTML, CSS, JS)",
        description: "Organize index.html, styles.css, and script.js in the project folder.",
        dueDate: today,
        status: "Completed",
        priority: "low",
        category: "Work",
        createdAt: Date.now() - 360000,
        subtasks: [],
      },
    ];
  }

  function generateTaskId() {
    let maxNum = 100;
    tasks.forEach((t) => {
      const match = /^TSK-(\d+)$/.exec(t.id);
      if (match) {
        maxNum = Math.max(maxNum, Number(match[1]));
      }
    });
    return `TSK-${maxNum + 1}`;
  }

  function createSubId() {
    return `SUB-${Date.now().toString(36)}-${Math.random().toString(16).slice(2, 6)}`;
  }

  function normalizeTask(raw, fallbackIndex = 0) {
    const status = raw.status === "Completed" || raw.completed === true ? "Completed" : "Pending";
    const priority = ["low", "medium", "high"].includes(raw.priority) ? raw.priority : "medium";
    const subtasks = Array.isArray(raw.subtasks)
      ? raw.subtasks
          .filter((s) => s && typeof s.title === "string" && s.title.trim())
          .map((s) => ({
            id: typeof s.id === "string" ? s.id : createSubId(),
            title: s.title.trim(),
            done: Boolean(s.done),
          }))
      : [];

    return {
      id: typeof raw.id === "string" && raw.id.trim() ? raw.id.trim() : `TSK-${101 + fallbackIndex}`,
      title: String(raw.title || "").trim(),
      description: typeof raw.description === "string" ? raw.description.trim() : "",
      dueDate: typeof raw.dueDate === "string" && raw.dueDate ? raw.dueDate : getTodayIso(),
      status,
      priority,
      category: typeof raw.category === "string" && raw.category ? raw.category : "General",
      createdAt: typeof raw.createdAt === "number" ? raw.createdAt : Date.now(),
      subtasks,
    };
  }

  function loadUserData(username) {
    const tKey = userTasksKey(username);
    const nKey = userNotifsKey(username);
    const rawTasks = localStorage.getItem(tKey);

    if (rawTasks === null && username === "Demo User") {
      tasks = createStarterTasks();
      localStorage.setItem(tKey, JSON.stringify(tasks));
    } else {
      try {
        const parsed = rawTasks ? JSON.parse(rawTasks) : [];
        tasks = Array.isArray(parsed)
          ? parsed.filter((t) => t && typeof t.title === "string" && t.title.trim()).map(normalizeTask)
          : [];
      } catch {
        tasks = [];
      }
    }

    try {
      const rawNotifs = localStorage.getItem(nKey);
      const parsedNotifs = rawNotifs ? JSON.parse(rawNotifs) : [];
      notifications = Array.isArray(parsedNotifs) ? parsedNotifs : [];
    } catch {
      notifications = [];
    }
  }

  function saveTasks() {
    localStorage.setItem(userTasksKey(activeUser), JSON.stringify(tasks));
  }

  function saveNotifications() {
    localStorage.setItem(userNotifsKey(activeUser), JSON.stringify(notifications));
  }

  function switchUser(username) {
    activeUser = username;
    localStorage.setItem(ACTIVE_USER_KEY, username);
    expandedTaskIds.clear();
    undoSnapshot = null;
    toastEl.hidden = true;
    loadUserData(activeUser);
    syncDeadlineNotifications(false);
    updateUserUI();
    render();
  }

  function updateUserUI() {
    currentUserLabelEl.textContent = activeUser;
    userAvatarEl.textContent = activeUser.charAt(0).toUpperCase();
  }

  /* =========================================
     Deadline Notification Engine (FR-04)
     ========================================= */
  function syncDeadlineNotifications(notifyBrowser = true) {
    const today = getTodayIso();
    const tomorrow = getTomorrowIso();
    let added = false;

    tasks.forEach((task) => {
      if (task.status !== "Pending" || !task.dueDate) return;

      let type = null;
      let message = "";
      let urgent = false;

      if (task.dueDate === tomorrow) {
        type = "1_day_before";
        message = `Reminder (1 day left): "${task.title}" [${task.id}] is due tomorrow (${formatDueDate(task.dueDate)}).`;
      } else if (task.dueDate === today) {
        type = "deadline_arrived";
        urgent = true;
        message = `Deadline arrived: "${task.title}" [${task.id}] is due today (${formatDueDate(task.dueDate)})!`;
      } else if (task.dueDate < today) {
        type = "overdue";
        urgent = true;
        message = `Overdue: "${task.title}" [${task.id}] was due on ${formatDueDate(task.dueDate)}.`;
      }

      if (!type) return;

      const dedupeKey = `${task.id}:${type}:${task.dueDate}`;
      const alreadyExists = notifications.some((n) => n.dedupeKey === dedupeKey);

      if (!alreadyExists) {
        const notif = {
          id: `NTF-${Date.now().toString(36)}-${Math.random().toString(16).slice(2, 5)}`,
          dedupeKey,
          taskId: task.id,
          message,
          urgent,
          createdAt: Date.now(),
          read: false,
        };
        notifications.unshift(notif);
        added = true;

        if (
          notifyBrowser &&
          "Notification" in window &&
          window.Notification.permission === "granted"
        ) {
          new window.Notification("Smart To-Do List Reminder", { body: message });
        }
      }
    });

    if (added) {
      saveNotifications();
    }
    renderNotifications();
  }

  function renderNotifications() {
    const unreadCount = notifications.filter((n) => !n.read).length;
    notifUnreadBadgeEl.textContent = unreadCount;
    notifUnreadBadgeEl.hidden = unreadCount === 0;

    markAllReadBtn.disabled = unreadCount === 0;
    clearReadNotifBtn.disabled = notifications.every((n) => !n.read);

    notifListEl.innerHTML = "";
    if (notifications.length === 0) {
      notifEmptyEl.hidden = false;
      return;
    }

    notifEmptyEl.hidden = true;
    const fragment = document.createDocumentFragment();

    notifications.forEach((notif) => {
      const li = document.createElement("li");
      li.className = `notif-item${notif.read ? "" : " unread"}${notif.urgent ? " urgent" : ""}`;

      const body = document.createElement("div");
      body.className = "notif-body";

      const msg = document.createElement("span");
      msg.className = "notif-message";
      msg.textContent = notif.message;

      const meta = document.createElement("span");
      meta.className = "notif-meta";
      meta.textContent = `${notif.read ? "Read" : "Unread"} • ${formatTimestamp(notif.createdAt)}`;

      body.appendChild(msg);
      body.appendChild(meta);

      const toggleBtn = document.createElement("button");
      toggleBtn.type = "button";
      toggleBtn.className = "action-btn";
      toggleBtn.textContent = notif.read ? "Mark Unread" : "Mark Read";
      toggleBtn.addEventListener("click", () => {
        notifications = notifications.map((n) =>
          n.id === notif.id ? { ...n, read: !n.read } : n
        );
        saveNotifications();
        renderNotifications();
      });

      li.appendChild(body);
      li.appendChild(toggleBtn);
      fragment.appendChild(li);
    });

    notifListEl.appendChild(fragment);
  }

  function updateBrowserAlertButton() {
    if (!("Notification" in window)) {
      enableBrowserNotifBtn.hidden = true;
      return;
    }
    if (window.Notification.permission === "granted") {
      enableBrowserNotifBtn.textContent = "Browser Alerts: On";
      enableBrowserNotifBtn.disabled = true;
    } else if (window.Notification.permission === "denied") {
      enableBrowserNotifBtn.textContent = "Browser Alerts: Blocked";
      enableBrowserNotifBtn.disabled = true;
    } else {
      enableBrowserNotifBtn.textContent = "Enable Browser Alerts";
      enableBrowserNotifBtn.disabled = false;
    }
  }

  /* =========================================
     Toast & Undo
     ========================================= */
  function showToast(message, snapshot = null) {
    clearTimeout(toastTimer);
    undoSnapshot = snapshot;
    toastMessageEl.textContent = message;
    toastUndoBtn.hidden = !snapshot;
    toastEl.hidden = false;

    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
      undoSnapshot = null;
    }, 5000);
  }

  toastUndoBtn.addEventListener("click", () => {
    if (!undoSnapshot) return;
    tasks = undoSnapshot;
    undoSnapshot = null;
    clearTimeout(toastTimer);
    toastEl.hidden = true;
    saveTasks();
    syncDeadlineNotifications(false);
    render();
  });

  /* =========================================
     Filtering, Sorting & Stats
     ========================================= */
  function getVisibleTasks() {
    const query = searchQuery.trim().toLowerCase();

    const filtered = tasks.filter((task) => {
      if (currentFilter !== "all" && task.status !== currentFilter) return false;
      if (categoryFilter !== "all" && task.category !== categoryFilter) return false;
      if (query) {
        const subText = task.subtasks.map((s) => s.title).join(" ");
        const hay = `${task.id} ${task.title} ${task.description} ${task.category} ${subText}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    return filtered.sort((a, b) => {
      if (sortBy === "priority") {
        const diff = (PRIORITY_RANK[b.priority] || 0) - (PRIORITY_RANK[a.priority] || 0);
        if (diff !== 0) return diff;
      } else if (sortBy === "due") {
        if (a.dueDate && b.dueDate) {
          const cmp = a.dueDate.localeCompare(b.dueDate);
          if (cmp !== 0) return cmp;
        }
      }
      return b.createdAt - a.createdAt;
    });
  }

  function updateStats() {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === "Completed").length;
    const pending = total - completed;
    const today = getTodayIso();
    const overdue = tasks.filter((t) => t.status === "Pending" && t.dueDate && t.dueDate < today).length;
    const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

    countTotalEl.textContent = total;
    countPendingEl.textContent = pending;
    countCompletedEl.textContent = completed;
    countOverdueEl.textContent = overdue;
    overduePillEl.hidden = overdue === 0;

    progressFillEl.style.width = `${percent}%`;
    progressTextEl.textContent = `${percent}%`;

    const allCompleted = total > 0 && completed === total;
    toggleAllBtn.textContent = allCompleted ? "Mark All Pending" : "Complete All";
    toggleAllBtn.disabled = total === 0;
    clearCompletedBtn.disabled = completed === 0;
    exportBtn.disabled = total === 0;
  }

  /* =========================================
     Render Task List & Subtasks
     ========================================= */
  function createSubtasksPanel(task) {
    const panel = document.createElement("div");
    panel.className = "subtasks-panel";

    const list = document.createElement("ul");
    list.className = "subtask-list";

    task.subtasks.forEach((sub) => {
      const subItem = document.createElement("li");
      subItem.className = `subtask-item${sub.done ? " done" : ""}`;

      const label = document.createElement("label");
      label.className = "subtask-label";

      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.checked = sub.done;
      cb.addEventListener("change", () => toggleSubtask(task.id, sub.id));

      const span = document.createElement("span");
      span.className = "subtask-text";
      span.textContent = sub.title;

      label.appendChild(cb);
      label.appendChild(span);

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "subtask-remove";
      removeBtn.setAttribute("aria-label", `Remove step "${sub.title}"`);
      removeBtn.textContent = "×";
      removeBtn.addEventListener("click", () => deleteSubtask(task.id, sub.id));

      subItem.appendChild(label);
      subItem.appendChild(removeBtn);
      list.appendChild(subItem);
    });

    const form = document.createElement("form");
    form.className = "subtask-form";

    const input = document.createElement("input");
    input.type = "text";
    input.placeholder = "Add a step...";
    input.maxLength = 100;
    input.setAttribute("aria-label", `New step for "${task.title}"`);

    const addBtn = document.createElement("button");
    addBtn.type = "submit";
    addBtn.textContent = "Add";

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const val = input.value.trim();
      if (!val) return;
      addSubtask(task.id, val);
    });

    form.appendChild(input);
    form.appendChild(addBtn);

    panel.appendChild(list);
    panel.appendChild(form);
    return panel;
  }

  function createTaskElement(task) {
    const isCompleted = task.status === "Completed";
    const li = document.createElement("li");
    li.className = `task-item${isCompleted ? " completed" : ""}`;
    li.dataset.id = task.id;

    const mainRow = document.createElement("div");
    mainRow.className = "task-main";

    const left = document.createElement("div");
    left.className = "task-left";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-checkbox";
    checkbox.checked = isCompleted;
    checkbox.setAttribute(
      "aria-label",
      `Mark "${task.title}" as ${isCompleted ? "Pending" : "Completed"}`
    );
    checkbox.addEventListener("change", () => toggleTaskStatus(task.id));

    const content = document.createElement("div");
    content.className = "task-content";

    const titleRow = document.createElement("div");
    titleRow.className = "task-title-row";

    const idBadge = document.createElement("span");
    idBadge.className = "task-id";
    idBadge.textContent = task.id;

    const titleEl = document.createElement("span");
    titleEl.className = "task-title";
    titleEl.textContent = task.title;

    titleRow.appendChild(idBadge);
    titleRow.appendChild(titleEl);
    content.appendChild(titleRow);

    if (task.description) {
      const descEl = document.createElement("p");
      descEl.className = "task-description";
      descEl.textContent = task.description;
      content.appendChild(descEl);
    }

    const meta = document.createElement("div");
    meta.className = "task-meta";

    const statusBadge = document.createElement("span");
    statusBadge.className = `badge ${isCompleted ? "badge-status-completed" : "badge-status-pending"}`;
    statusBadge.textContent = task.status;
    meta.appendChild(statusBadge);

    const priorityBtn = document.createElement("button");
    priorityBtn.type = "button";
    priorityBtn.className = `badge badge-priority badge-${task.priority}`;
    priorityBtn.textContent = task.priority;
    priorityBtn.title = "Click to cycle priority";
    priorityBtn.addEventListener("click", () => cyclePriority(task.id));
    meta.appendChild(priorityBtn);

    if (task.category) {
      const catBadge = document.createElement("span");
      catBadge.className = "badge badge-category";
      catBadge.textContent = task.category;
      meta.appendChild(catBadge);
    }

    if (task.subtasks.length > 0) {
      const doneCount = task.subtasks.filter((s) => s.done).length;
      const subBadge = document.createElement("span");
      subBadge.className = "badge badge-subcount";
      subBadge.textContent = `${doneCount}/${task.subtasks.length} steps`;
      meta.appendChild(subBadge);
    }

    if (task.dueDate) {
      const today = getTodayIso();
      const tomorrow = getTomorrowIso();
      const dueBadge = document.createElement("span");

      if (!isCompleted && task.dueDate < today) {
        dueBadge.className = "badge-due overdue";
        dueBadge.textContent = `Overdue: ${formatDueDate(task.dueDate)}`;
      } else if (!isCompleted && task.dueDate === today) {
        dueBadge.className = "badge-due due-today";
        dueBadge.textContent = `Due Today (${formatDueDate(task.dueDate)})`;
      } else if (!isCompleted && task.dueDate === tomorrow) {
        dueBadge.className = "badge-due due-tomorrow";
        dueBadge.textContent = `Due Tomorrow (${formatDueDate(task.dueDate)})`;
      } else {
        dueBadge.className = "badge-due";
        dueBadge.textContent = `Due: ${formatDueDate(task.dueDate)}`;
      }
      meta.appendChild(dueBadge);
    }

    content.appendChild(meta);
    left.appendChild(checkbox);
    left.appendChild(content);

    const actions = document.createElement("div");
    actions.className = "task-actions";

    const isExpanded = expandedTaskIds.has(task.id);
    const subBtn = document.createElement("button");
    subBtn.type = "button";
    subBtn.className = `action-btn${isExpanded ? " is-open" : ""}`;
    subBtn.textContent = isExpanded ? "Hide Steps" : "Steps";
    subBtn.setAttribute("aria-expanded", String(isExpanded));
    subBtn.addEventListener("click", () => toggleSubtasksDrawer(task.id));

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "action-btn";
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", () => openEditModal(task.id));

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "action-btn delete";
    deleteBtn.textContent = "Delete";
    deleteBtn.addEventListener("click", () => deleteTask(task.id));

    actions.appendChild(subBtn);
    actions.appendChild(editBtn);
    actions.appendChild(deleteBtn);

    mainRow.appendChild(left);
    mainRow.appendChild(actions);
    li.appendChild(mainRow);

    if (isExpanded) {
      li.appendChild(createSubtasksPanel(task));
    }

    return li;
  }

  function render() {
    updateStats();

    const visible = getVisibleTasks();
    taskListEl.innerHTML = "";

    if (visible.length === 0) {
      emptyStateEl.hidden = false;
      if (tasks.length === 0) {
        emptyTitleEl.textContent = "No tasks yet";
        emptySubtitleEl.textContent = "Add your first task above to get started.";
      } else {
        emptyTitleEl.textContent = "No matching tasks";
        emptySubtitleEl.textContent = "Try switching status tabs, category, or clearing your search.";
      }
      return;
    }

    emptyStateEl.hidden = true;
    const fragment = document.createDocumentFragment();
    visible.forEach((task) => fragment.appendChild(createTaskElement(task)));
    taskListEl.appendChild(fragment);
  }

  /* =========================================
     Task & Subtask CRUD
     ========================================= */
  function addTask(title, description, dueDate, status, priority, category) {
    tasks.unshift({
      id: generateTaskId(),
      title,
      description,
      dueDate,
      status,
      priority,
      category,
      createdAt: Date.now(),
      subtasks: [],
    });
    saveTasks();
    syncDeadlineNotifications(true);
    render();
  }

  function toggleTaskStatus(id) {
    tasks = tasks.map((task) =>
      task.id === id
        ? { ...task, status: task.status === "Completed" ? "Pending" : "Completed" }
        : task
    );
    saveTasks();
    syncDeadlineNotifications(false);
    render();
  }

  function cyclePriority(id) {
    tasks = tasks.map((task) =>
      task.id === id
        ? { ...task, priority: PRIORITY_CYCLE[task.priority] || "medium" }
        : task
    );
    saveTasks();
    render();
  }

  function deleteTask(id) {
    const snapshot = structuredClone(tasks);
    const removed = tasks.find((t) => t.id === id);
    tasks = tasks.filter((task) => task.id !== id);
    expandedTaskIds.delete(id);
    saveTasks();
    render();
    showToast(`Deleted "${removed ? removed.title : "task"}"`, snapshot);
  }

  function toggleSubtasksDrawer(id) {
    if (expandedTaskIds.has(id)) {
      expandedTaskIds.delete(id);
    } else {
      expandedTaskIds.add(id);
    }
    render();
  }

  function addSubtask(taskId, title) {
    tasks = tasks.map((task) =>
      task.id === taskId
        ? {
            ...task,
            subtasks: [...task.subtasks, { id: createSubId(), title, done: false }],
          }
        : task
    );
    saveTasks();
    render();
    const nextInput = taskListEl.querySelector(`.task-item[data-id="${taskId}"] .subtask-form input`);
    if (nextInput) nextInput.focus();
  }

  function toggleSubtask(taskId, subId) {
    tasks = tasks.map((task) => {
      if (task.id !== taskId) return task;
      const subtasks = task.subtasks.map((s) =>
        s.id === subId ? { ...s, done: !s.done } : s
      );
      return { ...task, subtasks };
    });
    saveTasks();
    render();
  }

  function deleteSubtask(taskId, subId) {
    tasks = tasks.map((task) =>
      task.id === taskId
        ? { ...task, subtasks: task.subtasks.filter((s) => s.id !== subId) }
        : task
    );
    saveTasks();
    render();
  }

  function toggleAllTasks() {
    if (tasks.length === 0) return;
    const allCompleted = tasks.every((t) => t.status === "Completed");
    const nextStatus = allCompleted ? "Pending" : "Completed";
    tasks = tasks.map((t) => ({ ...t, status: nextStatus }));
    saveTasks();
    syncDeadlineNotifications(false);
    render();
  }

  function clearCompleted() {
    const completedCount = tasks.filter((t) => t.status === "Completed").length;
    if (completedCount === 0) return;
    const snapshot = structuredClone(tasks);
    tasks = tasks.filter((task) => task.status !== "Completed");
    saveTasks();
    render();
    showToast(`Cleared ${completedCount} completed task${completedCount > 1 ? "s" : ""}`, snapshot);
  }

  /* =========================================
     Edit Task Modal (FR-03)
     ========================================= */
  function openEditModal(taskId) {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    editingTaskId = taskId;
    editTaskIdLabel.textContent = `Task ID: ${task.id}`;
    editTitleInput.value = task.title;
    editDescriptionInput.value = task.description;
    editDueInput.value = task.dueDate;
    editStatusInput.value = task.status;
    editPriorityInput.value = task.priority;
    editCategoryInput.value = task.category;
    editFormError.textContent = "";

    editModalBackdrop.hidden = false;
    document.body.style.overflow = "hidden";
    editTitleInput.focus();
  }

  function closeEditModal() {
    editModalBackdrop.hidden = true;
    document.body.style.overflow = "";
    editingTaskId = null;
  }

  editTaskForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!editingTaskId) return;

    const title = editTitleInput.value.trim();
    const description = editDescriptionInput.value.trim();
    const dueDate = editDueInput.value;

    if (!title) {
      editFormError.textContent = "Task title cannot be empty.";
      editTitleInput.focus();
      return;
    }

    if (!dueDate) {
      editFormError.textContent = "Please choose a due date.";
      editDueInput.focus();
      return;
    }

    tasks = tasks.map((task) =>
      task.id === editingTaskId
        ? {
            ...task,
            title,
            description,
            dueDate,
            status: editStatusInput.value,
            priority: editPriorityInput.value,
            category: editCategoryInput.value,
          }
        : task
    );

    saveTasks();
    closeEditModal();
    syncDeadlineNotifications(true);
    render();
    showToast("Task updated.");
  });

  editModalCloseBtn.addEventListener("click", closeEditModal);
  editCancelBtn.addEventListener("click", closeEditModal);
  editModalBackdrop.addEventListener("click", (e) => {
    if (e.target === editModalBackdrop) closeEditModal();
  });

  /* =========================================
     Account Modal
     ========================================= */
  function renderAccountList() {
    accountListEl.innerHTML = "";
    users.forEach((username) => {
      const row = document.createElement("div");
      row.className = `account-row${username === activeUser ? " active" : ""}`;

      const nameSpan = document.createElement("span");
      nameSpan.className = "account-row-name";
      nameSpan.textContent = username;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = username === activeUser ? "btn btn-primary" : "btn btn-subtle";
      btn.style.padding = "0.35rem 0.75rem";
      btn.style.fontSize = "0.82rem";
      btn.textContent = username === activeUser ? "Active" : "Switch";
      btn.disabled = username === activeUser;
      btn.addEventListener("click", () => {
        switchUser(username);
        closeAccountModal();
        showToast(`Switched to ${username}`);
      });

      row.appendChild(nameSpan);
      row.appendChild(btn);
      accountListEl.appendChild(row);
    });
  }

  function openAccountModal() {
    accountFormError.textContent = "";
    newUsernameInput.value = "";
    renderAccountList();
    accountModalBackdrop.hidden = false;
    document.body.style.overflow = "hidden";
    newUsernameInput.focus();
  }

  function closeAccountModal() {
    accountModalBackdrop.hidden = true;
    document.body.style.overflow = "";
  }

  accountBtn.addEventListener("click", openAccountModal);
  accountModalCloseBtn.addEventListener("click", closeAccountModal);
  accountModalBackdrop.addEventListener("click", (e) => {
    if (e.target === accountModalBackdrop) closeAccountModal();
  });

  registerUserForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = newUsernameInput.value.trim();
    if (name.length < 2) {
      accountFormError.textContent = "Please enter at least 2 characters.";
      newUsernameInput.focus();
      return;
    }

    if (!users.includes(name)) {
      users.push(name);
      saveUsers();
    }

    switchUser(name);
    closeAccountModal();
    showToast(`Signed in as ${name}`);
  });

  /* =========================================
     Export & Import JSON (Backup & Recovery)
     ========================================= */
  function exportTasks() {
    const blob = new Blob([JSON.stringify(tasks, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `smart-todo-${activeUser.toLowerCase().replace(/\s+/g, "-")}-${getTodayIso()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Exported ${tasks.length} task${tasks.length === 1 ? "" : "s"}`);
  }

  function importTasks(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || "[]"));
        if (!Array.isArray(parsed)) throw new Error("Invalid format");
        const valid = parsed
          .filter((item) => item && typeof item.title === "string" && item.title.trim())
          .map(normalizeTask);
        const snapshot = structuredClone(tasks);
        tasks = valid;
        saveTasks();
        syncDeadlineNotifications(false);
        render();
        showToast(`Imported ${valid.length} task${valid.length === 1 ? "" : "s"}`, snapshot);
      } catch {
        showToast("Could not import file — invalid JSON format.");
      } finally {
        importFileInput.value = "";
      }
    };
    reader.readAsText(file);
  }

  /* =========================================
     Event Listeners & Shortcuts
     ========================================= */
  taskForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const title = taskInput.value.trim();
    const description = taskDescriptionInput.value.trim();
    const dueDate = taskDueInput.value;

    if (!title) {
      formError.textContent = "Task title is required.";
      taskInput.focus();
      return;
    }

    if (!dueDate) {
      formError.textContent = "Due date is required before saving a task.";
      taskDueInput.focus();
      return;
    }

    formError.textContent = "";
    addTask(
      title,
      description,
      dueDate,
      taskStatusInput.value,
      taskPriorityInput.value,
      taskCategoryInput.value
    );

    taskInput.value = "";
    taskDescriptionInput.value = "";
    taskStatusInput.value = "Pending";
    taskDueInput.value = getTomorrowIso();
    taskInput.focus();
  });

  taskInput.addEventListener("input", () => {
    if (formError.textContent && taskInput.value.trim()) {
      formError.textContent = "";
    }
  });

  notifToggleBtn.addEventListener("click", () => {
    const nextHidden = !notifPanelEl.hidden;
    notifPanelEl.hidden = nextHidden;
    notifToggleBtn.setAttribute("aria-expanded", String(!nextHidden));
  });

  enableBrowserNotifBtn.addEventListener("click", async () => {
    if (!("Notification" in window)) return;
    await window.Notification.requestPermission();
    updateBrowserAlertButton();
  });

  markAllReadBtn.addEventListener("click", () => {
    notifications = notifications.map((n) => ({ ...n, read: true }));
    saveNotifications();
    renderNotifications();
  });

  clearReadNotifBtn.addEventListener("click", () => {
    notifications = notifications.filter((n) => !n.read);
    saveNotifications();
    renderNotifications();
  });

  filterTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      currentFilter = tab.dataset.filter;
      filterTabs.forEach((btn) => {
        const active = btn === tab;
        btn.classList.toggle("active", active);
        btn.setAttribute("aria-selected", String(active));
      });
      render();
    });
  });

  searchInput.addEventListener("input", (event) => {
    searchQuery = event.target.value;
    render();
  });

  categoryFilterEl.addEventListener("change", (event) => {
    categoryFilter = event.target.value;
    render();
  });

  sortSelect.addEventListener("change", (event) => {
    sortBy = event.target.value;
    render();
  });

  toggleAllBtn.addEventListener("click", toggleAllTasks);
  clearCompletedBtn.addEventListener("click", clearCompleted);
  exportBtn.addEventListener("click", exportTasks);
  importBtn.addEventListener("click", () => importFileInput.click());
  importFileInput.addEventListener("change", (e) => importTasks(e.target.files[0]));

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (!editModalBackdrop.hidden) closeEditModal();
      if (!accountModalBackdrop.hidden) closeAccountModal();
      return;
    }

    const tag = document.activeElement ? document.activeElement.tagName : "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (event.metaKey || event.ctrlKey || event.altKey) return;

    if (event.key === "/") {
      event.preventDefault();
      searchInput.focus();
    } else if (event.key.toLowerCase() === "n") {
      event.preventDefault();
      taskInput.focus();
    }
  });

  /* =========================================
     Initial Load & Periodic Deadline Check
     ========================================= */
  loadUserData(activeUser);
  updateUserUI();
  updateBrowserAlertButton();
  syncDeadlineNotifications(false);
  render();

  // Re-check deadlines every 60 seconds while open
  setInterval(() => syncDeadlineNotifications(true), 60000);
})();
