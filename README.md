# 🍿 WatchWise AI — Fire TV

**Less Debate. More Movie Nights.**

WatchWise AI is a movie recommendation app built for Amazon Fire TV using React Native and Amazon's Vega development environment. It helps users spend less time deciding what to watch and more time enjoying movie nights.

## ✨ Features

- 🎬 **Personalized Recommendations** — Get recommendations based on mood, vibe, and available watching time.
- 👥 **Group Blend** — Find a movie suggestion that balances different group preferences.
- ⚡ **Quick Decisions** — Spend less time debating what to watch.
- 💡 **Recommendation Explanations** — See why a movie was suggested.
- 🔗 **Backend Integration** — Uses a Spring Boot REST API for recommendations.
- 📺 **TV-Friendly Experience** — Built for the Fire TV experience using Amazon Vega.

## 🛠️ Tech Stack

**Frontend**
- React Native
- TypeScript
- Amazon Vega SDK

**Backend**
- Java
- Spring Boot
- REST API
- Maven Wrapper

## 🏗️ Architecture

The frontend collects user preferences and sends them to the backend. The backend processes the selected mood and available time, then returns a movie recommendation with a match score and explanation.

```text
User Preferences
       ↓
Fire TV App (React Native)
       ↓
Spring Boot REST API
       ↓
Rule-Based Recommendation Engine
       ↓
Movie Recommendation
```

## 🚀 Getting Started

### Prerequisites

- Node.js and npm
- Java Development Kit (JDK) compatible with the project
- Amazon Vega SDK and CLI
- Vega Simulator

The repository includes a Maven Wrapper, so a separate Maven installation may not be necessary.

### 1. Clone the Repository

```bash
git clone https://github.com/Nandu1207/WatchWise-FireTV.git
cd WatchWise-FireTV
```

### 2. Install Frontend Dependencies

From the repository root, run:

```bash
npm install
```

### 3. Build the Vega Application

Run:

```bash
npx react-native build-vega
```

Follow the Amazon Vega documentation to launch the built application in the Vega Simulator.

### 4. Run the Backend

Open a separate terminal at the repository root and run:

```bash
cd backend
./mvnw spring-boot:run
```

The backend listens on port `8080` by default. Keep it running while testing backend-powered recommendations.

### 5. Configure Backend Connectivity

In `src/watchWiseApi.ts`, set the API base URL to an address the simulator can reach. The correct address depends on your development environment and network. Make sure your computer's firewall and network settings allow the simulator to reach the backend.

## 🎯 Project Goal

WatchWise AI aims to make choosing entertainment simpler and more enjoyable, especially when friends or family have different preferences.

## 🔮 Future Improvements

- Smarter recommendations using AI/ML.
- Integration with movie databases for richer information.
- Links to supported streaming platforms.
- Enhanced group preference matching.
- More personalized recommendations.

## 📝 Current Status

The project includes mood-based recommendations, Group Blend functionality, and backend API integration. The recommendation engine currently uses **rule-based logic**, not a trained AI/ML model.

The **Watch Now** screen provides movie information; actual movie playback is not currently implemented.

---

**Built for the Amazon Developer Hackathon — Fire TV Track.** 🍿
