
// =====================================
// MOODIFY 2.0 - MAIN JAVASCRIPT
// =====================================

// 1. MOOD DATA

const moodData = {
  Happy: {
    emoji: "😊",
    messages: [
      "Your happiness is beautiful! Keep sharing your positive energy.",
      "Enjoy this moment. You deserve happiness.",
      "Keep smiling. Your positive energy matters."
    ],
    activities: [
      "Share a smile with someone.",
      "Write down three things you are grateful for.",
      "Celebrate a small achievement."
    ]
  },

  Sad: {
    emoji: "😔",
    messages: [
      "It is okay not to be okay. Better days can come.",
      "You are stronger than you think. Take things slowly.",
      "Your feelings matter. Be kind to yourself."
    ],
    activities: [
      "Talk to someone you trust.",
      "Take a short walk outside.",
      "Listen to your favorite peaceful music."
    ]
  },

  Angry: {
    emoji: "😡",
    messages: [
      "Take a breath. You do not have to react immediately.",
      "Give yourself a moment of peace.",
      "You can choose calmness during difficult moments."
    ],
    activities: [
      "Take five slow breaths.",
      "Get some fresh air.",
      "Write down what is bothering you."
    ]
  },

  Tired: {
    emoji: "😴",
    messages: [
      "Rest is productive too. Give yourself a break.",
      "You do not need to do everything today.",
      "Take a moment to recharge your energy."
    ],
    activities: [
      "Drink a glass of water.",
      "Take a short break.",
      "Relax without looking at your phone."
    ]
  },

  Motivated: {
    emoji: "🔥",
    messages: [
      "Small progress is still progress. Keep going!",
      "Believe in yourself and take the next step.",
      "Your future is created by what you do today."
    ],
    activities: [
      "Complete one important task.",
      "Write down your next goal.",
      "Spend 20 minutes learning something new."
    ]
  },

  Loved: {
    emoji: "🥰",
    messages: [
      "You deserve love, kindness and happiness.",
      "Never forget how special you are.",
      "You are worthy of beautiful things."
    ],
    activities: [
      "Tell someone you appreciate them.",
      "Do something kind for yourself.",
      "Spend time with someone you love."
    ]
  }
};


// 2. DAILY QUOTES

const quotes = [
  "Believe in yourself. Great things take time.",
  "Every day is a new opportunity to grow.",
  "Small steps lead to big achievements.",
  "Never stop learning and improving.",
  "Your journey is unique. Keep moving forward.",
  "You are capable of more than you imagine.",
  "Progress is better than perfection."
];


// 3. STORAGE SYSTEM

function getData(key, fallback = []) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch (error) {
    console.error("Storage error:", error);
    return fallback;
  }
}

function saveData(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    showToast("Unable to save data in this browser.");
  }
}


// 4. GLOBAL VARIABLES

let selectedMood = null;
let currentMessage = "";
let currentActivity = "";
let calendarDate = new Date();
let breathTimer = null;
let breathRunning = false;
let breathPhase = 0;
let breathSeconds = 4;

const moodNames = Object.keys(moodData);


// 5. HELPER FUNCTIONS

function randomItem(array) {
  return array[Math.floor(Math.random() * array.length)];
}

function getTodayKey() {
  const d = new Date();

  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatDate(dateString) {
  return new Date(dateString + "T12:00:00")
    .toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    });
}

function showToast(message) {
  const toast = document.getElementById("toast");

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(showToast.timer);

  showToast.timer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2500);
}


// 6. PAGE NAVIGATION

function navigateTo(pageName) {
  const page = document.getElementById(pageName);

  if (!page) return;

  document.querySelectorAll(".page").forEach(section => {
    section.classList.remove("active");
  });

  page.classList.add("active");

  document.querySelectorAll(".nav-btn").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.page === pageName
    );
  });

  if (pageName === "calendar") renderCalendar();
  if (pageName === "favorites") renderFavorites();
  if (pageName === "dashboard") renderDashboard();

  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll(".nav-btn").forEach(button => {
  button.addEventListener("click", () => {
    navigateTo(button.dataset.page);
  });
});

document.querySelectorAll("[data-goto]").forEach(button => {
  button.addEventListener("click", () => {
    navigateTo(button.dataset.goto);
  });
});

