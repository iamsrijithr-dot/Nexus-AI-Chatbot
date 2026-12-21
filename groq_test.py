import os
from dotenv import load_dotenv
from groq import Groq

# Load API key
load_dotenv()

api_key = os.getenv("GROQ_API_KEY")

if not api_key:
    raise ValueError("Groq API key not found in .env")

# Connect to Groq
client = Groq(api_key=api_key)

# Send question to AI
response = client.chat.completions.create(
    model="openai/gpt-oss-20b",
    messages=[
        {
            "role": "system",
            "content": "You are NEXUS AI, a helpful technology assistant. Explain concepts in simple English."
        },
        {
            "role": "user",
            "content": "Explain artificial intelligence with a real-world example."
        }
    ]
)

# Display AI response
print("\n========== NEXUS AI ==========\n")
print(response.choices[0].message.content)
print("\n==============================\n")