// ===================================================
// 1. GLOBAL INITIALIZATION (Safe Loading)
// ===================================================
document.addEventListener("DOMContentLoaded", () => {
    if (document.getElementById("studentName") || document.getElementById("attendance")) {
        loadDashboard();
    }
    
    if (document.getElementById("studentTable")) {
        loadStudents();
    }

    handleScrollAnimation();
    typeWriter();
});

// ===================================================
// 2. STUDENT REGISTRATION (With Validation)
// ===================================================
async function register() {
    const userField = document.getElementById("username");
    const passField = document.getElementById("password");

    if (!userField.value.trim() || !passField.value.trim()) {
        alert("Please enter both a Username and a Password.");
        return;
    }

    try {
        const response = await fetch("http://localhost:5000/register", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({ username: userField.value, password: passField.value })
        });
        const data = await response.json();
        if (data.success) {
            alert("Registered Successfully! Please Login.");
            window.location.href = "login.html";
        } else {
            alert("Username already exists.");
        }
    } catch (err) { console.error("Reg Error:", err); }
}

// ===================================================
// 3. LOGIN LOGIC (Student & Admin)
// ===================================================
async function login() {
    const userField = document.getElementById("username");
    const passField = document.getElementById("password");
    const errorField = document.getElementById("error");

    if (!userField.value.trim() || !passField.value.trim()) {
        if (errorField) errorField.innerText = "Error: Fields cannot be empty.";
        return;
    }

    try {
        const response = await fetch("http://localhost:5000/login", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({ username: userField.value, password: passField.value })
        });
        const data = await response.json();
        if (data.success) {
            localStorage.setItem("username", userField.value);
            window.location.href = "dashboard.html";
        } else {
            if (errorField) errorField.innerText = "Invalid Student Credentials";
        }
    } catch (err) { console.error(err); }
}

async function adminLogin() {
    const userField = document.getElementById("adminUsername");
    const passField = document.getElementById("adminPassword");
    const errorField = document.getElementById("adminError");

    if (!userField.value.trim() || !passField.value.trim()) {
        if (errorField) errorField.innerText = "Admin credentials required.";
        return;
    }

    try {
        const response = await fetch("http://localhost:5000/login", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({ username: userField.value, password: passField.value })
        });
        const data = await response.json();
        if (data.success && userField.value.toLowerCase() === "admin") {
            localStorage.setItem("adminUser", userField.value);
            window.location.href = "admin.html";
        } else {
            if (errorField) errorField.innerText = "Invalid Admin Credentials";
        }
    } catch (err) { console.error(err); }
}

// ===================================================
// 4. ADMIN PANEL (Load Students + Search)
// ===================================================
async function loadStudents() {
    const table = document.getElementById("studentTable");
    if (!table) return;

    try {
        const response = await fetch("http://localhost:5000/students");
        const data = await response.json();
        table.innerHTML = ""; 

        data.forEach(student => {
            const row = document.createElement("tr");
            row.innerHTML = `
                <td><input type="checkbox" class="student-checkbox" value="${student.id}"></td>
                <td>${student.id}</td>
                <td>${student.username}</td>
                <td>
                    <input type="number" id="att-${student.id}" value="${student.attendance}" style="width:60px; padding:5px; border-radius:4px; border:1px solid #ccc;">
                </td>
                <td style="text-align: center;">
                    <a href="javascript:void(0)" class="btn-edit" onclick="updateAttendance(${student.id})">Update</a>
                    <a href="javascript:void(0)" class="btn-delete" onclick="deleteStudent(${student.id})">Delete</a>
                </td>
            `;
            table.appendChild(row);
        });
    } catch (err) { console.error("Load Students Error:", err); }
}

function filterStudents() {
    const input = document.getElementById("adminSearch");
    const filter = input ? input.value.toLowerCase() : "";
    const rows = document.getElementById("studentTable")?.getElementsByTagName("tr");

    if (!rows) return;

    for (let row of rows) {
        const idCol = row.cells[1]?.textContent.toLowerCase(); // Index 1 because cell 0 is checkbox
        const nameCol = row.cells[2]?.textContent.toLowerCase(); // Index 2 because cell 0 is checkbox
        row.style.display = (idCol?.includes(filter) || nameCol?.includes(filter)) ? "" : "none";
    }
}

async function updateAttendance(id) {
    const newAtt = document.getElementById(`att-${id}`).value;
    try {
        const res = await fetch(`http://localhost:5000/students/${id}`, {
            method: "PUT",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({ attendance: newAtt })
        });
        const data = await res.json();
        if (data.success) { alert("Attendance Updated"); loadStudents(); }
    } catch (err) { console.error(err); }
}

async function deleteStudent(id) {
    if(!confirm("Are you sure you want to delete this student?")) return;
    try {
        await fetch(`http://localhost:5000/students/${id}`, { method: "DELETE" });
        loadStudents();
    } catch (err) { console.error(err); }
}

// ===================================================
// 5. DASHBOARD & UTILS
// ===================================================
async function loadDashboard() {
    const username = localStorage.getItem("username");
    const nameDisplay = document.getElementById("studentName");
    if (!username || !nameDisplay) return;

    try {
        const response = await fetch(`http://localhost:5000/student/${username}`);
        const data = await response.json();
        nameDisplay.innerText = data.username.toUpperCase();
        
        const attendance = data.attendance || 0;
        const attText = document.getElementById("attendance");
        if (attText) attText.innerText = attendance;

        const circle = document.getElementById("attendanceCircle");
        if (circle) {
            const circumference = 2 * Math.PI * circle.r.baseVal.value;
            circle.style.strokeDasharray = circumference;
            circle.style.strokeDashoffset = circumference - (attendance / 100 * circumference);
        }
    } catch (err) { console.error(err); }
}

