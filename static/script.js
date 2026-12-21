// =====================================================
// NEXUS AI — MULTI-CHAT SYSTEM
// =====================================================


// =====================================================
// 1. SELECT HTML ELEMENTS
// =====================================================

const userInput = document.getElementById("userInput");
const sendButton = document.getElementById("sendButton");
const chatMessages = document.getElementById("chatMessages");

const connectionStatus = document.getElementById("connectionStatus");
const engineStatus = document.getElementById("engineStatus");

const menuButton = document.getElementById("menuButton");
const sidebarClose = document.getElementById("sidebarClose");
const sidebarOverlay = document.getElementById("sidebarOverlay");

const newChatButton = document.getElementById("newChatButton");
const chatHistoryList = document.getElementById("chatHistoryList");

// Knowledge Domain Elements
const knowledgeCards = document.querySelectorAll(
    ".knowledge-card[data-topic]"
);

const knowledgeDetails = document.getElementById("knowledgeDetails");
const knowledgeContent = document.getElementById("knowledgeContent");
const closeKnowledge = document.getElementById("closeKnowledge");


// =====================================================
// 2. CONFIGURATION
// =====================================================

const API_BASE_URL = "";
const CHAT_ENDPOINT = `${API_BASE_URL}/chat`;

const MAX_HISTORY_MESSAGES = 12;
const MAX_MESSAGE_LENGTH = 500;

const CHAT_STORAGE_KEY = "nexus_ai_conversations_v1";

let conversationHistory = [];
let isProcessing = false;

let conversations = loadConversations();
let activeConversationId = null;
let showingSavedChats = false;


// =====================================================
// 3. KNOWLEDGE DOMAIN DATABASE
// =====================================================