document.querySelector("[data-home]").addEventListener("click", event => {
  event.preventDefault();
  navigateTo("home");
});


// 7. MOOD SELECTION

function selectMood(mood) {
  selectedMood = mood;

  document.querySelectorAll(".mood-card").forEach(card => {
    card.classList.toggle(
      "selected",
      card.dataset.mood === mood
    );
  });

  const history = getData("moodHistory");

  const entry = {
    mood: mood,
    date: getTodayKey(),
    timestamp: Date.now()
  };

  history.unshift(entry);

  // Keep the latest 500 records
  saveData("moodHistory", history.slice(0, 500));

  displayMoodMessage();

  updateStreak();
  renderDashboard();
  renderCalendar();

  showToast(mood + " mood saved successfully! 💜");
}

document.querySelectorAll(".mood-card").forEach(card => {
  card.addEventListener("click", () => {
    selectMood(card.dataset.mood);
  });
});


// 8. MOOD MESSAGE GENERATOR

function displayMoodMessage() {
  if (!selectedMood) return;

  const data = moodData[selectedMood];

  let message = randomItem(data.messages);

  // Avoid repeating the same message when possible
  if (data.messages.length > 1 && message === currentMessage) {
    message = data.messages.find(item => item !== currentMessage);
  }

  currentMessage = message;
  currentActivity = randomItem(data.activities);

  document.getElementById("resultEmoji").textContent = data.emoji;
  document.getElementById("resultTitle").textContent =
    "Your " + selectedMood + " Support";

  document.getElementById("resultMessage").textContent =
    currentMessage;

  document.getElementById("resultActivity").textContent =
    currentActivity;

  document.getElementById("moodResult").classList.remove("hidden");
}

document.getElementById("newMessageBtn").addEventListener("click", () => {
  if (!selectedMood) return;
  displayMoodMessage();
});


// 9. FAVORITES SYSTEM

function renderFavorites() {
  const favorites = getData("favorites");
  const container = document.getElementById("favoritesList");

  container.innerHTML = "";

  if (favorites.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <span>💜</span>
        <p>No favorite messages yet.</p>
        <p>Save a message from the Home page.</p>
      </div>
    `;
    return;
  }

  favorites.forEach((item, index) => {
    const div = document.createElement("div");
    div.className = "message-item";

    const p = document.createElement("p");
    p.textContent = "❤️ " + item.message;

    const button = document.createElement("button");
    button.className = "remove-btn";
    button.textContent = "Remove";

    button.addEventListener("click", () => {
      removeFavorite(index);
    });

    div.append(p, button);
    container.appendChild(div);
  });

  document.getElementById("totalFavorites").textContent =
    favorites.length;
}

function saveFavorite() {
  if (!currentMessage) {
    showToast("Select a mood first.");
    return;
  }

  const favorites = getData("favorites");

  if (favorites.some(item => item.message === currentMessage)) {
    showToast("This message is already saved!");
    return;
  }

  favorites.unshift({
    message: currentMessage,
    date: getTodayKey()
  });

  saveData("favorites", favorites);

  renderFavorites();
  renderDashboard();

  showToast("Message saved to favorites! ❤️");
}

function removeFavorite(index) {
  const favorites = getData("favorites");

  favorites.splice(index, 1);

  saveData("favorites", favorites);

  renderFavorites();
  renderDashboard();

  showToast("Favorite removed.");
}

function clearFavorites() {
  const favorites = getData("favorites");

  if (favorites.length === 0) {
    showToast("There are no favorites to delete.");
    return;
  }

  if (!confirm("Are you sure you want to delete all favorites?")) {
    return;
  }

  saveData("favorites", []);

  renderFavorites();
  renderDashboard();

  showToast("All favorites deleted.");
}

document.getElementById("saveFavoriteBtn").addEventListener(
  "click",
  saveFavorite
);

document.getElementById("clearFavoritesBtn").addEventListener(
  "click",
  clearFavorites
);


// 10. DAILY QUOTE

let previousQuote = "";

function newQuote() {
  let quote = randomItem(quotes);

  if (quotes.length > 1 && quote === previousQuote) {
    quote = quotes.find(item => item !== previousQuote);
  }

  previousQuote = quote;

  document.getElementById("dailyQuote").textContent = quote;
}

document.getElementById("newQuoteBtn").addEventListener(
  "click",
  newQuote
);


// 11. MOOD HISTORY

function renderHistory() {
  const history = getData("moodHistory");
  const container = document.getElementById("historyList");

  container.innerHTML = "";

  if (history.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <span>📖</span>
        <p>No mood history recorded yet.</p>
      </div>
    `;
    return;
  }

  history.slice(0, 15).forEach(item => {
    const div = document.createElement("div");
    div.className = "message-item";

    const p = document.createElement("p");
    p.textContent =
      moodData[item.mood].emoji + " " +
      item.mood + " — " + formatDate(item.date);

    div.appendChild(p);
    container.appendChild(div);
  });
}

