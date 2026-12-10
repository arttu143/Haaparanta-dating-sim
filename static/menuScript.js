const settings = document.getElementById("settings");
const nameSet = document.getElementById("nameSet");
const nameForm = document.getElementById("nameForm");
const playerName = document.getElementById("playerName");

document.getElementById("startGame").addEventListener("click", () => nameSet.showModal());
document.getElementById("optionsBtn").addEventListener("click", () => settings.showModal());
document.getElementById("closeSettings").addEventListener("click", () => settings.close());
document.getElementById("closeName").addEventListener("click", () => nameSet.close());

nameForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const name = playerName.value.trim();
  if (!name) return;

  try {
    const response = await fetch("/newGame", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name }),
    });

    if (!response.ok) {
      const err = await response.json().catch(() => ({}));
      alert(err.error || "Could not create save file.");
      return;
    }

    localStorage.setItem("playerName", name);
    window.location.href = "/PeliProto/";
  } catch (error) {
    console.error("Failed to create new game:", error);
  }
});

const loadModal = document.getElementById("loadModal");
const saveList = document.getElementById("saveList");

document.getElementById("closeLoad")?.addEventListener("click", () => loadModal.close());
document.querySelector("#loadGame")?.addEventListener("click", async () => {
  saveList.innerHTML = "<p>Loading saves...</p>";
  loadModal.showModal();

  try {
    const res = await fetch("/api/saves");
    const saves = await res.json();

    if (!saves.length) {
      saveList.innerHTML = "<p>No saved games found.</p>";
      return;
    }

    saveList.innerHTML = "";
    saves.forEach((name) => {
      const row = document.createElement("div");
      row.style.cssText = "display: flex; gap: 8px; margin-bottom: 8px;";

      const loadBtn = document.createElement("button");
      loadBtn.type = "button";
      loadBtn.className = "submitBtn";
      loadBtn.style.flex = "1";
      loadBtn.textContent = name;

      loadBtn.addEventListener("click", async () => {
        const loadRes = await fetch("/loadGame", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name }),
      });

        if (loadRes.ok) {
          localStorage.setItem("playerName", name);
          window.location.href = "/PeliProto/";
        } else {
          alert("Failed to load save.");
        }
      });

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "submitBtn";
      delBtn.style.cssText = "width: auto; padding: 10px 14px; background: #8b2626; border-color: #8b2626;";
      delBtn.textContent = "Delete";
      delBtn.ariaLabel = `Delete ${name}`;

      delBtn.addEventListener("click", async () => {
        if (!confirm(`Delete save "${name}"?`)) return;

        const delRes = await fetch("/deleteSave", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name }),
        });

        if (delRes.ok) {
          if (localStorage.getItem("playerName") === name) {
            localStorage.removeItem("playerName");
          }
          row.remove();
          if (!saveList.children.length) {
            saveList.innerHTML = "<p>No saved games found.</p>";
          }
        }
      });

      row.append(loadBtn, delBtn);
      saveList.appendChild(row);

    });
    
  } catch (err) {
    console.error("Failed to fetch saves:", err);
    saveList.innerHTML = "<p>Error loading saves.</p>";
  }
});