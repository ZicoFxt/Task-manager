/* =========================
   1. CONSTANTES Y CONFIGURACIÓN
========================= */

const STORAGE_KEY = "taskManagerTasks";

const PRIORITY_LABELS = {
    high: "Alta",
    medium: "Media",
    low: "Baja"
};

const STATUS_LABELS = {
    pending: "Pendiente",
    "in-progress": "En progreso",
    completed: "Completada"
};

const CATEGORY_LABELS = {
    general: "General",
    work: "Trabajo",
    study: "Estudio",
    dev: "Desarrollo",
    personal: "Personal"
};

/* =========================
   2. REFERENCIAS AL DOM
========================= */

// Navegación
const navLinks = document.querySelectorAll(".nav-link");

// Formulario de creación
const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const priorityInput = document.getElementById("task-priority");
const categoryInput = document.getElementById("task-category");
const statusInput = document.getElementById("task-status");
const dueDateInput = document.getElementById("task-due-date");
const descriptionInput = document.getElementById("task-description");
const formError = document.getElementById("form-error");

// Controles de búsqueda, filtros y ordenamiento
const searchInput = document.getElementById("search-input");
const filterButtons = document.querySelectorAll(".filter-btn");
const filterPriorityInput = document.getElementById("filter-priority");
const filterCategoryInput = document.getElementById("filter-category");
const sortInput = document.getElementById("task-sort");
const resetFiltersBtn = document.getElementById("reset-filters-btn");
const filteredCountEl = document.getElementById("filtered-count");
const taskList = document.getElementById("task-list");

// Estadísticas y analítica
const totalTasksEl = document.getElementById("total-tasks");
const pendingTasksEl = document.getElementById("pending-tasks");
const inProgressTasksEl = document.getElementById("in-progress-tasks");
const completedTasksEl = document.getElementById("completed-tasks");

const progressChartEl = document.getElementById("progress-chart");
const progressPercentEl = document.getElementById("progress-percent");
const productivityBadgeEl = document.getElementById("productivity-badge");
const progressRatioEl = document.getElementById("progress-ratio");
const progressBarTextEl = document.getElementById("progress-bar-text");
const progressBarTrackEl = document.getElementById("progress-bar-track");
const progressBarFillEl = document.getElementById("progress-bar-fill");
const progressCompletedEl = document.getElementById("progress-completed");
const progressInProgressEl = document.getElementById("progress-in-progress");
const progressPendingEl = document.getElementById("progress-pending");

const priorityChartBarsEl = document.getElementById("priority-chart-bars");
const categoryChartBarsEl = document.getElementById("category-chart-bars");
const recentTasksListEl = document.getElementById("recent-tasks-list");

// Modal de edición
const editModal = document.getElementById("edit-modal");
const editForm = document.getElementById("edit-form");
const closeEditModalBtn = document.getElementById("close-edit-modal");
const cancelEditBtn = document.getElementById("cancel-edit-btn");
const editTaskIdInput = document.getElementById("edit-task-id");
const editTaskTitleInput = document.getElementById("edit-task-title");
const editTaskPriorityInput = document.getElementById("edit-task-priority");
const editTaskCategoryInput = document.getElementById("edit-task-category");
const editTaskStatusInput = document.getElementById("edit-task-status");
const editTaskDueDateInput = document.getElementById("edit-task-due-date");
const editTaskDescriptionInput = document.getElementById("edit-task-description");
const editFormError = document.getElementById("edit-form-error");

// Modal de confirmación
const confirmModal = document.getElementById("confirm-modal");
const closeConfirmModalBtn = document.getElementById("close-confirm-modal");
const cancelDeleteBtn = document.getElementById("cancel-delete-btn");
const confirmDeleteBtn = document.getElementById("confirm-delete-btn");
const confirmModalMessage = document.getElementById("confirm-modal-message");

// Notificaciones
const toastContainer = document.getElementById("toast-container");

/* =========================
   3. ESTADO DE LA APLICACIÓN
========================= */

const state = {
    tasks: [],
    statusFilter: "all",
    priorityFilter: "all",
    categoryFilter: "all",
    searchTerm: "",
    sortBy: "default",
    taskIdToDelete: null
};

/* =========================
   4. UTILIDADES Y PERSISTENCIA
========================= */

