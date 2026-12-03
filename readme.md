# Haaparanta-dating-sim #

    arttu piiroinen css, creative director
    miska Lohikoski html, css
    eero Heinonen js, html, css, python
    petri Kettunen python, flask

## Render deployment

Create a Render **Web Service** from this repository, using the repository root.

- Build command: `pip install -r requirements.txt`
- Start command: `gunicorn server:app --bind 0.0.0.0:$PORT`

The app also reads `PORT` when started directly for local development. Player save
files default to `instance/saves`, outside the public game assets. Render's default
filesystem is ephemeral; attach a persistent disk and set `PLAYER_SAVE_DIR` to its
mount path if saves must survive restarts and deployments.

The backend currently keeps one player object in process memory, so it is suitable
only for a single-player/demo deployment until per-user sessions and storage are
implemented.

Flask serves browser assets from the repository's `static/` directory. Put CSS,
JavaScript, and images there; keep the game HTML pages in `PeliProto/`.
