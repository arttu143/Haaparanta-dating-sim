document.querySelector(".options")?.addEventListener("click", () => {
  document.querySelector("#settings").showModal();
});

document.querySelectorAll(".closeBtn").forEach((btn) => {
  btn.addEventListener("click", () => {
    btn.closest("dialog")?.close();
  });
});

// ---------- Sound setting ----------
const soundToggle = document.querySelector("#sound");
soundToggle.checked = localStorage.getItem("soundEnabled") !== "false";

soundToggle.addEventListener("change", () => {
  localStorage.setItem("soundEnabled", soundToggle.checked);
});

// ---------- Fullscreen setting ----------
const fullscreenToggle = document.querySelector("#fullscreen");

fullscreenToggle.addEventListener("change", async () => {
  try {
    if (fullscreenToggle.checked) {
      await document.documentElement.requestFullscreen();
    } else if (document.fullscreenElement) {
      await document.exitFullscreen();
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

if (document.title == "Game Menu") {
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
    let name = document.getElementById("name").value;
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
} else {
  const player = document.querySelector("#playerPin");

  const cityArray = [
    { name: "Helsinki", image: "/static/img/helsinki.png", x: "35.2", y: "99" },
    {
      name: "Jyväskylä",
      image: "/static/img/jyvaskyla.png",
      x: "42.7",
      y: "75.3",
    },
    { name: "Turku", image: "/static/img/turku.png", x: "10.7", y: "96" },
    { name: "Tampere", image: "/static/img/tampere.png", x: "24.3", y: "84" },
    { name: "Seinäjoki", image: "/static/img/seinajoki.png", x: "16", y: "69" },
    { name: "Kuopio", image: "/static/img/kuopio.png", x: "60.3", y: "67.3" },
    { name: "Kokkola", image: "/static/img/kokkola.png", x: "19", y: "56" },
    {
      name: "Kalajoki",
      image: "/static/img/kalajoki.png",
      x: "26.5",
      y: "50.5",
    },
    { name: "Kajaani", image: "/static/img/kajaani.png", x: "61", y: "50.8" },
    {
      name: "Suomussalmi",
      image: "/static/img/suomussalmi.png",
      x: "71.6",
      y: "42.5",
    },
    { name: "Oulu", image: "/static/img/oulu.png", x: "40.4", y: "41" },
    {
      name: "Pudasjärvi",
      image: "/static/img/pudasjarvi.png",
      x: "54",
      y: "36.2",
    },
    {
      name: "Taivalkoski",
      image: "/static/img/taivalkoski.png",
      x: "65.6",
      y: "33.5",
    },
    { name: "Kemi", image: "/static/img/kemi.png", x: "32.0", y: "31.5" },
    { name: "Ranua", image: "/static/img/ranua.png", x: "50", y: "28.8" },
    { name: "Tornio", image: "/static/img/tornio.png", x: "27.9", y: "29.5" },
    {
      name: "Haaparanta",
      image: "/static/img/haapratana.png",
      x: "26",
      y: "30",
    },
  ];

  // Logical routes northward from Helsinki to Haaparanta
  const cityConnections = {
    Helsinki: ["Turku", "Tampere", "Jyväskylä"],
    Turku: ["Helsinki", "Tampere"],
    Tampere: ["Helsinki", "Turku", "Seinäjoki", "Jyväskylä"],
    Jyväskylä: ["Helsinki", "Tampere", "Seinäjoki", "Kuopio"],
    Seinäjoki: ["Tampere", "Jyväskylä", "Kokkola"],
    Kuopio: ["Jyväskylä", "Kajaani"],
    Kokkola: ["Seinäjoki", "Kalajoki"],
    Kalajoki: ["Kokkola", "Oulu"],
    Kajaani: ["Kuopio", "Suomussalmi", "Oulu"],
    Suomussalmi: ["Kajaani", "Taivalkoski"],
    Oulu: ["Kalajoki", "Kajaani", "Pudasjärvi", "Kemi"],
    Pudasjärvi: ["Oulu", "Taivalkoski", "Ranua"],
    Taivalkoski: ["Suomussalmi", "Pudasjärvi"],
    Ranua: ["Pudasjärvi", "Kemi"],
    Kemi: ["Oulu", "Ranua", "Tornio"],
    Tornio: ["Kemi", "Haaparanta"],
    Haaparanta: ["Tornio"],
  };

  const camera = document.querySelector(".camera");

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
  };

  let currentCity = null;
  let batDropped = false;
  const outcomes = {};

  // A city is unlocked if it's Helsinki, already resolved, or adjacent to any resolved city
  function isCityUnlocked(cityName) {
    if (cityName === "Helsinki" || outcomes[cityName]) return true;
    const neighbors = cityConnections[cityName] || [];
    return neighbors.some((neighbor) => Boolean(outcomes[neighbor]));
  }

  // Updates pin appearance and tooltips to reflect unlocked/locked/cleared paths
  function updateMapPins() {
    document.querySelectorAll(".cityPin").forEach((pin) => {
      const name = pin.dataset.city;
      const tooltip = pin.querySelector(".tooltip");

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

  // Create map pins
  for (const city of cityArray) {
    let cityBtn = document.createElement("button");
    cityBtn.setAttribute("class", "cityPin");
    cityBtn.style.left = `${city.x}%`;
    cityBtn.style.top = `${city.y}%`;
    cityBtn.setAttribute("data-city", city.name);

    let cityTooltip = document.createElement("span");
    cityTooltip.setAttribute("class", "tooltip");
    cityTooltip.innerText = city.name;
    cityBtn.appendChild(cityTooltip);

    cityBtn.addEventListener("click", () => {
      if (outcomes[city.name]) return;

      if (!isCityUnlocked(city.name)) {
        // Brief shake feedback on locked city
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

      const targetLeft = `${city.x}%`;
      const targetTop = `${city.y}%`;

      function openCityModal() {
        openBattle(city);
      }

      if (player.style.left === targetLeft && player.style.top === targetTop) {
        openCityModal();
        return;
      }

      startFollowing();
      player.style.left = targetLeft;
      player.style.top = targetTop;

      player.addEventListener("transitionend", function onEnd() {
        player.removeEventListener("transitionend", onEnd);
        stopFollowing();
        openCityModal();
      });
    });

    document.querySelector(".mapContainer").appendChild(cityBtn);
  }

  updateMapPins();

  // ---------- Modal closing safeguards ----------
  const cityModal = document.querySelector("#cityModal");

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
    if (isForcedBattle()) openBattle(currentCity);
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
    {
        name: 'Tornio',
        image: '/static/img/tornio.png',
        x: '27.9',
        y: '29.5'
    },
    {
        name: 'Haaparanta',
        image: '/static/img/haapratana.png',
        x: '26',
        y: '30'
    }

];

    const camera = document.querySelector(".camera");

    // ---------- Travel rules ----------
    let currentCityName = cityArray[0].name; // player starts in Helsinki
    const connections = {};
    
    async function loadConnections() {
        try {
            const response = await fetch("/api/cities");
            Object.assign(connections, await response.json());
        } catch (error) {
            console.error("Could not load city connections:", error);
        }
    }
    loadConnections();
    
    function canTravel(from, to) {
        return (connections[from] || []).includes(to);
    }
    
    // Small toast so the player sees why nothing happened
    function showToast(message) {
        let toast = document.createElement("div");
        toast.className = "travelToast";
        toast.textContent = message;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 2000);
    }

    function scrollMapToBottom() {
        camera.scrollTop = camera.scrollHeight;
        // optionally also centre horizontally:
        // camera.scrollLeft = (camera.scrollWidth - camera.clientWidth) / 2;
    }

    // The map's height depends on the image, so wait for it to load
    const mapImg = document.querySelector(".mapImg");
    if (mapImg.complete) {
        scrollMapToBottom();
    } else {
        mapImg.addEventListener("load", scrollMapToBottom);
    }
  }

    player.setAttribute("style", `left: ${cityArray[0].x}%; top:${cityArray[0].y}%`);

    for(const city of cityArray){

        let cityBtn = document.createElement("button");
        cityBtn.setAttribute("class", "city");
        cityBtn.setAttribute("class", "cityPin");
        cityBtn.setAttribute("style", "top: 30%; left: 55%;");
        cityBtn.setAttribute("style", `left: ${city.x}%; top:${city.y}%`);
        cityBtn.setAttribute("data-city", city.name);

        let cityTooltip = document.createElement("span");
        cityTooltip.setAttribute("class", "tooltip")
        cityTooltip.innerText = city.name;
        cityBtn.appendChild(cityTooltip);

        cityBtn.addEventListener("click", () => {
        
            // Already standing there -> open the city straight away
            if (city.name === currentCityName) {
                openCityModal();
                return;
            }
        
            // Not connected -> stop the movement here
            if (!canTravel(currentCityName, city.name)) {
                showToast(`You can't travel to ${city.name} from ${currentCityName}.`);
                playerPinDenied(); // optional shake, see below
                return;
            }
        
            const targetLeft = `${city.x}%`;
            const targetTop = `${city.y}%`;
        
            startFollowing();
            player.style.left = targetLeft;
            player.style.top = targetTop;
        
            player.addEventListener("transitionend", function onEnd() {
                player.removeEventListener("transitionend", onEnd);
                stopFollowing();
                currentCityName = city.name; // arrived — only now update location
                openCityModal(city);
            });
        
        });

        function playerPinDenied() {
            player.animate([
                { transform: "translateX(0)" },
                { transform: "translateX(-6px)" },
                { transform: "translateX(6px)" },
                { transform: "translateX(0)" }
            ], { duration: 300 });
        }

        function openCityModal(city) {
        
            const shinyChance = Math.floor(Math.random() * 8192) + 1;
        
            if (shinyChance === 1) {
                document.querySelector("#cityModal img").src = '/static/img/shiny.png';
            } else {
                document.querySelector("#cityModal img").src = city.image;
            }
        
            currentCity = city;
            resetBattle();
            document.querySelector("#cityModal").showModal();
        
        }

        document.querySelector(".mapContainer").appendChild(cityBtn);

        };

        document.querySelector("#cityModal").addEventListener("click", (e) => {

            if (e.target.closest(".invBattle, .battleUI")) return;
            document.querySelector("#cityModal img").src = "";
            document.querySelector("#cityModal").close();

        });

        // ---------- Battle actions ----------

        const ENEMY_MAX_HP = 30;
        let enemyHp = ENEMY_MAX_HP;
        let battleBusy = false;
        let hasFed = false; // enemies are immune until you have fed one at least once

        const BASEBALL_BAT = { id: "baseball-bat", name: "Baseball bat", label: "Bat" };

        let currentCity = null;   // set whenever the battle dialog opens
        let batDropped = false;   // the Helsinki creature only drops the bat once

        // ---------- Kills, spares and endings ----------

        // One outcome per city: "killed" (defeated in Battle) or "spared" (fed).
        // Running away records nothing, so you can come back. The first outcome is final.
        const outcomes = {};

        const ENDINGS = {

            pacifist: {
                title: "The Gentle Traveler",
                text: "You crossed the whole country without harming a single creature. Word of the kind stranger spreads from city to city."
            },
            peacekeeper: {
                title: "The Peacekeeper",
                text: "You fought only when you had to and showed mercy far more often. The creatures learn to trust people again."
            },
            balance: {
                title: "The Balance",
                text: "For every creature you spared, another fell. Both cheers and whispers follow you wherever you go."
            },
            hunter: {
                title: "The Hunter",
                text: "Most of the creatures you met never walked away. The cities are quieter now, and not in a good way."
            },
            slayer: {
                title: "The Slayer",
                text: "Not one creature was spared. The land is silent, and your name is spoken in fear."
            }

        };

        function getStats() {

            const results = Object.values(outcomes);

  document.querySelector("#endingMenuBtn").addEventListener("click", () => {
    window.location.href = "mainmenu.html";
  });

  function playDefeatSound() {
    playSound("/static/sfx/defeat.wav");
  }

  function addItem(item) {
    document.querySelectorAll(".invGrid").forEach((grid) => {
      const slots = [...grid.children];
      const stack = slots.find((slot) => slot.dataset.item === item.id);
      const slot = stack || slots.find((slot) => !slot.dataset.item);

      if (!slot) return;

      const qty = stack ? Number(slot.dataset.qty || 1) + 1 : 1;

      slot.dataset.item = item.id;
      slot.textContent = item.label;
      slot.title = item.name;

      if (qty > 1) slot.dataset.qty = qty;
    });
  }

  const battleLog = document.querySelector("#battleLog");
  const hpFill = document.querySelector("#enemyHpFill");
  const hpText = document.querySelector("#enemyHpText");
  const battleBtns = document.querySelectorAll(".battleBtn");
  const runBtn = document.querySelector("#runBtn");
  const characterEl = document.querySelector("#cityModal .character");
  const enemyEl = document.querySelector("#cityModal .enemy");

  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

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
    // Cancel any lingering animations (such as the Run slide-out) so character is always visible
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

    document.querySelector("#cityModal img").src = "";
    setBusy(false);
    cityModal.close();
  }

  function isForcedBattle() {
    return (
      currentCity !== null &&
      currentCity.name === "Helsinki" &&
      !outcomes["Helsinki"]
    );
  }

  function openBattle(city) {
    if (outcomes[city.name]) return;

    const shinyChance = Math.floor(Math.random() * 8192) + 1;

    document.querySelector("#cityModal img").src =
      shinyChance === 1 ? "/static/img/shiny.png" : city.image;

    currentCity = city;
    resetBattle();

    if (isForcedBattle()) {
      battleLog.textContent =
        "A hungry creature blocks the way! There's no running from it.";
    }

    cityModal.showModal();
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

    const damage = Math.floor(Math.random() * 6) + 5;

    await characterEl.animate(
      [
        { transform: "translateX(0)" },
        { transform: "translateX(70px)" },
        { transform: "translateX(0)" },
      ],
      { duration: 350, easing: "ease-out" },
    ).finished;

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

  // Feed: the creature drops a baseball bat and the encounter ends
  document.querySelector("#feedBtn").addEventListener("click", async () => {
    if (battleBusy) return;
    setBusy(true);

    battleLog.textContent =
      "You offered some food. The creature happily eats it!";

    await enemyEl.animate(
      [
        { transform: "translateY(0)" },
        { transform: "translateY(-24px)" },
        { transform: "translateY(0)" },
        { transform: "translateY(-12px)" },
        { transform: "translateY(0)" },
      ],
      { duration: 600, easing: "ease-out" },
    ).finished;

    hasFed = true;
    recordOutcome("spared");

    if (currentCity && currentCity.name === "Helsinki" && !batDropped) {
      batDropped = true;
      addItem(BASEBALL_BAT);
      battleLog.textContent =
        "It dropped a baseball bat! Added to your inventory.";
    } else {
      battleLog.textContent = "The creature is full and wanders off.";
    }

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

  // Game start: the first encounter in Helsinki opens by default
  setTimeout(
    () => openBattle(cityArray.find((c) => c.name === "Helsinki")),
    500,
  );
}

document
  .querySelectorAll(".invGrid .slot.selected")
  .forEach((s) => s.classList.remove("selected"));
