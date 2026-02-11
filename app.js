// Default Fit — Task Board App
// Built by Occi 🐙

const COLUMNS = [
    { id: 'todo', label: 'To Do' },
    { id: 'in-progress', label: 'In Progress' },
    { id: 'blocked', label: 'Blocked' },
    { id: 'done', label: 'Done' }
];

const STORAGE_KEY = 'defaultfit-tasks';

// --- State ---
let tasks = [];
let editingId = null;
let filters = { owner: '', priority: '' };

// --- Default tasks (first load only) ---
const DEFAULT_TASKS = [
    { id: genId(), title: 'Fix website placeholder content', owner: 'Web Dev', priority: 'urgent', status: 'in-progress', due: '2026-02-14', notes: 'Dev has 1 more week - needs real content from us' },
    { id: genId(), title: 'Prep content brief for web developer', owner: 'Occi', priority: 'urgent', status: 'todo', due: '2026-02-12', notes: 'Real stats, footer, contact details, testimonial request' },
    { id: genId(), title: 'Get testimonial from Ash', owner: 'Brian', priority: 'urgent', status: 'todo', due: '2026-02-14', notes: 'Even a few sentences - first real testimonial' },
    { id: genId(), title: 'Prospect meeting prep', owner: 'Brian + Occi', priority: 'urgent', status: 'todo', due: '2026-02-11', notes: 'Tonight - who are they? What do they need?' },
    { id: genId(), title: 'Review EmpireX 4-part story edits', owner: 'Brian', priority: 'high', status: 'todo', due: '2026-02-12', notes: 'Going live ~12 Feb on IG/TikTok' },
    { id: genId(), title: 'Rebrand Fit After 40 PDF', owner: 'Occi', priority: 'high', status: 'todo', due: '2026-02-21', notes: 'Remove Bristar Training, reframe as DIY downsell' },
    { id: genId(), title: 'Align all docs to brand voice', owner: 'Occi', priority: 'high', status: 'todo', due: '2026-02-21', notes: 'Fix 12-week refs in onboarding form etc' },
    { id: genId(), title: 'Set up occi@defaultfit.com', owner: 'Brian', priority: 'high', status: 'todo', due: '2026-02-14', notes: 'Microsoft 365 - not set up yet' },
    { id: genId(), title: 'Share GoHighLevel access', owner: 'Brian', priority: 'high', status: 'todo', due: '', notes: 'For ongoing website updates after dev finishes' },
    { id: genId(), title: 'Build content calendar', owner: 'Occi', priority: 'high', status: 'todo', due: '2026-02-21', notes: 'Instagram/TikTok pre-launch strategy' },
    { id: genId(), title: 'Research freelance video editors', owner: 'Occi', priority: 'high', status: 'todo', due: '2026-02-21', notes: 'Potential EmpireX replacement at £20-40/vid' },
    { id: genId(), title: 'Set up calorie calculator as lead gen', owner: 'Brian/Dev', priority: 'high', status: 'todo', due: '2026-02-28', notes: 'Capture emails before showing results' },
    { id: genId(), title: 'Replace website tagline', owner: 'Occi/Dev', priority: 'high', status: 'todo', due: '2026-02-14', notes: 'Transform Your Body contradicts positioning' },
    { id: genId(), title: 'Set up LastPass access for Occi', owner: 'Brian', priority: 'high', status: 'todo', due: '2026-02-11', notes: 'Need access to business logins' },
    { id: genId(), title: 'Automate 14-day challenge funnel', owner: 'Brian/Dev', priority: 'medium', status: 'todo', due: '2026-03-07', notes: 'Email sequence + automation' },
    { id: genId(), title: 'Photoshoot', owner: 'Brian', priority: 'medium', status: 'todo', due: '2026-03-11', notes: 'Photographer + private gym booked' },
    { id: genId(), title: 'Launch paid ads', owner: 'Brian + Occi', priority: 'low', status: 'todo', due: '', notes: 'After website is ready' },
    { id: genId(), title: 'Develop premium exec offer (£3-5k)', owner: 'Brian + Occi', priority: 'low', status: 'todo', due: '', notes: 'Target: C-suite market' },
    { id: genId(), title: 'Build testimonial pipeline', owner: 'Occi', priority: 'low', status: 'todo', due: '', notes: 'Start with Ash + new prospects' },
    { id: genId(), title: 'Grow Instagram to 10k', owner: 'Brian + Occi', priority: 'low', status: 'todo', due: '', notes: 'Next milestone after 2k' },
    { id: genId(), title: 'Set up Brian personal brand content', owner: 'Occi', priority: 'low', status: 'todo', due: '', notes: 'CEO-to-fitness story' },
    { id: genId(), title: 'Hit 2,000 Instagram followers', owner: 'Brian', priority: 'low', status: 'done', due: '2026-02-10', notes: 'Target achieved ✓' },
    { id: genId(), title: 'Set up Occi (OpenClaw)', owner: 'Brian', priority: 'low', status: 'done', due: '2026-02-10', notes: 'Identity, Gmail, browser access' },
    { id: genId(), title: 'Save all documents to Google Drive', owner: 'Occi', priority: 'low', status: 'done', due: '2026-02-10', notes: '13 files saved' },
    { id: genId(), title: 'Full website audit', owner: 'Occi', priority: 'low', status: 'done', due: '2026-02-11', notes: 'All 6 pages reviewed' },
    { id: genId(), title: 'Full document review (13 docs)', owner: 'Occi', priority: 'low', status: 'done', due: '2026-02-11', notes: 'All PDFs and forms reviewed and rated' },
];

