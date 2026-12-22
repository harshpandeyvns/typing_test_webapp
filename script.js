const sentences = [
    "The quick brown fox jumps over the lazy dog near the riverbank while the sun sets beautifully behind the mountains.",
    "Consistent practice and dedication to improving your typing skills will lead to remarkable speed and accuracy over time.",
    "Learning new programming languages and concepts can significantly enhance your problem-solving skills and career opportunities.",
    "Artificial intelligence and machine learning are transforming industries across the globe, from healthcare to finance and beyond.",
    "Effective communication, patience, and persistence are essential traits for achieving success in both personal and professional life.",
    "The importance of reading books, exploring knowledge, and expanding your mind cannot be underestimated in the modern world.",
    "Typing efficiently not only saves time but also increases productivity, enabling individuals to accomplish more with less effort.",
    "Embracing challenges, learning from mistakes, and staying motivated are crucial steps in personal development and lifelong learning.",
    "In the age of technology, understanding coding, algorithms, and logical thinking is an invaluable skill for solving real-world problems.",
    "A journey of a thousand miles begins with a single step, and small consistent efforts eventually lead to significant achievements."
];

const sentenceEl = document.getElementById("sentence");
const inputEl = document.getElementById("input");
const wpmEl = document.getElementById("wpm");
const accuracyEl = document.getElementById("accuracy");
const timerEl = document.getElementById("timer");
const highestEl = document.getElementById("highest");
const startBtn = document.getElementById("start");
const resetBtn = document.getElementById("reset");
const leaderboardEl = document.getElementById("leaderboard");
const durationEl = document.getElementById("duration");
const progressBarEl = document.getElementById("progress-bar");
const themeToggle = document.getElementById("theme-toggle");
const clearBoardBtn = document.getElementById("clear-board");

let startTime, interval;
let currentSentence = "";
let highestWPM = Number(localStorage.getItem("highestWPM")) || 0;
let totalWordsTyped = 0;
let testDuration = Number(durationEl.value);
let isRunning = false;

highestEl.textContent = highestWPM;
timerEl.textContent = testDuration + "s";

loadLeaderboard();
applyTheme(localStorage.getItem("theme") || "light");

function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    themeToggle.textContent = theme === "dark" ? "Light Mode" : "Dark Mode";
}

function setProgress(percent) {
    progressBarEl.style.width = Math.min(Math.max(percent, 0), 100) + "%";
}

function startTest() {
    testDuration = Number(durationEl.value);
    inputEl.value = "";
    inputEl.disabled = false;
    inputEl.focus();
    totalWordsTyped = 0;
    currentSentence = getRandomSentence();
    showSentence(currentSentence);
    startTime = new Date();
    isRunning = true;
    startBtn.disabled = true;
    durationEl.disabled = true;
    timerEl.textContent = testDuration + "s";
    setProgress(0);
    if(interval) clearInterval(interval);
    interval = setInterval(updateStats, 100);
}

function resetTest() {
    clearInterval(interval);
    isRunning = false;
    inputEl.value = "";
    inputEl.disabled = true;
    startBtn.disabled = false;
    durationEl.disabled = false;
    sentenceEl.textContent = "Click \"Start Test\" to begin typing!";
    wpmEl.textContent = "0";
    accuracyEl.textContent = "0%";
    testDuration = Number(durationEl.value);
    timerEl.textContent = testDuration + "s";
    totalWordsTyped = 0;
    setProgress(0);
}

function getRandomSentence(excludeSentence = "") {
    let nextSentence;
    do {
        nextSentence = sentences[Math.floor(Math.random() * sentences.length)];
    } while(nextSentence === excludeSentence && sentences.length > 1);
    return nextSentence;
}

function showSentence(sentence) {
    sentenceEl.innerHTML = sentence.split("").map(char => `<span>${char}</span>`).join("");
}

function updateStats() {
    const now = new Date();
    const elapsedTime = (now - startTime) / 1000;
    const remainingTime = Math.max(testDuration - elapsedTime, 0);
    timerEl.textContent = Math.ceil(remainingTime) + "s";
    setProgress((elapsedTime / testDuration) * 100);

    const input = inputEl.value;
    let correctChars = 0;

    const sentenceSpans = sentenceEl.querySelectorAll("span");
    sentenceSpans.forEach((span, idx) => {
        const char = input[idx];
        if(char == null) {
            span.className = idx === input.length ? "caret" : "";
        } else if(char === span.textContent) {
            span.className = "correct";
            correctChars++;
        } else {
            span.className = "incorrect";
        }
    });

    const wordsTyped = input.split(" ").filter(word => word !== "").length + totalWordsTyped;
    const minutesElapsed = elapsedTime / 60;
    const wpm = minutesElapsed > 0 ? Math.round(wordsTyped / minutesElapsed) : 0;
    const accuracy = input.length > 0 ? Math.round((correctChars / input.length) * 100) : 0;

    wpmEl.textContent = wpm;
    accuracyEl.textContent = accuracy + "%";

    if(wpm > highestWPM) {
        highestWPM = wpm;
        localStorage.setItem("highestWPM", highestWPM);
        highestEl.textContent = highestWPM;
    }

    if(input === currentSentence) {
        totalWordsTyped += input.split(" ").filter(word => word !== "").length;
        inputEl.value = "";
        currentSentence = getRandomSentence(currentSentence);
        showSentence(currentSentence);
    }

    if(remainingTime <= 0) {
        clearInterval(interval);
        isRunning = false;
        inputEl.disabled = true;
        startBtn.disabled = false;
        durationEl.disabled = false;
        updateLeaderboard(wpm);
        timerEl.textContent = "0s";
        setProgress(100);
    }
}

function updateLeaderboard(score) {
    let scores = JSON.parse(localStorage.getItem("leaderboard")) || [];
    scores.push(score);
    scores.sort((a, b) => b - a);
    scores = scores.slice(0, 5);
    localStorage.setItem("leaderboard", JSON.stringify(scores));
    loadLeaderboard();
}

function loadLeaderboard() {
    const scores = JSON.parse(localStorage.getItem("leaderboard")) || [];
    if(scores.length === 0) {
        leaderboardEl.innerHTML = `<li class="empty">No scores yet. Complete a test to get on the board!</li>`;
        return;
    }
    leaderboardEl.innerHTML = scores.map((score, i) => `<li><span class="rank">#${i + 1}</span><span>${score} WPM</span></li>`).join("");
}

startBtn.addEventListener("click", startTest);
resetBtn.addEventListener("click", resetTest);
inputEl.addEventListener("input", updateStats);

durationEl.addEventListener("change", () => {
    if(!isRunning) {
        testDuration = Number(durationEl.value);
        timerEl.textContent = testDuration + "s";
    }
});

themeToggle.addEventListener("click", () => {
    const current = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
    const next = current === "dark" ? "light" : "dark";
    applyTheme(next);
    localStorage.setItem("theme", next);
});

clearBoardBtn.addEventListener("click", () => {
    localStorage.removeItem("leaderboard");
    loadLeaderboard();
});
