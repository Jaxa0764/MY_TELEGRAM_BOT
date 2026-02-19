/* =========================================
   1. State & Data Management
   ========================================= */
const state = {
    theme: localStorage.getItem('theme') || 'dark',
    currentView: 'home',
    currentTicket: null,
    currentQuestionIndex: 0,
    answers: {}, // Key: qIndex, Value: selectedOptionIndex
    score: 0
};

// Sample Question Data - 5 Tickets, each with 3 sample questions for demo
const questionBank = {
    1: [
        {
            text: "What does this sign mean?",
            image: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/11/Road_sign_stop.svg/1024px-Road_sign_stop.svg.png",
            options: ["Yield to oncoming traffic", "Stop completely", "Slow down", "No entry"],
            correct: 1
        },
        {
            text: "When can you overtake on the left?",
            image: null,
            options: ["When the line is solid", "When the line is broken", "In a tunnel", "Approaching a crest"],
            correct: 1
        },
        {
            text: "What is the speed limit in a residential area unless otherwise posted?",
            image: null,
            options: ["30 km/h", "50 km/h", "70 km/h", "100 km/h"],
            correct: 1
        }
    ],
    2: [
        { text: "Ticket 2 Question 1", image: null, options: ["A", "B", "C", "D"], correct: 0 },
        { text: "Ticket 2 Question 2", image: null, options: ["A", "B", "C", "D"], correct: 0 },
        { text: "Ticket 2 Question 3", image: null, options: ["A", "B", "C", "D"], correct: 0 }
    ],
    3: [
        { text: "Ticket 3 Question 1", image: null, options: ["A", "B", "C", "D"], correct: 0 },
        { text: "Ticket 3 Question 2", image: null, options: ["A", "B", "C", "D"], correct: 0 },
        { text: "Ticket 3 Question 3", image: null, options: ["A", "B", "C", "D"], correct: 0 }
    ],
    4: [
        { text: "Ticket 4 Question 1", image: null, options: ["A", "B", "C", "D"], correct: 0 },
        { text: "Ticket 4 Question 2", image: null, options: ["A", "B", "C", "D"], correct: 0 },
        { text: "Ticket 4 Question 3", image: null, options: ["A", "B", "C", "D"], correct: 0 }
    ],
    5: [
        { text: "Ticket 5 Question 1", image: null, options: ["A", "B", "C", "D"], correct: 0 },
        { text: "Ticket 5 Question 2", image: null, options: ["A", "B", "C", "D"], correct: 0 },
        { text: "Ticket 5 Question 3", image: null, options: ["A", "B", "C", "D"], correct: 0 }
    ]
};

/* =========================================
   2. DOM Elements
   ========================================= */
const dom = {
    body: document.body,
    themeToggle: document.getElementById('theme-toggle'),
    views: {
        home: document.getElementById('home-section'),
        loading: document.getElementById('loading-section'),
        dashboard: document.getElementById('dashboard-section'),
        quiz: document.getElementById('quiz-section'),
        results: document.getElementById('results-section')
    },
    // Home
    startBtn: document.getElementById('start-btn'),
    // Loading
    progressBar: document.querySelector('.progress-bar-fill'),
    loadingPercent: document.querySelector('.loading-percentage'),
    // Dashboard
    ticketsGrid: document.getElementById('tickets-grid'),
    // Quiz
    questionText: document.getElementById('q-text'),
    questionImage: document.getElementById('q-image'),
    optionsContainer: document.getElementById('options-container'),
    currentQNum: document.getElementById('current-q-num'),
    totalQNum: document.getElementById('total-q-num'),
    nextBtn: document.getElementById('next-q-btn'),
    // Results
    scoreText: document.getElementById('score-text'),
    scoreCircle: document.getElementById('score-circle-path'),
    resultTitle: document.getElementById('result-title'),
    resultMessage: document.getElementById('result-message'),
    retakeBtn: document.getElementById('retake-btn'),
    homeReturnBtn: document.getElementById('home-return-btn')
};

/* =========================================
   3. Initialization & Event Listeners
   ========================================= */
function init() {
    // Apply initial theme
    applyTheme(state.theme);

    // Theme Toggle
    dom.themeToggle.addEventListener('click', () => {
        state.theme = state.theme === 'dark' ? 'light' : 'dark';
        applyTheme(state.theme);
        localStorage.setItem('theme', state.theme);
    });

    // Start Test Logic
    dom.startBtn.addEventListener('click', () => {
        transitionTo('loading');
        simulateLoading();
    });

    // Render Dashboard tickets
    renderTickets();

    // Quiz Navigation
    dom.nextBtn.addEventListener('click', nextQuestion);

    // Result Actions
    dom.retakeBtn.addEventListener('click', () => {
        resetQuiz(state.currentTicket);
    });

    dom.homeReturnBtn.addEventListener('click', () => {
        transitionTo('dashboard');
    });
}

function applyTheme(theme) {
    if (theme === 'light') {
        dom.body.classList.add('light-mode');
        dom.themeToggle.innerHTML = '<i class="fa-regular fa-sun"></i>';
    } else {
        dom.body.classList.remove('light-mode');
        dom.themeToggle.innerHTML = '<i class="fa-regular fa-moon"></i>';
    }
}

