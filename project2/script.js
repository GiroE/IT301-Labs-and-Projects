import { auth, db, OWNER_UID } from './firebase.js';

import {
    onAuthStateChanged,
    signOut
} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';

import {
    collection,
    doc,
    addDoc,
    updateDoc,
    deleteDoc,
    onSnapshot
} from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';

// DOM elements and variables
const $ = id => document.getElementById(id);
const form = $('TaskForm');

const fields = [
    'taskName',
    'description',
    'course',
    'dueDate',
    'priority',
    'status'
];

let tasks = [];
let taskCollection;
let editingId = null;
let unsubscribe;

// Check authentication status
onAuthStateChanged(auth, user => {
    if (unsubscribe) {
        unsubscribe();
    }

    if (!user || user.uid !== OWNER_UID) {
        $('dashboard').hidden = true;
        location.replace('index.html');
        return;
    }

    taskCollection = collection(db, 'users', user.uid, 'tasks');

    $('dashboard').hidden = false;

    loadTasks();
});

// Handle logout
$('logout').addEventListener('click', async () => {
    try {
        await signOut(auth);
    } catch (error) {
        reportError(error);
    }
});

// Display error messages
function reportError(error) {
    console.error(error);

    $('message').textContent =
        'Operation failed. Check your connection and Firebase permissions.';
}

// Retrieve tasks from Firestore
function loadTasks() {
    unsubscribe = onSnapshot(taskCollection, snapshot => {
        tasks = snapshot.docs.map(record => ({
            ...record.data(),
            id: record.id
        }));

        // Sort tasks by due date
        tasks.sort((a, b) => a.dueDate.localeCompare(b.dueDate));

        displayTasks();
        updateSummary();

    }, reportError);
}

// Validate task form
function validateForm(task) {
    if (!task.taskName || !task.dueDate) {
        return 'Please enter a task name and due date.';
    }

    if (!form.checkValidity()) {
        return 'Please check the information entered.';
    }

    if (
        !['high', 'medium', 'low'].includes(task.priority) ||
        !['incomplete', 'completed'].includes(task.status)
    ) {
        return 'Select a valid priority and status.';
    }

    return '';
}

// Handle adding and updating tasks
form.addEventListener('submit', async event => {
    event.preventDefault();

    const task = {};

    for (const field of fields) {
        task[field] = $(field).value.trim();
    }

    const error = validateForm(task);

    if (error) {
        $('formMessage').textContent = error;
        return;
    }

    if (!taskCollection) {
        return;
    }

    $('saveTask').disabled = true;

    try {
        const editing = editingId !== null;

        if (editing) {
            await updateDoc(doc(taskCollection, editingId), task);
        } else {
            await addDoc(taskCollection, task);
        }

        resetForm();

        $('formMessage').textContent = editing
            ? 'Task updated.'
            : 'Task added.';

    } catch (error) {
        reportError(error);

    } finally {
        $('saveTask').disabled = false;
    }
});

// Reset task form
function resetForm() {
    form.reset();

    editingId = null;

    $('formTitle').textContent = 'Add New Task';
    $('saveTask').textContent = 'Add Task';
    $('cancelEdit').hidden = true;
    $('formMessage').textContent = '';
}

// Cancel task editing
$('cancelEdit').addEventListener('click', resetForm);

// Edit an existing task
function editTask(task) {
    editingId = task.id;

    for (const field of fields) {
        $(field).value = task[field] || '';
    }

    $('formTitle').textContent = 'Edit Task';
    $('saveTask').textContent = 'Save Changes';
    $('cancelEdit').hidden = false;
    $('formMessage').textContent = '';

    form.scrollIntoView({
        behavior: 'smooth'
    });

    $('taskName').focus();
}

// Delete an existing task
async function deleteTask(task) {
    if (!confirm('Delete this task?')) {
        return;
    }

    try {
        await deleteDoc(doc(taskCollection, task.id));

        if (editingId === task.id) {
            resetForm();
        }

    } catch (error) {
        reportError(error);
    }
}

// Mark a task as completed or incomplete
async function completeTask(task) {
    try {
        await updateDoc(doc(taskCollection, task.id), {
            status: task.status === 'completed'
                ? 'incomplete'
                : 'completed'
        });

    } catch (error) {
        reportError(error);
    }
}

// Search and filter tasks
function filterTasks() {
    const filter = $('filterStatus').value;
    const search = $('search').value.trim().toLowerCase();

    return tasks.filter(task =>
        (
            filter === 'all' ||
            (
                filter === 'high'
                    ? task.priority === 'high'
                    : task.status === filter
            )
        ) &&
        [
            task.taskName,
            task.course,
            task.description
        ].join(' ').toLowerCase().includes(search)
    );
}

// Search and filter event listeners
$('search').addEventListener('input', displayTasks);
$('filterStatus').addEventListener('change', displayTasks);

// Dynamically display tasks
function displayTasks() {
    const list = $('taskList');

    list.replaceChildren();

    const visible = filterTasks();

    if (!visible.length) {
        list.textContent = 'No matching tasks found.';
        return;
    }

    for (const task of visible) {

        // Create task card
        const card = document.createElement('article');

        card.className = 'task ' + (
            ['high', 'medium', 'low'].includes(task.priority)
                ? task.priority
                : ''
        );

        // Create task title
        const title = document.createElement('h3');

        title.textContent = task.taskName;
        card.append(title);

        // Display task information
        for (const [label, value] of [
            ['Description', task.description],
            ['Course', task.course],
            ['Due Date', task.dueDate],
            ['Priority', task.priority],
            ['Status', task.status]
        ]) {
            const p = document.createElement('p');

            p.textContent = `${label}: ${value || 'Not specified'}`;

            card.append(p);
        }

        // Create task action buttons
        for (const [label, style, action] of [
            [
                task.status === 'completed'
                    ? 'Reopen'
                    : 'Mark Complete',
                'complete',
                () => completeTask(task)
            ],
            [
                'Edit',
                'edit',
                () => editTask(task)
            ],
            [
                'Delete',
                'delete',
                () => deleteTask(task)
            ]
        ]) {
            const button = document.createElement('button');

            button.type = 'button';
            button.textContent = label;
            button.className = style;

            button.addEventListener('click', action);

            card.append(button);
        }

        // Add task card to the task list
        list.append(card);
    }
}

// Update task counts
function updateSummary() {
    const completed = tasks.filter(
        task => task.status === 'completed'
    ).length;

    $('total').textContent = tasks.length;
    $('completed').textContent = completed;
    $('pending').textContent = tasks.length - completed;
}

    // Update task statistics
    $('total').textContent = tasks.length;
    $('completed').textContent = completed;
    $('pending').textContent = tasks.length - completed;

    $('highCount').textContent = tasks.filter(
        task => task.priority === 'high' &&
                task.status === 'incomplete'
    ).length;

    // Update completion progress
    $('progress').value = percent;
    $('progressText').textContent = `Completion: ${percent}%`;
