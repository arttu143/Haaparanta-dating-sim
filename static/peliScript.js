// ---------- Shared: dialogs & settings ----------

document.querySelector(".options")?.addEventListener("click", () => {
  document.querySelector("#settings").showModal();
});

document.querySelectorAll(".closeBtn").forEach((btn) => {
  btn.addEventListener("click", () => {
    btn.closest("dialog")?.close();
  });
});

// ---------- Sound & Music setting ----------
const soundToggle = document.querySelector("#sound");

soundToggle.checked = localStorage.getItem("soundEnabled") !== "false";

const MAP_TRACK = "/static/sfx/map.mp3";
const BATTLE_TRACKS = ["/static/sfx/battle1.mp3", "/static/sfx/battle2.mp3"];

const bgm = new Audio();
bgm.loop = true;
let currentTrack = "";

function playMusic(src) {
  if (currentTrack !== src) {
    currentTrack = src;
    bgm.src = src;
  }
  if (!soundToggle.checked) {
    bgm.pause();
    return;
  }
  bgm.play().catch(() => {
    // Browser blocked autoplay before user interaction; retry on first click/keypress
    const unlock = () => {
      if (soundToggle.checked && currentTrack) {
        bgm.play().catch(() => {});
      }
      document.removeEventListener("pointerdown", unlock);
      document.removeEventListener("keydown", unlock);
    };
    document.addEventListener("pointerdown", unlock, { once: true });
    document.addEventListener("keydown", unlock, { once: true });
  });
}

function playBattleMusic() {
  const track =
    BATTLE_TRACKS[Math.floor(Math.random() * BATTLE_TRACKS.length)];
  playMusic(track);
}

soundToggle.addEventListener("change", () => {
  localStorage.setItem("soundEnabled", soundToggle.checked);
  if (soundToggle.checked && currentTrack) {
    bgm.play().catch(() => {});
  } else {
    bgm.pause();
  }
});

// ---------- Music volume setting ----------
const volumeSlider = document.querySelector("#musicVolume");
const volumeLabel = document.querySelector("#musicVolumeLabel");

function updateVolumeLabel() {
  volumeLabel.textContent = `${volumeSlider.value}%`;
}

volumeSlider.value = localStorage.getItem("musicVolume") ?? "50";
bgm.volume = Number(volumeSlider.value) / 100;
updateVolumeLabel();

volumeSlider.addEventListener("input", () => {
  const vol = Number(volumeSlider.value) / 100;
  bgm.volume = vol;
  localStorage.setItem("musicVolume", volumeSlider.value);

  if (volumeLabel) {
    volumeLabel.textContent = `${volumeSlider.value}%`;
  }
});

// ---------- Fullscreen setting ----------
const fullscreenToggle = document.querySelector("#fullscreen");

const mapCont = document.querySelector(".mapContainer");

fullscreenToggle.addEventListener("change", async () => {
  try {
    if (fullscreenToggle.checked) {
      await document.documentElement.requestFullscreen();
      mapCont.style.width = "150vw";
      startFollowing();
    } else if (document.fullscreenElement) {
      await document.exitFullscreen();
      mapCont.style.width = "70vw";
      startFollowing();
    }
  } catch (error) {
    console.error("Fullscreen failed:", error);
    fullscreenToggle.checked = !!document.fullscreenElement;
  }
});

document.addEventListener("fullscreenchange", () => {
  fullscreenToggle.checked = !!document.fullscreenElement;
});

function playSound(src) {
  if (!soundToggle.checked) return;
  new Audio(src).play().catch(() => {});
}

// ---------- Palette swap ----------
const paletteStyle = document.querySelector("link[href*='peliStyle']");

document.querySelector("#palettechoose").addEventListener("change", () => {
  const val = document.querySelector("select[name='palette']").value;

  if (val === "palette2") {
    paletteStyle.setAttribute("href", "/static/peliStyle2.css");
  } else if (val === "palette3") {
    paletteStyle.setAttribute("href", "/static/peliStyle3.css");
  } else {
    paletteStyle.setAttribute("href", "/static/peliStyle.css");
  }
});

// ---------- Menu page ----------

