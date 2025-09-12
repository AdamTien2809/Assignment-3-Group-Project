# 🎮 Mini Multiplayer Party Game

A complete end-to-end multiplayer party game built with React, Node.js, and Socket.IO. Features 4 exciting mini-games that players can enjoy together in real-time!

## 🚀 Quick Start

### Prerequisites
- Node.js 20+ 
- npm

### Installation & Running

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd Assignment-3-Group-Project
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development servers**
   ```bash
   npm run dev
   ```
   This will start both the server (port 3001) and client (port 5173) concurrently.

4. **Open your browser**
   - Navigate to `http://localhost:5173/` for the React client
   - The server API is available at `http://localhost:3001/`

## 🎯 Game Features

### 4 Mini-Games
1. **🧠 Trivia Quiz** - Answer questions correctly and quickly
2. **⚡ Button Mash Race** - Click as fast as you can!
3. **🎯 Reaction Time Test** - Test your reflexes
4. **⌨️ Typing Speed Test** - Type paragraphs accurately and quickly

### Multiplayer Features
- **Real-time gameplay** with Socket.IO
- **Room-based system** with 4-letter room codes
- **Host controls** for game progression
- **Live scoring** with random points (500-1000) based on performance
- **Player persistence** with localStorage
- **Emoji avatars** for each player
- **Demo mode** for testing (shorter timers)

## 🏗️ Project Structure

```
Assignment-3-Group-Project/
├── client/                 # React + Vite frontend
│   ├── src/
│   │   ├── components/     # Reusable components
│   │   ├── views/          # Main game screens
│   │   ├── minigames/      # Individual game components
│   │   └── store/          # State management
│   └── public/             # Static assets
├── server/                 # Node.js + Express backend
│   ├── src/
│   │   ├── games/          # Game logic
│   │   ├── state/          # Room and game state management
│   │   └── data/           # Game data (trivia, typing sentences)
│   └── dist/               # Compiled TypeScript
└── package.json            # Root package.json with workspace scripts
```

## 🎮 How to Play

1. **Create or Join a Room**
   - Enter your name and pick an emoji
   - Create a new room or join with a 4-letter room code

2. **Start the Game** (Host only)
   - Click "Start Game" to begin the 4-round tournament
   - Each round features a different mini-game

3. **Play the Mini-Games**
   - Follow the on-screen instructions for each game
   - Complete as quickly and accurately as possible
   - Scores are calculated based on performance (500-1000 points)

4. **View Results**
   - See round-by-round scores
   - Check the final leaderboard
   - Play again or exit

## 🛠️ Development

### Available Scripts

- `npm run dev` - Start both client and server in development mode
- `npm run build` - Build both client and server for production
- `npm run start` - Start the production server (serves built client)

### Tech Stack

**Frontend:**
- React 18 with TypeScript
- Vite for fast development
- TailwindCSS for styling
- Framer Motion for animations
- Socket.IO client for real-time communication
- React Confetti for celebrations

**Backend:**
- Node.js 20 with TypeScript
- Express.js web framework
- Socket.IO for real-time communication
- In-memory state management

## 🎨 Design Features

- **Playful, colorful UI** with gradient backgrounds
- **Glass morphism** card designs
- **Smooth animations** with Framer Motion
- **Confetti effects** for celebrations
- **Responsive design** for desktop and tablet
- **Accessibility** features throughout

## 📝 Demo Mode

Enable Demo Mode in the lobby to shorten all game timers for quick testing:
- Trivia: 10 seconds (vs 30 seconds)
- Button Mash: 5 seconds (vs 10 seconds)  
- Reaction: 3 seconds (vs 5 seconds)
- Typing: 30 seconds (vs 60 seconds)

## 🤝 Team Assessment

This project demonstrates:
- **Full-stack development** with modern technologies
- **Real-time multiplayer** game architecture
- **TypeScript** for type safety
- **Component-based** React architecture
- **Socket.IO** for bidirectional communication
- **State management** across client and server
- **Responsive design** and animations
- **Game development** concepts and scoring systems

## 📄 License

This project is created for educational purposes as part of Assignment 3 Group Project.