function generateId() {
    return `task_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

function formatCurrentDate() {
    return new Date().toLocaleDateString("es-EC", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric"
    });
}

function parseLocalDate(dateString) {
    if (!dateString || typeof dateString !== "string") return null;
    const parts = dateString.split("-").map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
    const [year, month, day] = parts;
    return new Date(year, month - 1, day);
}

function formatDisplayDate(dateString) {
    const date = parseLocalDate(dateString);
    if (!date) return "";
    return date.toLocaleDateString("es-EC", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}

function getDueDateInfo(dueDateString, isCompleted) {
    const dueDate = parseLocalDate(dueDateString);
    if (!dueDate) return null;

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const diffMs = dueDate.getTime() - today.getTime();
    const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));
    const formatted = formatDisplayDate(dueDateString);

    if (isCompleted) {
        return {
            label: `Límite: ${formatted}`,
            modifier: "",
            isOverdue: false
        };
    }

    if (diffDays < 0) {
        return {
            label: `Vencida (${formatted})`,
            modifier: "due-overdue",
            isOverdue: true
        };
    }

    if (diffDays === 0) {
        return {
            label: `Vence hoy (${formatted})`,
            modifier: "due-soon",
            isOverdue: false
        };
    }

    if (diffDays <= 2) {
        return {
            label: `Vence pronto (${formatted})`,
            modifier: "due-soon",
            isOverdue: false
        };
    }

    return {
        label: `Límite: ${formatted}`,
        modifier: "",
        isOverdue: false
    };
}

function normalizeTask(rawTask, index, totalCount) {
    const validPriorities = ["high", "medium", "low"];
    const validStatuses = ["pending", "in-progress", "completed"];
    const validCategories = ["general", "work", "study", "dev", "personal"];

    const derivedStatus = validStatuses.includes(rawTask.status)
        ? rawTask.status
        : rawTask.completed
            ? "completed"
            : "pending";

    const priority = validPriorities.includes(rawTask.priority)
        ? rawTask.priority
        : "medium";

    const category = validCategories.includes(rawTask.category)
        ? rawTask.category
        : "general";

    const fallbackTimestamp = Date.now() - (totalCount - index) * 1000;

    return {
        id: rawTask.id || generateId(),
        text: String(rawTask.text || "").trim(),
        description: String(rawTask.description || "").trim(),
        status: derivedStatus,
        completed: derivedStatus === "completed",
        priority,
        category,
        dueDate: rawTask.dueDate || "",
        createdAt: rawTask.createdAt || formatCurrentDate(),
        createdTimestamp: typeof rawTask.createdTimestamp === "number"
            ? rawTask.createdTimestamp
            : fallbackTimestamp,
        updatedAt: rawTask.updatedAt || null
    };
}

function loadTasks() {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (!stored) return [];

        const parsed = JSON.parse(stored);
        if (!Array.isArray(parsed)) return [];

        let requiresMigration = false;
        const normalized = parsed
            .filter(item => item && typeof item.text === "string" && item.text.trim() !== "")
            .map((item, idx) => {
                if (!item.id || !item.status || typeof item.createdTimestamp !== "number") {
                    requiresMigration = true;
                }
                return normalizeTask(item, idx, parsed.length);
            });

        if (requiresMigration) {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
        }

        return normalized;
    } catch (error) {
        console.error("Error al leer LocalStorage:", error);
        return [];
    }
}

function saveTasks() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state.tasks));
    } catch (error) {
        console.error("Error al guardar en LocalStorage:", error);
        showToast("No se pudieron guardar los cambios en el navegador.", "danger");
    }
}

/* =========================
   5. NOTIFICACIONES TOAST
========================= */

function showToast(message, type = "info") {
    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    toast.setAttribute("role", "status");

    const textSpan = document.createElement("span");
    textSpan.textContent = message;

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "modal-close";
    closeBtn.setAttribute("aria-label", "Cerrar notificación");
    closeBtn.textContent = "×";

    const removeToast = () => {
        if (toast.parentElement) {
            toast.remove();
        }
    };

    closeBtn.addEventListener("click", removeToast);

    toast.appendChild(textSpan);
    toast.appendChild(closeBtn);
    toastContainer.appendChild(toast);

    setTimeout(removeToast, 3200);
}

/* =========================
   6. VALIDACIÓN Y DUPLICADOS
========================= */

function validateTaskData(title, excludeTaskId = null) {
    const cleanTitle = title.trim();

    if (cleanTitle === "") {
        return "El título de la tarea es obligatorio.";
    }

    if (cleanTitle.length < 3) {
        return "El título debe tener al menos 3 caracteres.";
    }

    const normalizedTitle = cleanTitle.toLowerCase();
    const isDuplicate = state.tasks.some(task =>
        task.id !== excludeTaskId &&
        task.status !== "completed" &&
        task.text.toLowerCase() === normalizedTitle
    );

    if (isDuplicate) {
        return "Ya existe una tarea activa con ese mismo título.";
    }

    return "";
}

/* =========================
   7. DASHBOARD Y ESTADÍSTICAS
========================= */

function getProductivityLabel(total, percentage) {
    if (total === 0) return "Sin actividad";
    if (percentage === 100) return "Objetivo cumplido";
    if (percentage >= 75) return "Alta productividad";
    if (percentage >= 40) return "Buen ritmo";
    return "En marcha";
}

function renderBarGroup(container, items, total) {
    container.innerHTML = "";

    items.forEach(item => {
        const percent = total === 0 ? 0 : Math.round((item.count / total) * 100);

        const row = document.createElement("div");
        row.className = "bar-row";

        const header = document.createElement("div");
        header.className = "bar-row-header";

        const labelSpan = document.createElement("span");
        labelSpan.textContent = item.label;

        const valueStrong = document.createElement("strong");
        valueStrong.textContent = `${item.count} (${percent}%)`;

        header.appendChild(labelSpan);
        header.appendChild(valueStrong);

        const track = document.createElement("div");
        track.className = "bar-track";

        const fill = document.createElement("div");
        fill.className = `bar-fill ${item.colorClass || ""}`.trim();
        fill.style.width = `${percent}%`;

        track.appendChild(fill);
        row.appendChild(header);
        row.appendChild(track);
        container.appendChild(row);
    });
}

function renderRecentTasks() {
    recentTasksListEl.innerHTML = "";

    if (state.tasks.length === 0) {
        const emptyLi = document.createElement("li");
        emptyLi.className = "recent-empty";
        emptyLi.textContent = "Aún no hay actividad reciente.";
        recentTasksListEl.appendChild(emptyLi);
        return;
    }

    const recentTasks = [...state.tasks]
        .sort((a, b) => b.createdTimestamp - a.createdTimestamp)
        .slice(0, 4);

    recentTasks.forEach(task => {
        const li = document.createElement("li");
        li.className = "recent-item";

        const infoDiv = document.createElement("div");
        infoDiv.className = "recent-item-info";

        const titleSpan = document.createElement("span");
        titleSpan.className = "recent-item-title";
        titleSpan.textContent = task.text;

        const metaSpan = document.createElement("span");
        metaSpan.className = "recent-item-meta";
        metaSpan.textContent = `${CATEGORY_LABELS[task.category]} · ${task.createdAt}`;

        infoDiv.appendChild(titleSpan);
        infoDiv.appendChild(metaSpan);

        const statusBadge = document.createElement("span");
        statusBadge.className = `status-badge status-${task.status}`;
        statusBadge.textContent = STATUS_LABELS[task.status];

        li.appendChild(infoDiv);
        li.appendChild(statusBadge);
        recentTasksListEl.appendChild(li);
    });
}

function updateDashboard() {
    const total = state.tasks.length;
    const completed = state.tasks.filter(t => t.status === "completed").length;
    const inProgress = state.tasks.filter(t => t.status === "in-progress").length;
    const pending = state.tasks.filter(t => t.status === "pending").length;

    // Tarjetas principales
    totalTasksEl.textContent = total;
    pendingTasksEl.textContent = pending;
    inProgressTasksEl.textContent = inProgress;
    completedTasksEl.textContent = completed;

    // Productividad y barras de progreso
    const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

    progressPercentEl.textContent = `${percentage}%`;
    productivityBadgeEl.textContent = getProductivityLabel(total, percentage);
    progressRatioEl.textContent = `${completed} / ${total} ${total === 1 ? "tarea" : "tareas"}`;

    progressBarTextEl.textContent = `${percentage}%`;
    progressBarTrackEl.setAttribute("aria-valuenow", String(percentage));
    progressBarFillEl.style.width = `${percentage}%`;

    progressCompletedEl.textContent = completed;
    progressInProgressEl.textContent = inProgress;
    progressPendingEl.textContent = pending;

    progressChartEl.style.background =
        `conic-gradient(var(--accent-cyan) 0% ${percentage}%, var(--border-color) ${percentage}% 100%)`;

    // Gráfico de distribución por prioridad
    const priorityStats = [
        {
            label: "Alta",
            count: state.tasks.filter(t => t.priority === "high").length,
            colorClass: "bar-high"
        },
        {
            label: "Media",
            count: state.tasks.filter(t => t.priority === "medium").length,
            colorClass: "bar-medium"
        },
        {
            label: "Baja",
            count: state.tasks.filter(t => t.priority === "low").length,
            colorClass: "bar-low"
        }
    ];
    renderBarGroup(priorityChartBarsEl, priorityStats, total);

    // Gráfico de distribución por categoría
    const categoryStats = Object.entries(CATEGORY_LABELS).map(([key, label]) => ({
        label,
        count: state.tasks.filter(t => t.category === key).length
    }));
    renderBarGroup(categoryChartBarsEl, categoryStats, total);

    // Actividad reciente
    renderRecentTasks();
}

/* =========================
   8. FILTRADO Y ORDENAMIENTO
========================= */

function getFilteredAndSortedTasks() {
    const query = state.searchTerm.toLowerCase().trim();

    const filtered = state.tasks.filter(task => {
        if (state.statusFilter !== "all" && task.status !== state.statusFilter) {
            return false;
        }

        if (state.priorityFilter !== "all" && task.priority !== state.priorityFilter) {
            return false;
        }

        if (state.categoryFilter !== "all" && task.category !== state.categoryFilter) {
            return false;
        }

        if (query !== "") {
            const matchTitle = task.text.toLowerCase().includes(query);
            const matchDesc = task.description.toLowerCase().includes(query);
            if (!matchTitle && !matchDesc) {
                return false;
            }
        }

        return true;
    });

    const sorted = [...filtered];

    if (state.sortBy === "default") {
        sorted.sort((a, b) => b.createdTimestamp - a.createdTimestamp);
    } else if (state.sortBy === "created-asc") {
        sorted.sort((a, b) => a.createdTimestamp - b.createdTimestamp);
    } else if (state.sortBy === "due-date-asc") {
        sorted.sort((a, b) => {
            if (!a.dueDate && !b.dueDate) return b.createdTimestamp - a.createdTimestamp;
            if (!a.dueDate) return 1;
            if (!b.dueDate) return -1;
            return parseLocalDate(a.dueDate) - parseLocalDate(b.dueDate);
        });
    } else if (state.sortBy === "due-date-desc") {
        sorted.sort((a, b) => {
            if (!a.dueDate && !b.dueDate) return b.createdTimestamp - a.createdTimestamp;
            if (!a.dueDate) return 1;
            if (!b.dueDate) return -1;
            return parseLocalDate(b.dueDate) - parseLocalDate(a.dueDate);
        });
    } else if (["high", "medium", "low"].includes(state.sortBy)) {
        const orderedPriorities = [
            state.sortBy,
            ...["high", "medium", "low"].filter(p => p !== state.sortBy)
        ];
        const rank = {};
        orderedPriorities.forEach((p, idx) => {
            rank[p] = idx;
        });

        sorted.sort((a, b) => {
            const diff = (rank[a.priority] ?? 1) - (rank[b.priority] ?? 1);
            return diff !== 0 ? diff : b.createdTimestamp - a.createdTimestamp;
        });
    }

    return sorted;
}

function hasActiveFilters() {
    return (
        state.statusFilter !== "all" ||
        state.priorityFilter !== "all" ||
        state.categoryFilter !== "all" ||
        state.searchTerm.trim() !== ""
    );
}

/* =========================
   9. RENDERIZADO DE LISTA DE TAREAS
========================= */

function createEmptyStateElement() {
    const emptyBox = document.createElement("li");
    emptyBox.className = "empty-message";

    const title = document.createElement("strong");
    const subtitle = document.createElement("span");

    if (state.tasks.length === 0) {
        title.textContent = "Aún no tienes tareas registradas";
        subtitle.textContent = "Crea tu primera tarea en el formulario superior para comenzar a medir tu productividad.";
    } else if (hasActiveFilters()) {
        title.textContent = "No hay tareas que coincidan con tus filtros";
        subtitle.textContent = "Prueba ajustando la búsqueda o pulsa «Limpiar filtros» para ver todas tus tareas.";
    } else {
        title.textContent = "Sin tareas disponibles";
        subtitle.textContent = "Agrega una nueva actividad para visualizarla aquí.";
    }

    emptyBox.appendChild(title);
    emptyBox.appendChild(subtitle);
    return emptyBox;
}

function createTaskElement(task) {
    const isCompleted = task.status === "completed";
    const dueInfo = getDueDateInfo(task.dueDate, isCompleted);

    const taskItem = document.createElement("li");
    taskItem.className = `task-item ${task.status}`;
    if (dueInfo && dueInfo.isOverdue) {
        taskItem.classList.add("overdue");
    }

    // Bloque izquierdo: título, descripción e insignias
    const contentDiv = document.createElement("div");
    contentDiv.className = "task-content";

    const titleSpan = document.createElement("span");
    titleSpan.className = "task-name";
    titleSpan.textContent = task.text;
    contentDiv.appendChild(titleSpan);

    if (task.description) {
        const descP = document.createElement("p");
        descP.className = "task-description";
        descP.textContent = task.description;
        contentDiv.appendChild(descP);
    }

    const badgesDiv = document.createElement("div");
    badgesDiv.className = "task-badges";

    const statusBadge = document.createElement("span");
    statusBadge.className = `status-badge status-${task.status}`;
    statusBadge.textContent = STATUS_LABELS[task.status];

    const priorityBadge = document.createElement("span");
    priorityBadge.className = `priority-badge priority-${task.priority}`;
    priorityBadge.textContent = `Prioridad ${PRIORITY_LABELS[task.priority]}`;

    const categoryBadge = document.createElement("span");
    categoryBadge.className = "category-badge";
    categoryBadge.textContent = CATEGORY_LABELS[task.category] || "General";

    badgesDiv.appendChild(statusBadge);
    badgesDiv.appendChild(priorityBadge);
    badgesDiv.appendChild(categoryBadge);

    if (dueInfo) {
        const dueBadge = document.createElement("span");
        dueBadge.className = `due-badge ${dueInfo.modifier}`.trim();
        dueBadge.textContent = dueInfo.label;
        badgesDiv.appendChild(dueBadge);
    }

    contentDiv.appendChild(badgesDiv);

    // Bloque derecho: selector de estado rápido y botones de acción
    const actionsDiv = document.createElement("div");
    actionsDiv.className = "task-actions";

    const statusSelect = document.createElement("select");
    statusSelect.className = "status-select-inline";
    statusSelect.setAttribute("aria-label", `Cambiar estado de ${task.text}`);

    Object.entries(STATUS_LABELS).forEach(([value, label]) => {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = label;
        if (task.status === value) {
            option.selected = true;
        }
        statusSelect.appendChild(option);
    });

    statusSelect.addEventListener("change", () => {
        updateTaskStatus(task.id, statusSelect.value);
    });

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "edit-btn";
    editBtn.textContent = "Editar";
    editBtn.addEventListener("click", () => openEditModal(task.id));

    const completeBtn = document.createElement("button");
    completeBtn.type = "button";
    completeBtn.className = "complete-btn";
    completeBtn.textContent = isCompleted ? "Reabrir" : "Completar";
    completeBtn.addEventListener("click", () => {
        const nextStatus = isCompleted ? "pending" : "completed";
        updateTaskStatus(task.id, nextStatus);
    });

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "delete-btn";
    deleteBtn.textContent = "Eliminar";
    deleteBtn.addEventListener("click", () => openConfirmModal(task.id));

    actionsDiv.appendChild(statusSelect);
    actionsDiv.appendChild(editBtn);
    actionsDiv.appendChild(completeBtn);
    actionsDiv.appendChild(deleteBtn);

    // Pie de tarjeta: fechas
    const datesDiv = document.createElement("div");
    datesDiv.className = "task-dates";

    const createdSpan = document.createElement("span");
    createdSpan.textContent = `Creada: ${task.createdAt}`;
    datesDiv.appendChild(createdSpan);

    if (task.updatedAt) {
        const updatedSpan = document.createElement("span");
        updatedSpan.textContent = `Editada: ${task.updatedAt}`;
        datesDiv.appendChild(updatedSpan);
    }

    taskItem.appendChild(contentDiv);
    taskItem.appendChild(actionsDiv);
    taskItem.appendChild(datesDiv);

    return taskItem;
}

function renderApp() {
    const visibleTasks = getFilteredAndSortedTasks();
    taskList.innerHTML = "";

    if (visibleTasks.length === 0) {
        taskList.appendChild(createEmptyStateElement());
    } else {
        visibleTasks.forEach(task => {
            taskList.appendChild(createTaskElement(task));
        });
    }

    const total = state.tasks.length;
    const shown = visibleTasks.length;
    filteredCountEl.textContent = shown === total
        ? `Mostrando ${total} ${total === 1 ? "tarea" : "tareas"}`
        : `Mostrando ${shown} de ${total} tareas`;

    updateDashboard();
}

/* =========================
   10. OPERACIONES CRUD Y MODALES
========================= */

function addTask(event) {
    event.preventDefault();
    formError.textContent = "";

    const rawTitle = taskInput.value;
    const errorMessage = validateTaskData(rawTitle);

    if (errorMessage) {
        formError.textContent = errorMessage;
        taskInput.focus();
        showToast(errorMessage, "warning");
        return;
    }

    const selectedStatus = statusInput.value;

    const newTask = {
        id: generateId(),
        text: rawTitle.trim(),
        description: descriptionInput.value.trim(),
        status: selectedStatus,
        completed: selectedStatus === "completed",
        priority: priorityInput.value,
        category: categoryInput.value,
        dueDate: dueDateInput.value,
        createdAt: formatCurrentDate(),
        createdTimestamp: Date.now(),
        updatedAt: null
    };

    state.tasks.unshift(newTask);
    saveTasks();
    renderApp();

    taskForm.reset();
    priorityInput.value = "medium";
    categoryInput.value = "general";
    statusInput.value = "pending";
    taskInput.focus();

    showToast("Tarea agregada correctamente.", "success");
}

function updateTaskStatus(taskId, newStatus) {
    const task = state.tasks.find(t => t.id === taskId);
    if (!task || task.status === newStatus) return;

    task.status = newStatus;
    task.completed = newStatus === "completed";
    task.updatedAt = formatCurrentDate();

    saveTasks();
    renderApp();

    showToast(`Estado actualizado a «${STATUS_LABELS[newStatus]}».`, "info");
}

function openEditModal(taskId) {
    const task = state.tasks.find(t => t.id === taskId);
    if (!task) return;

    editFormError.textContent = "";
    editTaskIdInput.value = task.id;
    editTaskTitleInput.value = task.text;
    editTaskPriorityInput.value = task.priority;
    editTaskCategoryInput.value = task.category;
    editTaskStatusInput.value = task.status;
    editTaskDueDateInput.value = task.dueDate || "";
    editTaskDescriptionInput.value = task.description || "";

    if (typeof editModal.showModal === "function") {
        editModal.showModal();
    } else {
        editModal.setAttribute("open", "");
    }

    editTaskTitleInput.focus();
}

function closeEditModal() {
    editFormError.textContent = "";
    if (typeof editModal.close === "function" && editModal.open) {
        editModal.close();
    } else {
        editModal.removeAttribute("open");
    }
}

function handleEditSubmit(event) {
    event.preventDefault();
    editFormError.textContent = "";

    const taskId = editTaskIdInput.value;
    const task = state.tasks.find(t => t.id === taskId);
    if (!task) return;

    const rawTitle = editTaskTitleInput.value;
    const errorMessage = validateTaskData(rawTitle, taskId);

    if (errorMessage) {
        editFormError.textContent = errorMessage;
        editTaskTitleInput.focus();
        return;
    }

    const updatedStatus = editTaskStatusInput.value;

    task.text = rawTitle.trim();
    task.priority = editTaskPriorityInput.value;
    task.category = editTaskCategoryInput.value;
    task.status = updatedStatus;
    task.completed = updatedStatus === "completed";
    task.dueDate = editTaskDueDateInput.value;
    task.description = editTaskDescriptionInput.value.trim();
    task.updatedAt = formatCurrentDate();

    saveTasks();
    renderApp();
    closeEditModal();

    showToast("Tarea actualizada correctamente.", "success");
}

function openConfirmModal(taskId) {
    const task = state.tasks.find(t => t.id === taskId);
    if (!task) return;

    state.taskIdToDelete = taskId;
    confirmModalMessage.textContent =
        `¿Estás seguro de que deseas eliminar la tarea «${task.text}»? Esta acción no se puede deshacer.`;

    if (typeof confirmModal.showModal === "function") {
        confirmModal.showModal();
    } else {
        confirmModal.setAttribute("open", "");
    }

    confirmDeleteBtn.focus();
}

function closeConfirmModal() {
    state.taskIdToDelete = null;
    if (typeof confirmModal.close === "function" && confirmModal.open) {
        confirmModal.close();
    } else {
        confirmModal.removeAttribute("open");
    }
}

function confirmTaskDeletion() {
    if (!state.taskIdToDelete) return;

    const index = state.tasks.findIndex(t => t.id === state.taskIdToDelete);
    if (index !== -1) {
        state.tasks.splice(index, 1);
        saveTasks();
        renderApp();
        showToast("Tarea eliminada.", "danger");
    }

    closeConfirmModal();
}

function resetAllFilters() {
    state.statusFilter = "all";
    state.priorityFilter = "all";
    state.categoryFilter = "all";
    state.searchTerm = "";
    state.sortBy = "default";

    searchInput.value = "";
    filterPriorityInput.value = "all";
    filterCategoryInput.value = "all";
    sortInput.value = "default";

    filterButtons.forEach(btn => {
        btn.classList.toggle("active", btn.dataset.filter === "all");
    });

    renderApp();
    showToast("Filtros restablecidos.", "info");
}

/* =========================
   11. EVENTOS E INICIALIZACIÓN
========================= */

function initEventListeners() {
    // Navegación lateral activa
    navLinks.forEach(link => {
        link.addEventListener("click", () => {
            navLinks.forEach(item => item.classList.remove("active"));
            link.classList.add("active");
        });
    });

    // Crear tarea
    taskForm.addEventListener("submit", addTask);
    taskInput.addEventListener("input", () => {
        if (formError.textContent) formError.textContent = "";
    });

    // Búsqueda y filtros simultáneos
    searchInput.addEventListener("input", () => {
        state.searchTerm = searchInput.value;
        renderApp();
    });

    filterButtons.forEach(button => {
        button.addEventListener("click", () => {
            state.statusFilter = button.dataset.filter;
            filterButtons.forEach(btn => btn.classList.remove("active"));
            button.classList.add("active");
            renderApp();
        });
    });

    filterPriorityInput.addEventListener("change", () => {
        state.priorityFilter = filterPriorityInput.value;
        renderApp();
    });

    filterCategoryInput.addEventListener("change", () => {
        state.categoryFilter = filterCategoryInput.value;
        renderApp();
    });

    sortInput.addEventListener("change", () => {
        state.sortBy = sortInput.value;
        renderApp();
    });

    resetFiltersBtn.addEventListener("click", resetAllFilters);

    // Eventos del modal de edición
    editForm.addEventListener("submit", handleEditSubmit);
    closeEditModalBtn.addEventListener("click", closeEditModal);
    cancelEditBtn.addEventListener("click", closeEditModal);
    editModal.addEventListener("click", event => {
        if (event.target === editModal) closeEditModal();
    });

    // Eventos del modal de confirmación
    confirmDeleteBtn.addEventListener("click", confirmTaskDeletion);
    closeConfirmModalBtn.addEventListener("click", closeConfirmModal);
    cancelDeleteBtn.addEventListener("click", closeConfirmModal);
    confirmModal.addEventListener("click", event => {
        if (event.target === confirmModal) closeConfirmModal();
    });
}

function init() {
    state.tasks = loadTasks();
    initEventListeners();
    renderApp();
}

init();