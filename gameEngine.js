/**
 * GameEngine Class - Core game logic, state management, and rendering
 * Manages game loop, input handling, collision detection, and UI updates
 */
class GameEngine {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.cellSize = 20;
        
        // Initialize game components
        this.grid = new Grid(canvas.width, canvas.height, this.cellSize);
        this.snake = new Snake(
            Math.floor(this.grid.cols / 2), 
            Math.floor(this.grid.rows / 2)
        );
        
        // Initialize AI Engine
        this.aiEngine = new AIEngine(this.grid);
        
        // Enhanced game state management
        this.gameState = {
            isPlaying: false,
            isPaused: false,
            isGameOver: false,
            score: 0,
            level: 1,
            speed: 150, // milliseconds between moves
            lastMoveTime: 0,
            gameStartTime: null,
            pauseStartTime: null,
            totalPauseTime: 0,
            gameOverReason: null, // 'wall', 'self', or null
            previousState: null // For state transition validation
        };
        
        // Food position - use AI for smart placement
        this.food = this.generateFood();
        
        // Input handling
        this.setupInputHandlers();
        
        // UI elements
        this.scoreElement = document.getElementById('score');
        this.highScoreElement = document.getElementById('highScore');
        this.levelElement = document.getElementById('level');
        
        // Load high score using robust storage
        this.loadHighScore();
        this.updateUI();
        
        // Game loop
        this.gameLoop = this.gameLoop.bind(this);
        this.isRunning = false;
        