/* =========================================
   4. Navigation & Views
   ========================================= */
function transitionTo(viewName) {
    // Hide all views
    Object.values(dom.views).forEach(el => el.classList.add('hidden-section'));
    Object.values(dom.views).forEach(el => el.classList.remove('active-section'));

    // Show target view with animation
    dom.views[viewName].classList.remove('hidden-section');
    dom.views[viewName].classList.add('active-section');
    state.currentView = viewName;
}

/* =========================================
   5. Loading Simulation (Fake API)
   ========================================= */
function simulateLoading() {
    let progress = 0;
    const interval = setInterval(() => {
        progress += Math.floor(Math.random() * 10) + 5;
        if (progress >= 100) {
            progress = 100;
            clearInterval(interval);
            setTimeout(() => {
                transitionTo('dashboard');
            }, 500);
        }
        updateLoadingUI(progress);
    }, 200);
}

function updateLoadingUI(percent) {
    dom.progressBar.style.width = `${percent}%`;
    dom.loadingPercent.textContent = `${percent}%`;
}

/* =========================================
   6. Dashboard Logic
   ========================================= */
function renderTickets() {
    dom.ticketsGrid.innerHTML = '';
    Object.keys(questionBank).forEach(ticketId => {
        const ticketEl = document.createElement('div');
        ticketEl.className = 'ticket-card glass-panel';
        ticketEl.innerHTML = `
            <div class="ticket-icon"><i class="fa-solid fa-clipboard-question"></i></div>
            <h3>Ticket #${ticketId}</h3>
            <p>${questionBank[ticketId].length} Questions</p>
        `;
        ticketEl.addEventListener('click', () => startTest(ticketId));
        dom.ticketsGrid.appendChild(ticketEl);
    });
}

/* =========================================
   7. Testing System (Quiz Logic)
   ========================================= */
function startTest(ticketId) {
    state.currentTicket = ticketId;
    state.currentQuestionIndex = 0;
    state.answers = {};
    transitionTo('quiz');
    loadQuestion();
}

function loadQuestion() {
    const questions = questionBank[state.currentTicket];
    const currentQ = questions[state.currentQuestionIndex];

    // Update Header
    dom.currentQNum.textContent = state.currentQuestionIndex + 1;
    dom.totalQNum.textContent = questions.length;

    // Content
    dom.questionText.textContent = currentQ.text;

    // Image handling
    dom.questionImage.innerHTML = '';
    if (currentQ.image) {
        dom.questionImage.innerHTML = `<img src="${currentQ.image}" alt="Question Scenario">`;
    } else {
        dom.questionImage.innerHTML = `<div class="placeholder-image"><i class="fa-solid fa-road"></i><br>No Image Required</div>`;
    }

    // Render Options
    dom.optionsContainer.innerHTML = '';
    currentQ.options.forEach((opt, idx) => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.innerHTML = `<span>${String.fromCharCode(65 + idx)}.</span> ${opt}`;
        btn.addEventListener('click', () => selectAnswer(idx));
        dom.optionsContainer.appendChild(btn);
    });

    // Reset Next Button
    dom.nextBtn.disabled = true;
}

function selectAnswer(index) {
    // UI Update
    const buttons = dom.optionsContainer.querySelectorAll('.option-btn');
    buttons.forEach(btn => btn.classList.remove('selected'));
    buttons[index].classList.add('selected');

    // State Update
    state.answers[state.currentQuestionIndex] = index;
    dom.nextBtn.disabled = false;
}

function nextQuestion() {
    const questions = questionBank[state.currentTicket];
    if (state.currentQuestionIndex < questions.length - 1) {
        state.currentQuestionIndex++;
        loadQuestion();
    } else {
        calculateResults();
    }
}

function resetQuiz(ticketId) {
    startTest(ticketId);
}

/* =========================================
   8. Results Logic
   ========================================= */
function calculateResults() {
    const questions = questionBank[state.currentTicket];
    let correctCount = 0;

    questions.forEach((q, idx) => {
        if (state.answers[idx] === q.correct) {
            correctCount++;
        }
    });

    const percentage = Math.round((correctCount / questions.length) * 100);
    showResults(percentage);
}

function showResults(percentage) {
    transitionTo('results');

    // Update Text
    dom.scoreText.textContent = `${percentage}%`;

    // Update Circle Chart (Stroke Dasharray)
    // 100, 100 is full. We want percent, 100
    dom.scoreCircle.setAttribute('stroke-dasharray', `${percentage}, 100`);

    // Determine Message and Color
    let message = "";
    let color = "";

    if (percentage >= 90) {
        message = "Excellent! 🚀 You are a pro!";
        color = "#00ff9d";
    } else if (percentage >= 70) {
        message = "Good Job! 👍 You passed.";
        color = "#ffe600";
    } else {
        message = "Needs Improvement ⚠️ Keep practicing.";
        color = "#ff0055";
    }

    dom.resultMessage.textContent = message;
    dom.scoreCircle.style.stroke = color;
}

// Initialize App
document.addEventListener('DOMContentLoaded', init);
