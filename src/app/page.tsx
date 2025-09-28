'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import GameSound, { playSound } from '@/components/GameSound';
import GameStats, { updateGameStats, updatePlayTime } from '@/components/GameStats';

type Position = {
  x: number;
  y: number;
};

type Direction = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

type Difficulty = 'easy' | 'medium' | 'hard';

const DIFFICULTY_SETTINGS = {
  easy: { initialSpeed: 200, minSpeed: 120, speedIncrease: 2 },
  medium: { initialSpeed: 150, minSpeed: 80, speedIncrease: 2 },
  hard: { initialSpeed: 100, minSpeed: 50, speedIncrease: 3 },
};

const GRID_SIZES = {
  small: 15,
  medium: 20,
  large: 25
} as const;

type GridSize = keyof typeof GRID_SIZES;

export default function SnakeGame() {
  const [snake, setSnake] = useState<Position[]>([{ x: 10, y: 10 }]);
  const [food, setFood] = useState<Position>({ x: 5, y: 5 });
  const [direction, setDirection] = useState<Direction>('RIGHT');
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [gridSize, setGridSize] = useState<GridSize>('medium');
  const [speed, setSpeed] = useState(DIFFICULTY_SETTINGS.medium.initialSpeed);
  const [highScore, setHighScore] = useState(0);
  const [showSettings, setShowSettings] = useState(false);
  const [showStats, setShowStats] = useState(false);
  const [gameStartTime, setGameStartTime] = useState<number | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  
  const directionRef = useRef(direction);
  const gameOverRef = useRef(gameOver);
  const isPausedRef = useRef(isPaused);
  const foodRef = useRef(food);
  const currentGridSize = GRID_SIZES[gridSize];

  // Initialize high score from localStorage
  useEffect(() => {
    const savedHighScore = localStorage.getItem('snakeHighScore');
    if (savedHighScore) {
      setHighScore(parseInt(savedHighScore, 10));
    }
    
    // Initialize grid size from localStorage
    const savedGridSize = localStorage.getItem('snakeGridSize') as GridSize | null;
    if (savedGridSize && GRID_SIZES[savedGridSize]) {
      setGridSize(savedGridSize);
    }
  }, []);

  // Track play time
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    
    if (gameStartTime && !gameOver && !isPaused) {
      interval = setInterval(() => {
        setElapsedTime(Math.floor((Date.now() - gameStartTime) / 1000));
      }, 1000);
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [gameStartTime, gameOver, isPaused]);

  // Update high score when game ends
  useEffect(() => {
    if (gameOver && score > highScore) {
      setHighScore(score);
      localStorage.setItem('snakeHighScore', score.toString());
    }
    
    if (gameOver && gameStartTime) {
      // Update game statistics when game ends
      const playDuration = Math.floor((Date.now() - gameStartTime) / 1000);
      updateGameStats(score, snake.length, gameOver, difficulty);
      updatePlayTime(playDuration);
      setGameStartTime(null);
    }
  }, [gameOver, score, highScore, gameStartTime, snake.length, difficulty]);

  // Generate random food position
  const generateFood = useCallback((): Position => {
    const newFood = {
      x: Math.floor(Math.random() * currentGridSize),
      y: Math.floor(Math.random() * currentGridSize),
    };

    // Make sure food doesn't appear on snake
    const isOnSnake = snake.some(segment => segment.x === newFood.x && segment.y === newFood.y);
    if (isOnSnake) {
      return generateFood();
    }

    return newFood;
  }, [snake, currentGridSize]);

  // Initialize food
  useEffect(() => {
    setFood(generateFood());
  }, [generateFood]);

  // Handle keyboard input
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Prevent arrow keys from scrolling the page
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd', ' '].includes(e.key)) {
        e.preventDefault();
      }

      // Pause/resume game
      if (e.key === ' ') {
        setIsPaused(prev => !prev);
        return;
      }

      if (isPausedRef.current || gameOverRef.current) return;

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
          if (directionRef.current !== 'DOWN') {
            setDirection('UP');
            directionRef.current = 'UP';
          }
          break;
        case 'ArrowDown':
        case 's':
          if (directionRef.current !== 'UP') {
            setDirection('DOWN');
            directionRef.current = 'DOWN';
          }
          break;
        case 'ArrowLeft':
        case 'a':
          if (directionRef.current !== 'RIGHT') {
            setDirection('LEFT');
            directionRef.current = 'LEFT';
          }
          break;
        case 'ArrowRight':
        case 'd':
          if (directionRef.current !== 'LEFT') {
            setDirection('RIGHT');
            directionRef.current = 'RIGHT';
          }
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Update refs when state changes
  useEffect(() => {
    directionRef.current = direction;
    gameOverRef.current = gameOver;
    isPausedRef.current = isPaused;
    foodRef.current = food;
  }, [direction, gameOver, isPaused, food]);

  // Game loop
  useEffect(() => {
    if (gameOver || isPaused) return;
    
    // Start timer when game begins (if not already started)
    if (!gameStartTime) {
      setGameStartTime(Date.now());
    }

    const moveSnake = () => {
      setSnake(prevSnake => {
        const head = { ...prevSnake[0] };

        // Move head based on direction
        switch (directionRef.current) {
          case 'UP':
            head.y -= 1;
            break;
          case 'DOWN':
            head.y += 1;
            break;
          case 'LEFT':
            head.x -= 1;
            break;
          case 'RIGHT':
            head.x += 1;
            break;
        }

        // Check collision with walls
        if (
          head.x < 0 || 
          head.x >= currentGridSize || 
          head.y < 0 || 
          head.y >= currentGridSize
        ) {
          setGameOver(true);
          gameOverRef.current = true;
          playSound('gameOver');
          return prevSnake;
        }

        // Check collision with self
        if (prevSnake.some(segment => segment.x === head.x && segment.y === head.y)) {
          setGameOver(true);
          gameOverRef.current = true;
          playSound('gameOver');
          return prevSnake;
        }

        const newSnake = [head, ...prevSnake];

        // Check if snake ate food - use ref to get current food position
        if (head.x === foodRef.current.x && head.y === foodRef.current.y) {
          setFood(generateFood());
          setScore(prev => prev + 10);
          playSound('eat');
          
          // Increase speed based on difficulty
          const { minSpeed, speedIncrease } = DIFFICULTY_SETTINGS[difficulty];
          if (speed > minSpeed) {
            setSpeed(prev => Math.max(minSpeed, prev - speedIncrease));
          }
        } else {
          // Remove tail if no food was eaten
          newSnake.pop();
        }

        return newSnake;
      });
    };

    const gameInterval = setInterval(moveSnake, speed);
    return () => clearInterval(gameInterval);
  }, [generateFood, speed, gameOver, isPaused, difficulty, currentGridSize, gameStartTime]);

  // Reset game
  const resetGame = () => {
    const initialHeadPos = Math.floor(currentGridSize / 2);
    setSnake([{ x: initialHeadPos, y: initialHeadPos }]);
    setFood(generateFood());
    setDirection('RIGHT');
    directionRef.current = 'RIGHT';
    setGameOver(false);
    gameOverRef.current = false;
    setScore(0);
    setIsPaused(false);
    isPausedRef.current = false;
    setSpeed(DIFFICULTY_SETTINGS[difficulty].initialSpeed);
    setElapsedTime(0);
    if (gameStartTime) {
      // Update play time for the game being reset
      const playDuration = Math.floor((Date.now() - gameStartTime) / 1000);
      updatePlayTime(playDuration);
    }
    setGameStartTime(null);
  };

  // Change difficulty
  const changeDifficulty = (newDifficulty: Difficulty) => {
    setDifficulty(newDifficulty);
    setSpeed(DIFFICULTY_SETTINGS[newDifficulty].initialSpeed);
    if (!gameOver) {
      resetGame();
    }
  };

  // Change grid size
  const changeGridSize = (newGridSize: GridSize) => {
    setGridSize(newGridSize);
    localStorage.setItem('snakeGridSize', newGridSize);
    if (!gameOver) {
      resetGame();
    }
  };

  // Toggle settings panel
  const toggleSettings = () => {
    setShowSettings(!showSettings);
    if (!showSettings) {
      // Hide stats when opening settings
      setShowStats(false);
    }
  };

  // Toggle stats panel
  const toggleStats = () => {
    setShowStats(!showStats);
    if (!showStats) {
      // Hide settings when opening stats
      setShowSettings(false);
    }
  };

  // Calculate cell size based on grid size to keep the game area appropriately sized
  const calculateCellSize = () => {
    // Base cell size for medium grid (20x20)
    let baseSize = 20;
    
    // Adjust for different grid sizes to keep the game area roughly the same
    if (currentGridSize > 20) {
      baseSize = Math.max(12, Math.floor(400 / currentGridSize));
    } else if (currentGridSize < 20) {
      baseSize = Math.min(25, Math.floor(400 / currentGridSize));
    }
    
    return baseSize;
  };

  const CELL_SIZE = calculateCellSize();

  // Format time as MM:SS
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Render game cell
  const renderCell = (x: number, y: number) => {
    const isSnakeHead = snake[0].x === x && snake[0].y === y;
    const isSnakeBody = snake.slice(1).some(segment => segment.x === x && segment.y === y);
    const isFood = food.x === x && food.y === y;

    let cellClass = 'game-cell border border-gray-800';

    if (isSnakeHead) {
      cellClass += ' snake-head'; // Updated color
    } else if (isSnakeBody) {
      cellClass += ' snake-body';
    } else if (isFood) {
      cellClass += ' food'; // Added animation
    } else {
      cellClass += ' game-board-bg'; // Updated background
    }

    return (
      <div
        key={`${x}-${y}`}
        className={cellClass}
        style={{ width: CELL_SIZE, height: CELL_SIZE }}
      />
    );
  };

  // Create game grid
  const renderGrid = () => {
    const grid = [];
    for (let y = 0; y < currentGridSize; y++) {
      const row = [];
      for (let x = 0; x < currentGridSize; x++) {
        row.push(renderCell(x, y));
      }
      grid.push(
        <div key={y} className="flex">
          {row}
        </div>
      );
    }
    return grid;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 to-gray-800 text-white flex flex-col items-center justify-center p-4">
      <GameSound />
      <div className="max-w-6xl w-full">
        <h1 className="text-4xl md:text-5xl font-bold text-center mb-2 text-green-400">Snake Game</h1>
        <p className="text-center text-gray-300 mb-6">Use arrow keys or WASD to control the snake</p>
        
        <div className="flex flex-col lg:flex-row items-center justify-between gap-6">
          {/* Game stats and controls */}
          <div className="stats-panel p-4 rounded-lg shadow-lg w-full lg:w-64 mb-6 lg:mb-0">
            <div className="flex justify-between mb-4">
              <div className="text-center">
                <p className="text-gray-400">Score</p>
                <p className="text-2xl font-bold text-green-400">{score}</p>
              </div>
              <div className="text-center">
                <p className="text-gray-400">Best</p>
                <p className="text-2xl font-bold text-yellow-400">{highScore}</p>
              </div>
            </div>
            
            <div className="text-center mb-4">
              <p className="text-gray-400">Time</p>
              <p className="text-xl font-bold text-blue-400">{formatTime(elapsedTime)}</p>
            </div>
            
            <div className="mb-4">
              <label className="block text-gray-400 mb-2">Difficulty:</label>
              <div className="grid grid-cols-3 gap-1">
                {(['easy', 'medium', 'hard'] as Difficulty[]).map((level) => (
                  <button
                    key={level}
                    onClick={() => changeDifficulty(level)}
                    className={`py-1 px-2 rounded text-sm ${
                      difficulty === level
                        ? 'bg-green-500 text-white'
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    }`}
                  >
                    {level.charAt(0).toUpperCase() + level.slice(1)}
                  </button>
                ))}
              </div>
            </div>
            
            <div className="mb-4">
              <label className="block text-gray-400 mb-2">Grid Size:</label>
              <div className="grid grid-cols-3 gap-1">
                {(['small', 'medium', 'large'] as GridSize[]).map((size) => (
                  <button
                    key={size}
                    onClick={() => changeGridSize(size)}
                    className={`py-1 px-2 rounded text-sm ${
                      gridSize === size
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    }`}
                  >
                    {size.charAt(0).toUpperCase() + size.slice(1)}
                  </button>
                ))}
              </div>
            </div>
            
            <div className="flex flex-col gap-2">
              <button
                onClick={() => setIsPaused(!isPaused)}
                className={`w-full py-2 px-4 rounded-md font-semibold transition ${
                  isPaused 
                    ? 'bg-green-500 hover:bg-green-600' 
                    : 'bg-yellow-500 hover:bg-yellow-600'
                }`}
              >
                {isPaused ? 'Resume' : 'Pause'}
              </button>
              <button
                onClick={resetGame}
                className="w-full py-2 px-4 bg-red-500 hover:bg-red-600 rounded-md font-semibold transition"
              >
                Restart
              </button>
              <button
                onClick={toggleSettings}
                className="w-full py-2 px-4 bg-purple-600 hover:bg-purple-700 rounded-md font-semibold transition"
              >
                {showSettings ? 'Hide Settings' : 'Show Settings'}
              </button>
              <button
                onClick={toggleStats}
                className="w-full py-2 px-4 bg-cyan-600 hover:bg-cyan-700 rounded-md font-semibold transition"
              >
                {showStats ? 'Hide Stats' : 'View Stats'}
              </button>
            </div>
          </div>
          
          {/* Game board */}
          <div className="flex-1 flex justify-center">
            <div className="relative border-4 border-gray-700 rounded-lg overflow-hidden shadow-2xl">
              <div className="game-board-bg p-1">
                {renderGrid()}
              </div>
              
              {/* Game Over Overlay */}
              {gameOver && (
                <div className="absolute inset-0 bg-black bg-opacity-80 flex flex-col items-center justify-center rounded-lg">
                  <h2 className="text-3xl font-bold text-red-500 mb-4">Game Over!</h2>
                  <p className="text-xl mb-2">Score: <span className="text-green-400">{score}</span></p>
                  <p className="text-xl mb-2">Length: <span className="text-cyan-400">{snake.length}</span></p>
                  <p className="text-xl mb-4">Time: <span className="text-blue-400">{formatTime(elapsedTime)}</span></p>
                  <button
                    onClick={resetGame}
                    className="mt-2 py-2 px-6 bg-green-500 hover:bg-green-600 rounded-md font-semibold transition"
                  >
                    Play Again
                  </button>
                </div>
              )}
              
              {/* Pause Overlay */}
              {isPaused && !gameOver && (
                <div className="absolute inset-0 bg-black bg-opacity-70 flex items-center justify-center rounded-lg">
                  <h2 className="text-3xl font-bold text-yellow-400">PAUSED</h2>
                </div>
              )}
            </div>
          </div>
          
          {/* Stats panel */}
          {showStats && (
            <div className="w-full lg:w-80 mt-6 lg:mt-0 lg:ml-6">
              <GameStats />
            </div>
          )}
        </div>
        
        {/* Settings panel */}
        {showSettings && (
          <div className="mt-6 stats-panel p-4 rounded-lg shadow-lg w-full max-w-2xl mx-auto">
            <h3 className="text-xl font-bold text-green-400 mb-4">Game Settings</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <h4 className="text-lg font-semibold text-gray-300 mb-2">Controls</h4>
                <ul className="text-gray-400 space-y-1">
                  <li>• Arrow keys or WASD: Move snake</li>
                  <li>• Space: Pause/Resume game</li>
                  <li>• On mobile: Use on-screen controls</li>
                </ul>
              </div>
              <div>
                <h4 className="text-lg font-semibold text-gray-300 mb-2">Gameplay</h4>
                <ul className="text-gray-400 space-y-1">
                  <li>• Eat red food to grow and score</li>
                  <li>• Avoid walls and yourself</li>
                  <li>• Game speeds up as you eat more</li>
                  <li>• Small grid: easier, Large grid: more space</li>
                </ul>
              </div>
            </div>
          </div>
        )}
        
        {/* Mobile Controls */}
        <div className="mt-8 md:hidden">
          <div className="grid grid-cols-3 gap-2 max-w-xs mx-auto">
            <div></div>
            <button
              onClick={() => {
                if (directionRef.current !== 'DOWN') {
                  setDirection('UP');
                  directionRef.current = 'UP';
                }
              }}
              className="bg-gray-700 hover:bg-gray-600 h-16 rounded-lg flex items-center justify-center text-2xl"
              aria-label="Move Up"
            >
              ↑ W
            </button>
            <div></div>
            
            <button
              onClick={() => {
                if (directionRef.current !== 'RIGHT') {
                  setDirection('LEFT');
                  directionRef.current = 'LEFT';
                }
              }}
              className="bg-gray-700 hover:bg-gray-600 h-16 rounded-lg flex items-center justify-center text-2xl"
              aria-label="Move Left"
            >
              ← A
            </button>
            <button
              onClick={() => setIsPaused(!isPaused)}
              className="bg-gray-700 hover:bg-gray-600 h-16 rounded-lg flex items-center justify-center text-2xl"
              aria-label="Pause/Resume"
            >
              {isPaused ? '▶' : '⏸'}
            </button>
            <button
              onClick={() => {
                if (directionRef.current !== 'LEFT') {
                  setDirection('RIGHT');
                  directionRef.current = 'RIGHT';
                }
              }}
              className="bg-gray-700 hover:bg-gray-600 h-16 rounded-lg flex items-center justify-center text-2xl"
              aria-label="Move Right"
            >
              D →
            </button>
            
            <div></div>
            <button
              onClick={() => {
                if (directionRef.current !== 'UP') {
                  setDirection('DOWN');
                  directionRef.current = 'DOWN';
                }
              }}
              className="bg-gray-700 hover:bg-gray-600 h-16 rounded-lg flex items-center justify-center text-2xl"
              aria-label="Move Down"
            >
              ↓ S
            </button>
            <div></div>
          </div>
        </div>
        
        {/* Game instructions */}
        <div className="mt-8 text-center text-gray-400 max-w-2xl mx-auto">
          <p className="mb-2"><span className="font-semibold">How to play:</span> Control the snake using arrow keys or WASD to eat food (red dots).</p>
          <p>Each food increases your score by 10 points and makes the snake grow. Avoid hitting walls or yourself!</p>
          <p className="mt-2">Press <span className="font-semibold">SPACE</span> to pause/resume the game.</p>
        </div>
      </div>
    </div>
  );
}