function logout() {
    if(confirm("Are you sure you want to logout?")) {
        localStorage.clear();
        window.location.href = "index.html";
    }
}

// ===================================================
// 6. UI EFFECTS
// ===================================================
function handleScrollAnimation() {
    const elements = document.querySelectorAll(".scroll-hidden");
    elements.forEach(el => {
        const pos = el.getBoundingClientRect().top;
        if (pos < window.innerHeight - 50) el.classList.add("scroll-show");
    });
}

window.addEventListener("scroll", () => {
    handleScrollAnimation();
    const topBtn = document.getElementById("backToTop");
    if (topBtn) {
        topBtn.style.display = (document.documentElement.scrollTop > 300) ? "block" : "none";
    }
});

function scrollToTop() {
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function typeWriter() {
    const element = document.getElementById("typewriter");
    if (!element) return;
    const text = "Welcome to Aditya College of Pharmacy";
    let i = 0;
    element.innerHTML = "";
    function type() {
        if (i < text.length) {
            element.innerHTML += text.charAt(i++);
            setTimeout(type, 100);
        }
    }
    type();
}

function downloadSyllabus(course) {
    const urls = {
        "B.Pharm": "https://www.pci.nic.in/pdf/Syllabus_B_Pharm.pdf",
        "Pharm.D": "https://www.pci.nic.in/pdf/PharmD_Regulations_2008.pdf"
    };
    if (confirm(`Preview official ${course} Syllabus?`)) {
        window.open(urls[course], '_blank') || alert("Please allow popups!");
    }
}

function togglePassword(id) {
    const field = document.getElementById(id);
    if (field) field.type = field.type === "password" ? "text" : "password";
}

function sendMessage() {
    const name = document.getElementById("contactName")?.value.trim();
    const message = document.getElementById("contactMessage")?.value.trim();
    if (!name || !message) return alert("Enter Name and Message");
    const text = `*New Inquiry*%0A*From:* ${encodeURIComponent(name)}%0A*Message:* ${encodeURIComponent(message)}`;
    window.open(`https://wa.me/919100574966?text=${text}`, '_blank');
}

// ===================================================
// 7. KEYBOARD SUPPORT
// ===================================================
document.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
        if (document.getElementById("username")) login();
        if (document.getElementById("adminUsername")) adminLogin();
        if (document.getElementById("contactName")) sendMessage();
    }
});

// ===================================================
// 8. DOWNLOAD STUDENT LIST
// ===================================================
function downloadStudentList() {
    const table = document.getElementById("studentTable");
    if (!table || table.rows.length === 0) {
        alert("No student data available to download.");
        return;
    }

    let reportContent = "ADITYA COLLEGE OF PHARMACY - STUDENT REPORT\n";
    reportContent += "Generated on: " + new Date().toLocaleString() + "\n";
    reportContent += "--------------------------------------------------\n";
    reportContent += "ID | USERNAME | ATTENDANCE (%)\n";
    reportContent += "--------------------------------------------------\n";

    for (let row of table.rows) {
        if (row.style.display !== "none") {
            const id = row.cells[1].innerText; // Adjusted index
            const name = row.cells[2].innerText; // Adjusted index
            const attendance = row.cells[3].querySelector('input').value; // Adjusted index
            reportContent += `${id.padEnd(5)} | ${name.padEnd(15)} | ${attendance}%\n`;
        }
    }

    const blob = new Blob([reportContent], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "Student_List_Report.txt";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

// ===================================================
// 9. BULK ACTIONS
// ===================================================
function toggleSelectAll() {
    const masterCheckbox = document.getElementById("selectAll");
    const checkboxes = document.querySelectorAll(".student-checkbox");
    checkboxes.forEach(cb => cb.checked = masterCheckbox.checked);
}

async function deleteSelectedStudents() {
    const checkboxes = document.querySelectorAll(".student-checkbox:checked");
    if (checkboxes.length === 0) return alert("Please select at least one student.");
    if (!confirm(`Delete ${checkboxes.length} selected students?`)) return;

    try {
        for (let cb of checkboxes) {
            await fetch(`http://localhost:5000/students/${cb.value}`, { method: "DELETE" });
        }
        alert("Selection deleted.");
        loadStudents();
        document.getElementById("selectAll").checked = false;
    } catch (err) { console.error(err); }
}


// ===================================================
// 10. ADD STUDENT MODAL LOGIC
// ===================================================

function openModal() {
    document.getElementById("addStudentModal").style.display = "block";
}

function closeModal() {
    document.getElementById("addStudentModal").style.display = "none";
    // Clear the inputs
    document.getElementById("newUsername").value = "";
    document.getElementById("newPassword").value = "";
}

async function addNewStudent() {
    const userField = document.getElementById("newUsername");
    const passField = document.getElementById("newPassword");

    if (!userField.value.trim() || !passField.value.trim()) {
        alert("Please fill in all fields.");
        return;
    }

    try {
        const response = await fetch("http://localhost:5000/register", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({ username: userField.value, password: passField.value })
        });
        const data = await response.json();
        
        if (data.success) {
            alert("Student added successfully!");
            closeModal();
            loadStudents(); // Refresh the table automatically
        } else {
            alert("Error: Username might already exist.");
        }
    } catch (err) {
        console.error("Add Student Error:", err);
        alert("Server connection failed.");
    }
}

// Close modal if user clicks outside of the white box
window.onclick = function(event) {
    const modal = document.getElementById("addStudentModal");
    if (event.target == modal) {
        closeModal();
    }
}