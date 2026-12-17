const questionEl = document.getElementById("question");
const levelEl = document.getElementById("level");
const solveBtn = document.getElementById("solveBtn");
const statusEl = document.getElementById("status");
const resultBox = document.getElementById("resultBox");
const resultEl = document.getElementById("result");
const copyBtn = document.getElementById("copyBtn");

document.querySelectorAll("[data-q]").forEach((btn) => {
  btn.addEventListener("click", () => {
    questionEl.value = btn.dataset.q;
    questionEl.focus();
  });
});

copyBtn.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(resultEl.textContent);
    statusEl.textContent = "Solution copied.";
  } catch {
    statusEl.textContent = "Copy failed. Select the solution text manually.";
  }
});

async function solve() {
  const question = questionEl.value.trim();
  if (!question) {
    statusEl.textContent = "Please type a math question first.";
    questionEl.focus();
    return;
  }

  const apiBase = String(window.SOLVEMATH_API_BASE || "").replace(/\/$/, "");
  if (!apiBase || apiBase.includes("YOUR-PROJECT")) {
    statusEl.textContent = "Backend is not connected yet. Add your Vercel URL in config.js.";
    return;
  }

  solveBtn.disabled = true;
  solveBtn.textContent = "Solving…";
  statusEl.textContent = "Finding the easiest method…";
  resultBox.hidden = true;

  try {
    const response = await fetch(`${apiBase}/api/solve`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question, level: levelEl.value }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "Could not solve this question.");
    resultEl.textContent = data.solution || "No solution returned.";
    resultBox.hidden = false;
    statusEl.textContent = "";
  } catch (error) {
    statusEl.textContent = error.message || "Something went wrong. Please try again.";
  } finally {
    solveBtn.disabled = false;
    solveBtn.textContent = "Solve question";
  }
}

solveBtn.addEventListener("click", solve);
questionEl.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key === "Enter") solve();
});
