# Modern Snake Game

A modern, responsive implementation of the classic Snake game built with Next.js, featuring sound effects, difficulty levels, and comprehensive game statistics.

## Features

- **Classic Gameplay**: Control the snake to eat food and grow without hitting walls or yourself
- **Multiple Difficulty Levels**: Easy, Medium, and Hard modes with different speeds
- **Adjustable Grid Size**: Small, Medium, and Large game boards
- **Sound Effects**: Audio feedback for eating food and game over events
- **Game Statistics**: Track your performance with detailed statistics
- **Responsive Design**: Works on desktop and mobile devices
- **Keyboard and Mobile Controls**: Support for arrow keys/WASD and on-screen controls
- **Pause/Resume**: Pause the game at any time
- **High Score Tracking**: Local storage keeps track of your best scores

## Controls

- **Desktop**: Arrow keys or WASD to move the snake
- **Mobile**: On-screen directional buttons
- **Spacebar**: Pause/Resume the game
- **Settings Panel**: Access game instructions and settings

## How to Play

1. Use arrow keys or WASD to control the snake's direction
2. Eat the red food to grow longer and increase your score
3. Avoid hitting the walls or the snake's own body
4. The game speeds up as you eat more food
5. Try to achieve the highest score possible!

## Development

This project was built with:

- Next.js 15.5.4
- React 19.1.0
- TypeScript
- Tailwind CSS
- Web Audio API for sound effects

### Running the Project

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

```
src/
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   ├── globals.css
│   └── favicon.ico
└── components/
    ├── GameSound.tsx
    └── GameStats.tsx
```

## Game Mechanics

- Each food gives 10 points
- The snake grows by one segment when eating food
- Game speed increases as you eat more food (based on difficulty level)
- Game ends when the snake hits a wall or itself

## Statistics Tracking

The game tracks various statistics including:
- Games played and won
- Total score and maximum score
- Total food eaten and maximum snake length
- Play time
- Best scores by difficulty level

All statistics are stored in the browser's local storage.

## Design Highlights

- Modern gradient background
- Animated food items
- Responsive layout for all screen sizes
- Color-coded game elements
- Clean and intuitive UI
- Smooth gameplay experience