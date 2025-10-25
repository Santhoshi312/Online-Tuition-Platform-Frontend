/* ================================
   script.js — FINAL VERSION
   ================================ */

/* ---------- STORAGE HELPERS ---------- */
function getData(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch (e) {
    return [];
  }
}
function setData(key, val) {
  localStorage.setItem(key, JSON.stringify(val));
}

/* ---------- TOAST NOTIFICATIONS ---------- */
function showToast(message, type = "success") {
  const t = document.getElementById("toast");
  if (!t) return;
  t.textContent = message;
  t.className = type === "error" ? "error" : "success";
  t.style.display = "block";
  clearTimeout(t._timer);
  t._timer = setTimeout(() => (t.style.display = "none"), 2400);
}

/* ---------- SIGNUP PAGE LOGIC ---------- */
(function signupInit() {
  const form = document.getElementById("signupForm");
  if (!form) return;

  const role = document.getElementById("role");
  const studentFields = document.getElementById("studentFields");
  const tutorFields = document.getElementById("tutorFields");
  const grade = document.getElementById("grade");
  const subjSel = document.getElementById("studentSubject");
  const customSubj = document.getElementById("customSubject");

  role.addEventListener("change", () => {
    studentFields.style.display = role.value === "student" ? "block" : "none";
    tutorFields.style.display = role.value === "tutor" ? "block" : "none";
  });

  grade.addEventListener("change", () => {
    const g = grade.value;
    subjSel.innerHTML = "<option value=''>Select Subject</option>";
    if (["5th","6th","7th","8th","9th","10th"].includes(g)) {
      subjSel.style.display = "block";
      customSubj.style.display = "none";
      ["Math","Science","English","Social Studies"].forEach(s => subjSel.appendChild(new Option(s,s)));
    } else if (["11th","12th"].includes(g)) {
      subjSel.style.display = "block";
      customSubj.style.display = "none";
      ["Maths","Physics","Chemistry","Biology","Computer Science"].forEach(s => subjSel.appendChild(new Option(s,s)));
    } else if (["B.Tech","Degree"].includes(g)) {
      subjSel.style.display = "none";
      customSubj.style.display = "block";
    } else {
      subjSel.style.display = "none";
      customSubj.style.display = "none";
    }
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const roleVal = role.value;

    if (!name || !email || !password || !phone || !roleVal) {
      showToast("Please fill required fields","error");
      return;
    }

    const users = getData("users");
    if(users.some(u=>u.email===email)){
      showToast("Email already registered","error");
      return;
    }

    const newUser = { name,email,password,phone,role:roleVal };

    if(roleVal==="student"){
      const g = grade.value;
      const subject = (g==="B.Tech"||g==="Degree")? customSubj.value.trim() : subjSel.value;
      if(!g || !subject){ showToast("Select grade and subject","error"); return; }
      newUser.grade = g;
      newUser.subject = subject;
      newUser.registeredTutors = [];
    } else {
      const spec = document.getElementById("specialization").value.trim();
      const exp = document.getElementById("experience").value.trim();
      const desc = document.getElementById("description").value.trim();
      if(!spec||!exp||!desc){ showToast("Fill tutor fields","error"); return; }
      newUser.specialization = spec;
      newUser.experience = exp;
      newUser.description = desc;
      newUser.registeredStudents = [];
    }

    users.push(newUser);
    setData("users",users);
    showToast("Signup successful","success");
    setTimeout(()=>location.href="login.html",900);
  });
})();

/* ---------- LOGIN LOGIC ---------- */
(function loginInit() {
  const form = document.getElementById("loginForm");
  if(!form) return;

  form.addEventListener("submit",(e)=>{
    e.preventDefault();
    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value.trim();
    if(!email||!password){ showToast("Enter email & password","error"); return; }

    const users = getData("users");
    const found = users.find(u=>u.email===email && u.password===password);
    if(!found){ showToast("Invalid credentials","error"); return; }

    localStorage.setItem("loggedInUser",JSON.stringify(found));
    showToast("Login successful","success");
    setTimeout(()=>{
      location.href = found.role==="student" ? "student-dashboard.html" : "tutor-dashboard.html";
    },900);
  });
})();