const knowledgeData = {

    python: {
        title: "PYTHON",

        definition:
            "Python is a high-level, general-purpose programming language known for its simple and readable syntax. It is widely used in software development, automation, data science, and artificial intelligence.",

        concepts: [
            "Variables and Data Types",
            "Operators and Expressions",
            "Conditional Statements",
            "Loops (for and while)",
            "Functions and Modules",
            "Object-Oriented Programming",
            "Exception Handling",
            "File Handling"
        ],

        applications: [
            "Web Development",
            "Artificial Intelligence",
            "Machine Learning",
            "Data Science",
            "Task Automation",
            "Software Development"
        ],

        example: 'print("Hello, World!")'
    },


    java: {
        title: "JAVA",

        definition:
            "Java is a high-level, class-based, object-oriented programming language. Java code is compiled into bytecode, which runs on the Java Virtual Machine (JVM).",

        concepts: [
            "Classes and Objects",
            "Inheritance",
            "Polymorphism",
            "Encapsulation",
            "Abstraction",
            "Interfaces",
            "Exception Handling",
            "Collections Framework",
            "Java Virtual Machine (JVM)"
        ],

        applications: [
            "Enterprise Applications",
            "Backend Development",
            "Android Applications",
            "Banking Software",
            "Desktop Applications",
            "Large-Scale Software Systems"
        ],

        example: 'System.out.println("Hello, World!");'
    },


    ai: {
        title: "ARTIFICIAL INTELLIGENCE",

        definition:
            "Artificial Intelligence (AI) is a field of computer science focused on creating machines and software that can perform tasks normally associated with human intelligence, such as reasoning, learning, and understanding language.",

        concepts: [
            "Problem Solving",
            "Knowledge Representation",
            "Reasoning",
            "Search Algorithms",
            "Natural Language Processing",
            "Computer Vision",
            "Expert Systems",
            "Generative AI"
        ],

        applications: [
            "Virtual Assistants",
            "Recommendation Systems",
            "Autonomous Vehicles",
            "Medical Image Analysis",
            "Language Translation",
            "Robotics"
        ],

        example:
            "An AI assistant understands a user's question and generates a relevant response."
    },


    ml: {
        title: "MACHINE LEARNING",

        definition:
            "Machine Learning (ML) is a branch of Artificial Intelligence that enables computers to learn patterns from data and make predictions or decisions without being explicitly programmed for every situation.",

        concepts: [
            "Supervised Learning",
            "Unsupervised Learning",
            "Reinforcement Learning",
            "Training and Testing Data",
            "Features and Labels",
            "Model Evaluation",
            "Overfitting and Underfitting",
            "Neural Networks"
        ],

        applications: [
            "Email Spam Detection",
            "Fraud Detection",
            "Product Recommendations",
            "Weather Forecasting",
            "Image Recognition",
            "Predictive Analytics"
        ],

        example:
            "A machine learning model studies previous house sales and predicts the price of a new house."
    },


    networks: {
        title: "COMPUTER NETWORKS",

        definition:
            "A computer network is a group of interconnected devices that communicate and exchange information using communication protocols.",

        concepts: [
            "OSI Model",
            "TCP/IP Model",
            "IP Addresses",
            "MAC Addresses",
            "Routers and Switches",
            "DNS",
            "HTTP and HTTPS",
            "TCP and UDP",
            "LAN and WAN"
        ],

        applications: [
            "Internet Communication",
            "Cloud Computing",
            "Video Conferencing",
            "File Sharing",
            "Online Gaming",
            "Network Infrastructure"
        ],

        example:
            "When you open a website, your browser sends an HTTP or HTTPS request to a web server through a network."
    },


    databases: {
        title: "DATABASES",

        definition:
            "A database is an organized collection of data that allows information to be stored, retrieved, updated, and managed efficiently.",

        concepts: [
            "Tables, Rows, and Columns",
            "Primary Keys",
            "Foreign Keys",
            "SQL Queries",
            "Joins",
            "Normalization",
            "Indexes",
            "Transactions",
            "ACID Properties",
            "NoSQL Databases"
        ],

        applications: [
            "Banking Systems",
            "E-Commerce Websites",
            "Student Management Systems",
            "Hospital Management",
            "Inventory Management",
            "Business Applications"
        ],

        example: "SELECT name FROM students;"
    },


    os: {
        title: "OPERATING SYSTEMS",

        definition:
            "An Operating System (OS) is system software that manages computer hardware and software resources and provides services for application programs.",

        concepts: [
            "Process Management",
            "Thread Management",
            "Memory Management",
            "File Systems",
            "CPU Scheduling",
            "Deadlocks",
            "Device Management",
            "System Calls",
            "Access Control"
        ],

        applications: [
            "Desktop Computers",
            "Mobile Phones",
            "Servers",
            "Embedded Systems",
            "Cloud Infrastructure",
            "Computer Resource Management"
        ],

        example:
            "When you open multiple applications, the operating system manages CPU time and memory so they can run."
    },


    cybersecurity: {
        title: "CYBERSECURITY",

        definition:
            "Cybersecurity is the practice of protecting computers, networks, applications, and data from unauthorized access, attacks, damage, and theft.",

        concepts: [
            "CIA Triad",
            "Authentication",
            "Authorization",
            "Encryption",
            "Hashing",
            "Network Security",
            "Secure Coding",
            "Threat Detection",
            "Risk Management"
        ],

        applications: [
            "Online Banking Security",
            "Data Protection",
            "Network Defense",
            "Secure Communication",
            "Identity Protection",
            "Incident Response"
        ],

        example:
            "Multi-factor authentication adds another verification step to help protect an account from unauthorized access."
    }

};


// =====================================================
// 4. SMART CHAT SCROLLING
// =====================================================

function scrollToMessage(element) {

    if (!element || !chatMessages) return;

    requestAnimationFrame(() => {

        const chatRect = chatMessages.getBoundingClientRect();
        const messageRect = element.getBoundingClientRect();

        const targetPosition =
            chatMessages.scrollTop +
            (messageRect.top - chatRect.top) - 12;

        chatMessages.scrollTo({
            top: Math.max(0, targetPosition),
            behavior: "smooth"
        });

    });

}


// =====================================================
// 5. DISPLAY USER MESSAGE
// =====================================================

function displayMessage(message, sender) {

    const messageElement = document.createElement("div");

    messageElement.classList.add(`${sender}-message`);

    messageElement.textContent = message;

    chatMessages.appendChild(messageElement);

    scrollToMessage(messageElement);

    return messageElement;

}


// =====================================================
// 6. DISPLAY AI RESPONSE
// =====================================================

// =====================================================
// WELCOME MESSAGE
// =====================================================

function showWelcomeMessage() {

    const welcome = document.createElement("div");

    welcome.classList.add("bot-message");

    welcome.innerHTML = `
        <div class="message-label">NEXUS AI</div>

        <div class="ai-answer">
            <p>NEXUS AI INITIALIZED.</p>

            <p>
                How can I help you today?
                Ask me anything about technology,
                programming, or computer science.
            </p>
        </div>
    `;

    chatMessages.appendChild(welcome);
}

