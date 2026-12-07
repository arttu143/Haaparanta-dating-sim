const settings = document.getElementById("settings");
const nameSet = document.getElementById("nameSet");
const nameForm = document.getElementById("nameForm");
const playerName = document.getElementById("playerName");

document.getElementById("startGame").addEventListener("click", () => nameSet.showModal());
document.getElementById("optionsBtn").addEventListener("click", () => settings.showModal());
document.getElementById("closeSettings").addEventListener("click", () => settings.close());
document.getElementById("closeName").addEventListener("click", () => nameSet.close());

nameForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = playerName.value.trim();
  if (!name) return;
  localStorage.setItem("playerName", name);
  window.location.href = "/PeliProto"; // change to your game page's route
});