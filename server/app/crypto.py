import json

from cryptography.fernet import Fernet, InvalidToken
from flask import current_app


def init_crypto(app):
    key = app.config["DRAFT_KEY"]
    app.extensions["fernet"] = Fernet(key.encode() if isinstance(key, str) else key)


def encrypt_json(obj):
    f = current_app.extensions["fernet"]
    return f.encrypt(json.dumps(obj).encode()).decode()


def decrypt_json(token):
    f = current_app.extensions["fernet"]
    try:
        return json.loads(f.decrypt(token.encode()).decode())
    except (InvalidToken, ValueError):
        return None