// --- Init ---
function init() {
    loadTasks();
    renderBoard();
    bindEvents();
}

function genId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
}

function loadTasks() {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
        tasks = JSON.parse(stored);
    } else {
        tasks = DEFAULT_TASKS;
        saveTasks();
    }
}

function saveTasks() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// --- Render ---
function renderBoard() {
    const board = document.getElementById('board');
    board.innerHTML = '';

    COLUMNS.forEach(col => {
        const colTasks = getFilteredTasks().filter(t => t.status === col.id);
        
        // Sort: urgent > high > medium > low, then by due date
        const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 };
        colTasks.sort((a, b) => {
            const pDiff = (priorityOrder[a.priority] || 3) - (priorityOrder[b.priority] || 3);
            if (pDiff !== 0) return pDiff;
            if (a.due && b.due) return a.due.localeCompare(b.due);
            if (a.due) return -1;
            if (b.due) return 1;
            return 0;
        });

        const colEl = document.createElement('div');
        colEl.className = 'column';
        colEl.innerHTML = `
            <div class="column-header">
                <h3>${col.label}</h3>
                <span class="column-count">${colTasks.length}</span>
            </div>
            <div class="column-body" data-status="${col.id}">
                ${colTasks.length === 0 ? '<div class="empty-state">No tasks</div>' : ''}
                ${colTasks.map(t => renderCard(t)).join('')}
            </div>
        `;
        board.appendChild(colEl);
    });

    // Bind drag events
    bindDragEvents();
}

function renderCard(task) {
    const dueClass = getDueClass(task.due, task.status);
    const dueLabel = task.due ? formatDate(task.due) : '';
    
    return `
        <div class="card" draggable="true" data-id="${task.id}">
            <div class="card-priority ${task.priority}"></div>
            <div class="card-title">${escHtml(task.title)}</div>
            <div class="card-meta">
                <span class="card-owner">${escHtml(task.owner)}</span>
                <div style="display:flex;gap:6px;align-items:center">
                    <span class="priority-badge ${task.priority}">${task.priority}</span>
                    ${dueLabel ? `<span class="card-due ${dueClass}">${dueLabel}</span>` : ''}
                </div>
            </div>
            ${task.notes ? `<div class="card-notes">${escHtml(task.notes)}</div>` : ''}
        </div>
    `;
}

function getDueClass(due, status) {
    if (!due || status === 'done') return '';
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const dueDate = new Date(due + 'T00:00:00');
    const diff = (dueDate - now) / (1000 * 60 * 60 * 24);
    if (diff < 0) return 'overdue';
    if (diff <= 2) return 'soon';
    return '';
}

function formatDate(dateStr) {
    if (!dateStr) return '';
    const d = new Date(dateStr + 'T00:00:00');
    const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    return `${d.getDate()} ${months[d.getMonth()]}`;
}

function escHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

function getFilteredTasks() {
    return tasks.filter(t => {
        if (filters.owner && !t.owner.includes(filters.owner)) return false;
        if (filters.priority && t.priority !== filters.priority) return false;
        return true;
    });
}

