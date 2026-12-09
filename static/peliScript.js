document.querySelector(".options").addEventListener("click", () => {

    document.querySelector("#settings").showModal();
    
});

document.querySelectorAll(".closeBtn").forEach(btn => {

    btn.addEventListener("click", () => {

        document.querySelector("#settings").close();
        document.querySelector("#nameSet").close();

    });
    
});

// ---------- Sound setting ----------
// Remembered between pages and reloads. Play every sound through playSound()
// so the Settings checkbox always applies.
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

        }

        else if (document.fullscreenElement) {

            await document.exitFullscreen();

        }

    }

    catch (error) {

        console.error("Fullscreen failed:", error);
        fullscreenToggle.checked = !!document.fullscreenElement;

    }

});

// Keep the checkbox in sync when fullscreen is left some other way (Esc, for example)
document.addEventListener("fullscreenchange", () => {

    fullscreenToggle.checked = !!document.fullscreenElement;

});

function playSound(src) {

    if (!soundToggle.checked) return;

    new Audio(src).play().catch(() => {});

}

document.querySelector("#palettechoose").addEventListener("click", () => {

    if(document.querySelector("select[name='palette']").value == "palette2"){

        paletteStyle.setAttribute("href", "/static/peliStyle2.css")

    }

    else if(document.querySelector("select[name='palette']").value == "palette3"){

        paletteStyle.setAttribute("href", "/static/peliStyle3.css")

    }

    else {

        paletteStyle.setAttribute("href", "/static/peliStyle.css")

    };

});

if(document.title == "Game Menu"){
    
    document.querySelector("#startGame").addEventListener("click", () => {

        document.getElementById("nameSet").showModal();

    });

    document.querySelector("#submit").addEventListener("click", async () =>{

        const data = await sendData();

        if (data){

            window.location.href = "index.html";

        };

    });

    async function sendData() {

        let name = document.getElementById("name").value;

        await name;

        try {

            const response = await fetch("/newGame", {

                method: "POST",
                headers: {"Content-Type": "application/json",},
                body: JSON.stringify({ name }),
                
            });

            if (!response.ok) {

                throw new Error(`HTTP error: ${response.status}`);

            }

            return true;

        } 

        catch (error) {

            console.error("Failed to send name:", error);

            return false;

        }

    };

}