function displayAIResponse(data) {

    const responseContainer = document.createElement("div");

    responseContainer.classList.add("bot-message");

    const label = document.createElement("div");

    label.classList.add("message-label");
    label.textContent = "NEXUS AI";

    const answer = document.createElement("div");

    answer.classList.add("ai-answer");

    if (
        typeof marked !== "undefined" &&
        typeof DOMPurify !== "undefined"
    ) {

        answer.innerHTML = DOMPurify.sanitize(
            marked.parse(data.answer)
        );

    } else {

        answer.textContent = data.answer;

    }

    responseContainer.appendChild(label);
    responseContainer.appendChild(answer);


    if (data.category && data.category !== "Unknown") {

        const category = document.createElement("small");

        category.textContent = `CATEGORY: ${data.category}`;

        responseContainer.appendChild(category);

    }


    if (data.intent && data.intent !== "general") {

        const intent = document.createElement("small");

        intent.textContent =
            `INTENT: ${data.intent.toUpperCase()}`;

        responseContainer.appendChild(intent);

    }


    if (data.is_follow_up === true) {

        const followUp = document.createElement("small");

        followUp.textContent = "CONTEXT: FOLLOW-UP DETECTED";

        responseContainer.appendChild(followUp);

    }


    chatMessages.appendChild(responseContainer);

    scrollToMessage(responseContainer);

    return responseContainer;

}

// =====================================================
// LIVE SERVER STATUS MONITOR
// =====================================================

let statusCheckInProgress = false;


// Update both status indicators

function updateServerStatus(isOnline) {

    const statusElements = [
        {
            element: connectionStatus,
            onlineText: "ONLINE",
            offlineText: "OFFLINE"
        },
        {
            element: engineStatus,
            onlineText: "ENGINE ACTIVE",
            offlineText: "ENGINE INACTIVE"
        }
    ];

    statusElements.forEach(status => {

        if (!status.element) return;

        status.element.classList.toggle(
            "offline",
            !isOnline
        );

        const text = status.element.querySelector(".status-text");

        if (text) {
            text.textContent = isOnline
                ? status.onlineText
                : status.offlineText;
        }

    });

}


// Check whether Flask is responding

async function checkServerStatus() {

    if (statusCheckInProgress) return;

    statusCheckInProgress = true;

    try {

        const response = await fetch("/health", {
            method: "GET",
            cache: "no-store"
        });

        updateServerStatus(response.ok);

    } catch (error) {

        updateServerStatus(false);

    } finally {

        statusCheckInProgress = false;

    }

}


// Start automatic monitoring

function startServerStatusMonitor() {

    // Check immediately
    checkServerStatus();

    // Check every 3 seconds
    setInterval(checkServerStatus, 3000);

}

// =====================================================
// 7. COMMUNICATE WITH FLASK BACKEND
// =====================================================

async function getAIResponse(message) {

    const response = await fetch(CHAT_ENDPOINT, {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({

            message: message,

            conversation_history: conversationHistory

        })

    });


    let data;

    try {

        data = await response.json();

    } catch {

        throw new Error(
            "The server returned an invalid response."
        );

    }


    if (!response.ok || !data.success) {

        throw new Error(
            data.error || "Unable to process your request."
        );

    }

    return data;

}


// =====================================================
// 8. UPDATE CONVERSATION HISTORY
// =====================================================

function updateConversationHistory(
    userMessage,
    aiResponse,
    responseData = {}
) {

    conversationHistory.push(

        {
            role: "user",
            content: userMessage
        },

        {
            role: "assistant",
            content: aiResponse,
            category: responseData.category || "General",
            intent: responseData.intent || "general",
            is_follow_up: responseData.is_follow_up === true
        }

    );


    if (conversationHistory.length > MAX_HISTORY_MESSAGES) {

        conversationHistory = conversationHistory.slice(
            -MAX_HISTORY_MESSAGES
        );

    }


    const conversation = getActiveConversation();

    if (!conversation) return;

    conversation.messages = [...conversationHistory];

    if (conversation.title === "New Chat") {

        conversation.title = createChatTitle(userMessage);

    }

    conversation.updatedAt = Date.now();

    saveConversations();

    renderChatHistory();

}


// =====================================================
// 9. SEND MESSAGE
// =====================================================