        // Make AI Engine globally accessible
        window.aiEngine = this.aiEngine;
    }

    /**
     * Set up keyboard and touch input handlers
     */
    setupInputHandlers() {
        // Make canvas focusable for keyboard input
        this.canvas.tabIndex = 0;
        this.canvas.focus();
        
        // Keyboard event listener
        document.addEventListener('keydown', (event) => {
            this.handleInput(event.key);
        });
        
        // Button event listeners
        document.getElementById('startBtn').addEventListener('click', () => {
            this.start();
            this.canvas.focus();
        });
        
        document.getElementById('pauseBtn').addEventListener('click', () => {
            this.togglePause();
            this.canvas.focus();
        });
        
        document.getElementById('resetBtn').addEventListener('click', () => {
            this.reset();
            this.canvas.focus();
        });
        
        // Mobile touch controls
        this.setupMobileControls();
        
        // Touch swipe controls on canvas
        this.setupSwipeControls();
    }

    /**
     * Set up mobile D-pad controls
     */
    setupMobileControls() {
        const dpadButtons = document.querySelectorAll('.dpad-btn');
        
        dpadButtons.forEach(button => {
            // Touch events for mobile
            button.addEventListener('touchstart', (e) => {
                e.preventDefault();
                const direction = button.dataset.direction;
                this.handleDirectionInput(direction);
                button.classList.add('active');
            });
            
            button.addEventListener('touchend', (e) => {
                e.preventDefault();
                button.classList.remove('active');
            });
            
            // Click events for desktop testing
            button.addEventListener('click', (e) => {
                e.preventDefault();
                const direction = button.dataset.direction;
                this.handleDirectionInput(direction);
            });
        });
    }

    /**
     * Set up swipe controls on canvas
     */
    setupSwipeControls() {
        let touchStartX = 0;
        let touchStartY = 0;
        let touchEndX = 0;
        let touchEndY = 0;
        
        const minSwipeDistance = 30;
        
        this.canvas.addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
            touchStartY = e.changedTouches[0].screenY;
        }, { passive: true });
        
        this.canvas.addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            touchEndY = e.changedTouches[0].screenY;
            this.handleSwipe(touchStartX, touchStartY, touchEndX, touchEndY, minSwipeDistance);
        }, { passive: true });
    }

    /**
     * Handle swipe gesture
     */
    handleSwipe(startX, startY, endX, endY, minDistance) {
        const deltaX = endX - startX;
        const deltaY = endY - startY;
        
        // Check if swipe is long enough
        if (Math.abs(deltaX) < minDistance && Math.abs(deltaY) < minDistance) {
            return;
        }
        
        // Determine direction based on larger delta
        if (Math.abs(deltaX) > Math.abs(deltaY)) {
            // Horizontal swipe
            if (deltaX > 0) {
                this.handleDirectionInput('right');
            } else {
                this.handleDirectionInput('left');
            }
        } else {
            // Vertical swipe
            if (deltaY > 0) {
                this.handleDirectionInput('down');
            } else {
                this.handleDirectionInput('up');
            }
        }
    }

    /**
     * Handle direction input from any source
     */
    handleDirectionInput(direction) {
        switch (direction) {
            case 'up':
                this.snake.setDirection('up');
                break;
            case 'down':
                this.snake.setDirection('down');
                break;
            case 'left':
                this.snake.setDirection('left');
                break;
            case 'right':
                this.snake.setDirection('right');
                break;
        }
    }

    /**
     * Handle keyboard input
     * @param {string} key - The pressed key
     */
    handleInput(key) {
        // Direction controls
        switch (key.toLowerCase()) {
            case 'arrowup':
            case 'w':
                this.handleDirectionInput('up');
                break;
            case 'arrowdown':
            case 's':
                this.handleDirectionInput('down');
                break;
            case 'arrowleft':
            case 'a':
                this.handleDirectionInput('left');
                break;
            case 'arrowright':
            case 'd':
                this.handleDirectionInput('right');
                break;
            case ' ':
            case 'spacebar':
                if (this.gameState.isGameOver) {
                    this.start();
                } else {
                    this.togglePause();
                }
                break;
            case 'p':
                this.togglePause();
                break;
            case 'r':
                this.reset();
                break;
        }
    }

    /**
     * Start a new game with comprehensive state management
     */
    start() {
        // Store previous state for validation
        this.gameState.previousState = { ...this.gameState };
        
        if (this.gameState.isGameOver) {
            this.reset();
        }
        
        // Validate state transition
        if (this.gameState.isPlaying && !this.gameState.isPaused && !this.gameState.isGameOver) {
            console.warn('Game is already running');
            return;
        }
        
        // Set new game state
        this.gameState.isPlaying = true;
        this.gameState.isPaused = false;
        this.gameState.isGameOver = false;
        this.gameState.gameStartTime = Date.now();
        this.gameState.totalPauseTime = 0;
        this.gameState.gameOverReason = null;
        
        // Get initial speed from AI difficulty controller
        this.gameState.speed = this.aiEngine.getCurrentSpeed();
        
        // Notify AI Engine of game start
        this.aiEngine.onGameEvent('gameStart', {
            timestamp: this.gameState.gameStartTime
        });
        
        if (!this.isRunning) {
            this.isRunning = true;
            this.gameLoop();
        }
        
        this.updateButtons();
        
        // Announce to screen readers
        if (window.announceToScreenReader) {
            window.announceToScreenReader('Game started. Use arrow keys or WASD to control the snake.');
        }
        
        console.log('Game started at:', new Date(this.gameState.gameStartTime).toISOString());
    }

    /**
     * Toggle pause state with comprehensive state management
     */
    togglePause() {
        // Validate that we can pause/resume
        if (!this.gameState.isPlaying || this.gameState.isGameOver) {
            console.warn('Cannot pause: game is not playing or is game over');
            return;
        }
        
        // Store previous state for validation
        this.gameState.previousState = { ...this.gameState };
        
        const currentTime = Date.now();
        
        if (this.gameState.isPaused) {
            // Resume game
            this.gameState.isPaused = false;
            
            // Calculate pause duration and add to total
            if (this.gameState.pauseStartTime) {
                const pauseDuration = currentTime - this.gameState.pauseStartTime;
                this.gameState.totalPauseTime += pauseDuration;
                this.gameState.pauseStartTime = null;
            }
            
            // Notify AI Engine of resume
            this.aiEngine.onGameEvent('resume', { 
                timestamp: currentTime,
                totalPauseTime: this.gameState.totalPauseTime
            });
            
            // Announce to screen readers
            if (window.announceToScreenReader) {
                window.announceToScreenReader('Game resumed');
            }
            
            console.log('Game resumed at:', new Date(currentTime).toISOString());
        } else {
            // Pause game
            this.gameState.isPaused = true;
            this.gameState.pauseStartTime = currentTime;
            
            // Notify AI Engine of pause
            this.aiEngine.onGameEvent('pause', { 
                timestamp: currentTime,
                totalPauseTime: this.gameState.totalPauseTime
            });
            
            // Announce to screen readers
            if (window.announceToScreenReader) {
                window.announceToScreenReader('Game paused');
            }
            
            console.log('Game paused at:', new Date(currentTime).toISOString());
        }
        
        this.updateButtons();
    }

    /**
     * Reset game to initial state with comprehensive state management
     */
    reset() {
        // Store previous state for validation
        const previousState = { ...this.gameState };
        
        // Reset to initial state
        this.gameState = {
            isPlaying: false,
            isPaused: false,
            isGameOver: false,
            score: 0,
            level: 1,
            speed: 150,
            lastMoveTime: 0,
            gameStartTime: null,
            pauseStartTime: null,
            totalPauseTime: 0,
            gameOverReason: null,
            previousState: previousState
        };
        
        // Reset snake to center
        this.snake.reset(
            Math.floor(this.grid.cols / 2), 
            Math.floor(this.grid.rows / 2)
        );
        
        // Generate new food
        this.food = this.generateFood();
        
        // Notify AI Engine of reset
        this.aiEngine.onGameEvent('reset', {
            timestamp: Date.now(),
            previousScore: previousState.score,
            previousLevel: previousState.level
        });
        
        this.updateUI();
        this.updateButtons();
        this.render();
        
        console.log('Game reset to initial state');
    }

    /**
     * Main game loop
     */
    gameLoop() {
        if (!this.isRunning) return;
        
        const currentTime = Date.now();
        
        if (this.gameState.isPlaying && !this.gameState.isPaused && !this.gameState.isGameOver) {
            if (currentTime - this.gameState.lastMoveTime >= this.gameState.speed) {
                this.update();
                this.gameState.lastMoveTime = currentTime;
            }
            
            // Update AI Engine with current game state
            this.aiEngine.update(this.getGameState());
            
            // Update AI state display in UI
            if (window.updateAIStateDisplay) {
                window.updateAIStateDisplay(this.aiEngine.getAIState());
            }
        }
        
        this.render();
        requestAnimationFrame(this.gameLoop);
    }

    /**
     * Update game logic
     */
    update() {
        // Move snake
        const newHead = this.snake.move();
        
        // Record movement for AI analysis
        this.aiEngine.onGameEvent('movement', {
            x: newHead.x,
            y: newHead.y,
            direction: this.snake.direction,
            timestamp: Date.now()
        });
        
        // Check wall collision
        if (this.grid.checkWallCollision(newHead.x, newHead.y)) {
            this.gameOver('wall');
            return;
        }
        
        // Check self collision
        if (this.snake.checkSelfCollision()) {
            this.gameOver('self');
            return;
        }
        
        // Check food collision
        if (this.snake.isHeadAt(this.food.x, this.food.y)) {
            this.eatFood();
        }
        
        // Update game speed from AI difficulty controller
        this.gameState.speed = this.aiEngine.getCurrentSpeed();
    }

    /**
     * Handle food consumption
     */
    eatFood() {
        this.snake.grow();
        this.gameState.score += 10;
        
        // Level progression every 5 segments
        const newLevel = Math.floor(this.snake.getLength() / 5) + 1;
        if (newLevel > this.gameState.level) {
            this.gameState.level = newLevel;
        }
        
        // Notify AI Engine of food consumption
        this.aiEngine.onGameEvent('foodConsumed', {
            score: this.gameState.score,
            level: this.gameState.level,
            snakeLength: this.snake.getLength(),
            timestamp: Date.now()
        });
        
        // Generate new food using AI smart placement
        this.food = this.generateFood();
        
        // Update high score if needed
        if (this.gameState.score > this.highScore) {
            this.highScore = this.gameState.score;
            this.saveHighScore();
            
            // Notify AI Engine of high score achievement
            this.aiEngine.onGameEvent('highScore', {
                score: this.gameState.score,
                previousHighScore: this.highScore
            });
        }
        
        this.updateUI();
    }

    /**
     * Generate food using AI smart placement or fallback to random
     * @returns {Object} Food position {x, y}
     */
    generateFood() {
        // Try AI smart placement first
        if (this.aiEngine) {
            const aiPosition = this.aiEngine.getOptimalFoodPosition(this.snake);
            if (aiPosition.x >= 0 && aiPosition.y >= 0) {
                return aiPosition;
            }
        }
        
        // Fallback to random placement
        const availablePositions = this.grid.getAvailablePositions(
            this.snake.getOccupiedPositions()
        );
        
        if (availablePositions.length === 0) {
            // Game won (entire grid filled)
            return { x: -1, y: -1 };
        }
        
        const randomIndex = Math.floor(Math.random() * availablePositions.length);
        return availablePositions[randomIndex];
    }

    /**
     * Handle game over with comprehensive state management
     * @param {string} cause - Cause of game over ('wall' or 'self')
     */
    gameOver(cause) {
        // Validate that we can transition to game over
        if (this.gameState.isGameOver) {
            console.warn('Game is already over');
            return;
        }
        
        // Store previous state for validation
        this.gameState.previousState = { ...this.gameState };
        
        const gameOverTime = Date.now();
        
        // Update game state
        this.gameState.isGameOver = true;
        this.gameState.isPlaying = false;
        this.gameState.isPaused = false;
        this.gameState.gameOverReason = cause;
        
        // Calculate total game duration
        const totalGameTime = this.gameState.gameStartTime ? 
            gameOverTime - this.gameState.gameStartTime - this.gameState.totalPauseTime : 0;
        
        // Store comprehensive game over data for AI analysis
        const gameData = {
            score: this.gameState.score,
            level: this.gameState.level,
            length: this.snake.getLength(),
            cause: cause,
            timestamp: gameOverTime,
            gameStartTime: this.gameState.gameStartTime,
            totalGameTime: totalGameTime,
            totalPauseTime: this.gameState.totalPauseTime,
            effectivePlayTime: Math.max(0, totalGameTime - this.gameState.totalPauseTime)
        };
        
        // Trigger AI analysis
        this.aiEngine.onGameEvent('gameOver', gameData);
        
        this.updateButtons();
        
        // Announce to screen readers
        if (window.announceToScreenReader) {
            const causeText = cause === 'wall' ? 'hit a wall' : 'collided with yourself';
            window.announceToScreenReader(`Game over. You ${causeText}. Final score: ${this.gameState.score}. Press space or start to play again.`);
        }
        
        console.log(`Game over: ${cause}. Duration: ${totalGameTime}ms, Score: ${this.gameState.score}`);
    }

    /**
     * Render the game
     */
    render() {
        // Clear canvas
        this.ctx.fillStyle = '#000000';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw grid lines (subtle)
        this.drawGrid();
        
        // Draw food
        this.drawFood();
        
        // Draw snake
        this.drawSnake();
        
        // Draw pause overlay if paused
        if (this.gameState.isPaused && !this.gameState.isGameOver) {
            this.drawPauseOverlay();
        }
        
        // Draw game over overlay if needed
        if (this.gameState.isGameOver) {
            this.drawGameOver();
        }
    }

    /**
     * Draw pause overlay with retro effects
     */
    drawPauseOverlay() {
        // Semi-transparent overlay
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Pulsing pause text
        const pulseAlpha = Math.sin(Date.now() / 400) * 0.3 + 0.7;
        
        this.ctx.shadowColor = '#ffaa00';
        this.ctx.shadowBlur = 15;
        this.ctx.fillStyle = `rgba(255, 170, 0, ${pulseAlpha})`;
        this.ctx.font = 'bold 42px Courier New';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText('PAUSED', this.canvas.width / 2, this.canvas.height / 2 - 20);
        
        // Instructions
        this.ctx.shadowBlur = 0;
        this.ctx.font = '18px Courier New';
        this.ctx.fillStyle = '#ccc';
        this.ctx.fillText(
            'Press P or Pause to resume', 
            this.canvas.width / 2, 
            this.canvas.height / 2 + 20
        );
        
        this.ctx.shadowBlur = 0;
        this.ctx.textBaseline = 'alphabetic';
    }

    /**
     * Draw subtle grid lines with retro effect
     */
    drawGrid() {
        this.ctx.strokeStyle = '#0a0a0a';
        this.ctx.lineWidth = 1;
        
        // Vertical lines
        for (let x = 0; x <= this.grid.cols; x++) {
            this.ctx.beginPath();
            this.ctx.moveTo(x * this.cellSize, 0);
            this.ctx.lineTo(x * this.cellSize, this.canvas.height);
            this.ctx.stroke();
        }
        
        // Horizontal lines
        for (let y = 0; y <= this.grid.rows; y++) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y * this.cellSize);
            this.ctx.lineTo(this.canvas.width, y * this.cellSize);
            this.ctx.stroke();
        }
        
        // Add subtle glow to grid borders for retro effect
        this.ctx.strokeStyle = 'rgba(0, 255, 65, 0.1)';
        this.ctx.lineWidth = 2;
        this.ctx.strokeRect(0, 0, this.canvas.width, this.canvas.height);
    }

    /**
     * Draw the food with retro pixel-perfect style
     */
    drawFood() {
        if (this.food.x < 0 || this.food.y < 0) return;
        
        const pixel = this.grid.gridToPixel(this.food.x, this.food.y);
        
        // Animated pulsing glow effect
        const pulseIntensity = Math.sin(Date.now() / 200) * 0.3 + 0.7;
        
        // Outer glow
        this.ctx.shadowColor = '#ff6b6b';
        this.ctx.shadowBlur = 15 * pulseIntensity;
        
        // Main food body - pixel-perfect square
        this.ctx.fillStyle = '#ff6b6b';
        this.ctx.fillRect(
            pixel.x + 2, 
            pixel.y + 2, 
            this.cellSize - 4, 
            this.cellSize - 4
        );
        
        // Inner highlight for depth
        this.ctx.shadowBlur = 0;
        this.ctx.fillStyle = `rgba(255, 150, 150, ${pulseIntensity})`;
        this.ctx.fillRect(
            pixel.x + 4, 
            pixel.y + 4, 
            this.cellSize - 8, 
            this.cellSize - 8
        );
        
        this.ctx.shadowBlur = 0;
    }

    /**
     * Draw the snake with retro pixel-perfect style and smooth gradient
     */
    drawSnake() {
        const body = this.snake.getBody();
        
        body.forEach((segment, index) => {
            const pixel = this.grid.gridToPixel(segment.x, segment.y);
            
            if (index === 0) {
                // Head - brightest green with strong glow
                this.ctx.shadowColor = '#00ff41';
                this.ctx.shadowBlur = 12;
                this.ctx.fillStyle = '#00ff41';
                
                // Main head
                this.ctx.fillRect(
                    pixel.x + 1, 
                    pixel.y + 1, 
                    this.cellSize - 2, 
                    this.cellSize - 2
                );
                
                // Inner highlight for 3D effect
                this.ctx.shadowBlur = 0;
                this.ctx.fillStyle = '#66ff88';
                this.ctx.fillRect(
                    pixel.x + 3, 
                    pixel.y + 3, 
                    this.cellSize - 6, 
                    this.cellSize - 6
                );
            } else {
                // Body - gradient from bright to dark based on position
                const bodyRatio = index / body.length;
                const brightness = 1 - (bodyRatio * 0.4); // Fade from 100% to 60%
                
                const r = Math.floor(0 * brightness);
                const g = Math.floor(204 * brightness);
                const b = Math.floor(51 * brightness);
                
                this.ctx.shadowBlur = 0;
                this.ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
                
                // Main body segment
                this.ctx.fillRect(
                    pixel.x + 1, 
                    pixel.y + 1, 
                    this.cellSize - 2, 
                    this.cellSize - 2
                );
                
                // Subtle highlight on body segments
                if (index % 2 === 0) {
                    this.ctx.fillStyle = `rgba(0, 255, 65, ${0.2 * brightness})`;
                    this.ctx.fillRect(
                        pixel.x + 2, 
                        pixel.y + 2, 
                        this.cellSize - 4, 
                        this.cellSize - 4
                    );
                }
            }
        });
        
        this.ctx.shadowBlur = 0;
    }

    /**
     * Draw game over overlay with retro effects
     */
    drawGameOver() {
        // Semi-transparent overlay with scanline effect
        this.ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Pulsing effect for game over text
        const pulseScale = Math.sin(Date.now() / 300) * 0.05 + 1;
        
        // Game over text with glow
        this.ctx.shadowColor = '#ff0066';
        this.ctx.shadowBlur = 20;
        this.ctx.fillStyle = '#ff0066';
        this.ctx.font = 'bold 48px Courier New';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        
        this.ctx.save();
        this.ctx.translate(this.canvas.width / 2, this.canvas.height / 2 - 30);
        this.ctx.scale(pulseScale, pulseScale);
        this.ctx.fillText('GAME OVER', 0, 0);
        this.ctx.restore();
        
        // Score display
        this.ctx.shadowBlur = 10;
        this.ctx.fillStyle = '#00ff41';
        this.ctx.shadowColor = '#00ff41';
        this.ctx.font = 'bold 28px Courier New';
        this.ctx.fillText(
            `Final Score: ${this.gameState.score}`, 
            this.canvas.width / 2, 
            this.canvas.height / 2 + 20
        );
        
        // High score indicator if achieved
        if (this.gameState.score === this.highScore && this.gameState.score > 0) {
            this.ctx.font = 'bold 20px Courier New';
            this.ctx.fillStyle = '#ffaa00';
            this.ctx.shadowColor = '#ffaa00';
            this.ctx.fillText(
                '★ NEW HIGH SCORE! ★', 
                this.canvas.width / 2, 
                this.canvas.height / 2 + 50
            );
        }
        
        // Instructions
        this.ctx.shadowBlur = 0;
        this.ctx.font = '16px Courier New';
        this.ctx.fillStyle = '#888';
        this.ctx.fillText(
            'Press SPACE or Start to play again', 
            this.canvas.width / 2, 
            this.canvas.height / 2 + 80
        );
        
        this.ctx.shadowBlur = 0;
        this.ctx.textBaseline = 'alphabetic';
    }

    /**
     * Update UI elements
     */
    updateUI() {
        this.scoreElement.textContent = this.gameState.score;
        this.highScoreElement.textContent = this.highScore;
        this.levelElement.textContent = this.gameState.level;
    }

    /**
     * Update button states based on comprehensive game state
     */
    updateButtons() {
        const startBtn = document.getElementById('startBtn');
        const pauseBtn = document.getElementById('pauseBtn');
        const resetBtn = document.getElementById('resetBtn');
        
        // Validate state before updating buttons
        if (!this.validateGameState()) {
            console.warn('Invalid game state detected during button update');
        }
        
        if (this.gameState.isGameOver) {
            startBtn.textContent = 'Start New Game';
            startBtn.disabled = false;
            pauseBtn.textContent = 'Pause';
            pauseBtn.disabled = true;
            resetBtn.disabled = false;
        } else if (this.gameState.isPlaying) {
            startBtn.textContent = 'Start Game';
            startBtn.disabled = true;
            pauseBtn.disabled = false;
            pauseBtn.textContent = this.gameState.isPaused ? 'Resume' : 'Pause';
            resetBtn.disabled = false;
        } else {
            startBtn.textContent = 'Start Game';
            startBtn.disabled = false;
            pauseBtn.textContent = 'Pause';
            pauseBtn.disabled = true;
            resetBtn.disabled = false;
        }
        
        // Add visual state indicators
        const gameContainer = document.querySelector('.game-container');
        if (gameContainer) {
            gameContainer.classList.remove('playing', 'paused', 'game-over');
            
            if (this.gameState.isGameOver) {
                gameContainer.classList.add('game-over');
            } else if (this.gameState.isPaused) {
                gameContainer.classList.add('paused');
            } else if (this.gameState.isPlaying) {
                gameContainer.classList.add('playing');
            }
        }
    }

    /**
     * Get current game state for AI analysis
     * @returns {Object} Current game state
     */
    getGameState() {
        return {
            ...this.gameState,
            snake: this.snake.getBody(),
            food: this.food,
            snakeLength: this.snake.getLength(),
            direction: this.snake.direction
        };
    }

    /**
     * Validate current game state consistency
     * @returns {boolean} True if state is valid
     */
    validateGameState() {
        const state = this.gameState;
        
        // Basic state validation
        if (state.isPlaying && state.isGameOver) {
            console.error('Invalid state: cannot be playing and game over simultaneously');
            return false;
        }
        
        if (state.isPaused && !state.isPlaying) {
            console.error('Invalid state: cannot be paused without playing');
            return false;
        }
        
        if (state.isPaused && state.isGameOver) {
            console.error('Invalid state: cannot be paused and game over simultaneously');
            return false;
        }
        
        // Score validation
        if (state.score < 0) {
            console.error('Invalid state: score cannot be negative');
            return false;
        }
        
        // Level validation
        if (state.level < 1) {
            console.error('Invalid state: level must be at least 1');
            return false;
        }
        
        // Speed validation
        if (state.speed <= 0) {
            console.error('Invalid state: speed must be positive');
            return false;
        }
        
        return true;
    }

    /**
     * Load high score using robust storage
     */
    loadHighScore() {
        if (window.dataStorage) {
            this.highScore = window.dataStorage.load(
                window.dataStorage.keys.HIGH_SCORE, 
                0
            );
        } else {
            // Fallback to localStorage
            try {
                this.highScore = parseInt(localStorage.getItem('snakeHighScore') || '0');
            } catch (error) {
                console.warn('Failed to load high score:', error);
                this.highScore = 0;
            }
        }
    }

    /**
     * Save high score using robust storage
     */
    saveHighScore() {
        if (window.dataStorage) {
            const success = window.dataStorage.save(
                window.dataStorage.keys.HIGH_SCORE, 
                this.highScore
            );
            
            if (!success) {
                console.warn('High score save failed, trying fallback');
                this.saveHighScoreFallback();
            }
        } else {
            this.saveHighScoreFallback();
        }
    }

    /**
     * Fallback method to save high score
     */
    saveHighScoreFallback() {
        try {
            localStorage.setItem('snakeHighScore', this.highScore.toString());
        } catch (error) {
            console.warn('High score fallback save failed:', error);
        }
    }

    /**
     * Get game statistics for display
     * @returns {Object} Game statistics
     */
    getGameStatistics() {
        const currentTime = Date.now();
        let totalGameTime = 0;
        let effectivePlayTime = 0;
        
        if (this.gameState.gameStartTime) {
            totalGameTime = currentTime - this.gameState.gameStartTime;
            effectivePlayTime = totalGameTime - this.gameState.totalPauseTime;
            
            // If currently paused, subtract current pause duration
            if (this.gameState.isPaused && this.gameState.pauseStartTime) {
                const currentPauseDuration = currentTime - this.gameState.pauseStartTime;
                effectivePlayTime -= currentPauseDuration;
            }
        }
        
        return {
            score: this.gameState.score,
            level: this.gameState.level,
            snakeLength: this.snake.getLength(),
            totalGameTime: Math.max(0, totalGameTime),
            effectivePlayTime: Math.max(0, effectivePlayTime),
            totalPauseTime: this.gameState.totalPauseTime,
            gameOverReason: this.gameState.gameOverReason,
            isPlaying: this.gameState.isPlaying,
            isPaused: this.gameState.isPaused,
            isGameOver: this.gameState.isGameOver
        };
    }
}