if (document.title === "Game Menu") {
  document.querySelector("#startGame").addEventListener("click", () => {
    document.getElementById("nameSet").showModal();
  });

  document.querySelector("#submit").addEventListener("click", async () => {
    const data = await sendData();
    if (data) {
      window.location.href = "index.html";
    }
  });

  async function sendData() {
    const name = document.getElementById("name").value;

    try {
      const response = await fetch("/newGame", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error: ${response.status}`);
      }

      return true;
    } catch (error) {
      console.error("Failed to send name:", error);
      return false;
    }
  }
}

// ---------- Game page ----------

else {
  const player = document.querySelector("#playerPin");
  const camera = document.querySelector(".camera");
  const cityModal = document.querySelector("#cityModal");
  const modalImg = document.querySelector("#modalImg");

  const cityArray = [
    { name: "Helsinki", image: "/static/img/helsinki.png", x: "35.2", y: "99" },
    { name: "Jyväskylä", image: "/static/img/jyvaskyla.png", x: "42.7", y: "75.3" },
    { name: "Turku", image: "/static/img/turku.png", x: "10.7", y: "96" },
    { name: "Tampere", image: "/static/img/tampere.png", x: "24.3", y: "84" },
    { name: "Seinäjoki", image: "/static/img/seinajoki.png", x: "16", y: "69" },
    { name: "Kuopio", image: "/static/img/kuopio.png", x: "60.3", y: "67.3" },
    { name: "Kokkola", image: "/static/img/kokkola.png", x: "19", y: "56" },
    { name: "Kalajoki", image: "/static/img/kalajoki.png", x: "26.5", y: "50.5" },
    { name: "Kajaani", image: "/static/img/kajaani.png", x: "61", y: "50.8" },
    { name: "Suomussalmi", image: "/static/img/suomussalmi.png", x: "71.6", y: "42.5" },
    { name: "Oulu", image: "/static/img/oulu.png", x: "40.4", y: "41" },
    { name: "Pudasjärvi", image: "/static/img/pudasjarvi.png", x: "54", y: "36.2" },
    { name: "Taivalkoski", image: "/static/img/taivalkoski.png", x: "65.6", y: "33.5" },
    { name: "Kemi", image: "/static/img/kemi.png", x: "32.0", y: "31.5" },
    { name: "Ranua", image: "/static/img/ranua.png", x: "50", y: "28.8" },
    { name: "Tornio", image: "/static/img/tornio.png", x: "27.9", y: "29.5" },
    { name: "Haaparanta", image: "/static/img/haapratana.png", x: "26", y: "30" },
  ];

  // ---------- Travel rules ----------
  const DEFAULT_CONNECTIONS = {
    Helsinki: ["Turku", "Tampere"],
    Turku: ["Helsinki", "Tampere"],
    Tampere: ["Helsinki", "Turku", "Jyväskylä", "Seinäjoki"],
    Jyväskylä: ["Tampere", "Kuopio"],
    Seinäjoki: ["Tampere", "Kokkola"],
    Kuopio: ["Jyväskylä", "Kajaani"],
    Kokkola: ["Seinäjoki", "Kalajoki"],
    Kalajoki: ["Kokkola", "Oulu"],
    Kajaani: ["Kuopio", "Suomussalmi", "Oulu"],
    Suomussalmi: ["Kajaani", "Taivalkoski"],
    Oulu: ["Kalajoki", "Kajaani", "Pudasjärvi", "Kemi"],
    Pudasjärvi: ["Oulu", "Taivalkoski", "Ranua"],
    Taivalkoski: ["Suomussalmi", "Pudasjärvi"],
    Kemi: ["Oulu", "Tornio"],
    Ranua: ["Pudasjärvi", "Kemi"],
    Tornio: ["Kemi", "Haaparanta"],
    Haaparanta: ["Tornio"],
  };

  let currentCityName = cityArray[0].name;
  const connections = { ...DEFAULT_CONNECTIONS };
  let travelToken = 0;

  async function loadConnections() {
    try {
      const response = await fetch("/api/cities");
      if (!response.ok) throw new Error(`HTTP error: ${response.status}`);
      Object.assign(connections, await response.json());
      await restoreSavedGame();
      updateMapPins();

      // Only force the starting Helsinki battle if it hasn't been cleared yet
      if (!outcomes["Helsinki"]) {
        openBattle(cityArray.find((c) => c.name === "Helsinki"));
      }
    } catch (error) {
      console.warn("Using fallback city connections:", error);
    } finally {
      updateMapPins();
    }
  }

  function canTravel(from, to) {
    return (connections[from] || []).includes(to);
  }

  function showToast(message) {
    const toast = document.createElement("div");
    toast.className = "travelToast";
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2000);
  }

  function playerPinDenied() {
    player.animate(
      [
        { transform: "translate(-50%, -50%) translateX(0)" },
        { transform: "translate(-50%, -50%) translateX(-6px)" },
        { transform: "translate(-50%, -50%) translateX(6px)" },
        { transform: "translate(-50%, -50%) translateX(0)" },
      ],
      { duration: 300 },
    );
  }

  function scrollMapToBottom() {
    camera.scrollTop = camera.scrollHeight;
  }

  const mapImg = document.querySelector(".mapImg");
  if (mapImg.complete) {
    scrollMapToBottom();
  } else {
    mapImg.addEventListener("load", scrollMapToBottom);
  }

  player.style.left = `${cityArray[0].x}%`;
  player.style.top = `${cityArray[0].y}%`;

  // ---------- Battle & Progression State ----------

  const ENEMY_MAX_HP = 30;
  let enemyHp = ENEMY_MAX_HP;
  let battleBusy = false;
  let hasFed = false;

  const BASEBALL_BAT = {
    id: "baseball-bat",
    name: "Baseball bat",
    label: "Bat",
    image: "/static/img/bat.png",
    damage: 10,
    uses: 15,
    type: "dmg",
  };

  const BREAD = {
    id: "bread",
    name: "Bread",
    label: "Bread",
    image: "/static/img/bread.png",
  };

  const VASE = {
    id: "vase",
    name: "Vase",
    label: "Vase",
    damage: 15,
    uses: 1,
    type: "dmg",
  };

  const HAMMER = {
    id: "hammer",
    name: "Hammer",
    label: "Hammer",
    damage: 20,
    uses: 5,
    type: "dmg",
  };

  const BATON = {
    id: "baton",
    name: "Baton",
    label: "Baton",
    damage: 30,
    uses: 99,
    type: "dmg",
  };

  const APPLE = {
    id: "apple",
    name: "Apple",
    label: "Apple",
    damage: 15,
    uses: 1,
    type: "heal",
  };

  const SANDWICH = {
    id: "sandwich",
    name: "SandW",
    label: "SandW",
    damage: 15,
    uses: 1,
    type: "heal",
  };

  let currentCity = null; // set whenever the battle dialog opens
  let batDropped = false; // the Helsinki creature only drops the bat once
  const outcomes = {}; // one outcome per city: "killed" or "spared"

  // ---------- Inventory ----------

  let playerInventory = [];
  let equippedItemId = null;

  function updateEquippedHighlight() {
    document.querySelectorAll(".invGrid .slot").forEach((slot) => {
      const isEquipped =
        equippedItemId !== null && slot.dataset.item === equippedItemId;
      slot.classList.toggle("equipped", isEquipped);
    });
  }

  function renderInventory() {
    document.querySelectorAll(".invGrid").forEach((grid) => {
      const slots = [...grid.children];

      // Clear existing slots
      slots.forEach((slot) => {
        delete slot.dataset.item;
        delete slot.dataset.qty;
        delete slot.dataset.uses;
        slot.classList.remove("equipped");
        slot.textContent = "";
        slot.title = "";
        slot.onclick = null;
      });

      // Populate slots from playerInventory (with image support + qty stacking)
      playerInventory.forEach((item, index) => {
        const slot = slots[index];
        if (!slot) return;

        slot.dataset.item = item.id;
        slot.dataset.uses = item.uses;
        slot.title = `${item.name}${item.uses ? ` (${item.uses} uses)` : ""}${item.qty > 1 ? ` x${item.qty}` : ""}`;

        if (item.image) {
          const img = document.createElement("img");
          img.src = item.image;
          img.alt = item.name;
          slot.appendChild(img);
        } else {
          slot.textContent = item.label;
        }

        if (item.qty > 1) slot.dataset.qty = item.qty;

        slot.onclick = async () => {
          if (item.type === "dmg") {
            // Toggle equipped item across all inventory grids
            equippedItemId = equippedItemId === item.id ? null : item.id;
            updateEquippedHighlight();
          } else {
            // Healing item logic goes here
          }
        };
      });
    });
  }

  function addItem(item, amount = 1, shouldSave = true) {
    const existing = playerInventory.find((i) => i.id === item.id);
    if (existing) {
      existing.qty += amount;
    } else {
      playerInventory.push({
        id: item.id,
        name: item.name,
        label: item.label,
        image: item.image,
        damage: item.damage,
        uses: item.uses,
        type: item.type,
        qty: amount,
      });
    }

    renderInventory();
    if (shouldSave) saveGameState();
  }

  function hasItem(itemId, amount = 1) {
    const entry = playerInventory.find((i) => i.id === itemId);
    return Boolean(entry) && entry.qty >= amount;
  }

  function removeItem(itemId, amount = 1) {
    if (!hasItem(itemId, amount)) return false;

    const entry = playerInventory.find((i) => i.id === itemId);
    entry.qty -= amount;
    if (entry.qty <= 0) {
      if (equippedItemId === itemId) equippedItemId = null;
      playerInventory = playerInventory.filter((i) => i.id !== itemId);
    }

    renderInventory();
    saveGameState();
    return true;
  }

  // Starting inventory: 5 bread (skipped when a saved game is restored,
  // because restoreSavedGame overwrites playerInventory anyway)
  addItem(BREAD, 5, false);

  function isCityUnlocked(cityName) {
    if (cityName === "Helsinki" || outcomes[cityName]) return true;
    const neighbors = connections[cityName] || [];
    return neighbors.some((neighbor) => Boolean(outcomes[neighbor]));
  }

  function updateMapPins() {
    document.querySelectorAll(".cityPin").forEach((pin) => {
      const name = pin.dataset.city;
      const tooltip = pin.querySelector(".tooltip");
      if (!tooltip) return;

      if (outcomes[name]) {
        pin.classList.add("cleared");
        pin.classList.remove("locked");
        tooltip.innerText = `${name} (${outcomes[name]})`;
      } else if (isCityUnlocked(name)) {
        pin.classList.remove("locked");
        tooltip.innerText = name;
      } else {
        pin.classList.add("locked");
        tooltip.innerText = `${name} (Locked)`;
      }
    });
  }

  // ---------- Create map pins ----------

  for (const city of cityArray) {
    const cityBtn = document.createElement("button");
    cityBtn.className = "cityPin";
    cityBtn.style.left = `${city.x}%`;
    cityBtn.style.top = `${city.y}%`;
    cityBtn.dataset.city = city.name;

    const cityTooltip = document.createElement("span");
    cityTooltip.className = "tooltip";
    cityTooltip.innerText = city.name;
    cityBtn.appendChild(cityTooltip);

    cityBtn.addEventListener("click", () => {
      if (outcomes[city.name]) return;

      if (city.name === currentCityName) {
        openBattle(city);
        return;
      }

      if (!isCityUnlocked(city.name)) {
        cityBtn.animate(
          [
            { transform: "translate(-50%, -50%) translateX(0)" },
            { transform: "translate(-50%, -50%) translateX(-5px)" },
            { transform: "translate(-50%, -50%) translateX(5px)" },
            { transform: "translate(-50%, -50%) translateX(0)" },
          ],
          { duration: 250 },
        );
        return;
      }

      if (!canTravel(currentCityName, city.name)) {
        showToast(`You can't travel to ${city.name} from ${currentCityName}.`);
        playerPinDenied();
        return;
      }

      startFollowing();
      player.style.left = `${city.x}%`;
      player.style.top = `${city.y}%`;

      const token = ++travelToken;
      const arriveAtCity = () => {
        if (token !== travelToken) return;
        travelToken++;
        stopFollowing();
        currentCityName = city.name;
        openBattle(city);
      };

      player.addEventListener(
        "transitionend",
        (event) => {
          if (event.target !== player) return;
          arriveAtCity();
        },
        { once: true },
      );

      setTimeout(arriveAtCity, 850);
    });

    mapCont.appendChild(cityBtn);
  }

  loadConnections();
  updateMapPins();

  // ---------- Modal closing safeguards ----------

  cityModal.addEventListener("click", (e) => {
    if (isForcedBattle() || battleBusy) return;
    if (e.target.closest(".invBattle, .battleUI")) return;
    closeBattle();
  });

  document.addEventListener(
    "keydown",
    (e) => {
      if (e.key === "Escape" && cityModal.open && isForcedBattle()) {
        e.preventDefault();
      }
    },
    true,
  );

  cityModal.addEventListener("cancel", (e) => {
    if (isForcedBattle() || battleBusy) e.preventDefault();
  });

  cityModal.addEventListener("close", () => {
    if (isForcedBattle()) {
      openBattle(currentCity);
    } else {
      playMusic(MAP_TRACK);
    }
  });

  // ---------- Kills, spares and endings ----------

  const ENDINGS = {
    pacifist: {
      title: "The Gentle Traveler",
      text: "You reached Haaparanta without harming a single creature. Word of the kind stranger spreads from city to city.",
    },
    peacekeeper: {
      title: "The Peacekeeper",
      text: "You reached Haaparanta fighting only when necessary and showing mercy far more often. The creatures learn to trust people again.",
    },
    balance: {
      title: "The Balance",
      text: "You arrived in Haaparanta having spared as many creatures as you defeated. Both cheers and whispers follow you wherever you go.",
    },
    hunter: {
      title: "The Hunter",
      text: "You made it to Haaparanta, though most of the creatures you met never walked away. The cities are quieter now, and not in a good way.",
    },
    slayer: {
      title: "The Slayer",
      text: "You reached Haaparanta leaving no creature spared. The land is silent, and your name is spoken in fear.",
    },
  };

  function getStats() {
    const results = Object.values(outcomes);
    return {
      kills: results.filter((result) => result === "killed").length,
      spared: results.filter((result) => result === "spared").length,
    };
  }

  function recordOutcome(outcome) {
    if (!currentCity || outcomes[currentCity.name]) return;
    outcomes[currentCity.name] = outcome;
    updateMapPins();
    saveGameState();
  }

  function getEnding() {
    const { kills, spared } = getStats();
    const totalEncountered = kills + spared;
    const killRatio = totalEncountered > 0 ? kills / totalEncountered : 0;

    if (kills === 0) return ENDINGS.pacifist;
    if (spared === 0) return ENDINGS.slayer;
    if (killRatio < 0.4) return ENDINGS.peacekeeper;
    if (killRatio > 0.6) return ENDINGS.hunter;
    return ENDINGS.balance;
  }

  function showEnding() {
    const { kills, spared } = getStats();
    const ending = getEnding();

    document.querySelector("#endingTitle").textContent = ending.title;
    document.querySelector("#endingText").textContent = ending.text;
    document.querySelector("#endingStats").textContent =
      `Creatures defeated: ${kills}  |  Creatures spared: ${spared}`;
    document.querySelector("#endingModal").showModal();
  }

  function checkEnding() {
    if (outcomes["Haaparanta"]) {
      showEnding();
    }
  }

  document
    .querySelector("#endingModal")
    .addEventListener("cancel", (e) => e.preventDefault());

  document.querySelector("#endingMenuBtn").addEventListener("click", () => {
    window.location.href = "mainmenu.html";
  });

  function playDefeatSound() {
    playSound("/static/sfx/defeat.wav");
  }

  // ---------- Battle ----------

  const battleLog = document.querySelector("#battleLog");
  const hpFill = document.querySelector("#enemyHpFill");
  const hpText = document.querySelector("#enemyHpText");
  const battleBtns = document.querySelectorAll(".battleBtn");
  const runBtn = document.querySelector("#runBtn");
  const characterEl = document.querySelector("#cityModal .character");
  const enemyEl = document.querySelector("#cityModal .enemy");

  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  function isForcedBattle() {
    return (
      currentCity !== null &&
      currentCity.name === "Helsinki" &&
      !outcomes["Helsinki"]
    );
  }

  function setBusy(state) {
    battleBusy = state;
    battleBtns.forEach((btn) => {
      btn.disabled = state;
    });

    if (isForcedBattle()) runBtn.disabled = true;
  }

  function updateHp() {
    hpFill.style.width = `${(enemyHp / ENEMY_MAX_HP) * 100}%`;
    hpText.textContent = `${enemyHp} / ${ENEMY_MAX_HP}`;
  }

  function resetBattle() {
    characterEl.getAnimations().forEach((anim) => anim.cancel());
    enemyEl.getAnimations().forEach((anim) => anim.cancel());
    characterEl.style.opacity = "";
    characterEl.style.transform = "";

    enemyHp = ENEMY_MAX_HP;
    updateHp();
    battleLog.textContent = "A wild creature appears!";
    setBusy(false);
  }

  function closeBattle() {
    characterEl.getAnimations().forEach((anim) => anim.cancel());
    enemyEl.getAnimations().forEach((anim) => anim.cancel());
    characterEl.style.opacity = "";
    characterEl.style.transform = "";

    modalImg.removeAttribute("src");
    setBusy(false);
    cityModal.close();
    playMusic(MAP_TRACK);
  }

  function openBattle(city) {
    if (outcomes[city.name]) return;

    const shinyChance = Math.floor(Math.random() * 8192) + 1;

    modalImg.src =
      shinyChance === 1 ? "/static/img/shiny.png" : city.image;

    currentCity = city;
    resetBattle();

    if (isForcedBattle()) {
      battleLog.textContent =
        "A hungry creature blocks the way! There's no running from it.";
    }

    cityModal.showModal();
    playBattleMusic();
  }

  // Battle: lunge at the enemy, enemy shakes, HP goes down
  document.querySelector("#battleBtn").addEventListener("click", async () => {
    if (battleBusy) return;

    if (isForcedBattle()) {
      battleLog.textContent =
        "There's no running from this one. Try feeding it!";
      return;
    }

    setBusy(true);

    // Damage from the equipped weapon, otherwise a weak bare-handed hit
    const equippedItem = playerInventory.find(
      (item) => item.id === equippedItemId && item.type === "dmg",
    );
    const damage = equippedItem
      ? equippedItem.damage
      : Math.floor(Math.random() * 6) + 5;

    await characterEl
      .animate(
        [
          { transform: "translateX(0)" },
          { transform: "translateX(70px)" },
          { transform: "translateX(0)" },
        ],
        { duration: 350, easing: "ease-out" },
      )
      .finished;

    if (!hasFed) {
      battleLog.textContent =
        "Your hit does nothing. Maybe try feeding it first?";
      setBusy(false);
      return;
    }

    enemyEl.animate(
      [
        { transform: "translateX(0)", opacity: 1 },
        { transform: "translateX(-12px)", opacity: 0.5 },
        { transform: "translateX(12px)", opacity: 1 },
        { transform: "translateX(-8px)", opacity: 0.6 },
        { transform: "translateX(0)", opacity: 1 },
      ],
      { duration: 400 },
    );

    enemyHp = Math.max(0, enemyHp - damage);
    updateHp();
    battleLog.textContent = `You hit for ${damage} damage!`;

    await wait(450);

    if (enemyHp === 0) {
      playDefeatSound();
      recordOutcome("killed");
      battleLog.textContent = "The creature was defeated!";
      await wait(1000);
      if (currentCity && currentCity.name === "Turku") {
        addItem(HAMMER);
        battleLog.textContent =
          "It dropped a hammer! Added to your inventory.";
      } else if (currentCity && currentCity.name === "Tampere") {
        addItem(BATON);
        battleLog.textContent =
          "It dropped a baton! Added to your inventory.";
      } else {
        battleLog.textContent = "The creature is full and wanders off.";
      }
      await wait(1200);
      closeBattle();
      checkEnding();
      return;
    }

    setBusy(false);
  });

  // Run: character slides away, then the dialog closes
  document.querySelector("#runBtn").addEventListener("click", async () => {
    if (battleBusy || isForcedBattle()) return;
    setBusy(true);

    battleLog.textContent = "You ran away safely!";

    const runAnim = characterEl.animate(
      [
        { transform: "translateX(0)", opacity: 1 },
        { transform: "translateX(-320px)", opacity: 0 },
      ],
      { duration: 500, easing: "ease-in", fill: "forwards" },
    );

    await runAnim.finished;
    runAnim.cancel();
    closeBattle();
  });

  // Feed: requires and consumes 1 bread, gives city-specific rewards, and ends the encounter
  document.querySelector("#feedBtn").addEventListener("click", async () => {
    if (battleBusy) return;

    if (!hasItem(BREAD.id, 1)) {
      battleLog.textContent = "You don't have any bread left to feed it!";
      return;
    }

    setBusy(true);
    removeItem(BREAD.id, 1);

    battleLog.textContent =
      "You offered some bread. The creature happily eats it!";

    await enemyEl
      .animate(
        [
          { transform: "translateY(0)" },
          { transform: "translateY(-24px)" },
          { transform: "translateY(0)" },
          { transform: "translateY(-12px)" },
          { transform: "translateY(0)" },
        ],
        { duration: 600, easing: "ease-out" },
      )
      .finished;

    hasFed = true;

    if (currentCity && currentCity.name === "Helsinki" && !batDropped) {
      batDropped = true;
      addItem(BASEBALL_BAT);
      battleLog.textContent =
        "It gave you a baseball bat! Added to your inventory.";
      await wait(1000);
    } else if (currentCity && currentCity.name === "Turku") {
      addItem(SANDWICH);
      addItem(SANDWICH);
      battleLog.textContent =
        "It gave you 2 sandwiches! Added to your inventory.";
      await wait(1000);
    } else if (currentCity && currentCity.name === "Tampere") {
      addItem(APPLE);
      addItem(APPLE);
      battleLog.textContent =
        "It gave you 2 apples! Added to your inventory.";
      await wait(1000);
    } else {
      battleLog.textContent = "The creature is full and wanders off.";
    }

    recordOutcome("spared");

    await wait(1800);
    closeBattle();
    checkEnding();
  });

  document.querySelector("#invBtn").addEventListener("click", () => {
    document.querySelector("#inventory").showModal();
  });

  document.querySelector("#closeinv").addEventListener("click", () => {
    document.querySelector("#inventory").close();
  });

  document.querySelector("#closemenu").addEventListener("click", () => {
    document.querySelector("#menu").close();
  });

  document.querySelector("#menuBtn").addEventListener("click", () => {
    document.querySelector("#menu").showModal();
  });

  document.querySelector(".mainMenuBTN").addEventListener("click", () => {
    window.location.href = "mainmenu.html";
  });

  // ---------- Camera follow ----------

  let following = false;

  function cameraLoop() {
    if (!following) return;
    player.scrollIntoView({
      behavior: "instant",
      block: "center",
      inline: "nearest",
    });
    requestAnimationFrame(cameraLoop);
  }

  function startFollowing() {
    if (!following) {
      following = true;
      requestAnimationFrame(cameraLoop);
    }
  }

  function stopFollowing() {
    following = false;
    player.scrollIntoView({
      behavior: "instant",
      block: "center",
      inline: "nearest",
    });
  }

  stopFollowing();

  player.scrollIntoView({
    behavior: "instant",
    block: "center",
    inline: "center",
  });

  // ---------- Save / restore ----------

  async function saveGameState() {
    const name = localStorage.getItem("playerName");
    if (!name) return;

    await fetch("/saveGame", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        currentRoom: currentCityName,
        outcomes,
        batDropped,
        items: playerInventory,
      }),
    });
  }

  async function restoreSavedGame() {
    const savedName = localStorage.getItem("playerName");
    if (!savedName) return;

    const res = await fetch("/loadGame", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: savedName }),
    });
    if (!res.ok) return;

    const { player: savedPlayer } = await res.json();
    Object.assign(outcomes, savedPlayer.outcomes || {});
    batDropped = Boolean(savedPlayer.batDropped);

    // Restore inventory items (overwrites the starting 5 bread)
    playerInventory = Array.isArray(savedPlayer.items) ? savedPlayer.items : [];
    renderInventory();

    if (batDropped || Object.values(outcomes).includes("spared")) {
      hasFed = true;
    }

    // Move player pin to saved city
    const savedCity = cityArray.find((c) => c.name === savedPlayer.currentRoom);
    if (savedCity) {
      currentCityName = savedCity.name;
      player.style.left = `${savedCity.x}%`;
      player.style.top = `${savedCity.y}%`;
    }

    updateMapPins();
    startFollowing();
  }

  // Start map music immediately; the forced Helsinki battle opens via loadConnections()
  playMusic(MAP_TRACK);
}

document
  .querySelectorAll(".invGrid .slot.selected")
  .forEach((s) => s.classList.remove("selected"));