// --- Drag & Drop ---
function bindDragEvents() {
    document.querySelectorAll('.card').forEach(card => {
        card.addEventListener('dragstart', e => {
            card.classList.add('dragging');
            e.dataTransfer.setData('text/plain', card.dataset.id);
            e.dataTransfer.effectAllowed = 'move';
        });
        card.addEventListener('dragend', () => card.classList.remove('dragging'));
        card.addEventListener('click', () => openEditModal(card.dataset.id));
    });

    document.querySelectorAll('.column-body').forEach(col => {
        col.addEventListener('dragover', e => {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
            col.classList.add('drag-over');
        });
        col.addEventListener('dragleave', () => col.classList.remove('drag-over'));
        col.addEventListener('drop', e => {
            e.preventDefault();
            col.classList.remove('drag-over');
            const taskId = e.dataTransfer.getData('text/plain');
            const newStatus = col.dataset.status;
            const task = tasks.find(t => t.id === taskId);
            if (task) {
                task.status = newStatus;
                saveTasks();
                renderBoard();
            }
        });
    });
}

// --- Modal ---
function openAddModal() {
    editingId = null;
    document.getElementById('modalTitle').textContent = 'Add Task';
    document.getElementById('taskForm').reset();
    document.getElementById('deleteTaskBtn').style.display = 'none';
    document.getElementById('modalOverlay').classList.add('active');
    document.getElementById('taskName').focus();
}

function openEditModal(id) {
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    
    editingId = id;
    document.getElementById('modalTitle').textContent = 'Edit Task';
    document.getElementById('taskName').value = task.title;
    document.getElementById('taskOwner').value = task.owner;
    document.getElementById('taskPriority').value = task.priority;
    document.getElementById('taskStatus').value = task.status;
    document.getElementById('taskDue').value = task.due || '';
    document.getElementById('taskNotes').value = task.notes || '';
    document.getElementById('deleteTaskBtn').style.display = 'block';
    document.getElementById('modalOverlay').classList.add('active');
}

function closeModal() {
    document.getElementById('modalOverlay').classList.remove('active');
    editingId = null;
}

function saveTask(e) {
    e.preventDefault();
    
    const taskData = {
        title: document.getElementById('taskName').value.trim(),
        owner: document.getElementById('taskOwner').value,
        priority: document.getElementById('taskPriority').value,
        status: document.getElementById('taskStatus').value,
        due: document.getElementById('taskDue').value,
        notes: document.getElementById('taskNotes').value.trim()
    };

    if (!taskData.title) return;

    if (editingId) {
        const task = tasks.find(t => t.id === editingId);
        if (task) Object.assign(task, taskData);
    } else {
        tasks.push({ id: genId(), ...taskData });
    }

    saveTasks();
    closeModal();
    renderBoard();
}

function deleteTask() {
    if (!editingId) return;
    if (!confirm('Delete this task?')) return;
    tasks = tasks.filter(t => t.id !== editingId);
    saveTasks();
    closeModal();
    renderBoard();
}

// --- Events ---
function bindEvents() {
    document.getElementById('addTaskBtn').addEventListener('click', openAddModal);
    document.getElementById('modalClose').addEventListener('click', closeModal);
    document.getElementById('cancelBtn').addEventListener('click', closeModal);
    document.getElementById('taskForm').addEventListener('submit', saveTask);
    document.getElementById('deleteTaskBtn').addEventListener('click', deleteTask);
    
    // Filter
    document.getElementById('filterBtn').addEventListener('click', () => {
        document.getElementById('filterOverlay').classList.add('active');
    });
    document.getElementById('filterClose').addEventListener('click', () => {
        document.getElementById('filterOverlay').classList.remove('active');
    });
    document.getElementById('applyFilters').addEventListener('click', () => {
        filters.owner = document.getElementById('filterOwner').value;
        filters.priority = document.getElementById('filterPriority').value;
        document.getElementById('filterOverlay').classList.remove('active');
        renderBoard();
    });
    document.getElementById('clearFilters').addEventListener('click', () => {
        filters = { owner: '', priority: '' };
        document.getElementById('filterOwner').value = '';
        document.getElementById('filterPriority').value = '';
        document.getElementById('filterOverlay').classList.remove('active');
        renderBoard();
    });

    // Close modals on overlay click
    document.getElementById('modalOverlay').addEventListener('click', e => {
        if (e.target === e.currentTarget) closeModal();
    });
    document.getElementById('filterOverlay').addEventListener('click', e => {
        if (e.target === e.currentTarget) {
            document.getElementById('filterOverlay').classList.remove('active');
        }
    });

    // Keyboard
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') {
            closeModal();
            document.getElementById('filterOverlay').classList.remove('active');
        }
    });
}

// --- Go ---
init();
