import React, { useState, useEffect } from "react";
import { FaUndo, FaRedo, FaLightbulb, FaPlay, FaPause, FaStop } from "react-icons/fa";
import "./Board.css";

const Board = () => {
  const [size, setSize] = useState(4);
  const [tiles, setTiles] = useState([]);
  const [emptyIndex, setEmptyIndex] = useState(null);
  const [undoStack, setUndoStack] = useState([]);
  const [redoStack, setRedoStack] = useState([]);
  const [hintTile, setHintTile] = useState(null);
  const [moves, setMoves] = useState(0);
  const [timeLeft, setTimeLeft] = useState(240); 
  const [isActive, setIsActive] = useState(false);
  const [isWin, setIsWin] = useState(false);
  const [isLose, setIsLose] = useState(false);
  const [showLevelMenu, setShowLevelMenu] = useState(false);
  const [level, setLevel] = useState("medium");
  const [showRules, setShowRules] = useState(false);


  // Initialize
  useEffect(() => {
    resetGame(size);
  }, [size]);

  // Timer countdown
  useEffect(() => {
    if (!isActive || isWin || isLose) return;
    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timer);
          setIsActive(false);
          setIsLose(true);
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isActive, isWin, isLose]);

  const shuffleArray = (array) => {
    let shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  const resetGame = (n) => {
    const total = n * n;
    const arr = Array.from({ length: total - 1 }, (_, i) => i + 1);
    arr.push(null);
    const shuffled = shuffleArray(arr);
    setTiles(shuffled);
    setEmptyIndex(shuffled.indexOf(null));
    setUndoStack([]);
    setRedoStack([]);
    setHintTile(null);
    setMoves(0);
    setIsActive(false);
    setIsWin(false);
    setIsLose(false);

    if (level === "easy") setTimeLeft(120);
    else if (level === "medium") setTimeLeft(240);
    else if (level === "hard") setTimeLeft(360);
  };

  const canMove = (index) => {
    const row = Math.floor(index / size);
    const col = index % size;
    const emptyRow = Math.floor(emptyIndex / size);
    const emptyCol = emptyIndex % size;
    return (
      (row === emptyRow && Math.abs(col - emptyCol) === 1) ||
      (col === emptyCol && Math.abs(row - emptyRow) === 1)
    );
  };

  const moveTile = (index) => {
    if (!canMove(index) || isWin || isLose) return;
    if (!isActive) setIsActive(true);

    const newTiles = [...tiles];
    [newTiles[index], newTiles[emptyIndex]] = [
      newTiles[emptyIndex],
      newTiles[index],
    ];
    setUndoStack([...undoStack, tiles]);
    setRedoStack([]);
    setTiles(newTiles);
    setEmptyIndex(index);
    setMoves((prev) => prev + 1);

    if (checkWin(newTiles)) {
      setIsActive(false);
      setIsWin(true);
    }
  };

  const checkWin = (arr) => {
    const total = size * size;
    for (let i = 0; i < total - 1; i++) {
      if (arr[i] !== i + 1) return false;
    }
    return true;
  };

  const undo = () => {
    if (undoStack.length === 0 || isLose) return;
    const prev = undoStack.pop();
    setRedoStack([...redoStack, tiles]);
    setTiles(prev);
    setEmptyIndex(prev.indexOf(null));
    setUndoStack([...undoStack]);
  };

  const redo = () => {
    if (redoStack.length === 0 || isLose) return;
    const next = redoStack.pop();
    setUndoStack([...undoStack, tiles]);
    setTiles(next);
    setEmptyIndex(next.indexOf(null));
    setRedoStack([...redoStack]);
  };

  const showHint = () => {
    if (isWin || isLose) return;
    const index = tiles.findIndex((val, i) => val !== null && val !== i + 1);
    if (index !== -1) {
      setHintTile(tiles[index]);
      setTimeout(() => setHintTile(null), 2000);
    }
  };

  const handleLevelChange = (lvl) => {
    setLevel(lvl);
    if (lvl === "easy") setSize(3);
    if (lvl === "medium") setSize(4);
    if (lvl === "hard") setSize(5);
    setShowLevelMenu(false);
  };

  const formatTime = (t) => {
    const minutes = Math.floor(t / 60);
    const seconds = t % 60;
    return `${minutes}:${seconds < 10 ? "0" + seconds : seconds}`;
  };

  return (
    <div className="game">
      <div className="rainbow-bg"></div>

      <div className="controls">
        <h1>🧩 Number Puzzle</h1>

        <div className="stats">
          <p>⏱ Time Left: {formatTime(timeLeft)}</p>
          <p>🔢 Moves: {moves}</p>
        </div>

        <div className="buttons">
          <div className="dropdown">
            <button onClick={() => setShowLevelMenu(!showLevelMenu)}>🎮 Level</button>
            {showLevelMenu && (
              <div className="submenu">
                <button onClick={() => handleLevelChange("easy")}>Easy (2 min)</button>
                <button onClick={() => handleLevelChange("medium")}>Medium (4 min)</button>
                <button onClick={() => handleLevelChange("hard")}>Hard (6 min)</button>
              </div>
            )}
          </div>

          <button onClick={() => resetGame(size)}>
            <FaPlay /> Restart
          </button>

          <button onClick={() => setIsActive(true)}>
            <FaPlay /> 
          </button>

          <button onClick={() => setIsActive(false)}>
            <FaStop /> 
          </button>

          <button onClick={undo}>
            <FaUndo /> 
          </button>

          <button onClick={redo}>
            <FaRedo /> 
          </button>

          <button onClick={showHint}>
            <FaLightbulb /> 
          </button>

          <button
          className="rules-btn"
          onClick={() => setShowRules(!showRules)}
        >
          📘 Rules
        </button>
        </div>
      </div>

      <div className="board-wrapper">
        {showRules && (
          <>
            <div className="rules-backdrop" onClick={() => setShowRules(false)}></div>
            <div className="rules-card">
            <h2 className="rules-title">🧩 Number Puzzle – How to Play</h2>

            <section className="rules-section">
              <h3>🎯 Objective</h3>
              <p>
                Arrange all numbered tiles in <strong>ascending order</strong> (1 → 8, 1 → 15, or 1 → 24)
                with the empty space in the <strong>bottom-right corner</strong>.
              </p>
            </section>

            <section className="rules-section">
              <h3>🧠 Game Rules</h3>
              <ul>
                <li>Only tiles adjacent (up, down, left, or right) to the empty space can move.</li>
                <li>
                  Levels:
                  <ul className="sub-list">
                    <li><strong>Easy:</strong> 3×3 (1 → 8) – 2 minutes</li>
                    <li><strong>Medium:</strong> 4×4 (1 → 15) – 4 minutes</li>
                    <li><strong>Hard:</strong> 5×5 (1 → 24) – 6 minutes</li>
                  </ul>
                </li>
                <li>The timer starts when you press <strong>Start</strong>.</li>
                <li>When all tiles are arranged in order → 🎉 <strong>You Win!</strong></li>
                <li>If time runs out → ❌ <strong>You Lose!</strong></li>
              </ul>
            </section>

            <section className="rules-section">
              <h3>🕹️ Instructions</h3>
              <ol>
                <li>Select a level and press <strong>Start</strong>.</li>
                <li>Click or drag tiles next to the empty space to move them.</li>
                <li>Use <strong>Undo</strong>, <strong>Redo</strong>, or <strong>Hint</strong> to assist.</li>
                <li>Press <strong>Restart</strong> to reshuffle and begin again.</li>
              </ol>
            </section>
            <button className="close-btn" onClick={() => setShowRules(false)}>
              ✖ Close
            </button>
            </div>
          </>
        )}
      </div>

      {/* Puzzle Grid */}
      <div
        className={`board size-${size} ${isWin ? "win" : ""}`}
      >
        {tiles.map((val, i) => (
          <div
            key={i}
            className={`tile ${hintTile === val ? "hint" : ""} ${
              val === null ? "empty" : ""
            }`}
            onClick={() => moveTile(i)}
          >
            {val}
          </div>
        ))}
      </div>

      {isWin && <div className="win-message">🎉 You Win! 🎉</div>}
      {isLose && <div className="lose-message">❌ Time’s Up! You Lose! 😢</div>}
    </div>
  );
};

export default Board;
