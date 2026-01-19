// ========== MOCK DATA ==========
const courses = [
  {
    id: 1,
    title: "JavaScript Basics",
    description: "Learn the fundamentals of JavaScript.",
    category: "Programming",
    image: "https://via.placeholder.com/300x150?text=JS+Basics",
    lessons: [
      {id:101, title:"Intro to JS", content:"JavaScript is a programming language.", duration:"10 mins"},
      {id:102, title:"Variables", content:"Learn about variables in JS.", duration:"15 mins"},
    ],
    quiz: [
      {question:"What is JS?", options:["Language","Database","Server","Framework"], answer:0}
    ]
  },
  {
    id: 2,
    title: "HTML & CSS",
    description: "Build beautiful web pages with HTML & CSS.",
    category: "Design",
    image: "https://via.placeholder.com/300x150?text=HTML+CSS",
    lessons: [
      {id:201, title:"HTML Basics", content:"HTML is markup language.", duration:"12 mins"},
      {id:202, title:"CSS Basics", content:"CSS styles HTML pages.", duration:"15 mins"},
    ],
    quiz: [
      {question:"What does CSS stand for?", options:["Cascading Style Sheets","Computer Style Sheets","Creative Style Sheets","Colorful Style Sheets"], answer:0}
    ]
  }
];

// ========== LOCAL STORAGE HELPERS ==========
function getEnrolledCourses() {
  return JSON.parse(localStorage.getItem("enrolledCourses") || "[]");
}

function enrollCourse(courseId) {
  let enrolled = getEnrolledCourses();
  if (!enrolled.includes(courseId)) enrolled.push(courseId);
  localStorage.setItem("enrolledCourses", JSON.stringify(enrolled));
}

// ========== INDEX PAGE ==========
function renderCourseList() {
  const container = document.getElementById("courseList");
  if (!container) return;

  const categoryFilter = document.getElementById("categoryFilter");
  const searchInput = document.getElementById("searchInput");

  // Fill categories
  let categories = [...new Set(courses.map(c => c.category))];
  categories.forEach(cat => {
    let opt = document.createElement("option");
    opt.value = cat;
    opt.innerText = cat;
    categoryFilter.appendChild(opt);
  });

  function render() {
    let search = searchInput.value.toLowerCase();
    let category = categoryFilter.value;
    container.innerHTML = "";

    let filtered = courses.filter(c => 
      c.title.toLowerCase().includes(search) && 
      (category === "" || c.category === category)
    );

    filtered.forEach(c => {
      let card = document.createElement("div");
      card.className = "course-card";
      card.innerHTML = `
        <img src="${c.image}" alt="${c.title}">
        <h3>${c.title}</h3>
        <p>${c.description}</p>
        <button onclick="location.href='course.html?id=${c.id}'">
          ${getEnrolledCourses().includes(c.id) ? "Continue Learning" : "View Course"}
        </button>
      `;
      container.appendChild(card);
    });
  }

  searchInput.addEventListener("input", render);
  categoryFilter.addEventListener("change", render);
  render();
}

// ========== COURSE DETAIL PAGE ==========
function renderCourseDetail() {
  const container = document.getElementById("courseDetail");
  if (!container) return;

  const params = new URLSearchParams(window.location.search);
  const courseId = parseInt(params.get("id"));
  const course = courses.find(c => c.id === courseId);
  if (!course) return;

  let enrolled = getEnrolledCourses().includes(courseId);
  container.innerHTML = `
    <h2>${course.title}</h2>
    <img src="${course.image}" alt="${course.title}">
    <p>${course.description}</p>
    <h3>Lessons</h3>
    <ul>
      ${course.lessons.map(l => `<li>${l.title} (${l.duration}) <button onclick="openLesson(${courseId},${l.id})">Start</button></li>`).join("")}
    </ul>
    <button id="enrollBtn">${enrolled ? "Continue Learning" : "Enroll Now"}</button>
  `;

  document.getElementById("enrollBtn").addEventListener("click", () => {
    enrollCourse(courseId);
    alert("Course enrolled!");
    document.getElementById("enrollBtn").innerText = "Continue Learning";
  });
}

function openLesson(courseId, lessonId) {
  window.location.href = `lesson.html?courseId=${courseId}&lessonId=${lessonId}`;
}

// ========== LESSON PAGE ==========
function renderLesson() {
  const container = document.getElementById("lessonContent");
  if (!container) return;

  const params = new URLSearchParams(window.location.search);
  const courseId = parseInt(params.get("courseId"));
  const lessonId = parseInt(params.get("lessonId"));
  const course = courses.find(c => c.id === courseId);
  if (!course) return;
  const lesson = course.lessons.find(l => l.id === lessonId);
  if (!lesson) return;

  container.innerHTML = `
    <h2>${lesson.title}</h2>
    <p>${lesson.content}</p>
    <p>Duration: ${lesson.duration}</p>
    <button id="completeLesson">Mark Completed</button>
    <h3>Quiz</h3>
    ${course.quiz.map((q,i)=>`
      <p>${q.question}</p>
      ${q.options.map((opt,j)=>`<label><input type="radio" name="q${i}" value="${j}"> ${opt}</label><br>`).join("")}
    `).join("")}
    <button id="submitQuiz">Submit Quiz</button>
  `;

  document.getElementById("completeLesson").addEventListener("click", () => {
    let completed = JSON.parse(localStorage.getItem("completedLessons") || "{}");
    if (!completed[courseId]) completed[courseId] = [];
    if (!completed[courseId].includes(lessonId)) completed[courseId].push(lessonId);
    localStorage.setItem("completedLessons", JSON.stringify(completed));
    alert("Lesson completed!");
  });

  document.getElementById("submitQuiz").addEventListener("click", () => {
    let score = 0;
    course.quiz.forEach((q,i)=>{
      const answer = document.querySelector(`input[name="q${i}"]:checked`);
      if (answer && parseInt(answer.value) === q.answer) score++;
    });
    let quizScores = JSON.parse(localStorage.getItem("quizScores") || "{}");
    if (!quizScores[courseId]) quizScores[courseId] = {};
    quizScores[courseId][lessonId] = score;
    localStorage.setItem("quizScores", JSON.stringify(quizScores));
    alert(`Quiz submitted! Score: ${score}/${course.quiz.length}`);
  });
}

// ========== DASHBOARD ==========
function renderDashboard() {
  const container = document.getElementById("dashboardContent");
  if (!container) return;

  const enrolled = getEnrolledCourses();
  const completedLessons = JSON.parse(localStorage.getItem("completedLessons") || "{}");
  const quizScores = JSON.parse(localStorage.getItem("quizScores") || "{}");

  if (enrolled.length === 0) {
    container.innerHTML = "<p>No courses enrolled yet.</p>";
    return;
  }

  container.innerHTML = enrolled.map(courseId=>{
    const course = courses.find(c=>c.id===courseId);
    const totalLessons = course.lessons.length;
    const completed = (completedLessons[courseId] || []).length;
    const progressPercent = Math.round((completed/totalLessons)*100);

    let quizScoreText = "";
    if (quizScores[courseId]) {
      quizScoreText = "Quiz Scores: " + Object.values(quizScores[courseId]).join(", ");
    }

    return `
      <div class="course-card">
        <h3>${course.title}</h3>
        <p>Progress: ${progressPercent}%</p>
        <div class="progress-bar"><div class="progress-fill" style="width:${progressPercent}%">${progressPercent}%</div></div>
        <p>${quizScoreText}</p>
        <button onclick="location.href='course.html?id=${courseId}'">Continue</button>
      </div>
    `;
  }).join("");
}