/* ---------- STUDENT DASHBOARD ---------- */
(function studentDashboard() {
  if(!location.pathname.endsWith("student-dashboard.html")) return;

  const logoutBtn = document.querySelector(".logout-btn");
  if(logoutBtn)
    logoutBtn.addEventListener("click",()=>{
      localStorage.removeItem("loggedInUser");
      showToast("Logged out","error");
      setTimeout(()=>location.href="login.html",700);
    });

  const logged = JSON.parse(localStorage.getItem("loggedInUser")||"null");
  if(!logged||logged.role!=="student"){ showToast("Unauthorized","error"); setTimeout(()=>location.href="login.html",700); return; }

  document.getElementById("welcomeMsg").textContent = `Welcome, ${logged.name}`;

  // PROFILE TOGGLE
  const profileBtn = document.getElementById("profileBtn");
  const profileCard = document.getElementById("studentProfile");
  profileCard.style.display = "none";
  profileCard.innerHTML = `
    <div style="font-weight:800;margin-bottom:8px;">${logged.name}</div>
    <div>Email: ${logged.email}</div>
    <div>Phone: ${logged.phone}</div>
    <div>Grade: ${logged.grade}</div>
    <div>Subject: ${logged.subject}</div>
  `;
  profileBtn.addEventListener("click", () => {
    profileCard.style.display = profileCard.style.display==="none" ? "block" : "none";
  });

  const tutorList = document.getElementById("tutorList");
  const regList = document.getElementById("registeredTutors");

  function render(){
    const logged = JSON.parse(localStorage.getItem("loggedInUser"));
    const users = getData("users");
    const tutors = users.filter(u=>u.role==="tutor");

    // AVAILABLE TUTORS
    tutorList.innerHTML = "";
    tutors.forEach(t=>{
      const isReg = (logged.registeredTutors||[]).includes(t.email);
      const card = document.createElement("div");
      card.className="card";
      card.innerHTML=`
        <h3>${t.name}</h3>
        <p>${t.specialization||"-"}</p>
        <p>${t.experience ? t.experience+" yrs" : "-"}</p>
        <p>${t.description||"-"}</p>
        <button class="btn-register ${isReg?"unregister":"register"}">${isReg?"Unregister":"Register"}</button>
      `;
      card.querySelector("button").addEventListener("click",()=>{
        const all = getData("users");
        const student = JSON.parse(localStorage.getItem("loggedInUser"));
        student.registeredTutors = student.registeredTutors||[];
        const tIdx = student.registeredTutors.indexOf(t.email);

        if(tIdx>-1){
          student.registeredTutors.splice(tIdx,1);
          showToast("Tutor unregistered","error");
          const tutorIdx = all.findIndex(u=>u.email===t.email);
          if(tutorIdx>-1) all[tutorIdx].registeredStudents = (all[tutorIdx].registeredStudents||[]).filter(s=>s!==student.email);
        } else {
          student.registeredTutors.push(t.email);
          showToast("Tutor registered","success");
          const tutorIdx = all.findIndex(u=>u.email===t.email);
          if(tutorIdx>-1){
            all[tutorIdx].registeredStudents = all[tutorIdx].registeredStudents||[];
            if(!all[tutorIdx].registeredStudents.includes(student.email)) all[tutorIdx].registeredStudents.push(student.email);
          }
        }
        const sIdx = all.findIndex(u=>u.email===student.email);
        if(sIdx>-1) all[sIdx]=student;
        setData("users",all);
        localStorage.setItem("loggedInUser",JSON.stringify(student));
        render();
      });
      tutorList.appendChild(card);
    });

    // REGISTERED TUTORS (NO BUTTON)
    regList.innerHTML = "";
    const regTutors = tutors.filter(tt=>(logged.registeredTutors||[]).includes(tt.email));
    if(regTutors.length===0){
      regList.innerHTML='<div style="color:#5d6b7a;text-align:center;">No registered tutors yet.</div>';
    } else {
      regTutors.forEach(rt=>{
        const card = document.createElement("div");
        card.className="card";
        card.innerHTML=`
          <h3>${rt.name}</h3>
          <p>${rt.specialization||"-"}</p>
          <p>${rt.experience ? rt.experience+" yrs" : "-"}</p>
          <p>${rt.description||"-"}</p>
        `;
        regList.appendChild(card);
      });
    }
  }

  render();
})();

/* ---------- TUTOR DASHBOARD ---------- */
(function tutorDashboard() {
  if(!location.pathname.endsWith("tutor-dashboard.html")) return;

  const logoutBtn = document.querySelector(".logout-btn");
  if(logoutBtn)
    logoutBtn.addEventListener("click",()=>{
      localStorage.removeItem("loggedInUser");
      showToast("Logged out","error");
      setTimeout(()=>location.href="login.html",700);
    });

  const logged = JSON.parse(localStorage.getItem("loggedInUser")||"null");
  if(!logged||logged.role!=="tutor"){ showToast("Unauthorized","error"); setTimeout(()=>location.href="login.html",700); return; }

  document.getElementById("welcomeMsg").textContent = `Welcome, ${logged.name}`;

  // PROFILE TOGGLE
  const profileBtn = document.getElementById("profileBtn");
  const profileCard = document.getElementById("tutorProfile");
  profileCard.style.display = "none";
  profileCard.innerHTML=`
    <div style="font-weight:800;margin-bottom:8px;">${logged.name}</div>
    <div>Email: ${logged.email}</div>
    <div>Phone: ${logged.phone}</div>
    <div>Specialization: ${logged.specialization||"-"}</div>
    <div>Experience: ${logged.experience||"-"}</div>
    <div>Description: ${logged.description||"-"}</div>
  `;
  profileBtn.addEventListener("click",()=>{
    profileCard.style.display = profileCard.style.display==="none"?"block":"none";
  });

  // REGISTERED STUDENTS
  const studentsGrid = document.getElementById("registeredStudents");
  function renderStudents(){
    studentsGrid.innerHTML="";
    const users = getData("users");
    const students = users.filter(u=>u.role==="student" && (u.registeredTutors||[]).includes(logged.email));
    if(students.length===0){
      studentsGrid.innerHTML='<div style="color:#5d6b7a;text-align:center;">No students registered yet.</div>';
      return;
    }
    students.forEach(s=>{
      const card=document.createElement("div");
      card.className="card";
      card.innerHTML=`
        <h3>${s.name}</h3>
        <p>Email: ${s.email}</p>
        <p>Phone: ${s.phone}</p>
        <p>Grade: ${s.grade||"-"}</p>
        <p>Subject: ${s.subject||"-"}</p>
      `;
      studentsGrid.appendChild(card);
    });
  }

  renderStudents();
})();