async function sendMessage() {

    const message = userInput.value.trim();


    if (!message || isProcessing) {
        return;
    }


    if (message.length > MAX_MESSAGE_LENGTH) {

        displayMessage(
            "SYSTEM: Maximum message length is 500 characters.",
            "bot"
        );

        return;

    }


    isProcessing = true;

    sendButton.disabled = true;
    sendButton.textContent = "WAIT...";

    displayMessage("> " + message, "user");

    userInput.value = "";


    const loadingMessage = displayMessage(
        "NEXUS AI IS ANALYZING YOUR QUESTION...",
        "bot"
    );


    try {

        const data = await getAIResponse(message);

        loadingMessage.remove();

        displayAIResponse(data);

        updateConversationHistory(
            message,
            data.answer,
            data
        );


    } catch (error) {

        loadingMessage.textContent =
            "SYSTEM ERROR: " + error.message;

        console.error("NEXUS AI Error:", error);


    } finally {

        isProcessing = false;

        sendButton.disabled = false;
        sendButton.textContent = "SEND ➤";

        userInput.focus();

    }

}


// =====================================================
// 10. MULTI-CHAT STORAGE
// =====================================================

function loadConversations() {

    try {

        const saved = JSON.parse(
            localStorage.getItem(CHAT_STORAGE_KEY)
        );

        return Array.isArray(saved) ? saved : [];

    } catch (error) {

        console.warn(
            "Could not load saved conversations:",
            error
        );

        return [];

    }

}


function saveConversations() {

    try {

        localStorage.setItem(
            CHAT_STORAGE_KEY,
            JSON.stringify(conversations)
        );

    } catch (error) {

        console.error(
            "Could not save conversations:",
            error
        );

    }

}


// =====================================================
// 11. GENERATE CHAT TITLE
// =====================================================

function createChatTitle(message) {

    const clean = message.replace(/\s+/g, " ").trim();

    return clean.length > 28
        ? `${clean.slice(0, 28)}…`
        : (clean || "New Chat");

}


// =====================================================
// 12. GET ACTIVE CONVERSATION
// =====================================================

function getActiveConversation() {

    return conversations.find(
        chat => chat.id === activeConversationId
    ) || null;

}


// =====================================================
// 13. DISPLAY CHAT HISTORY
// =====================================================


function renderChatHistory() {

    const chatHistoryList = document.getElementById("chatHistoryList");
    const chatSearch = document.getElementById("chatSearch");

    if (!chatHistoryList) return;

    // Get search text
    const searchTerm = chatSearch
        ? chatSearch.value.trim().toLowerCase()
        : "";

    // Filter conversations
    const filteredConversations = conversations.filter(conversation => {

    // Show only saved conversations when Saved Chats is active
    if (showingSavedChats && !conversation.isSaved) {
        return false;
    }

    const title = (conversation.title || "").toLowerCase();

    const messageContent = (conversation.messages || [])
        .map(message => message.content || "")
        .join(" ")
        .toLowerCase();

    return title.includes(searchTerm) ||
           messageContent.includes(searchTerm);
});

    // Clear previous history
    chatHistoryList.innerHTML = "";

    // Show empty message
    if (filteredConversations.length === 0) {

        chatHistoryList.innerHTML = `
            <div class="history-empty">
                ${
                    searchTerm
                        ? "No matching conversations found."
                        : "No conversations yet."
                }
            </div>
        `;

        return;
    }

    // Display conversations
    filteredConversations.forEach(conversation => {

        const historyItem = document.createElement("div");

        historyItem.className = "history-item";

        if (conversation.id === activeConversationId) {
            historyItem.classList.add("active");
        }

        // Chat title button
        const chatButton = document.createElement("button");

        chatButton.type = "button";
        chatButton.className = "history-chat-button";
        chatButton.textContent = conversation.title || "New Chat";
        chatButton.title = conversation.title || "New Chat";

        chatButton.addEventListener("click", () => {
            switchConversation(conversation.id);
        });

        // Action buttons container
        const actions = document.createElement("div");

        actions.className = "history-actions";

        // Rename button
        const renameButton = document.createElement("button");

        renameButton.type = "button";
        renameButton.className = "history-action-button";
        renameButton.textContent = "✎";
        renameButton.title = "Rename conversation";

        renameButton.addEventListener("click", () => {
            renameConversation(conversation.id);
        });

        // Delete button
        const deleteButton = document.createElement("button");

        deleteButton.type = "button";
        deleteButton.className = "history-action-button delete";
        deleteButton.textContent = "×";
        deleteButton.title = "Delete conversation";

        deleteButton.addEventListener("click", () => {
            deleteConversation(conversation.id);
        });

        // Assemble history item
        actions.appendChild(renameButton);
        actions.appendChild(deleteButton);

        historyItem.appendChild(chatButton);
        historyItem.appendChild(actions);

        chatHistoryList.appendChild(historyItem);
    });
}

