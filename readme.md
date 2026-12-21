# NEXUS CHATBOT — Powered by AI

NEXUS CHATBOT is a futuristic AI-powered chatbot developed using HTML, CSS, JavaScript, Python, Flask, and the Groq API.

It provides an interactive chat experience with multiple conversations, conversation history, intelligent AI responses, and real-time backend status monitoring.

## Features

- **AI Chat:** Ask questions and receive AI-generated responses.
- **Multiple Conversations:** Create and switch between different chats.
- **Conversation History:** Access previous conversations.
- **Chat Management:** Rename and delete conversations.
- **Conversation Search:** Search through previous conversations.
- **Knowledge Domains:** Explore programming and computer science topics.
- **Follow-up Detection:** Understands contextual follow-up questions.
- **Intent Detection:** Identifies different types of user questions.
- **Live Server Monitoring:** Detects whether the Flask backend is online or offline.
- **Responsive Interface:** Supports desktop and mobile screens.
- **Rate Limiting:** Limits chat requests to help prevent excessive API usage.

## Technologies Used

| Technology | Purpose |
|---|---|
| HTML5 | Application structure |
| CSS3 | Interface design |
| JavaScript | Frontend functionality |
| Python | Backend programming |
| Flask | Backend framework |
| Groq API | AI response generation |
| DOMPurify | HTML sanitization |
| Marked.js | Markdown rendering |

## Project Structure

```text
NEXUS-AI/
│
├── app.py
├── chatbot.py
├── requirements.txt
├── .env.example
├── .gitignore
├── README.md
├── setup.bat
├── run.bat
│
├── static/
│   ├── script.js
│   └── style.css
│
└── templates/
    └── index.html
```

## Installation and Setup

Follow these steps to run NEXUS CHATBOT on your computer.

### Step 1: Clone the Repository

Open your terminal and execute:

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

Navigate to the project directory:

```bash
cd NEXUS-AI
```

### Step 2: Create a Virtual Environment

```bash
python -m venv venv
```

Activate the virtual environment on Windows:

```bash
venv\Scripts\activate
```

### Step 3: Install Dependencies

Install the required Python packages:

```bash
pip install -r requirements.txt
```

### Step 4: Configure Your Own Groq API Key

**You must provide your own Groq API key to run your local instance.**

1. Create a copy of the example environment file:

```bash
copy .env.example .env
```

2. Open the newly created `.env` file.

3. Replace the placeholder with your own Groq API key:

```env
GROQ_API_KEY=your_actual_groq_api_key
```

4. Save the file.

If you do not have a Groq API key, obtain one through the Groq developer platform.

**Security instructions:**
- Use your own API key.
- Never share your API key publicly.
- Never upload your `.env` file to GitHub.
- Do not place your API key inside HTML or JavaScript files.

The `.env` file is excluded from Git tracking through `.gitignore`.

### Step 5: Run the Application

Start the Flask backend:

```bash
python app.py
```

Open your browser and visit:

```text
http://127.0.0.1:5000
```

NEXUS CHATBOT should now be running locally.

## Backend Health Monitoring

NEXUS CHATBOT includes a Flask health-check endpoint:

```text
GET /health
```

The frontend automatically checks the endpoint every three seconds.

The status indicators represent:

- **ONLINE:** Flask backend is responding.
- **OFFLINE:** Flask backend is unavailable.
- **ENGINE ACTIVE:** Backend is running.
- **ENGINE INACTIVE:** Backend is unavailable.

Note: These indicators monitor backend availability, not the availability of the external Groq API.

## API Key and Security Information

NEXUS CHATBOT uses the Groq API through its Python backend.

The API key is loaded from the `.env` file and is not exposed to frontend JavaScript.

**When running locally:**
- You must configure your own Groq API key.
- Your API key is used by your local backend.
- API usage is associated with your Groq account.

**When using a properly deployed hosted version:**
- You do not need to provide your own API key.
- The hosted backend uses the API key configured by its owner.
- API usage is associated with the hosted backend owner's account.

Never commit private API keys or other credentials to GitHub.

## Configuration

The application supports the following environment variables:

| Variable | Purpose |
|---|---|
| `GROQ_API_KEY` | Your personal Groq API key |
| `GROQ_MODEL` | AI model used for response generation |
| `NEXUS_MODE` | Selects the backend operating mode |
| `NEXUS_BACKEND_URL` | Hosted backend URL when using client mode |

### Backend Operating Modes

| Mode | Description |
|---|---|
| `server` | Runs the AI engine locally through Flask. |
| `client` | Forwards chat requests to a separately hosted backend. |

The default operating mode is `server`.

For local installation, use server mode and configure your own Groq API key.

## Troubleshooting

**Problem: GROQ_API_KEY not found**

Solution:
- Make sure you created the `.env` file.
- Check that the API key is correctly entered.
- Ensure the `.env` file is in the project root directory.

**Problem: Module not found**

Solution:

```bash
pip install -r requirements.txt
```

**Problem: Unable to connect to the backend**

Solution:
- Check whether the Flask application is running.
- Verify that the local server is accessible.
- Check the terminal for backend errors.

## Future Improvements

- Improved AI response handling.
- Additional knowledge domains.
- Enhanced conversation management.
- More backend monitoring capabilities.
- Further performance and deployment improvements.

## Author

Developed as a personal AI application project.

---

**NEXUS CHATBOT — Powered by AI**

*Intelligent Conversations. Smarter Experiences.*