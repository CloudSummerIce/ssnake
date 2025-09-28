'use client';

import { useState, useEffect } from 'react';

interface GameStatsData {
  gamesPlayed: number;
  gamesWon: number;
  totalScore: number;
  maxScore: number;
  totalFoodEaten: number;
  maxSnakeLength: number;
  playTime: number; // in seconds
  bestScores: { score: number; date: string; difficulty: string }[];
}

const GameStats = () => {
  const [stats, setStats] = useState<GameStatsData>({
    gamesPlayed: 0,
    gamesWon: 0,
    totalScore: 0,
    maxScore: 0,
    totalFoodEaten: 0,
    maxSnakeLength: 0,
    playTime: 0,
    bestScores: [],
  });

  // Load stats from localStorage
  useEffect(() => {
    const savedStats = localStorage.getItem('snakeGameStats');
    if (savedStats) {
      try {
        setStats(JSON.parse(savedStats));
      } catch (e) {
        console.error('Error loading stats', e);
      }
    }
  }, []);

  // Format play time as HH:MM:SS
  const formatPlayTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return [h, m, s]
      .map(v => v.toString().padStart(2, '0'))
      .filter((v, i) => v !== '00' || i > 0)
      .join(':');
  };

  // Reset all stats
  const resetStats = () => {
    if (window.confirm('Are you sure you want to reset all game statistics?')) {
      const resetStats = {
        gamesPlayed: 0,
        gamesWon: 0,
        totalScore: 0,
        maxScore: 0,
        totalFoodEaten: 0,
        maxSnakeLength: 0,
        playTime: 0,
        bestScores: [],
      };
      setStats(resetStats);
      localStorage.setItem('snakeGameStats', JSON.stringify(resetStats));
    }
  };

  return (
    <div className="stats-panel p-4 rounded-lg shadow-lg">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-bold text-green-400">Game Statistics</h3>
        <button 
          onClick={resetStats}
          className="text-sm bg-red-600 hover:bg-red-700 py-1 px-2 rounded"
        >
          Reset
        </button>
      </div>
      
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-gray-700 p-3 rounded">
          <p className="text-gray-400 text-sm">Games Played</p>
          <p className="text-xl font-bold text-blue-400">{stats.gamesPlayed}</p>
        </div>
        
        <div className="bg-gray-700 p-3 rounded">
          <p className="text-gray-400 text-sm">Games Won</p>
          <p className="text-xl font-bold text-green-400">{stats.gamesWon}</p>
        </div>
        
        <div className="bg-gray-700 p-3 rounded">
          <p className="text-gray-400 text-sm">Total Score</p>
          <p className="text-xl font-bold text-yellow-400">{stats.totalScore}</p>
        </div>
        
        <div className="bg-gray-700 p-3 rounded">
          <p className="text-gray-400 text-sm">Max Score</p>
          <p className="text-xl font-bold text-purple-400">{stats.maxScore}</p>
        </div>
        
        <div className="bg-gray-700 p-3 rounded">
          <p className="text-gray-400 text-sm">Food Eaten</p>
          <p className="text-xl font-bold text-red-400">{stats.totalFoodEaten}</p>
        </div>
        
        <div className="bg-gray-700 p-3 rounded">
          <p className="text-gray-400 text-sm">Max Length</p>
          <p className="text-xl font-bold text-cyan-400">{stats.maxSnakeLength}</p>
        </div>
        
        <div className="bg-gray-700 p-3 rounded col-span-2">
          <p className="text-gray-400 text-sm">Play Time</p>
          <p className="text-xl font-bold text-white">{formatPlayTime(stats.playTime)}</p>
        </div>
      </div>
      
      {stats.bestScores.length > 0 && (
        <div className="mt-4">
          <h4 className="font-semibold text-gray-300 mb-2">Best Scores</h4>
          <div className="space-y-2 max-h-40 overflow-y-auto">
            {stats.bestScores.slice(0, 5).map((record, index) => (
              <div key={index} className="flex justify-between items-center bg-gray-700 p-2 rounded">
                <div>
                  <span className="font-bold text-green-400">{record.score}</span>
                  <span className="text-gray-400 text-sm ml-2">({record.difficulty})</span>
                </div>
                <span className="text-gray-400 text-sm">{record.date}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// Function to update game statistics
export const updateGameStats = (score: number, snakeLength: number, gameOver: boolean, difficulty: string) => {
  const savedStats = localStorage.getItem('snakeGameStats');
  let stats: GameStatsData;
  
  if (savedStats) {
    try {
      stats = JSON.parse(savedStats);
    } catch (e) {
      console.error('Error parsing stats', e);
      stats = {
        gamesPlayed: 0,
        gamesWon: 0,
        totalScore: 0,
        maxScore: 0,
        totalFoodEaten: 0,
        maxSnakeLength: 0,
        playTime: 0,
        bestScores: [],
      };
    }
  } else {
    stats = {
      gamesPlayed: 0,
      gamesWon: 0,
      totalScore: 0,
      maxScore: 0,
      totalFoodEaten: 0,
      maxSnakeLength: 0,
      playTime: 0,
      bestScores: [],
    };
  }
  
  // Update statistics
  stats.gamesPlayed += 1;
  
  if (gameOver) {
    // Only count as "won" if score is greater than 0 (not instant death)
    if (score > 0) {
      stats.gamesWon += 1;
    }
  }
  
  stats.totalScore += score;
  
  if (score > stats.maxScore) {
    stats.maxScore = score;
  }
  
  // Add to best scores if it's a top 10 score
  if (stats.bestScores.length < 10 || score > (stats.bestScores[stats.bestScores.length - 1]?.score || 0)) {
    const newRecord = {
      score,
      date: new Date().toLocaleDateString(),
      difficulty,
    };
    
    // Add new record and sort by score descending
    stats.bestScores = [...stats.bestScores, newRecord]
      .sort((a, b) => b.score - a.score)
      .slice(0, 10); // Keep only top 10
  }
  
  // Update max snake length
  if (snakeLength > stats.maxSnakeLength) {
    stats.maxSnakeLength = snakeLength;
  }
  
  // Update total food eaten (score / 10 since each food gives 10 points)
  stats.totalFoodEaten += score / 10;
  
  // Save updated stats
  localStorage.setItem('snakeGameStats', JSON.stringify(stats));
};

// Function to update play time
export const updatePlayTime = (seconds: number) => {
  const savedStats = localStorage.getItem('snakeGameStats');
  let stats: GameStatsData;
  
  if (savedStats) {
    try {
      stats = JSON.parse(savedStats);
    } catch (e) {
      console.error('Error parsing stats', e);
      stats = {
        gamesPlayed: 0,
        gamesWon: 0,
        totalScore: 0,
        maxScore: 0,
        totalFoodEaten: 0,
        maxSnakeLength: 0,
        playTime: 0,
        bestScores: [],
      };
    }
  } else {
    stats = {
      gamesPlayed: 0,
      gamesWon: 0,
      totalScore: 0,
      maxScore: 0,
      totalFoodEaten: 0,
      maxSnakeLength: 0,
      playTime: 0,
      bestScores: [],
    };
  }
  
  stats.playTime += seconds;
  
  // Save updated stats
  localStorage.setItem('snakeGameStats', JSON.stringify(stats));
};

export default GameStats;