else {

    const player = document.querySelector("#playerPin");

    const paletteStyle = document.querySelector("link[href='/static/peliStyle.css']")

    const cityArray = [
    {
        name: 'Helsinki',
        image: '/static/img/helsinki.png',
        x: '35.2',
        y: '99'
    },
    {
        name: 'Jyväskylä',
        image: '/static/img/jyvaskyla.png',
        x: '42.7',
        y: '75.3'
    },
    {
        name: 'Turku',
        image: '/static/img/turku.png',
        x: '10.7',
        y: '96'
    },
    {
        name: 'Tampere',
        image: '/static/img/tampere.png',
        x: '24.3',
        y: '84'
    },
    {
        name: 'Seinäjoki',
        image: '/static/img/seinajoki.png',
        x: '16',
        y: '69'
    },
    {
        name: 'Kuopio',
        image: '/static/img/kuopio.png',
        x: '60.3',
        y: '67.3'
    },
    {
        name: 'Kokkola',
        image: '/static/img/kokkola.png',
        x: '19',
        y: '56'
    },
    {
        name: 'Kalajoki',
        image: '/static/img/kalajoki.png',
        x: '26.5',
        y: '50.5'
    },
    {
        name: 'Kajaani',
        image: '/static/img/kajaani.png',
        x: '61',
        y: '50.8'
    },
    {
        name: 'Suomussalmi',
        image: '/static/img/suomussalmi.png',
        x: '71.6',
        y: '42.5'
    },
    {
        name: 'Oulu',
        image: '/static/img/oulu.png',
        x: '40.4',
        y: '41'
    },
    {
        name: 'Pudasjärvi',
        image: '/static/img/pudasjarvi.png',
        x: '54',
        y: '36.2'
    },
    {
        name: 'Taivalkoski',
        image: '/static/img/taivalkoski.png',
        x: '65.6',
        y: '33.5'
    },
    {
        name: 'Kemi',
        image: '/static/img/kemi.png',
        x: '32.0',
        y: '31.5'
    },
    {
        name: 'Ranua',
        image: '/static/img/ranua.png',
        x: '50',
        y: '28.8'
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

        cityBtn.addEventListener('click', () => {
            
            const targetLeft = `${city.x}%`;
            const targetTop = `${city.y}%`;

            function openCityModal() {

                openBattle(city);

            };

            if (player.style.left === targetLeft && player.style.top === targetTop) {

                openCityModal();
                return;

            }

            startFollowing();
            player.style.left = targetLeft;
            player.style.top = targetTop;

            player.addEventListener('transitionend', function onEnd() {

                player.removeEventListener('transitionend', onEnd);
                
                stopFollowing();
                openCityModal();

            });

        });

        document.querySelector(".mapContainer").appendChild(cityBtn);

        };

        document.querySelector("#cityModal").addEventListener("click", (e) => {

            if (isForcedBattle()) return;
            if (e.target.closest(".invBattle, .battleUI")) return;
            document.querySelector("#cityModal img").src = "";
            document.querySelector("#cityModal").close();

        });

        document.querySelector("#cityModal").addEventListener("cancel", (e) => {

        const cityModal = document.querySelector("#cityModal");

        // Block the Escape key itself, since the cancel event alone isn't reliable
        document.addEventListener("keydown", (e) => {

            if (e.key === "Escape" && cityModal.open && isForcedBattle()) e.preventDefault();

        }, true);

        cityModal.addEventListener("cancel", (e) => {

            if (isForcedBattle()) e.preventDefault();

        });

        // Backstop: if the dialog gets closed some other way, put the fight back up
        cityModal.addEventListener("close", () => {

            if (isForcedBattle()) openBattle(currentCity);

        });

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

            return {

                kills: results.filter((result) => result === "killed").length,
                spared: results.filter((result) => result === "spared").length

            };

        }

        // Records the outcome of the battle currently open (first outcome per city wins)
        function recordOutcome(outcome) {

            if (!currentCity || outcomes[currentCity.name]) return;
            outcomes[currentCity.name] = outcome;

        }

        // Picks the ending from the kill / spare counts, scaled to the number of cities
        function getEnding() {

            const { kills, spared } = getStats();
            const killRatio = kills / cityArray.length;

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
            document.querySelector("#endingStats").textContent = `Creatures defeated: ${kills}  |  Creatures spared: ${spared}`;
            document.querySelector("#endingModal").showModal();

        }

        // The game ends once every city's creature has been killed or spared
        function checkEnding() {

            if (Object.keys(outcomes).length < cityArray.length) return;
            showEnding();

        }

        document.querySelector("#endingModal").addEventListener("cancel", (e) => e.preventDefault());

        document.querySelector("#endingMenuBtn").addEventListener("click", () => {

            window.location.href = "mainmenu.html";

        });

        function playDefeatSound() {

            playSound("/static/sfx/defeat.wav");

        }

        // Puts an item in the first free slot of every inventory grid (stacks duplicates)
        function addItem(item) {

            document.querySelectorAll(".invGrid").forEach((grid) => {

                const slots = [...grid.children];
                const stack = slots.find((slot) => slot.dataset.item === item.id);
                const slot = stack || slots.find((slot) => !slot.dataset.item);

                if (!slot) return; // inventory full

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
            battleBtns.forEach((btn) => { btn.disabled = state; });

            // Run is never available in the opening Helsinki encounter
            if (isForcedBattle()) runBtn.disabled = true;

        }

        function updateHp() {

            hpFill.style.width = `${(enemyHp / ENEMY_MAX_HP) * 100}%`;
            hpText.textContent = `${enemyHp} / ${ENEMY_MAX_HP}`;

        }

        function resetBattle() {

            enemyHp = ENEMY_MAX_HP;
            updateHp();
            battleLog.textContent = "A wild creature appears!";
            setBusy(false);

        }

        // The opening encounter in Helsinki can't be skipped: no running, no closing
        function isForcedBattle() {

            return currentCity !== null
                && currentCity.name === "Helsinki"
                && !outcomes["Helsinki"];

        }

        // Opens the battle for a city. Cities that already have an outcome can't be re-entered.
        function openBattle(city) {

            if (outcomes[city.name]) return;

            const shinyChance = Math.floor(Math.random() * 8192) + 1;

            document.querySelector("#cityModal img").src =
                shinyChance === 1 ? '/static/img/shiny.png' : city.image;

            currentCity = city;
            resetBattle();

            if (isForcedBattle()) {

                battleLog.textContent = "A hungry creature blocks the way! There's no running from it.";

            }

            document.querySelector("#cityModal").showModal();

        }

        // Battle: lunge at the enemy, enemy shakes, HP goes down
        document.querySelector("#battleBtn").addEventListener("click", async () => {

            if (isForcedBattle()) {

                battleLog.textContent = "There's no running from this one. Try feeding it!";
                return;

            }
            setBusy(true);

            const damage = Math.floor(Math.random() * 6) + 5; // 5-10

            await characterEl.animate([

                { transform: "translateX(0)" },
                { transform: "translateX(70px)" },
                { transform: "translateX(0)" }

            ], { duration: 350, easing: "ease-out" }).finished;

            if (!hasFed) {

                battleLog.textContent = "Your hit does nothing. Maybe try feeding it first?";
                setBusy(false);
                return;

            }

            enemyEl.animate([

                { transform: "translateX(0)", opacity: 1 },
                { transform: "translateX(-12px)", opacity: 0.5 },
                { transform: "translateX(12px)", opacity: 1 },
                { transform: "translateX(-8px)", opacity: 0.6 },
                { transform: "translateX(0)", opacity: 1 }

            ], { duration: 400 });

            enemyHp = Math.max(0, enemyHp - damage);
            updateHp();
            battleLog.textContent = `You hit for ${damage} damage!`;

            await wait(450);

            if (enemyHp === 0) {

                playDefeatSound();
        function recordOutcome(outcome) {

            if (!currentCity || outcomes[currentCity.name]) return;
            outcomes[currentCity.name] = outcome;

            const pin = document.querySelector(`.cityPin[data-city="${currentCity.name}"]`);
            if (pin) pin.classList.add("cleared");

        }                battleLog.textContent = "The creature was defeated!";
                await wait(1200);
                closeBattle();
                checkEnding();
                return;

            }

            setBusy(false);

        });

        // Run: character slides away, then the dialog closes
        document.querySelector("#runBtn").addEventListener("click", async () => {

            if (battleBusy) return;
            setBusy(true);

            battleLog.textContent = "You ran away safely!";

            const runAnim = characterEl.animate([

                { transform: "translateX(0)", opacity: 1 },
                { transform: "translateX(-320px)", opacity: 0 }

            ], { duration: 500, easing: "ease-in", fill: "forwards" });

            await runAnim.finished;
            closeBattle();
            runAnim.cancel();

        });

        // Feed: the creature drops a baseball bat and the encounter ends
        document.querySelector("#feedBtn").addEventListener("click", async () => {

            if (battleBusy) return;
            setBusy(true);

            battleLog.textContent = "You offered some food. The creature happily eats it!";

            await enemyEl.animate([

                { transform: "translateY(0)" },
                { transform: "translateY(-24px)" },
                { transform: "translateY(0)" },
                { transform: "translateY(-12px)" },
                { transform: "translateY(0)" }

            ], { duration: 600, easing: "ease-out" }).finished;

            hasFed = true;
            recordOutcome("spared");

            if (currentCity && currentCity.name === "Helsinki" && !batDropped) {

                batDropped = true;
                addItem(BASEBALL_BAT);
                battleLog.textContent = "It dropped a baseball bat! Added to your inventory.";

            }

            else {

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

            behavior: 'instant',
            block: 'center',
            inline: 'nearest' //Horizontal disabled, change to "center" to enable // dont @ me, @ Miska-L0h1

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

            behavior: 'instant',
            block: 'center',
            inline: 'nearest'  //Horizontal disabled, change to "center" to enable // dont @ me, @ Miska-L0h1

        });

    };

    stopFollowing();

    player.scrollIntoView({

        behavior: 'instant',
        block: 'center',
        inline: 'center'
    });
    //this should work
    for (const grid of document.querySelectorAll(".invGrid"))
            // Game start: the first encounter in Helsinki opens by default
    setTimeout(() => openBattle(cityArray.find((c) => c.name === "Helsinki")), 500);
    {
        for (const slot of grid.children){
            slot.innerText = slot.getAttribute("class");    
        }
    }
};

document.querySelectorAll(".invGrid .slot.selected")
    .forEach(s => s.classList.remove("selected"));