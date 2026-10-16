# 🍿 WatchWise AI — Fire TV

**Less Debate. More Movie Nights.**

WatchWise AI is a movie recommendation app built for Amazon Fire TV using React Native and the Vega development environment. It helps users spend less time deciding what to watch and more time enjoying movie nights.

## ✨ Features

- 🎬 **Personalized Recommendations** — Get recommendations based on your preferred mood, vibe, and available watching time.
- 👥 **Group Blend** — Find a movie suggestion that brings different group preferences together.
- ⚡ **Quick Decisions** — Reduce the time spent debating what to watch.
- 💡 **Recommendation Explanations** — See why a movie was suggested.
- 🔗 **Backend Integration** — Connects to a Spring Boot backend API to retrieve recommendations.
- 📺 **Fire TV Experience** — Designed for a TV-friendly viewing experience using Amazon's Vega platform.

## 🛠️ Tech Stack

**Frontend**
- React Native
- TypeScript
- Amazon Vega SDK

**Backend**
- Java
- Spring Boot
- REST API

## 🏗️ Architecture

The application frontend collects user preferences and sends requests to the backend recommendation API. The Spring Boot backend processes the selected mood and available time, then returns a recommendation with a match score and explanation.

```text
User Preferences
       ↓
Fire TV App (React Native)
       ↓
Spring Boot REST API
       ↓
Recommendation Engine
       ↓
Movie Recommendation
```

## 🚀 Getting Started

### Prerequisites

- Node.js and npm
- Java Development Kit (JDK)
- Amazon Vega SDK and CLI
- Vega Simulator

The project includes a Maven wrapper, so a separate Maven installation may not be necessary.

### 1. Clone the Repository

```bash
git clone https://github.com/Nandu1207/WatchWise-FireTV.git
cd WatchWise-FireTV
```

### 2. Run the Frontend

Install dependencies:

```bash
npm install
```

Build the Vega application:

```bash
npx react-native build-vega
```

Follow the Amazon Vega documentation to launch the built application in the simulator.

### 3. Run the Backend

Open a separate terminal from the repository root:

```bash
cd backend
./mvnw spring-boot:run
```

The backend runs on port `8080` by default. Ensure the simulator can reach the backend and configure the frontend API base URL in `src/watchWiseApi.ts` to use the correct reachable address.

**Note:** The backend must be running for backend-powered recommendations to work.

## 🎯 Project Goal

WatchWise AI aims to make choosing entertainment simpler and more enjoyable, especially when friends or family have different preferences.

## 🔮 Future Improvements

- Smarter recommendations using AI/ML.
- Integration with movie databases for richer information.
- Direct links to supported streaming platforms.
- Enhanced group preference matching.
- Improved recommendation personalization.

## 📝 Current Status

The project includes mood-based recommendations, group recommendation functionality, and backend API integration. The recommendation engine currently uses rule-based logic rather than a trained AI/ML model.

The **Watch Now** screen provides movie information; actual movie playback is not currently implemented.

---

**Built for the Amazon Developer Hackathon — Fire TV Track.** 🍿
