import json
import os
from pathlib import Path

# Flask creates the web application, redirect sends visitors to another URL,
# and send_from_directory safely serves files from a chosen folder.
from flask import Flask, jsonify, redirect, request, send_from_directory
from werkzeug.utils import secure_filename
from pythonFiles import player, room, item, enemy, cities

# Bind to all interfaces so Render can route traffic to the web process.
HOST = "0.0.0.0"
# Use Render's assigned port, with a local development fallback.
PORT = int(os.environ.get("PORT", "5500"))
# Resolve the absolute directory containing this Python file.
PROJECT_ROOT = Path(__file__).resolve().parent
# Locate the PeliProto game folder inside the project directory.
GAME_ROOT = PROJECT_ROOT / "PeliProto"

# Create the Flask application object and name it after this module.
app = Flask(__name__)


# Register the website's root URL as a route.
@app.get("/")
def root():
    # Send users visiting "/" to the actual game page.
    return redirect("/PeliProto/")


# Register the URL that serves the game's main HTML file.
@app.get("/PeliProto/")
def game_index():
    # Send index.html from the PeliProto directory.
    return send_from_directory(GAME_ROOT, "index.html")


# Register a catch-all route for files inside PeliProto.
@app.get("/PeliProto/<path:filename>")
def game_files(filename):
    # Serve the requested JavaScript, CSS, image, or other static file.
    return send_from_directory(GAME_ROOT, filename)


# Register an API endpoint that describes the game configuration.
@app.get("/api/game")
def game_config():
    # Store title, entry page, and key assets in a Python dictionary.
    config = {
        "title": "PeliProto",
        "entry": "/PeliProto/",
        "files": [
            "/static/peliScript.js",
            "/static/peliStyle.css",
            "/static/img/map.png",
        ],
    }
    # Convert the dictionary to JSON and explicitly mark it as an API response.
    return app.response_class(
        response=json.dumps(config),
        status=200,
        mimetype="application/json",
    )

@app.route("/newGame", methods=["POST"])
def setName():
    # Parse JSON without raising when the body or content type is invalid.
    data = request.get_json(silent=True)
    # Reject requests that do not contain a JSON object.
    if not isinstance(data, dict):
        return jsonify({"error": "A JSON object is required."}), 400

    # Require a non-empty, bounded player name before using it for a save.
    name = data.get("name")
    if (
        not isinstance(name, str)
        or not name.strip()
        or len(name.strip()) > 40
        or not secure_filename(name.strip())
    ):
        return jsonify({"error": "Name must contain 1 to 40 characters."}), 400


    # Reset player state for a new game and write the save file.
    try:
        player.createPlayer(name.strip(), [], "Helsinki", 100, 0)
        player.p.saveData()
    except (OSError, ValueError):
        app.logger.exception("Unable to save player data.")
        return jsonify({"error": "Unable to save player data."}), 500

    # Confirm the request only after the save operation completes.
    return jsonify({"status": "ok"})

@app.post("/saveGame")
def save_game():
    data = request.get_json(silent=True)
    if not isinstance(data, dict) or not isinstance(data.get("name"), str):
        return jsonify({"error": "Player name is required."}), 400

    name = data["name"].strip()
    try:
        # Load existing file first so we don't wipe HP/money if the server restarted
        if player._save_path(name).exists() and player.p.name != name:
            player.p.loadData(name)
        else:
            player.p.name = name

        if isinstance(data.get("currentRoom"), str):
            player.p.currentRoom = data["currentRoom"]
        if isinstance(data.get("outcomes"), dict):
            player.p.outcomes = data["outcomes"]
        if isinstance(data.get("batDropped"), bool):
            player.p.batDropped = data["batDropped"]
        if isinstance(data.get("items"), list):
            player.p.inventory = data["items"]

        player.p.saveData()
        return jsonify({"status": "ok"})
    except (OSError, ValueError):
        app.logger.exception("Unable to save game state.")
        return jsonify({"error": "Unable to save game state."}), 500

@app.get("/api/saves")
def list_saves():
    if not player.SAVE_DIR.exists():
        return jsonify([])
    # Return saved player names (without .pkl), sorted newest first
    saves = sorted(
        player.SAVE_DIR.glob("*.pkl"),
        key=lambda f: f.stat().st_mtime,
        reverse=True,
    )
    return jsonify([f.stem for f in saves])


@app.post("/loadGame")
def load_game():
    data = request.get_json(silent=True)
    if not isinstance(data, dict) or not isinstance(data.get("name"), str):
        return jsonify({"error": "Player name is required."}), 400

    name = data["name"].strip()
    try:
        save_path = player._save_path(name)
        if not save_path.exists():
            return jsonify({"error": "Save file not found."}), 404

        player.p.loadData(name)

        # Ensure currentRoom is always a string (in case an older save stored a Room object)
        current_room = getattr(player.p.currentRoom, "name", player.p.currentRoom)

        # Ensure items are always JSON-serializable dicts
        serializable_items = [
            item if isinstance(item, dict) else {"id": item.name, "name": item.name, "label": item.name, "qty": 1}
            for item in player.p.inventory
        ]

        return jsonify({
            "status": "ok",
            "player": {
                "name": player.p.name,
                "health": player.p.health,
                "money": player.p.money,
                "currentRoom": current_room,
                "outcomes": player.p.outcomes,
                "batDropped": player.p.batDropped,
                "items": serializable_items,
            },
        })
    except (OSError, ValueError):
        app.logger.exception("Unable to load save file.")
        return jsonify({"error": "Unable to load save file."}), 500

@app.post("/deleteSave")
def delete_save():
    data = request.get_json(silent=True)
    if not isinstance(data, dict) or not isinstance(data.get("name"), str):
        return jsonify({"error": "Player name is required."}), 400

    try:
        player.p.deleteData(data["name"].strip())
        return jsonify({"status": "ok"})
    except (OSError, ValueError):
        app.logger.exception("Unable to delete save file.")
        return jsonify({"error": "Unable to delete save file."}), 500

@app.get("/api/cities")
def city_connections():
    # Flask converts the sets to JSON arrays automatically.
    return jsonify({city: sorted(links) for city, links in cities.CONNECTIONS.items()})

# Start the Flask server when this file is run directly.
def main():
    # Print the address of the game before starting the server.
    print(f"Serving PeliProto at http://{HOST}:{PORT}/PeliProto/")
    # Bind to the configured host and port without Flask's development debugger.
    app.run(host=HOST, port=PORT, debug=False)


# Run main() only when this script is executed, not when it is imported.
if __name__ == "__main__":
    main()