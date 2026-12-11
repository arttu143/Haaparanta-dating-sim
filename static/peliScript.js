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

      }
      
      else if (document.fullscreenElement) {

          await document.exitFullscreen();
          mapCont.style.width = "70vw";
          startFollowing();

      }

  }
  
  catch (error) {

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

    }
    
    else if (val === "palette3") {

        paletteStyle.setAttribute("href", "/static/peliStyle3.css");

    }
    else {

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

            localStorage.setItem("playerName", name);

            return true;

        }
        
        catch (error) {

            console.error("Failed to send name:", error);
            return false;

        };

    }

}

// ---------- Game page ----------

else {

    const player = document.querySelector("#playerPin");
    const camera = document.querySelector(".camera");
    const cityModal = document.querySelector("#cityModal");
    const modalImg = document.querySelector("#modalImg"); // the creature image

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
    // The city graph lives ONLY on the server (cities.py -> /api/cities),
    // so there is one source for both movement and unlocks.
    let currentCityName = cityArray[0].name; // player starts in Helsinki
    const connections = {};
    let travelToken = 0; // guards against stale transitionend listeners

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
        }
        
        catch (error) {

          console.error("Could not load city connections:", error);

        }

    };

    function canTravel(from, to) {

        return (connections[from] || []).includes(to);

    }

    // Small toast so the player sees why nothing happened
    function showToast(message) {

        const toast = document.createElement("div");
        toast.className = "travelToast";
        toast.textContent = message;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 2000);
        
    };

    // Shake the player pin when a move is refused
    function playerPinDenied() {

        player.animate([

            { transform: "translateX(0)" },
            { transform: "translateX(-6px)" },
            { transform: "translateX(6px)" },
            { transform: "translateX(0)" },
          
          ],
          { duration: 300 },

        );

    };

    function scrollMapToBottom() {

        camera.scrollTop = camera.scrollHeight;

    }

    // Wait for image to load for map height
    const mapImg = document.querySelector(".mapImg");

    if (mapImg.complete) {

        scrollMapToBottom();

    }
    
    else {

        mapImg.addEventListener("load", scrollMapToBottom);

    }

    player.style.left = `${cityArray[0].x}%`;
    player.style.top = `${cityArray[0].y}%`;

    // ---------- Battle & Progression State ----------

    let battleBusy = false;
    let playerInventory = [];
    let equippedItemId = null;

    const PLAYER_MAX_HP = 100;
    let playerHp = PLAYER_MAX_HP;

    function updatePlayerHpUI() {

        const pct = `${(playerHp / PLAYER_MAX_HP) * 100}%`;
        const label = `${playerHp} / ${PLAYER_MAX_HP}`;

        // Battle modal HP bar
        const battleFill = document.querySelector("#playerHpFill");
        const battleText = document.querySelector("#playerHpText");

        if (battleFill && battleText) {

            battleFill.style.width = pct;
            battleText.textContent = label;

        };

        // Main map HUD HP bar
        const hudFill = document.querySelector("#hudPlayerHpFill");
        const hudText = document.querySelector("#hudPlayerHpText");

        if (hudFill && hudText) {

            hudFill.style.width = pct;
            hudText.textContent = label;

        };

    };

    updatePlayerHpUI();

    const BASEBALL_BAT = {

        id: "baseball-bat",
        name: "Baseball bat",
        label: "Bat",
        damage: 10,
        uses: 15,
        type: "dmg"

    };

    const VASE = {
      
        id:"vase",
        name: "Vase",
        label: "Vase",
        damage: 30,
        uses: 1,
        type: "dmg"

    }

    const HAMMER = {

        id:"hammer",
        name: "Hammer",
        label: "Hammer",
        damage: 25,
        uses: 10,
        type: "dmg"

    }

    const BATON = {

        id:"baton",
        name: "Baton",
        label: "Baton",
        damage: 20,
        uses: 40,
        type: "dmg"

    }

    const APPLE = {

        id:"apple",
        name: "Apple",
        label: "Apple",
        damage: 25,
        uses: 1,
        type: "heal"

    }

    const SANDWICH = {

        id:"sandwich",
        name: "SandW",
        label: "SandW",
        damage: 15,
        uses: 1,
        type: "heal"

    }

    const CANDY = {

        id:"candy",
        name: "Candy",
        label: "Candy",
        damage: 5,
        uses: 1,
        type: "heal"

    }

    const SALMIAKKI = {

        id:"salmiakki",
        name: "Salmiakki",
        label: "Salmiakki",
        damage: 100000,
        uses: 1,
        type: "heal"
        
    }

    let currentCity = null; // set whenever the battle dialog opens
    const outcomes = {}; // one outcome per city: "killed" or "spared"

    // A city is unlocked if it's Helsinki, already resolved, or adjacent to
    // any resolved city (uses the server-fetched graph).
    function isCityUnlocked(cityName) {

        if (cityName === "Helsinki" || outcomes[cityName]) return true;

        const neighbors = connections[cityName] || [];

        return neighbors.some((neighbor) => Boolean(outcomes[neighbor]));

    }

    // Updates pin appearance and tooltips to reflect unlocked/locked/cleared paths
    function updateMapPins() {

      document.querySelectorAll(".cityPin").forEach((pin) => {

          const name = pin.dataset.city;
          const tooltip = pin.querySelector(".tooltip");

          if (!tooltip) return;

          if (outcomes[name]) {

              pin.classList.add("cleared");
              pin.classList.remove("locked");
              tooltip.innerText = `${name} (${outcomes[name]})`;

          }
          
          else if (isCityUnlocked(name)) {

              pin.classList.remove("locked");
              tooltip.innerText = name;

          }
          
          else {

              pin.classList.add("locked");
              tooltip.innerText = `${name} (Locked)`;

          }

      });

    };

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

          // If already at clicked location, open the encounter straight away
          if (city.name === currentCityName) {

              openBattle(city);
              return;

          }

          // Progression lock: not reachable until a neighbour is resolved
          if (!isCityUnlocked(city.name)) {

              cityBtn.animate([

                  { transform: "translate(-50%, -50%) translateX(0)" },
                  { transform: "translate(-50%, -50%) translateX(-5px)" },
                  { transform: "translate(-50%, -50%) translateX(5px)" },
                  { transform: "translate(-50%, -50%) translateX(0)" },

                  ],
                  { duration: 250 },
                
              );

              return;

          };

          // Movement rule: must be connected to the city we are standing in
          if (!canTravel(currentCityName, city.name)) {

              showToast(`You can't travel to ${city.name} from ${currentCityName}.`);
              playerPinDenied();
              return;

          }

          startFollowing();
          player.style.left = `${city.x}%`;
          player.style.top = `${city.y}%`;

          // transitionend bubbles and old listeners linger if a new move
          // interrupts this one — token + target checks make stale ones harmless.
          const token = ++travelToken;
          player.addEventListener(

            "transitionend",
            (event) => {
              
                if (event.target !== player) return;

                if (token !== travelToken) return; // interrupted by a newer move

                stopFollowing();
                currentCityName = city.name; // arrived — only now update location
                openBattle(city);
              
            },
            { once: true },

          );

      });

      document.querySelector(".mapContainer").appendChild(cityBtn);

    };

    loadConnections();
    updateMapPins();

    // ---------- Modal closing safeguards ----------

    document.addEventListener(

        "keydown",
        (e) => {

            if (e.key === "Escape" && cityModal.open && isForcedBattle()) {

              e.preventDefault();

            };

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
            title: "The Pacifist",
            text: "You reached Haaparanta without harming a single creature. Word of the kind stranger spreads from city to city and you finally managed to get the wondrous and incredible salmiakki, congratulations!",
        },

        peacekeeper: {
            title: "The Peacekeeper",
            text: "You reached Haaparanta fighting only when necessary and showing mercy far more often. The creatures learn to trust people again. Salmiakki still eludes you, but there is potential... ",
        },

        balance: {
            title: "The Balance",
            text: "You arrived in Haaparanta having spared as many creatures as you defeated. Both cheers and whispers follow you wherever you go. You beat the game sure, but what about the salmiakki...?",
        },

        hunter: {
            title: "The Hunter",
            text: "You made it to Haaparanta, though most of the creatures you met never walked away. The cities are quieter now, and not in a good way. The end goal of salmiakki still feels extremely far.",
        },

        slayer: {
            title: "The Slayer",
            text: "You reached Haaparanta leaving no creature spared. The land is silent, and your name is spoken in fear. You monster... And you completely failed to get the salmiakki on top of it all...",
        },

    };

    function getStats() {

        const results = Object.values(outcomes);

        return {

            kills: results.filter((result) => result === "killed").length,
            spared: results.filter((result) => result === "spared").length,

        };

    };

    // Records the outcome of the battle currently open (first outcome per city wins)
    function recordOutcome(outcome) {

        if (!currentCity || outcomes[currentCity.name]) return;

        outcomes[currentCity.name] = outcome;
        updateMapPins();
        saveGameState();

    }

    // Picks the ending from the kill / spare ratio
    function getEnding() {

        const { kills, spared } = getStats();
        const totalEncountered = kills + spared;
        const killRatio = totalEncountered > 0 ? kills / totalEncountered : 0;

        if (kills === 0) return ENDINGS.pacifist;

        if (spared === 0 && kills === 17) return ENDINGS.slayer;

        if (killRatio < 0.4) return ENDINGS.peacekeeper;
        
        if (killRatio > 0.6) return ENDINGS.hunter;

        return ENDINGS.balance;

    };

    function showEnding() {

        const { kills, spared } = getStats();
        const ending = getEnding();

        document.querySelector("#endingTitle").textContent = ending.title;
        document.querySelector("#endingText").textContent = ending.text;
        document.querySelector("#endingStats").textContent = `Creatures defeated: ${kills}  |  Creatures spared: ${spared}`;
        document.querySelector("#endingModal").showModal();

    };

    // The game ends as soon as Haaparanta is completed
    function checkEnding() {

        if (outcomes["Haaparanta"]) {

          showEnding();

        };

    };

    document.querySelector("#endingModal").addEventListener("cancel", (e) => e.preventDefault());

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
    let ENEMY_MAX_HP = 30;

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

    };

    function updateEnemyHp() {

        hpFill.style.width = `${(enemyHp / ENEMY_MAX_HP) * 100}%`;
        hpText.textContent = `${enemyHp} / ${ENEMY_MAX_HP}`;

    };

    function resetBattle() {
        // Cancel any lingering animations (such as the Run slide-out)
        // so the character is always visible when a new battle starts.
        characterEl.getAnimations().forEach((anim) => anim.cancel());
        enemyEl.getAnimations().forEach((anim) => anim.cancel());
        characterEl.style.opacity = "";
        characterEl.style.transform = "";

        enemyHp = ENEMY_MAX_HP;
        updateEnemyHp();
        battleLog.textContent = "A wild creature appears!";
        setBusy(false);

    };

    function closeBattle() {

        characterEl.getAnimations().forEach((anim) => anim.cancel());
        enemyEl.getAnimations().forEach((anim) => anim.cancel());
        characterEl.style.opacity = "";
        characterEl.style.transform = "";

        // removeAttribute instead of src="" avoids a bogus file:/// request
        modalImg.removeAttribute("src");
        setBusy(false);
        cityModal.close();

    };

    function openBattle(city) {
        if (outcomes[city.name]) return;

        const shinyChance = Math.floor(Math.random() * 8192) + 1;

        modalImg.src =
          shinyChance === 1 ? "/static/img/shiny.png" : city.image;

        currentCity = city;
        resetBattle();

        if (isForcedBattle()) {

            battleLog.textContent = "A hungry creature blocks the way! Click food in your inventory to feed it, or fight to the bitter end.";

        }

        ENEMY_MAX_HP = Math.floor(Math.random() * 11) + 20;
        enemyHp = ENEMY_MAX_HP;

        updateEnemyHp();

        cityModal.showModal();

    };

    async function handlePlayerDefeat() {

        battleLog.textContent = "You were knocked out!";
        await wait(1500)
        battleLog.textContent = "You ran out of HP and retreated to recover!";
        await wait(1500)
        playerHp = Math.floor(PLAYER_MAX_HP / 2);
        updatePlayerHpUI();

    };

    // Battle: lunge at the enemy, enemy shakes, HP goes down
    document.querySelector("#battleBtn").addEventListener("click", async () => {

      let ENEMY_ATTACK_DAMAGE = Math.floor(Math.random() * 6) + 5;

      updateEnemyHp();

      if (battleBusy) return;
      if (enemyHp <= 0 || playerHp <= 0) return;

      setBusy(true);

      // Check if a damaging weapon is currently equipped
      const equippedItem = playerInventory.find(

        (item) => item.id === equippedItemId && item.type === "dmg",

      );
      
      const damage = equippedItem
        ? equippedItem.damage
        : Math.floor(Math.random() * 6) + 1;

      await characterEl.animate([

          { transform: "translateX(0)" },
          { transform: "translateX(70px)" },
          { transform: "translateX(0)" },

        ],
        { duration: 350, easing: "ease-out" },

      ).finished;

      enemyEl.animate([

          { transform: "translateX(0)", opacity: 1 },
          { transform: "translateX(-12px)", opacity: 0.5 },
          { transform: "translateX(12px)", opacity: 1 },
          { transform: "translateX(-8px)", opacity: 0.6 },
          { transform: "translateX(0)", opacity: 1 },

        ],
        { duration: 400 },

      );

      enemyHp = Math.max(0, enemyHp - damage);
      updateEnemyHp();
      battleLog.textContent = `You hit for ${damage} damage!`;

      if (equippedItem) {

        consumeItemUse(equippedItem.id);

      }

      await wait(1200);

      // Check if enemy was defeated
      if (enemyHp === 0) {

        playDefeatSound();
        recordOutcome("killed");
        battleLog.textContent = "The creature was defeated!";
        await wait(1200);

        if (currentCity && currentCity.name === "Helsinki") {

          addItem(BASEBALL_BAT);
          battleLog.textContent = "It dropped a baseball bat! Added to your inventory.";

        };

        if (currentCity && currentCity.name === "Turku") {

          addItem(VASE);
          battleLog.textContent = "It dropped a vase! Added to your inventory.";

        };

        if (currentCity && currentCity.name === "Tampere") {

          addItem(APPLE);
          addItem(APPLE);
          addItem(BASEBALL_BAT);
          battleLog.textContent = "It dropped 2 apples and a baseball bat! Added to your inventory.";

        };

        if (currentCity && currentCity.name === "Kuopio") {
          
          addItem(HAMMER)
          battleLog.textContent = "It dropped a hammer! Added to your inventory.";

        };

        if (currentCity && currentCity.name === "Kalajoki") {

          addItem(CANDY);
          addItem(CANDY);
          addItem(CANDY);
          addItem(CANDY);
          addItem(CANDY);
          addItem(HAMMER)
          battleLog.textContent = "It dropped 5 candies! Added to your inventory.";

        };

        if (currentCity && currentCity.name === "Suomussalmi") {

          addItem(BATON)
          battleLog.textContent = "It dropped a baton! Added to your inventory.";

        };

        if (currentCity && currentCity.name === "Pudasjärvi") {

          addItem(CANDY);
          addItem(CANDY);
          addItem(CANDY);
          battleLog.textContent = "It dropped 3 candies! Added to your inventory.";

        };

        if (currentCity && currentCity.name === "Ranua") {

          addItem(APPLE);
          addItem(APPLE);
          addItem(APPLE);
          battleLog.textContent = "It dropped 3 apples! Added to your inventory.";

        };

        if (currentCity && currentCity.name === "Kemi") {

          addItem(HAMMER);
          battleLog.textContent = "It dropped a hammer! Added to your inventory.";

        };

        await wait(1800);
        closeBattle();
        checkEnding();
        return;

      };

      // If enemy survives, it counterattacks
      await enemyEl.animate([

            { transform: "translateX(0)" },
            { transform: "translateX(-70px)" },
            { transform: "translateX(0)" },

          ],
          { duration: 350, easing: "ease-out" },

        ).finished;

      characterEl.animate([

          { transform: "translateX(0)", opacity: 1 },
          { transform: "translateX(12px)", opacity: 0.5 },
          { transform: "translateX(-12px)", opacity: 1 },
          { transform: "translateX(8px)", opacity: 0.6 },
          { transform: "translateX(0)", opacity: 1 },

        ],
        { duration: 400 },

      );

      playerHp = Math.max(0, playerHp - ENEMY_ATTACK_DAMAGE);
      updatePlayerHpUI();
      battleLog.textContent = `The creature strikes back for ${ENEMY_ATTACK_DAMAGE} damage!`;

      await wait(1000);

      if (playerHp <= 0) {

          await handlePlayerDefeat();
          saveGameState();
          closeBattle();
          return;

      }

      saveGameState();
      setBusy(false);

    });

    // Run: character slides away, then the dialog closes
    document.querySelector("#runBtn").addEventListener("click", async () => {

      if (battleBusy || isForcedBattle()) return;

      setBusy(true);

      battleLog.textContent = "You ran away safely!";

      const runAnim = characterEl.animate([

          { transform: "translateX(0)", opacity: 1 },
          { transform: "translateX(-320px)", opacity: 0 },

        ],
        { duration: 500, easing: "ease-in", fill: "forwards" },

      );

      await runAnim.finished;
      runAnim.cancel();
      closeBattle();

    });

    // Player can use food items to feed the enemies
    async function feedEnemyWithItem(item) {

      if (battleBusy) return;
      
      setBusy(true);

      // Consume 1 use of the clicked food item
      await consumeItemUse(item.id);

      await enemyEl.animate([

              { transform: "translateY(0)" },
              { transform: "translateY(-24px)" },
              { transform: "translateY(0)" },
              { transform: "translateY(-12px)" },
              { transform: "translateY(0)" },

          ],
          { duration: 600, easing: "ease-out" },

      ).finished;

      recordOutcome("spared");
      battleLog.textContent = "The creature is full and wanders off.";
      await wait(1200);

      if (currentCity && currentCity.name === "Helsinki") {

          addItem(BASEBALL_BAT);
          battleLog.textContent = "It gave you a baseball bat in return! Added to your inventory.";

      };

      if (currentCity && currentCity.name === "Turku") {

          addItem(CANDY);
          battleLog.textContent = "It gave you a candy in return! Added to your inventory.";
        
      };

      if (currentCity && currentCity.name === "Tampere") {
        
          addItem(APPLE);
          addItem(APPLE);
          addItem(APPLE);
          battleLog.textContent = "It gave you 3 apples in return! Added to your inventory.";
        
      };

      if (currentCity && currentCity.name === "Jyväskylä") {
        
          addItem(SANDWICH);
          battleLog.textContent = "It gave you a sandwich in return! Added to your inventory.";

      };

      if (currentCity && currentCity.name === "Seinäjoki") {

          addItem(CANDY);
          addItem(CANDY);
          battleLog.textContent = "It gave you 2 candies in return! Added to your inventory.";
        
      };

      if (currentCity && currentCity.name === "Kuopio") {
        
          addItem(SANDWICH);
          addItem(SANDWICH);
          battleLog.textContent = "It gave you 2 sandwiches in return! Added to your inventory.";
        
      };

      if (currentCity && currentCity.name === "Kokkola") {

          battleLog.textContent = "It told you to send it's best wishes to Petri and ran off!";

      };

      if (currentCity && currentCity.name === "Kalajoki") {

          addItem(CANDY);
          addItem(CANDY);
          addItem(CANDY);
          battleLog.textContent = "It gave you 3 candies in return! Added to your inventory.";

      };

      if (currentCity && currentCity.name === "Kajaani") {

          addItem(APPLE);
          battleLog.textContent = "It gave you an apple in return! Added to your inventory.";

      };

      if (currentCity && currentCity.name === "Oulu") {

          battleLog.textContent = "It thanked you profusely!";

      };

      if (currentCity && currentCity.name === "Suomussalmi") {

          addItem(APPLE);
          addItem(APPLE);
          battleLog.textContent = "It gave you 2 apples in return! Added to your inventory.";

      };

      if (currentCity && currentCity.name === "Pudasjärvi") {

          addItem(CANDY);
          battleLog.textContent = "It gave you a candy in return! Added to your inventory.";

      };

      if (currentCity && currentCity.name === "Taivalkoski") {

          addItem(CANDY);
          battleLog.textContent = "It gave you it's blessing and hugged you!";

      };

      if (currentCity && currentCity.name === "Ranua") {

          addItem(APPLE);
          addItem(APPLE);
          battleLog.textContent = "It gave you 2 apples in return! Added to your inventory.";

      };

      if (currentCity && currentCity.name === "Kemi") {

          addItem(SANDWICH);
          addItem(SANDWICH);
          addItem(SANDWICH);
          battleLog.textContent = "It gave you 3 sandwiches in return! Added to your inventory.";

      };

      if (currentCity && currentCity.name === "Tornio") {

          addItem(CANDY);
          addItem(CANDY);
          addItem(CANDY);
          addItem(CANDY);
          addItem(CANDY);
          battleLog.textContent = "It gave you 5 candies in return! Added to your inventory.";

      };

      if (currentCity && currentCity.name === "Haaparanta") {
          let { kills, spared } = getStats();

          if(kills === 0) {

              addItem(SALMIAKKI);
              battleLog.textContent = "It gave you a piece of glorious salmiakki! It magically jumped into your inventory!";
              await wait(2500);

          }
          
          else {

              battleLog.textContent = "It gives you a spiteful look and runs off.";

          };

      };

      await wait(1800);
      closeBattle();
      checkEnding();

    };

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

    };

    function startFollowing() {

        if (!following) {

            following = true;
            requestAnimationFrame(cameraLoop);

        }

    };

    function stopFollowing() {

        following = false;
        player.scrollIntoView({

            behavior: "instant",
            block: "center",
            inline: "nearest",

        });

    };

    stopFollowing();

    player.scrollIntoView({

        behavior: "instant",
        block: "center",
        inline: "center",

    });

    function updateEquippedHighlight() {

      document.querySelectorAll(".invGrid .slot").forEach((slot) => {

          const isEquipped =
            equippedItemId !== null && slot.dataset.item === equippedItemId;
          slot.classList.toggle("equipped", isEquipped);

      });

    };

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

            // Populate slots from playerInventory
            playerInventory.forEach((item, index) => {

                const slot = slots[index];
                if (!slot) return;

                slot.dataset.item = item.id;
                // Show remaining uses directly on the slot (e.g., "Bat (15)")
                slot.textContent = `${item.label} (${item.uses})`;
                slot.title = `${item.name} — ${item.uses} uses left (x${item.qty})`;
                slot.dataset.uses = item.uses;
                if (item.qty > 1) slot.dataset.qty = item.qty;

                slot.onclick = async () => {

                    if (item.type === "dmg") {
                      
                        equippedItemId = equippedItemId === item.id ? null : item.id;
                        updateEquippedHighlight();

                    }
                    
                    else if (item.type === "heal") {

                        // In battle: clicking food offers it directly to the enemy
                        if (cityModal.open) {

                            await feedEnemyWithItem(item);
                            return;

                        }

                        // Out of battle: heal the player
                        if (playerHp >= PLAYER_MAX_HP) {

                            showToast("You are already at full health!");
                            return;

                        }

                        const prevHp = playerHp;
                        playerHp = Math.min(PLAYER_MAX_HP, playerHp + item.damage);
                        const healedAmount = playerHp - prevHp;

                        updatePlayerHpUI();
                        await consumeItemUse(item.id);
                        showToast(`Ate ${item.name} (+${healedAmount} HP). HP: ${playerHp}/${PLAYER_MAX_HP}`);

                    };

                };

            });

        });

        updateEquippedHighlight();
        
    };

    function addItem(item, shouldSave = true) {

        const addedQty = item.qty || 1;
        const addedUses = item.uses * addedQty;
        const exist = playerInventory.find((i) => i.id === item.id);

        if (exist) {

            exist.qty += addedQty;
            exist.uses += addedUses;

        }
        
        else {

            playerInventory.push({

                id: item.id,
                name: item.name,
                label: item.label,
                damage: item.damage,
                uses: addedUses,
                type: item.type,
                qty: addedQty,
              
            });

        };

        renderInventory();
        if (shouldSave) saveGameState();

    };

      const ITEM_CATALOG = {
      "baseball-bat": BASEBALL_BAT,
      "hammer": HAMMER,
      "vase": VASE,
      "baton": BATON,
      "apple": APPLE,
      "sandwich": SANDWICH,
      "candy": CANDY,
      "salmiakki": SALMIAKKI
    };

    async function consumeItemUse(itemId) {

        const index = playerInventory.findIndex((i) => i.id === itemId);
        if (index === -1) return false;

        const item = playerInventory[index];
        const baseUses = ITEM_CATALOG[item.id]?.uses || 1;

        item.uses -= 1;

        if (item.uses <= 0) {

            // All stacked uses are depleted; remove the item completely
            playerInventory.splice(index, 1);
            if (equippedItemId === itemId) {

                equippedItemId = null;

            }
            battleLog.textContent += ` Your ${item.name} broke!`;
            await wait(1000)

        }
        
        else {

          // Update qty to reflect how many items' worth of uses remain
          item.qty = Math.ceil(item.uses / baseUses);

        };

        renderInventory();
        saveGameState();
        return true;

    };

    async function saveGameState() {

        const name = localStorage.getItem("playerName");

        if (!name) return;

        await fetch("/saveGame", {

            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({

                name,
                currentRoom: currentCityName,
                health: playerHp,
                outcomes,
                items: playerInventory,

            }),

        });
        
      };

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

          // Restore player HP (defaults to 100 if missing)
          playerHp = typeof savedPlayer.health === "number" ? savedPlayer.health : PLAYER_MAX_HP;
          updatePlayerHpUI();

          // Restore inventory items
          playerInventory = Array.isArray(savedPlayer.items) ? savedPlayer.items : [];
          renderInventory();

          // Move player pin to saved city
          const savedCity = cityArray.find((c) => c.name === savedPlayer.currentRoom);

          if (savedCity) {

              currentCityName = savedCity.name;
              player.style.left = `${savedCity.x}%`;
              player.style.top = `${savedCity.y}%`;

          };

          if (playerInventory.length === 0 && Object.keys(outcomes).length === 0 && currentCityName === "Helsinki") {

              addItem(APPLE, false);
              addItem(APPLE, false);
              addItem(APPLE, false);
              await saveGameState();

          }
          
          else {

              renderInventory();

          };

          updateMapPins();
          startFollowing();

      };

};

document.querySelectorAll(".invGrid .slot.selected").forEach((s) => s.classList.remove("selected"));