function clearHistory() {
  const history = getData("moodHistory");

  if (history.length === 0) {
    showToast("History is already empty.");
    return;
  }

  if (!confirm("Delete all your mood history?")) return;

  saveData("moodHistory", []);

  updateStreak();
  renderHistory();
  renderDashboard();
  renderCalendar();

  showToast("Mood history cleared.");
}

document.getElementById("clearHistoryBtn").addEventListener(
  "click",
  clearHistory
);


// 12. MOOD CALENDAR

function renderCalendar() {
  const year = calendarDate.getFullYear();
  const month = calendarDate.getMonth();

  const monthNames = [
    "January", "February", "March", "April",
    "May", "June", "July", "August",
    "September", "October", "November", "December"
  ];

  document.getElementById("calendarMonth").textContent =
    monthNames[month] + " " + year;

  const grid = document.getElementById("calendarGrid");
  grid.innerHTML = "";

  ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
    .forEach(day => {
      const cell = document.createElement("div");
      cell.className = "calendar-cell heading";
      cell.textContent = day;
      grid.appendChild(cell);
    });

  const firstDay = new Date(year, month, 1).getDay();
  const totalDays = new Date(year, month + 1, 0).getDate();

  const history = getData("moodHistory");

  const moodByDate = {};

  history.forEach(item => {
    // Most recent entry for a date is displayed
    if (!moodByDate[item.date]) {
      moodByDate[item.date] = item.mood;
    }
  });

  for (let i = 0; i < firstDay; i++) {
    const blank = document.createElement("div");
    grid.appendChild(blank);
  }

  for (let day = 1; day <= totalDays; day++) {
    const dateKey =
      `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

    const cell = document.createElement("button");
    cell.className = "calendar-cell";

    if (dateKey === getTodayKey()) {
      cell.classList.add("today");
    }

    const number = document.createElement("strong");
    number.textContent = day;
    cell.appendChild(number);

    if (moodByDate[dateKey]) {
      cell.classList.add("has-mood");

      const emoji = document.createElement("span");
      emoji.textContent = moodData[moodByDate[dateKey]].emoji;

      cell.appendChild(emoji);

      cell.addEventListener("click", () => {
        const dayEntries = history.filter(item => item.date === dateKey);

        document.getElementById("calendarDetail").textContent =
          formatDate(dateKey) + ": " +
          dayEntries.map(item => item.mood).join(", ");
      });
    } else {
      cell.addEventListener("click", () => {
        document.getElementById("calendarDetail").textContent =
          formatDate(dateKey) + ": No mood recorded.";
      });
    }

    grid.appendChild(cell);
  }
}

document.getElementById("prevMonth").addEventListener("click", () => {
  calendarDate.setMonth(calendarDate.getMonth() - 1);
  renderCalendar();
});

document.getElementById("nextMonth").addEventListener("click", () => {
  calendarDate.setMonth(calendarDate.getMonth() + 1);
  renderCalendar();
});


// 13. DAILY STREAK

function calculateStreak() {
  const history = getData("moodHistory");

  const uniqueDates = [...new Set(
    history.map(item => item.date)
  )].sort().reverse();

  if (uniqueDates.length === 0) return 0;

  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);

  const toKey = date => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  };

  const latest = uniqueDates[0];

  if (latest !== toKey(today) && latest !== toKey(yesterday)) {
    return 0;
  }

  let streak = 0;
  let expected = new Date(latest + "T12:00:00");

  for (const date of uniqueDates) {
    if (date !== toKey(expected)) break;

    streak++;
    expected.setDate(expected.getDate() - 1);
  }

  return streak;
}

function updateStreak() {
  const streak = calculateStreak();

  document.getElementById("homeStreak").textContent = streak;
  document.getElementById("currentStreak").textContent = streak;
}


// 14. DASHBOARD STATISTICS

function renderDashboard() {
  const history = getData("moodHistory");
  const favorites = getData("favorites");

  document.getElementById("totalCheckins").textContent =
    history.length;

  document.getElementById("totalFavorites").textContent =
    favorites.length;

  updateStreak();
  renderHistory();

  const counts = {};

  moodNames.forEach(mood => {
    counts[mood] = 0;
  });

  history.forEach(item => {
    if (counts[item.mood] !== undefined) {
      counts[item.mood]++;
    }
  });

  const topMood = moodNames.reduce((best, mood) => {
    return counts[mood] > counts[best] ? mood : best;
  }, moodNames[0]);

  document.getElementById("topMood").textContent =
    history.length === 0 || counts[topMood] === 0
      ? "—"
      : moodData[topMood].emoji + " " + topMood;

  const container = document.getElementById("moodStats");
  container.innerHTML = "";

  const max = Math.max(1, ...Object.values(counts));

  moodNames.forEach(mood => {
    const row = document.createElement("div");
    row.className = "stat-row";

    const name = document.createElement("strong");
    name.textContent = moodData[mood].emoji + " " + mood;

    const track = document.createElement("div");
    track.className = "bar-track";

    const fill = document.createElement("div");
    fill.className = "bar-fill";
    fill.style.width = (counts[mood] / max * 100) + "%";

    track.appendChild(fill);

    const number = document.createElement("span");
    number.textContent = counts[mood];

    row.append(name, track, number);
    container.appendChild(row);
  });
}


// 15. BREATHING EXERCISE

const breathPhases = [
  { name: "Breathe In", className: "inhale" },
  { name: "Hold", className: "hold" },
  { name: "Breathe Out", className: "exhale" }
];

function updateBreathDisplay() {
  const phase = breathPhases[breathPhase];

  document.getElementById("breathInstruction").textContent =
    phase.name;

  document.getElementById("breathCounter").textContent =
    breathSeconds;

  const circle = document.getElementById("breathCircle");

  circle.classList.remove("inhale", "hold", "exhale");
  circle.classList.add(phase.className);
}

function stopBreathing() {
  clearInterval(breathTimer);
  breathTimer = null;
  breathRunning = false;

  document.getElementById("breathCircle").classList.remove(
    "inhale", "hold", "exhale"
  );

  document.getElementById("breathInstruction").textContent = "Ready?";
  document.getElementById("breathCounter").textContent = "4";
  document.getElementById("breathStatus").textContent =
    "Take a comfortable position.";

  document.getElementById("breathBtn").textContent =
    "▶ Start Breathing";
}

function startBreathing() {
  if (breathRunning) {
    stopBreathing();
    return;
  }

  breathRunning = true;
  breathPhase = 0;
  breathSeconds = 4;

  document.getElementById("breathBtn").textContent =
    "■ Stop Exercise";

  document.getElementById("breathStatus").textContent =
    "Follow the circle and breathe gently.";

  updateBreathDisplay();

  breathTimer = setInterval(() => {
    breathSeconds--;

    if (breathSeconds <= 0) {
      breathPhase = (breathPhase + 1) % 3;
      breathSeconds = 4;
    }

    updateBreathDisplay();
  }, 1000);
}

document.getElementById("breathBtn").addEventListener(
  "click",
  startBreathing
);


// 16. DARK / LIGHT MODE

function applyTheme(theme) {
  document.body.classList.toggle("dark", theme === "dark");

  document.getElementById("themeBtn").textContent =
    theme === "dark" ? "☀️" : "🌙";

  localStorage.setItem("moodifyTheme", theme);
}

document.getElementById("themeBtn").addEventListener("click", () => {
  const currentTheme = document.body.classList.contains("dark")
    ? "dark"
    : "light";

  applyTheme(currentTheme === "dark" ? "light" : "dark");
});


// 17. INITIALIZE APP

function initializeApp() {
  document.getElementById("todayDate").textContent =
    new Date().toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric"
    });

  applyTheme(localStorage.getItem("moodifyTheme") || "light");

  newQuote();
  renderFavorites();
  renderCalendar();
  renderDashboard();
  updateStreak();
}

initializeApp();
