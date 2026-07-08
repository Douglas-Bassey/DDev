const STORAGE_KEY = "habitTracker";

function getAppData() {
  const data = localStorage.getItem(STORAGE_KEY);

  if (data) {
    try {
      return JSON.parse(data);
    } catch (error) {
      console.error("Failed to parse habit tracker data", error);
    }
  }

  return {
    habits: [],
    notes: [],
  };
}

function saveAppData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function getHabits() {
  return getAppData().habits;
}

function addHabit(name) {
  const trimmedName = name.trim();

  if (!trimmedName) return null;

  const data = getAppData();

  const newHabit = {
    id: Date.now(),
    name: trimmedName,
    completed: false,
    createdAt: new Date().toISOString(),
  };

  data.habits.push(newHabit);
  saveAppData(data);

  return newHabit;
}

function toggleHabitComplete(id) {
  const data = getAppData();

  data.habits = data.habits.map((habit) =>
    habit.id === id ? { ...habit, completed: !habit.completed } : habit,
  );

  saveAppData(data);
}

function deleteHabit(id) {
  const data = getAppData();

  data.habits = data.habits.filter((habit) => habit.id !== id);

  saveAppData(data);
}

function getNotes() {
  return getAppData().notes;
}

function addNote(title, content) {
  const trimmedTitle = title.trim();
  const trimmedContent = content.trim();

  if (!trimmedTitle && !trimmedContent) return null;

  const data = getAppData();

  data.notes.push({
    id: Date.now(),
    title: trimmedTitle || "Untitled note",
    content: trimmedContent,
  });

  saveAppData(data);
  return data.notes[data.notes.length - 1];
}

function renderHabits() {
  const habitList = document.getElementById("habitList");
  const habits = getHabits();

  habitList.innerHTML = "";

  if (habits.length === 0) {
    habitList.innerHTML = `
      <div class="text-center text-secondary py-5">
        <i class="bi bi-check2-square fs-1"></i>
        <p class="mt-3">No habits yet.</p>
      </div>
    `;

    return;
  }

  habits.forEach((habit) => {
    const completedText = habit.completed ? "Completed" : "Pending";
    const icon = habit.completed ? "bi-check2-circle" : "bi-check2";

    habitList.innerHTML += `
      <div class="habit-card d-flex justify-content-between align-items-center">
        <div>
          <h6 class="habit-title mb-1">${habit.name}</h6>
          <p class="habit-category mb-0">${completedText}</p>
        </div>
        <button class="complete-btn" data-id="${habit.id}" type="button" title="${habit.completed ? "Undo" : "Mark complete"}">
          <i class="bi ${icon}"></i>
        </button>
      </div>
    `;
  });
}

function renderNotes() {
  const recentNotes = document.getElementById("recentNotes");
  const notes = getNotes();

  recentNotes.innerHTML = "";

  if (notes.length === 0) {
    recentNotes.innerHTML = `
      <div class="text-center text-secondary py-4">
        <i class="bi bi-journal-text fs-1"></i>
        <p class="mt-2 mb-0">No notes yet.</p>
      </div>
    `;

    return;
  }

  notes
    .slice()
    .reverse()
    .forEach((note) => {
      recentNotes.innerHTML += `
      <div class="note-card">
        <h6 class="note-title">${note.title}</h6>
        <p class="note-preview mb-0">${note.content || "No details added."}</p>
      </div>
    `;
    });
}

function updateProgress() {
  const habits = getHabits();
  const completedCount = habits.filter((habit) => habit.completed).length;
  const percent =
    habits.length === 0
      ? 0
      : Math.round((completedCount / habits.length) * 100);

  const progressPercent = document.getElementById("progressPercent");
  const progressBar = document.getElementById("progressBar");

  progressPercent.textContent = `${percent}%`;
  progressBar.style.width = `${percent}%`;
}

function handleAddHabit() {
  const input = document.getElementById("habitNameInput");
  const habit = addHabit(input.value);

  if (habit) {
    input.value = "";
    renderHabits();
    updateProgress();
  }
}

function handleAddNote() {
  const titleInput = document.getElementById("noteTitleInput");
  const contentInput = document.getElementById("noteContentInput");
  const note = addNote(titleInput.value, contentInput.value);

  if (note) {
    titleInput.value = "";
    contentInput.value = "";
    renderNotes();
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const addHabitBtn = document.getElementById("addHabitBtn");
  const saveHabitBtn = document.getElementById("saveHabitBtn");
  const habitNameInput = document.getElementById("habitNameInput");
  const habitList = document.getElementById("habitList");
  const addNoteBtn = document.getElementById("addNoteBtn");
  const noteTitleInput = document.getElementById("noteTitleInput");
  const noteContentInput = document.getElementById("noteContentInput");

  const submitHabit = () => handleAddHabit();

  addHabitBtn?.addEventListener("click", submitHabit);
  saveHabitBtn?.addEventListener("click", submitHabit);

  habitNameInput?.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      submitHabit();
    }
  });

  addNoteBtn?.addEventListener("click", handleAddNote);

  noteTitleInput?.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      noteContentInput?.focus();
    }
  });

  noteContentInput?.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      handleAddNote();
    }
  });

  habitList?.addEventListener("click", (event) => {
    const button = event.target.closest(".complete-btn");

    if (!button) return;

    toggleHabitComplete(Number(button.dataset.id));
    renderHabits();
    updateProgress();
  });

  const todayDate = document.getElementById("todayDate");
  if (todayDate) {
    todayDate.textContent = new Date().toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
    });
  }

  renderHabits();
  renderNotes();
  updateProgress();
});
