/* ---------- Helpers & globals ---------- */
const STORAGE_KEY = "students_v1";
let students = [];            // array of student objects
let editingId = null;         // when editing, hold the record id

// DOM refs
const form = document.getElementById("studentForm");
const nameInput = document.getElementById("name");
const studentIdInput = document.getElementById("studentId");
const classInput = document.getElementById("className");
const emailInput = document.getElementById("email");
const contactInput = document.getElementById("contact");
const addressInput = document.getElementById("address");
const editingIdInput = document.getElementById("editingId");
const submitBtn = document.getElementById("submitBtn");
const resetBtn = document.getElementById("resetBtn");
const studentsTbody = document.getElementById("studentsTbody");
const formErrors = document.getElementById("formErrors");
const clearAllBtn = document.getElementById("clearAllBtn");

/* ---------- Initialization ---------- */
document.addEventListener("DOMContentLoaded", init);

function init() {
    // load from storage
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
        try {
            students = JSON.parse(saved);
        } catch (e) {
            console.warn("Could not parse saved students", e);
            students = [];
        }
    }

    // render the table initially
    renderTable();

    // event handlers
    form.addEventListener("submit", onFormSubmit);
    resetBtn.addEventListener("click", resetForm);
    clearAllBtn.addEventListener("click", onClearAll);
}

/* ---------- Form handling & validation ---------- */

function onFormSubmit(e) {
    e.preventDefault();
    formErrors.textContent = "";

    const data = {
        name: nameInput.value.trim(),
        studentId: studentIdInput.value.trim(),
        className: classInput.value.trim(),
        email: emailInput.value.trim(),
        contact: contactInput.value.trim(),
        address: addressInput.value.trim()
    };

    const errors = validate(data);
    if (errors.length) {
        formErrors.textContent = errors.join(" • ");
        return;
    }

    if (editingId) {
        // Save edited record
        const idx = students.findIndex(s => s._id === editingId);
        if (idx !== -1) {
            students[idx] = { ...students[idx], ...data };
        }
        editingId = null;
        editingIdInput.value = "";
        submitBtn.textContent = "Add Student";
    } else {
        // Add new record (create unique _id)
        const newRecord = {
            _id: `s_${Date.now()}`, // simple unique id
            ...data,
            createdAt: new Date().toISOString()
        };
        students.unshift(newRecord); // newest first
    }

    saveAndRender();
    resetForm();
}

function validate(data) {
    const errs = [];

    // required
    if (!data.name) errs.push("Name is required");
    if (!data.studentId) errs.push("Student ID is required");
    if (!data.className) errs.push("Class is required");
    if (!data.email) errs.push("Email is required");
    if (!data.contact) errs.push("Contact number is required");
    if (!data.address) errs.push("Address is required");

    // name - letters and spaces only
    if (data.name && !/^[A-Za-z\s]+$/.test(data.name)) {
        errs.push("Name must contain only letters and spaces");
    }

    // student id numeric
    if (data.studentId && !/^\d+$/.test(data.studentId)) {
        errs.push("Student ID must be numeric");
    }

    // email format
    if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
        errs.push("Email format is invalid");
    }

    // contact - digits only and minimum 10 digits
    const digits = data.contact.replace(/\D/g, "");
    if (data.contact && digits.length < 10) {
        errs.push("Contact must have at least 10 digits");
    }
    if (data.contact && !/^[\d\s()+-]+$/.test(data.contact)) {
        errs.push("Contact can contain only digits and symbols (+ - ( ) )");
    }

    return errs;
}

/* ---------- Render / DOM Manipulation ---------- */

function renderTable() {
    // empty table body
    studentsTbody.innerHTML = "";

    if (!students.length) {
        const tr = document.createElement("tr");
        const td = document.createElement("td");
        td.colSpan = 8;
        td.textContent = "No students registered yet. Use the form to add a student.";
        td.style.opacity = "0.8";
        tr.appendChild(td);
        studentsTbody.appendChild(tr);
        return;
    }

    // create rows
    students.forEach((stu, index) => {
        const tr = document.createElement("tr");
        // index
        tr.appendChild(cel(index + 1));
        tr.appendChild(cel(stu.name));
        tr.appendChild(cel(stu.studentId));
        tr.appendChild(cel(stu.className));
        tr.appendChild(cel(stu.email));
        tr.appendChild(cel(stu.contact));
        tr.appendChild(cel(stu.address));

        // actions cell
        const actionsTd = document.createElement("td");
        actionsTd.className = "actions-btn";

        const editBtn = document.createElement("button");
        editBtn.type = "button";
        editBtn.className = "action-small action-edit";
        editBtn.textContent = "Edit";
        editBtn.addEventListener("click", () => onEdit(stu._id));

        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "action-small action-delete";
        delBtn.textContent = "Delete";
        delBtn.addEventListener("click", () => onDelete(stu._id));

        actionsTd.appendChild(editBtn);
        actionsTd.appendChild(delBtn);
        tr.appendChild(actionsTd);

        studentsTbody.appendChild(tr);
    });
}

// helper to create <td>
function cel(val) {
    const td = document.createElement("td");
    td.textContent = val ?? "";
    return td;
}

/* ---------- Actions: Edit, Delete, Clear ---------- */

function onEdit(id) {
    const rec = students.find(s => s._id === id);
    if (!rec) return;

    // populate form fields
    nameInput.value = rec.name;
    studentIdInput.value = rec.studentId;
    classInput.value = rec.className;
    emailInput.value = rec.email;
    contactInput.value = rec.contact;
    addressInput.value = rec.address;
    editingId = id;
    editingIdInput.value = id;
    submitBtn.textContent = "Save Changes";

    // scroll to form
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function onDelete(id) {
    if (!confirm("Delete this student record? This action cannot be undone.")) return;
    students = students.filter(s => s._id !== id);
    saveAndRender();
}

function onClearAll() {
    if (!students.length) {
        alert("No records to clear.");
        return;
    }
    if (!confirm("Clear ALL student records? This will remove data from localStorage.")) return;
    students = [];
    saveAndRender();
}

/* ---------- Save & helpers ---------- */

function resetForm() {
    form.reset();
    editingId = null;
    editingIdInput.value = "";
    submitBtn.textContent = "Add Student";
    formErrors.textContent = "";
}

function saveToStorage() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
    } catch (e) {
        console.error("Saving to localStorage failed", e);
    }
}

function saveAndRender() {
    saveToStorage();
    renderTable();
}