// =====================================================
// 14. CREATE NEW CONVERSATION
// =====================================================

function createNewConversation() {

    if (isProcessing) return;

    const chat = {

        id: (
            window.crypto && crypto.randomUUID
        )
            ? crypto.randomUUID()
            : `${Date.now()}-${Math.random().toString(16).slice(2)}`,

        title: "New Chat",

        messages: [],

        updatedAt: Date.now()

    };

    conversations.push(chat);

    activeConversationId = chat.id;

    conversationHistory = [];

    chatMessages.replaceChildren();

    // Display welcome message
    showWelcomeMessage();

    saveConversations();

    renderChatHistory();

    userInput.focus();

    closeSidebar();

}

// =====================================================
// 15. SWITCH CONVERSATION
// =====================================================

function switchConversation(chatId) {

    if (isProcessing) return;

    const chat = conversations.find(
        item => item.id === chatId
    );

    if (!chat) return;

    activeConversationId = chatId;

    conversationHistory = [...chat.messages];

    chatMessages.replaceChildren();

    // Show welcome message if conversation is empty
    if (conversationHistory.length === 0) {
        showWelcomeMessage();
    }

    conversationHistory.forEach(message => {

        if (message.role === "user") {

            displayMessage(
                "> " + message.content,
                "user"
            );

        } else if (message.role === "assistant") {

            displayAIResponse({

                answer: message.content,

                category: message.category,

                intent: message.intent,

                is_follow_up: message.is_follow_up

            });

        }

    });

    renderChatHistory();

    closeSidebar();

}

// =====================================================
// 16. RENAME CONVERSATION
// =====================================================

function renameConversation(chatId) {

    const chat = conversations.find(
        item => item.id === chatId
    );

    if (!chat) return;


    const newTitle = window.prompt(
        "Enter a name for this conversation:",
        chat.title
    );

    if (newTitle === null) return;


    const title = newTitle.trim().slice(0, 60);

    if (!title) return;


    chat.title = title;

    chat.updatedAt = Date.now();

    saveConversations();

    renderChatHistory();

}


// =====================================================
// 17. DELETE CONVERSATION
// =====================================================

function deleteConversation(chatId) {

    const chat = conversations.find(
        item => item.id === chatId
    );

    if (!chat) return;


    if (!window.confirm(
        `Delete "${chat.title}"? This cannot be undone.`
    )) {
        return;
    }


    conversations = conversations.filter(
        item => item.id !== chatId
    );


    if (activeConversationId === chatId) {

        activeConversationId = null;

        conversationHistory = [];

        chatMessages.replaceChildren();


        if (conversations.length > 0) {

            const mostRecent = [...conversations].sort(
                (a, b) => b.updatedAt - a.updatedAt
            )[0];

            switchConversation(mostRecent.id);

        }

    }


    saveConversations();

    renderChatHistory();

}


// =====================================================
// 18. INITIALIZE CHAT MANAGER
// =====================================================

function initializeChatManager() {

    if (newChatButton) {

        newChatButton.addEventListener(
            "click",
            createNewConversation
        );

    }


    if (conversations.length > 0) {

        const mostRecent = [...conversations].sort(
            (a, b) => b.updatedAt - a.updatedAt
        )[0];

        switchConversation(mostRecent.id);

    } else {

        createNewConversation();

    }


    renderChatHistory();

    const chatSearch = document.getElementById("chatSearch");

if (chatSearch) {
    chatSearch.addEventListener("input", renderChatHistory);
}


const savedChatsButton = document.getElementById("savedChatsButton");

if (savedChatsButton) {
    savedChatsButton.addEventListener("click", () => {

        showingSavedChats = !showingSavedChats;

        savedChatsButton.classList.toggle(
            "active",
            showingSavedChats
        );

        savedChatsButton.querySelector("span:last-child").textContent =
            showingSavedChats ? "All Chats" : "Saved Chats";

        renderChatHistory();
    });
}
}


// =====================================================
// 19. KNOWLEDGE DOMAIN DISPLAY
// =====================================================

function createKnowledgeSection(title, items) {

    const section = document.createElement("div");

    section.classList.add("knowledge-info-section");


    const heading = document.createElement("h3");

    heading.textContent = title;

    section.appendChild(heading);


    const list = document.createElement("ul");


    items.forEach(item => {

        const listItem = document.createElement("li");

        listItem.textContent = item;

        list.appendChild(listItem);

    });


    section.appendChild(list);

    return section;

}


