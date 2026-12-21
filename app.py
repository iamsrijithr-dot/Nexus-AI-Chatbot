import json
import logging
import os

from pathlib import Path
from dotenv import load_dotenv

from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

from flask import Flask, render_template, request, jsonify
from flask_limiter import Limiter
from flask_limiter.util import get_remote_address


# =====================================================
# 1. CONFIGURATION
# =====================================================

BASE_DIR = Path(__file__).resolve().parent

# Load environment variables before accessing them.
load_dotenv(BASE_DIR / ".env")

app = Flask(__name__)

app.config["MAX_CONTENT_LENGTH"] = 32 * 1024

MODE = os.getenv("NEXUS_MODE", "server").lower()

BACKEND_URL = os.getenv(
    "NEXUS_BACKEND_URL",
    "https://REPLACE-WITH-YOUR-BACKEND.onrender.com"
).rstrip("/")

MAX_MESSAGE_LENGTH = 500
MAX_HISTORY_MESSAGES = 12
MAX_HISTORY_LENGTH = 2000

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(levelname)s - %(message)s"
)


# =====================================================
# 2. RATE LIMITING
# =====================================================

limiter = Limiter(
    key_func=get_remote_address,
    app=app,
    default_limits=[],
    storage_uri=os.getenv(
        "RATELIMIT_STORAGE_URI",
        "memory://"
    )
)


# =====================================================
# 3. SERVER MODE: LOAD AI ENGINE
# =====================================================

get_response = None

if MODE == "server":

    from chatbot import get_response

elif MODE != "client":

    raise RuntimeError(
        "Invalid NEXUS_MODE. Use 'server' or 'client'."
    )


# =====================================================
# 4. HOME PAGE
# =====================================================

@app.route("/", methods=["GET"])
def home():

    return render_template("index.html")


# =====================================================
# 5. HEALTH CHECK
# =====================================================

@app.route("/health", methods=["GET"])
def health():

    return jsonify({
        "status": "online",
        "application": "NEXUS AI",
        "version": "8.0",
        "mode": MODE
    }), 200


# =====================================================
# 6. VALIDATE REQUEST
# =====================================================

def validate_request(data):

    if not isinstance(data, dict):
        raise ValueError("Invalid JSON request.")

    message = data.get("message")

    if not isinstance(message, str):
        raise ValueError("Message must be text.")

    message = message.strip()

    if not message:
        raise ValueError("Please enter a message.")

    if len(message) > MAX_MESSAGE_LENGTH:
        raise ValueError("Message exceeds the 500-character limit.")

    history = data.get("conversation_history", [])

    if not isinstance(history, list):
        raise ValueError("Conversation history must be a list.")

    prepared_history = []

    for item in history[-MAX_HISTORY_MESSAGES:]:

        if not isinstance(item, dict):
            continue

        role = item.get("role")
        content = item.get("content")

        if role not in ("user", "assistant"):
            continue

        if not isinstance(content, str):
            continue

        content = content.strip()

        if content:

            prepared_history.append({
                "role": role,
                "content": content[:MAX_HISTORY_LENGTH]
            })

    return message, prepared_history


# =====================================================
# 7. CLIENT MODE: FORWARD REQUEST TO HOSTED SERVER
# =====================================================

def forward_to_hosted_backend(data):

    if "REPLACE-WITH-YOUR-BACKEND" in BACKEND_URL:

        return jsonify({
            "success": False,
            "error": "NEXUS AI backend has not been configured yet."
        }), 503

    payload = json.dumps(data).encode("utf-8")

    backend_request = Request(
        f"{BACKEND_URL}/chat",
        data=payload,
        headers={
            "Content-Type": "application/json"
        },
        method="POST"
    )

    try:

        with urlopen(backend_request, timeout=45) as response:

            result = json.loads(
                response.read().decode("utf-8")
            )

            return jsonify(result), response.status

    except HTTPError as error:

        try:

            result = json.loads(
                error.read().decode("utf-8")
            )

        except Exception:

            result = {
                "success": False,
                "error": "Hosted backend returned an error."
            }

        return jsonify(result), error.code

    except (URLError, TimeoutError):

        app.logger.exception(
            "Hosted backend connection failed."
        )

        return jsonify({
            "success": False,
            "error": "Unable to connect to NEXUS AI server."
        }), 503

    except Exception:

        app.logger.exception(
            "Client forwarding failed."
        )

        return jsonify({
            "success": False,
            "error": "Unexpected communication error."
        }), 502


# =====================================================
# 8. CHAT API
# =====================================================

@app.route("/chat", methods=["POST"])
@limiter.limit("10 per minute")
def chat():

    if not request.is_json:

        return jsonify({
            "success": False,
            "error": "Request must contain JSON data."
        }), 415

    data = request.get_json(silent=True)

    try:

        user_message, conversation_history = validate_request(data)

    except ValueError as error:

        return jsonify({
            "success": False,
            "error": str(error)
        }), 400

    # CLIENT MODE

    if MODE == "client":

        return forward_to_hosted_backend({
            "message": user_message,
            "conversation_history": conversation_history
        })

    # SERVER MODE

    try:

        result = get_response(
            user_message,
            conversation_history
        )

        if not isinstance(result, dict):
            raise TypeError("Invalid chatbot response.")

        answer = result.get("answer")

        if not isinstance(answer, str) or not answer.strip():

            raise ValueError(
                "Chatbot returned an empty response."
            )

        if not result.get("success", False):

            return jsonify({
                "success": False,
                "error": answer
            }), 503

        return jsonify({
            "success": True,
            "answer": answer,
            "confidence": result.get("confidence"),
            "category": result.get("category"),
            "intent": result.get("intent"),
            "is_follow_up": result.get("is_follow_up", False)
        }), 200

    except Exception:

        app.logger.exception(
            "NEXUS AI chatbot processing failed."
        )

        return jsonify({
            "success": False,
            "error": "NEXUS AI encountered an internal error."
        }), 500


# =====================================================
# 9. ERROR HANDLING
# =====================================================

@app.errorhandler(404)
def page_not_found(error):

    return jsonify({
        "success": False,
        "error": "Requested resource was not found."
    }), 404


@app.errorhandler(405)
def method_not_allowed(error):

    return jsonify({
        "success": False,
        "error": "This request method is not allowed."
    }), 405


@app.errorhandler(413)
def request_too_large(error):

    return jsonify({
        "success": False,
        "error": "Request size exceeds the allowed limit."
    }), 413


@app.errorhandler(429)
def rate_limit_exceeded(error):

    return jsonify({
        "success": False,
        "error": "Too many requests. Please wait before trying again."
    }), 429


# =====================================================
# 10. START APPLICATION
# =====================================================

if __name__ == "__main__":

    app.run(
        host="127.0.0.1",
        port=5000,
        debug=False
    )
