const defaultDreams = [
  { id: 1, title: "Grow into an AI/ML Engineer", category: "Career", note: "Learn Python and build projects consistently.", completed: false },
  { id: 2, title: "Complete my MCA journey", category: "Learning", note: "Show up for classes, assignments and practice.", completed: false },
  { id: 3, title: "Build my dream laptop fund", category: "Money", note: "Save a little every month and track progress.", completed: false },
  { id: 4, title: "Create 12 meaningful projects", category: "Learning", note: "Build, document and share one project at a time.", completed: false },
  { id: 5, title: "Explore a new place", category: "Travel", note: "Plan a small, memorable adventure.", completed: false },
  { id: 6, title: "Become more confident", category: "Personal growth", note: "Try things even when I feel like a beginner.", completed: false }
];

const grid = document.getElementById("dreamGrid");
const dialog = document.getElementById("dreamDialog");
const form = document.getElementById("dreamForm");
const titleInput = document.getElementById("dreamTitle");
const categoryInput = document.getElementById("dreamCategory");
const noteInput = document.getElementById("dreamNote");
const toast = document.getElementById("toast");

let dreams = loadDreams();
let editingId = null;

function loadDreams() {
  try {
    const saved = localStorage.getItem("my-2027-vision-board");
    return saved ? JSON.parse(saved) : defaultDreams;
  } catch (error) {
    console.warn("Saved dreams could not be loaded. Using starter dreams.", error);
    return defaultDreams;
  }
}

function saveDreams() {
  localStorage.setItem("my-2027-vision-board", JSON.stringify(dreams));
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 2200);
}

function renderDreams() {
  grid.innerHTML = "";

  if (dreams.length === 0) {
    grid.innerHTML = '<p class="empty-state">Your board is waiting for a new dream. Tap “Add a dream” ✨</p>';
  }

  dreams.forEach((dream) => {
    const card = document.createElement("article");
    card.className = `dream-card${dream.completed ? " completed" : ""}`;

    const top = document.createElement("div");
    top.className = "card-top";

    const category = document.createElement("span");
    category.className = "category";
    category.textContent = dream.category;

    const actions = document.createElement("div");
    actions.className = "card-actions";

    const editButton = makeIconButton("✎", `Edit ${dream.title}`, () => openEditDialog(dream.id));
    const deleteButton = makeIconButton("×", `Delete ${dream.title}`, () => deleteDream(dream.id));
    actions.append(editButton, deleteButton);
    top.append(category, actions);

    const heading = document.createElement("h3");
    heading.textContent = dream.title;

    const note = document.createElement("p");
    note.textContent = dream.note || "A dream worth taking one small step towards.";

    const doneButton = document.createElement("button");
    doneButton.className = "done-button";
    doneButton.type = "button";
    doneButton.textContent = dream.completed ? "✓ Step taken" : "Mark a step done";
    doneButton.addEventListener("click", () => toggleDream(dream.id));

    card.append(top, heading, note, doneButton);
    grid.append(card);
  });

  updateProgress();
}

function makeIconButton(label, accessibleName, onClick) {
  const button = document.createElement("button");
  button.className = "icon-button";
  button.type = "button";
  button.textContent = label;
  button.setAttribute("aria-label", accessibleName);
  button.addEventListener("click", onClick);
  return button;
}

function updateProgress() {
  const completed = dreams.filter((dream) => dream.completed).length;
  const total = dreams.length;
  const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);

  document.getElementById("completedCount").textContent = completed;
  document.getElementById("totalCount").textContent = total;
  document.getElementById("progressFill").style.width = `${percentage}%`;
  document.getElementById("progressBar").setAttribute("aria-valuenow", percentage);

  const caption = percentage === 100
    ? "Look at you making things happen! ✨"
    : completed === 0
      ? "Your story is just getting started ✨"
      : `${percentage}% complete. Keep going, one tiny step at a time.`;
  document.getElementById("progressCaption").textContent = caption;
}

function toggleDream(id) {
  dreams = dreams.map((dream) =>
    dream.id === id ? { ...dream, completed: !dream.completed } : dream
  );
  saveDreams();
  renderDreams();
  showToast("Progress updated. Proud of you! ♡");
}

function deleteDream(id) {
  const dream = dreams.find((item) => item.id === id);
  if (!dream) return;
  if (!window.confirm(`Remove “${dream.title}” from your board?`)) return;
  dreams = dreams.filter((item) => item.id !== id);
  saveDreams();
  renderDreams();
  showToast("Dream removed from the board.");
}

function openAddDialog() {
  editingId = null;
  form.reset();
  document.getElementById("dialogTitle").textContent = "Add a dream";
  dialog.showModal();
  titleInput.focus();
}

function openEditDialog(id) {
  const dream = dreams.find((item) => item.id === id);
  if (!dream) return;
  editingId = id;
  titleInput.value = dream.title;
  categoryInput.value = dream.category;
  noteInput.value = dream.note;
  document.getElementById("dialogTitle").textContent = "Edit your dream";
  dialog.showModal();
  titleInput.focus();
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = titleInput.value.trim();
  if (!title) {
    titleInput.focus();
    return;
  }

  const dreamDetails = {
    title,
    category: categoryInput.value,
    note: noteInput.value.trim(),
  };

  if (editingId !== null) {
    dreams = dreams.map((dream) =>
      dream.id === editingId ? { ...dream, ...dreamDetails } : dream
    );
    showToast("Dream updated ✨");
  } else {
    dreams.unshift({
      id: Date.now(),
      ...dreamDetails,
      completed: false,
    });
    showToast("A new dream added! ♡");
  }

  saveDreams();
  renderDreams();
  dialog.close();
  form.reset();
});

document.getElementById("addDreamButton").addEventListener("click", openAddDialog);
document.getElementById("closeDialogButton").addEventListener("click", () => dialog.close());
document.getElementById("cancelButton").addEventListener("click", () => dialog.close());

const quotes = [
  "Small steps still move you forward.",
  "You are allowed to be a beginner.",
  "Dream it. Plan it. Build it.",
  "Consistency is a love letter to your future self.",
  "Progress can be quiet and still be powerful."
];
document.getElementById("dailyQuote").textContent =
  quotes[new Date().getDate() % quotes.length];

renderDreams();