// =====================================================
// 20. OPEN KNOWLEDGE DOMAIN
// =====================================================

function openKnowledgeDomain(topicKey, selectedCard) {

    const topic = knowledgeData[topicKey];


    if (!topic || !knowledgeDetails || !knowledgeContent) {
        return;
    }


    knowledgeContent.replaceChildren();


    const title = document.createElement("h2");

    title.textContent = topic.title;

    knowledgeContent.appendChild(title);


    const definitionHeading = document.createElement("h3");

    definitionHeading.textContent = "OVERVIEW";

    knowledgeContent.appendChild(definitionHeading);


    const definition = document.createElement("p");

    definition.textContent = topic.definition;

    knowledgeContent.appendChild(definition);


    knowledgeContent.appendChild(
        createKnowledgeSection(
            "IMPORTANT CONCEPTS",
            topic.concepts
        )
    );


    knowledgeContent.appendChild(
        createKnowledgeSection(
            "REAL-WORLD APPLICATIONS",
            topic.applications
        )
    );


    const exampleSection = document.createElement("div");

    exampleSection.classList.add("knowledge-info-section");


    const exampleHeading = document.createElement("h3");

    exampleHeading.textContent = "PRACTICAL EXAMPLE";


    const example = document.createElement("pre");

    const code = document.createElement("code");

    code.textContent = topic.example;


    example.appendChild(code);

    exampleSection.appendChild(exampleHeading);

    exampleSection.appendChild(example);


    knowledgeContent.appendChild(exampleSection);


    knowledgeDetails.hidden = false;


    knowledgeCards.forEach(card => {

        const isSelected = card === selectedCard;

        card.classList.toggle("active", isSelected);

        card.setAttribute(
            "aria-pressed",
            String(isSelected)
        );

    });


    knowledgeDetails.scrollIntoView({

        behavior: "smooth",

        block: "start"

    });

}


// =====================================================
// 21. KNOWLEDGE DOMAIN EVENT LISTENERS
// =====================================================

knowledgeCards.forEach(card => {

    card.addEventListener("click", () => {

        const topicKey = card.dataset.topic;

        openKnowledgeDomain(topicKey, card);

    });

});


// =====================================================
// 22. CLOSE KNOWLEDGE DETAILS
// =====================================================

if (closeKnowledge) {

    closeKnowledge.addEventListener("click", () => {

        knowledgeDetails.hidden = true;


        knowledgeCards.forEach(card => {

            card.classList.remove("active");

            card.setAttribute(
                "aria-pressed",
                "false"
            );

        });

    });

}
// =====================================================
// 23. MOBILE SIDEBAR CONTROLS
// =====================================================

function openSidebar() {

    document.body.classList.add("sidebar-open");

    if (menuButton) {

        menuButton.setAttribute(
            "aria-expanded",
            "true"
        );

    }

}


function closeSidebar() {

    document.body.classList.remove("sidebar-open");

    if (menuButton) {

        menuButton.setAttribute(
            "aria-expanded",
            "false"
        );

    }

}


if (menuButton) {

    menuButton.addEventListener(
        "click",
        openSidebar
    );

}


if (sidebarClose) {

    sidebarClose.addEventListener(
        "click",
        closeSidebar
    );

}


if (sidebarOverlay) {

    sidebarOverlay.addEventListener(
        "click",
        closeSidebar
    );

}


document.querySelectorAll(".nav-link").forEach(link => {

    link.addEventListener("click", closeSidebar);

});


document.addEventListener("keydown", event => {

    if (event.key === "Escape") {

        closeSidebar();

    }

});


// =====================================================
// 24. INITIALIZATION
// =====================================================

function initializeNexusAI() {

    if (!userInput || !sendButton || !chatMessages) {

        console.error(
            "NEXUS AI: Required HTML elements are missing."
        );

        return;

    }

    // START LIVE SERVER STATUS MONITOR
    startServerStatusMonitor();

    // INITIALIZE MULTIPLE CONVERSATIONS
    initializeChatManager();

    sendButton.addEventListener(
        "click",
        sendMessage
    );

    userInput.addEventListener("keydown", event => {

        if (event.key === "Enter" && !event.shiftKey) {

            event.preventDefault();

            sendMessage();

        }

    });

    console.log(
        "NEXUS AI Multi-Chat initialized successfully."
    );

}

initializeNexusAI();