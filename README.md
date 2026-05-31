# LeetCode Mentor

LeetCode Mentor is an AI-powered Chrome Extension that helps users solve LeetCode problems more efficiently without leaving the problem page. It integrates Google's Gemini AI with a Spring Boot backend to provide contextual hints, optimal solutions, and complexity analysis directly inside LeetCode.

## Features

* AI-generated hints for problem solving
* Optimal solution explanations
* Time and Space Complexity analysis
* One-click code copy
* Draggable and resizable chatbot UI
* Typewriter-style AI responses
* Gemini AI integration

## Tech Stack

### Frontend

* Chrome Extension (Manifest V3)
* HTML
* CSS
* JavaScript

### Backend

* Java 21
* Spring Boot
* Maven

### AI

* Google Gemini API

## How It Works

1. User opens a LeetCode problem.
2. The extension detects the current problem.
3. User selects Hint, Solution, or Complexity.
4. A request is sent to the Spring Boot backend.
5. The backend communicates with Gemini AI.
6. The response is displayed inside the extension.

## Installation

### Backend Setup

1. Clone the repository:

```bash
git clone <repository-url>
cd LeetCode-Mentor
```

2. Add your Gemini API key in:

```properties
src/main/resources/application.properties
```

```properties
gemini.api.key=YOUR_API_KEY
server.port=9092
```

3. Run the application:

```bash
mvn spring-boot:run
```

The backend will start on:

```text
http://localhost:9092
```

### Chrome Extension Setup

1. Open Chrome and navigate to:

```text
chrome://extensions
```

2. Enable Developer Mode.
3. Click **Load Unpacked**.
4. Select the extension folder.
5. Open any LeetCode problem and start using LeetCode Mentor.

## API Endpoints

| Endpoint             | Description                   |
| -------------------- | ----------------------------- |
| POST /get-hint       | Generates hints               |
| POST /get-solution   | Generates optimal solution    |
| POST /get-complexity | Generates complexity analysis |

## Project Structure

```text
LeetCode-Mentor/
│
├── manifest.json
├── background.js
├── content.js
├── chatbot.html
├── chatbot.css
│
├── src/main/java/
│   ├── MentorApplication.java
│   └── MentorController.java
│
├── src/main/resources/
│   └── application.properties
│
├── pom.xml
└── README.md
```

## Future Scope

* Multi-language solution generation (Java, Python, C++, JavaScript)
* Difficulty-based hint system
* AI code review and optimization suggestions
* Personalized learning analytics
* Company-specific interview preparation mode
* Topic-wise DSA learning roadmap
* Cloud deployment for public access
* User authentication and progress tracking
* Support for additional coding platforms

## Author

Ashu

B.Tech Computer Science and Engineering Student

