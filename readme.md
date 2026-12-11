# Haaparannan hunsvotit

A browser-based adventure game set on a map of Finland. You travel north from Helsinki to Haaparanta on the Swedish border, meet a person in every city, and decide whether to fight it, feed it, or run. How you treat the people decides which ending you get.

## 1. Game idea and objective

**Idea.** The player is a traveler crossing Finland on foot, city by city. Each city is home to a person, and each encounter is a choice:

- **Battle** it,
- **Feed** it and spare its life, or
- **Run** away and come back later.

**Objective.** Reach **Haaparanta**, the northernmost city on the map. The journey can be made peacefully, violently, or somewhere in between, and the game keeps count. When you arrive, your total number of people defeated and people spared decides one of five endings:

| Result | Ending |
|---|---|
| No people defeated | The Gentle Traveler |
| Mostly spared | The Peacekeeper |
| Roughly even | The Balance |
| Mostly defeated | The Hunter |
| None spared | The Slayer |

**How the game starts.** The game opens with a mandatory encounter in Helsinki. You cannot run from it, and your attacks do nothing, so you have to feed the person. It drops a baseball bat, which is added to your inventory, and from then on people can be damaged.

## 2. Main features and functionality

- **Interactive map of Finland** with 17 cities as clickable pins. The player's position is shown on the map and the camera follows the player as it moves.
- **Travel along routes.** Cities are connected by plausible road routes, so you cannot jump straight from Helsinki to Haaparanta. Each leg of the journey has to be travelled in turn.
- **Encounter screen** for each city, with the city's person, an animated entrance for both sides, and a message log.
- **Three actions:** Battle (damages the person and shows an HP bar), Feed (spares the person and ends the encounter) and Run (leaves the encounter).
- **Rules that shape the story:** the opening Helsinki encounter can't be skipped, people are immune until you have fed one, and a person you have defeated or spared can't be met again.
- **Kill and spare tracking** that decides the ending.
- **Inventory** with a slot grid, item stacking and a quantity counter. The baseball bat from Helsinki is the first item.
- **Rare shiny encounter:** each encounter has a 1 in 8192 chance of showing a special SHINY image.
- **Main menu** with New Game, Load Game and Options, and a name-entry dialog before the game starts.
- **Settings:** sound on/off (remembered between pages), fullscreen toggle, and palette swap.
- **Sound effect** when a person is defeated, which respects the sound setting.
- **Responsive layout** that adapts the encounter screen and menu for phones and small windows.

## 3. Team members

| Name | Role |
|---|---|
| [Arttu Piiroinen] | [CSS, Artwork] |
| [Miska Lohikoski] | [HTML] |
| [Eero Heinonen] | [JS] |
| [Petri Kettunen] | [Python] |

## 4. Technologies used

- **HTML5**: page structure, native `<dialog>` elements for menus, settings, inventory, encounters and endings.
- **CSS3**: layout with flexbox and grid, CSS variables for the shared look, keyframe animations, media queries for mobile.
- **JavaScript (vanilla)**: game logic, DOM manipulation, Web Animations API for combat animations, `localStorage` for the sound setting, Fullscreen API.
- **Python and Flask**: serves the pages and static files and receives the player's name (`POST /newGame`). *(Update this line if your backend is different.)*
- **Google Fonts**: Raleway for headings.

## 5. Instructions for running the application

**Requirements:** Python 3.10 or newer and `pip`.

1. Download or clone the project and open a terminal in the project folder.
2. (Optional) Create and activate a virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate        # on Windows: venv\Scripts\activate
   ```
3. Install Flask:
   ```bash
   pip install flask
   ```
4. Start the server:
   ```bash
   python app.py
   ```
5. Open <http://127.0.0.1:5000/> in your browser. The main menu opens first. Choose **New Game**, enter a name and press **Start**.

**Project layout:**

```
project/
├── server.py
├── PeliProto/
│   ├── index.html
│   └── mainmenu.html
├── pythonFiles/
│   ├── enemy.py
│   ├── player.py
│   ├── room.py
│   └── item.py
└── static/
    ├── menuStyle.css
    ├── menuScript.js
    ├── peliStyle.css
    ├── peliScript.js
    ├── img/        
    └── sfx/        
```


## 6. Division of work

| Area | Responsible |
|---|---|
| Game concept, story and endings | Petri, Eero |
| Main menu, settings and name entry | Miska |
| Map, city pins and travel | Miska, Eero |
| Encounter screen, animations and battle logic | Miska, Eero |
| Inventory and items | Miska, Eero |
| Backend (Flask routes) | Petri, Eero |
| Artwork, images and sound | Arttu |
| Testing, documentation and README | Arttu |
