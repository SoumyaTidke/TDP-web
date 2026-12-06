import os

from app import create_app

app = create_app()

if __name__ == "__main__":
    # Debug mode lets anyone who reaches the error page run code. Keep it off on a live server.
    debug = os.environ.get("FLASK_DEBUG", "false").lower() == "true"
    app.run(debug=debug, port=5000)