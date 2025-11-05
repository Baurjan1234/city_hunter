"use client";

import { useEffect, useState, useCallback } from "react";
import { APIProvider, Map, Marker } from "@vis.gl/react-google-maps";
import { locations, Location } from "@/data/locations";
import {
  calculateDistance,
  calculateScore,
  getAccuracyRating,
} from "@/utils/scoring";

type GameState = "start" | "playing" | "result" | "end";
type Difficulty = "easy" | "medium" | "hard";

interface RoundResult {
  location: Location;
  guessedCoordinates: { lat: number; lng: number } | null;
  distance: number;
  score: number;
  timeSpent: number;
  usedHint: boolean;
}

interface HighScore {
  score: number;
  date: string;
  difficulty: Difficulty;
}

const DIFFICULTY_SETTINGS = {
  easy: {
    time: 90,
    rounds: 5,
    scoreMultiplier: 0.8,
    label: "Easy",
    emoji: "😊",
  },
  medium: {
    time: 60,
    rounds: 10,
    scoreMultiplier: 1.0,
    label: "Medium",
    emoji: "😎",
  },
  hard: {
    time: 30,
    rounds: 15,
    scoreMultiplier: 1.5,
    label: "Hard",
    emoji: "🔥",
  },
};

export default function CityHunterGame() {
  const [gameState, setGameState] = useState<GameState>("start");
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");
  const [currentRound, setCurrentRound] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [gameLocations, setGameLocations] = useState<Location[]>([]);
  const [guessMarker, setGuessMarker] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [roundResults, setRoundResults] = useState<RoundResult[]>([]);
  const [totalScore, setTotalScore] = useState(0);
  const [showActualLocation, setShowActualLocation] = useState(false);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [highScores, setHighScores] = useState<HighScore[]>([]);
  const [showStats, setShowStats] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Load high scores from localStorage
  useEffect(() => {
    const loadHighScores = () => {
      try {
        const saved = localStorage.getItem("cityHunterHighScores");
        if (saved) {
          setHighScores(JSON.parse(saved));
        }
      } catch (error) {
        console.log("Error loading high scores:", error);
      }
    };
    loadHighScores();
  }, []);

  // Save high score
  const saveHighScore = useCallback(
    (score: number, diff: Difficulty) => {
      const newScore: HighScore = {
        score,
        date: new Date().toISOString(),
        difficulty: diff,
      };
      const updated = [...highScores, newScore]
        .sort((a, b) => b.score - a.score)
        .slice(0, 10); // Keep top 10
      setHighScores(updated);
      try {
        localStorage.setItem("cityHunterHighScores", JSON.stringify(updated));
      } catch (error) {
        console.log("Error saving high scores:", error);
      }
    },
    [highScores]
  );

  // Play sound effect
  const playSound = useCallback(
    (type: "correct" | "wrong" | "perfect") => {
      if (!soundEnabled) return;
      try {
        const AudioContext =
          window.AudioContext ||
          (
            window as typeof window & {
              webkitAudioContext: typeof window.AudioContext;
            }
          ).webkitAudioContext;
        const audioContext = new AudioContext();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        if (type === "perfect") {
          oscillator.frequency.value = 800;
          gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
          gainNode.gain.exponentialRampToValueAtTime(
            0.01,
            audioContext.currentTime + 0.5
          );
          oscillator.start(audioContext.currentTime);
          oscillator.stop(audioContext.currentTime + 0.5);
        } else if (type === "correct") {
          oscillator.frequency.value = 500;
          gainNode.gain.setValueAtTime(0.2, audioContext.currentTime);
          gainNode.gain.exponentialRampToValueAtTime(
            0.01,
            audioContext.currentTime + 0.3
          );
          oscillator.start(audioContext.currentTime);
          oscillator.stop(audioContext.currentTime + 0.3);
        } else {
          oscillator.frequency.value = 200;
          gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
          gainNode.gain.exponentialRampToValueAtTime(
            0.01,
            audioContext.currentTime + 0.2
          );
          oscillator.start(audioContext.currentTime);
          oscillator.stop(audioContext.currentTime + 0.2);
        }
      } catch (error) {
        console.log("Sound not available:", error);
      }
    },
    [soundEnabled]
  );

  // Initialize game
  const startGame = useCallback(
    (selectedDifficulty: Difficulty = difficulty) => {
      const settings = DIFFICULTY_SETTINGS[selectedDifficulty];
      // Shuffle and select locations
      const shuffled = [...locations].sort(() => Math.random() - 0.5);
      setGameLocations(shuffled.slice(0, settings.rounds));
      setDifficulty(selectedDifficulty);
      setCurrentRound(0);
      setGameState("playing");
      setTimeLeft(settings.time);
      setRoundResults([]);
      setTotalScore(0);
      setGuessMarker(null);
      setShowHint(false);
      setShowActualLocation(false);
      setStreak(0);
    },
    [difficulty]
  );

  // Submit guess
  const handleSubmitGuess = useCallback(() => {
    const currentLocation = gameLocations[currentRound];
    const settings = DIFFICULTY_SETTINGS[difficulty];
    const timeSpent = settings.time - timeLeft;

    let result: RoundResult;

    if (guessMarker) {
      const distance = calculateDistance(
        currentLocation.coordinates.lat,
        currentLocation.coordinates.lng,
        guessMarker.lat,
        guessMarker.lng
      );
      const baseScore = calculateScore(
        distance,
        timeSpent,
        settings.time,
        showHint
      );
      const score = Math.floor(baseScore * settings.scoreMultiplier);

      result = {
        location: currentLocation,
        guessedCoordinates: guessMarker,
        distance,
        score,
        timeSpent,
        usedHint: showHint,
      };

      setTotalScore((prev) => prev + score);

      // Update streak
      if (distance < 100) {
        setStreak((prev) => {
          const newStreak = prev + 1;
          setBestStreak((current) => Math.max(current, newStreak));
          return newStreak;
        });
      } else {
        setStreak(0);
      }

      // Play sound
      if (distance < 1) {
        playSound("perfect");
      } else if (distance < 100) {
        playSound("correct");
      } else {
        playSound("wrong");
      }
    } else {
      // No guess made
      result = {
        location: currentLocation,
        guessedCoordinates: null,
        distance: 0,
        score: 0,
        timeSpent,
        usedHint: showHint,
      };
      setStreak(0);
      playSound("wrong");
    }

    setRoundResults((prev) => [...prev, result]);
    setShowActualLocation(true);
    setGameState("result");
  }, [
    gameLocations,
    currentRound,
    timeLeft,
    guessMarker,
    showHint,
    difficulty,
    playSound,
  ]);

  // Timer
  useEffect(() => {
    if (gameState !== "playing") return;

    const timer = setInterval(() => {
      setTimeLeft((prev: number) => {
        if (prev <= 1) {
          handleSubmitGuess();
          return DIFFICULTY_SETTINGS[difficulty].time;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [gameState, currentRound, handleSubmitGuess, difficulty]);

  // Handle map click
  const handleMapClick = (e: {
    detail: { latLng?: { lat: number; lng: number } };
  }) => {
    if (gameState !== "playing" || showActualLocation) return;

    const lat = e.detail.latLng?.lat;
    const lng = e.detail.latLng?.lng;

    if (lat !== undefined && lng !== undefined) {
      setGuessMarker({ lat, lng });
    }
  };

  // Next round
  const handleNextRound = () => {
    const settings = DIFFICULTY_SETTINGS[difficulty];
    if (currentRound + 1 < settings.rounds) {
      setCurrentRound((prev) => prev + 1);
      setTimeLeft(settings.time);
      setGuessMarker(null);
      setShowHint(false);
      setShowActualLocation(false);
      setGameState("playing");
    } else {
      // Game ended - save high score
      saveHighScore(totalScore, difficulty);
      setGameState("end");
    }
  };

  const currentLocation = gameLocations[currentRound];
  const settings = DIFFICULTY_SETTINGS[difficulty];

  // Start screen
  if (gameState === "start") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-600 to-purple-700 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-4 sm:p-8 max-w-2xl w-full">
          <h1 className="text-3xl sm:text-5xl font-bold text-center mb-3 sm:mb-4 text-gray-800">
            🗺️ City Hunter
          </h1>
          <p className="text-lg sm:text-xl text-center text-gray-600 mb-6 sm:mb-8">
            Location Scavenger Hunt
          </p>

          {/* Difficulty Selection */}
          <div className="mb-6 sm:mb-8">
            <h2 className="text-xl sm:text-2xl font-semibold mb-3 sm:mb-4 text-gray-800 text-center">
              Choose Difficulty:
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
              {(Object.keys(DIFFICULTY_SETTINGS) as Difficulty[]).map(
                (diff) => {
                  const diffSettings = DIFFICULTY_SETTINGS[diff];
                  return (
                    <button
                      key={diff}
                      onClick={() => setDifficulty(diff)}
                      className={`p-3 sm:p-4 rounded-xl border-2 transition-all ${
                        difficulty === diff
                          ? "border-blue-600 bg-blue-50 sm:scale-105"
                          : "border-gray-300 hover:border-blue-400"
                      }`}
                    >
                      <div className="text-2xl sm:text-3xl mb-1 sm:mb-2">
                        {diffSettings.emoji}
                      </div>
                      <div className="font-bold text-gray-800 text-sm sm:text-base">
                        {diffSettings.label}
                      </div>
                      <div className="text-xs sm:text-sm text-gray-600">
                        {diffSettings.rounds} rounds
                      </div>
                      <div className="text-xs sm:text-sm text-gray-600">
                        {diffSettings.time}s each
                      </div>
                    </button>
                  );
                }
              )}
            </div>
          </div>

          <div className="bg-blue-50 rounded-lg p-4 sm:p-6 mb-6 sm:mb-8">
            <h2 className="text-xl sm:text-2xl font-semibold mb-3 sm:mb-4 text-gray-800">
              How to Play:
            </h2>
            <ul className="space-y-2 sm:space-y-3 text-sm sm:text-base text-gray-700">
              <li className="flex items-start">
                <span className="text-xl sm:text-2xl mr-2 sm:mr-3">📍</span>
                <span>Read the clue about a famous landmark</span>
              </li>
              <li className="flex items-start">
                <span className="text-xl sm:text-2xl mr-2 sm:mr-3">🗺️</span>
                <span>Click on the map to place your guess</span>
              </li>
              <li className="flex items-start">
                <span className="text-xl sm:text-2xl mr-2 sm:mr-3">⏱️</span>
                <span>Race against time to maximize your score</span>
              </li>
              <li className="flex items-start">
                <span className="text-xl sm:text-2xl mr-2 sm:mr-3">💡</span>
                <span>Use hints if needed (50% score penalty)</span>
              </li>
              <li className="flex items-start">
                <span className="text-xl sm:text-2xl mr-2 sm:mr-3">🔥</span>
                <span>Build streaks for accurate guesses!</span>
              </li>
            </ul>
          </div>

          {/* High Scores */}
          {highScores.length > 0 && (
            <div className="mb-4 sm:mb-6">
              <button
                onClick={() => setShowStats(!showStats)}
                className="w-full text-left p-3 sm:p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-sm sm:text-base text-gray-800">
                    🏆 High Scores
                  </span>
                  <span className="text-gray-500">{showStats ? "▼" : "►"}</span>
                </div>
              </button>
              {showStats && (
                <div className="mt-2 bg-gray-50 rounded-lg p-3 sm:p-4 max-h-48 overflow-y-auto">
                  {highScores.slice(0, 5).map((score, index) => (
                    <div
                      key={index}
                      className="flex justify-between items-center py-2 border-b border-gray-200 last:border-0"
                    >
                      <span className="text-sm sm:text-base text-gray-700">
                        {index + 1}.{" "}
                        {DIFFICULTY_SETTINGS[score.difficulty].emoji}{" "}
                        {score.score} pts
                      </span>
                      <span className="text-xs text-gray-500">
                        {new Date(score.date).toLocaleDateString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Settings */}
          <div className="mb-4 sm:mb-6 flex justify-center items-center space-x-4">
            <button
              onClick={() => setSoundEnabled(!soundEnabled)}
              className={`px-3 sm:px-4 py-2 rounded-lg transition-colors text-sm sm:text-base ${
                soundEnabled
                  ? "bg-blue-100 text-blue-700"
                  : "bg-gray-100 text-gray-500"
              }`}
            >
              {soundEnabled ? "🔊 Sound On" : "🔇 Sound Off"}
            </button>
          </div>

          <button
            onClick={() => startGame()}
            className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white text-lg sm:text-xl font-bold py-3 sm:py-4 px-6 sm:px-8 rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all transform hover:scale-105 shadow-lg"
          >
            Start Game 🚀
          </button>
        </div>
      </div>
    );
  }

  // Game over screen
  if (gameState === "end") {
    const avgScore = Math.round(totalScore / settings.rounds);
    const topScore = highScores[0]?.score || 0;
    const isNewRecord = totalScore > topScore;

    return (
      <div className="min-h-screen bg-gradient-to-br from-green-600 to-blue-700 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-4 sm:p-8 max-w-4xl w-full">
          <h1 className="text-3xl sm:text-5xl font-bold text-center mb-3 sm:mb-4 text-gray-800">
            {isNewRecord ? "🏆 NEW RECORD!" : "🎉 Game Complete!"}
          </h1>

          <div className="bg-gradient-to-r from-yellow-400 to-orange-500 rounded-xl p-4 sm:p-6 mb-6 sm:mb-8 text-center">
            <p className="text-white text-lg sm:text-2xl mb-2">Final Score</p>
            <p className="text-white text-4xl sm:text-6xl font-bold">
              {totalScore}
            </p>
            <p className="text-white text-base sm:text-xl mt-2">
              Average: {avgScore} points per round
            </p>
            {bestStreak > 0 && (
              <p className="text-white text-sm sm:text-lg mt-2">
                🔥 Best Streak: {bestStreak} rounds
              </p>
            )}
          </div>

          <div className="mb-6 sm:mb-8 max-h-96 overflow-y-auto">
            <h2 className="text-xl sm:text-2xl font-semibold mb-3 sm:mb-4 text-gray-800">
              Round Summary:
            </h2>
            <div className="space-y-2 sm:space-y-3">
              {roundResults.map((result, index) => (
                <div
                  key={index}
                  className="bg-gray-50 rounded-lg p-3 sm:p-4 flex justify-between items-center gap-2"
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm sm:text-base text-gray-800 truncate">
                      Round {index + 1}: {result.location.name}
                    </p>
                    {result.guessedCoordinates ? (
                      <p className="text-xs sm:text-sm text-gray-600">
                        {getAccuracyRating(result.distance)} •{" "}
                        {result.distance.toFixed(0)} km away
                      </p>
                    ) : (
                      <p className="text-xs sm:text-sm text-red-600">
                        No guess made
                      </p>
                    )}
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xl sm:text-2xl font-bold text-blue-600">
                      {result.score}
                    </p>
                    <p className="text-xs text-gray-500">{result.timeSpent}s</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={() => startGame()}
            className="w-full bg-gradient-to-r from-green-600 to-blue-600 text-white text-lg sm:text-xl font-bold py-3 sm:py-4 px-6 sm:px-8 rounded-xl hover:from-green-700 hover:to-blue-700 transition-all transform hover:scale-105 shadow-lg"
          >
            Play Again 🔄
          </button>
        </div>
      </div>
    );
  }

  // Playing or Result screen
  return (
    <APIProvider apiKey={process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || ""}>
      <div className="h-screen flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-2 sm:p-4 shadow-lg">
          <div className="max-w-7xl mx-auto flex justify-between items-center gap-2">
            <div className="flex items-center gap-2 sm:gap-4 overflow-x-auto">
              <h1 className="text-base sm:text-2xl font-bold whitespace-nowrap">
                🗺️ City Hunter
              </h1>
              <div className="bg-white/20 rounded-lg px-2 sm:px-4 py-1 sm:py-2">
                <p className="text-xs sm:text-sm">Round</p>
                <p className="text-lg sm:text-2xl font-bold">
                  {currentRound + 1}/{settings.rounds}
                </p>
              </div>
              <div className="bg-white/20 rounded-lg px-2 sm:px-4 py-1 sm:py-2">
                <p className="text-xs sm:text-sm">Score</p>
                <p className="text-lg sm:text-2xl font-bold">{totalScore}</p>
              </div>
              {streak > 1 && (
                <div className="bg-orange-500/80 rounded-lg px-2 sm:px-4 py-1 sm:py-2 animate-pulse">
                  <p className="text-xs sm:text-sm">🔥 Streak</p>
                  <p className="text-lg sm:text-2xl font-bold">{streak}</p>
                </div>
              )}
            </div>
            <div
              className={`text-2xl sm:text-4xl font-bold whitespace-nowrap ${
                timeLeft <= 10 ? "text-red-300 animate-pulse" : ""
              }`}
            >
              ⏱️ {timeLeft}s
            </div>
          </div>
        </div>

        {/* Main content */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          {/* Clue panel */}
          <div className="w-full md:w-96 bg-white border-b md:border-b-0 md:border-r border-gray-200 p-4 sm:p-6 flex flex-col overflow-y-auto">
            <div className="mb-4 sm:mb-6">
              <h2 className="text-xl sm:text-2xl font-bold text-gray-800 mb-3 sm:mb-4">
                Find this location:
              </h2>
              <div className="bg-blue-50 rounded-lg p-3 sm:p-4 mb-3 sm:mb-4">
                <p className="text-sm sm:text-lg text-gray-700 leading-relaxed">
                  {currentLocation?.clue}
                </p>
              </div>

              {!showHint && gameState === "playing" && (
                <button
                  onClick={() => setShowHint(true)}
                  className="w-full bg-yellow-500 text-white py-2 px-4 rounded-lg hover:bg-yellow-600 transition-colors font-semibold text-sm sm:text-base"
                >
                  💡 Show Hint (-50% score)
                </button>
              )}

              {showHint && (
                <div className="bg-yellow-50 border-l-4 border-yellow-500 p-3 sm:p-4 rounded">
                  <p className="text-xs sm:text-sm text-yellow-700 font-semibold mb-1">
                    Hint:
                  </p>
                  <p className="text-sm sm:text-base text-gray-700">
                    {currentLocation?.hint}
                  </p>
                </div>
              )}
            </div>

            {gameState === "playing" && (
              <div className="mt-auto">
                <button
                  onClick={handleSubmitGuess}
                  disabled={!guessMarker}
                  className={`w-full py-3 sm:py-4 px-4 sm:px-6 rounded-xl font-bold text-base sm:text-xl transition-all transform ${
                    guessMarker
                      ? "bg-gradient-to-r from-green-600 to-blue-600 text-white hover:scale-105 shadow-lg"
                      : "bg-gray-300 text-gray-500 cursor-not-allowed"
                  }`}
                >
                  {guessMarker ? "✓ Submit Guess" : "📍 Click map to guess"}
                </button>
              </div>
            )}

            {gameState === "result" && roundResults[currentRound] && (
              <div className="mt-auto">
                <div className="bg-gradient-to-r from-green-500 to-blue-500 rounded-xl p-4 sm:p-6 text-white mb-3 sm:mb-4">
                  <h3 className="text-xl sm:text-2xl font-bold mb-2">
                    Round Result
                  </h3>
                  {roundResults[currentRound].guessedCoordinates ? (
                    <>
                      <p className="text-3xl sm:text-4xl font-bold mb-2">
                        +{roundResults[currentRound].score} points
                      </p>
                      <p className="text-base sm:text-lg">
                        {getAccuracyRating(roundResults[currentRound].distance)}
                      </p>
                      <p className="text-xs sm:text-sm opacity-90">
                        Distance:{" "}
                        {roundResults[currentRound].distance.toFixed(1)} km
                      </p>
                      <p className="text-xs sm:text-sm opacity-90">
                        Time: {roundResults[currentRound].timeSpent}s
                      </p>
                      {difficulty !== "medium" && (
                        <p className="text-xs sm:text-sm opacity-90 mt-2">
                          {settings.emoji} {settings.label} mode (
                          {settings.scoreMultiplier}x)
                        </p>
                      )}
                    </>
                  ) : (
                    <p className="text-lg sm:text-xl">
                      No guess made - 0 points
                    </p>
                  )}
                </div>

                <button
                  onClick={handleNextRound}
                  className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 sm:py-4 px-4 sm:px-6 rounded-xl font-bold text-base sm:text-xl hover:scale-105 transition-transform shadow-lg"
                >
                  {currentRound + 1 < settings.rounds
                    ? "Next Round →"
                    : "See Results 🎉"}
                </button>
              </div>
            )}
          </div>

          {/* Map */}
          <div className="flex-1 relative min-h-[300px] md:min-h-0">
            <Map
              defaultZoom={2}
              defaultCenter={{ lat: 20, lng: 0 }}
              gestureHandling="greedy"
              disableDefaultUI={false}
              onClick={handleMapClick}
            >
              {/* User's guess marker */}
              {guessMarker && (
                <Marker
                  position={guessMarker}
                  icon={{
                    url: "http://maps.google.com/mapfiles/ms/icons/blue-dot.png",
                  }}
                />
              )}

              {/* Actual location marker (shown after submitting) */}
              {showActualLocation && currentLocation && (
                <Marker
                  position={currentLocation.coordinates}
                  icon={{
                    url: "http://maps.google.com/mapfiles/ms/icons/red-dot.png",
                  }}
                />
              )}
            </Map>

            {showActualLocation && (
              <div className="absolute top-2 sm:top-4 left-1/2 transform -translate-x-1/2 bg-white rounded-lg shadow-lg p-2 sm:p-4 max-w-[90%] sm:max-w-md">
                <p className="text-center text-xs sm:text-base">
                  <span className="inline-block w-3 h-3 sm:w-4 sm:h-4 bg-blue-500 rounded-full mr-1 sm:mr-2"></span>
                  <strong>Your guess</strong>
                  <span className="mx-2 sm:mx-4">|</span>
                  <span className="inline-block w-3 h-3 sm:w-4 sm:h-4 bg-red-500 rounded-full mr-1 sm:mr-2"></span>
                  <strong>{currentLocation.name}</strong>
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </APIProvider>
  );
}
