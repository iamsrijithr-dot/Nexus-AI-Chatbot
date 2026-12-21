import os
import logging
import re

from pathlib import Path
from dotenv import load_dotenv
from groq import Groq


# =====================================================
# 1. CONFIGURATION
# =====================================================

BASE_DIR = Path(__file__).resolve().parent

load_dotenv(BASE_DIR / ".env")

API_KEY = os.getenv("GROQ_API_KEY")

MODEL_NAME = os.getenv(
    "GROQ_MODEL",
    "openai/gpt-oss-20b"
)

MAX_QUERY_LENGTH = 500
MAX_HISTORY_MESSAGES = 12
MAX_HISTORY_LENGTH = 2000

logger = logging.getLogger(__name__)


if not API_KEY:
    raise RuntimeError(
        "GROQ_API_KEY not found. Check your .env file."
    )


# =====================================================
# 2. NEXUS AI ENGINE
# =====================================================

class NexusChatbot:

    def __init__(self):

        self.client = Groq(
            api_key=API_KEY,
            timeout=30.0,
            max_retries=2
        )

        logger.info(
            "NEXUS AI initialized using model: %s",
            MODEL_NAME
        )


    # =================================================
    # 3. INTENT DETECTION
    # =================================================

    @staticmethod
    def _detect_intent(query):

        patterns = {
            "advantages": r"\b(advantages|benefits|pros)\b",
            "disadvantages": r"\b(disadvantages|limitations|drawbacks|cons)\b",
            "examples": r"\bexamples?\b",
            "comparison": r"\b(compare|difference|versus|vs)\b",
            "applications": r"\b(applications|use cases)\b",
            "features": r"\b(features|characteristics|properties)\b",
            "syntax": r"\b(syntax|code structure)\b",
            "learning": r"\b(learn|learning path)\b",
            "definition": r"\b(what is|define|definition of)\b",
            "explanation": r"\b(explain|how does|why does)\b"
        }

        for intent, pattern in patterns.items():

            if re.search(pattern, query, re.IGNORECASE):
                return intent

        return "general"


    # =================================================
    # 4. FOLLOW-UP DETECTION
    # =================================================

    @staticmethod
    def _detect_follow_up(query):

        patterns = [
            r"\b(it|its|they|them|their)\b",
            r"\b(these|those)\b",
            r"\bwhat about\b",
            r"\bhow about\b",
            r"\btell me more\b",
            r"\bexplain further\b",
            r"\bexplain more\b",
            r"\bgo deeper\b",
            r"\bmore details\b",
            r"\bcontinue\b",
            r"\bexpand on that\b",
            r"\bthe same\b"
        ]

        return any(
            re.search(pattern, query, re.IGNORECASE)
            for pattern in patterns
        )


    # =================================================
    # 5. VALIDATE CONVERSATION HISTORY
    # =================================================

    @staticmethod
    def _prepare_history(history):

        if not isinstance(history, list):
            return []

        prepared = []

        for message in history[-MAX_HISTORY_MESSAGES:]:

            if not isinstance(message, dict):
                continue

            role = message.get("role")
            content = message.get("content")

            if role not in ("user", "assistant"):
                continue

            if not isinstance(content, str):
                continue

            content = content.strip()

            if not content:
                continue

            content = content[:MAX_HISTORY_LENGTH]

            prepared.append({
                "role": role,
                "content": content
            })

        return prepared


    # =================================================
    # 6. SYSTEM INSTRUCTIONS
    # =================================================

    @staticmethod
    def _build_system_prompt():

        return """
You are NEXUS AI, an intelligent technology
and computer science assistant.

YOUR RESPONSIBILITIES:

1. Answer questions accurately.
2. Explain technical concepts in simple English.
3. Generate original answers.
4. Give practical examples when useful.
5. Explain programming concepts and code.
6. Compare technologies when requested.
7. Help users understand difficult concepts.
8. Admit when you are uncertain.

CONVERSATION INTELLIGENCE:

1. Understand previous messages.
2. Resolve references such as it, its, they and those.
3. Understand follow-up questions.
4. Recognize when the user changes topics.
5. Never confuse an old topic with a new topic.
6. Ask for clarification when necessary.
7. Avoid unnecessarily repeating previous answers.

RESPONSE STYLE:

- Use simple English.
- Use headings when helpful.
- Explain difficult concepts with examples.
- Avoid unnecessary technical jargon.
- Keep simple answers concise.
- Give detailed explanations when requested.

IMPORTANT:

You are not restricted to a predefined FAQ database.
Use your general knowledge to answer questions.

Never pretend to know something you do not know.
"""


    # =================================================
    # 7. GENERATE AI RESPONSE
    # =================================================

    def get_response(
        self,
        user_query,
        conversation_history=None
    ):

        if not isinstance(user_query, str):

            return self._fallback(
                "Please enter a valid text question."
            )

        user_query = user_query.strip()

        if not user_query:

            return self._fallback(
                "Please enter a question."
            )

        if len(user_query) > MAX_QUERY_LENGTH:

            return self._fallback(
                "Your question exceeds the 500-character limit."
            )

        try:

            history = self._prepare_history(
                conversation_history
            )

            intent = self._detect_intent(user_query)

            is_follow_up = (
                bool(history)
                and self._detect_follow_up(user_query)
            )

            messages = [
                {
                    "role": "system",
                    "content": self._build_system_prompt()
                }
            ]

            messages.extend(history)

            messages.append({
                "role": "user",
                "content": user_query
            })

            response = self.client.chat.completions.create(

                model=MODEL_NAME,

                messages=messages,

                max_completion_tokens=1024,

                temperature=0.6

            )

            if not response.choices:

                return self._fallback(
                    "The AI did not return an answer. Please try again."
                )

            answer = response.choices[0].message.content

            if not isinstance(answer, str) or not answer.strip():

                return self._fallback(
                    "The AI returned an empty response. Please try again."
                )

            answer = answer.strip()

            logger.info(
                "NEXUS AI generated a response successfully."
            )

            return {
                "success": True,
                "answer": answer,
                "confidence": None,
                "category": "General",
                "matched_question": None,
                "intent": intent,
                "is_follow_up": is_follow_up
            }

        except Exception:

            logger.exception(
                "NEXUS AI response generation failed."
            )

            return self._fallback(
                "NEXUS AI is temporarily unable to generate "
                "a response. Please try again later."
            )


    # =================================================
    # 8. FALLBACK RESPONSE
    # =================================================

    @staticmethod
    def _fallback(message):

        return {
            "success": False,
            "answer": message,
            "confidence": None,
            "category": "System",
            "matched_question": None,
            "intent": "unknown",
            "is_follow_up": False
        }


# =====================================================
# 9. INITIALIZE NEXUS AI
# =====================================================

chatbot = NexusChatbot()


# =====================================================
# 10. PUBLIC FUNCTION
# =====================================================

def get_response(
    user_query,
    conversation_history=None
):

    return chatbot.get_response(
        user_query,
        conversation_history
    )
