from app import create_app

app = create_app()

if __name__ == "__main__":
    # debug=True is for development only. Never use it on a live server.
    app.run(debug=True, port=5000)