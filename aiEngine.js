/**
 * AIEngine Class - Main AI Controller
 * Integrates all AI components and manages AI update cycle
 * Requirements: 3.1, 9.1, 9.2, 9.3
 */
class AIEngine {
    constructor(grid) {
        this.grid = grid;
        
        // Initialize AI components
        this.performanceAnalyzer = new PerformanceAnalyzer();
        this.difficultyController = new AdaptiveDifficultyController(this.performanceAnalyzer);
        this.foodPlacer = new SmartFoodPlacer(grid);
        this.commentaryGenerator = new AICommentaryGenerator();
        
        // AI update cycle timing (150ms intervals)
        this.updateInterval = 150;
        this.lastUpdateTime = 0;
        this.isActive = false;
        
        // Game state tracking
        this.currentGameState = null;
        this.gameStartTime = null;
        
        // AI state for persistence
        this.aiState = {
            currentDifficulty: 'Adaptive',
            detectedPattern: 'Learning...',
            lastCommentary: '',
            commentaryHistory: [],
            adaptationLevel: 0
        };
        
        // Load persisted AI state
        this.loadAIState();
        
        console.log('🤖 AI Engine initialized successfully');
    }

    /**
     * Main AI update cycle - called every 150ms
     * @param {Object} gameState - Current game state from GameEngine
     */
    update(gameState) {
        const currentTime = Date.now();
        
        // Only update at specified intervals
        if (currentTime - this.lastUpdateTime < this.updateInterval) {
            return;
        }
        
        this.lastUpdateTime = currentTime;
        this.currentGameState = gameState;
        
        if (!this.isActive) {
            return;
        }
        
        // Get current performance metrics
        const metrics = this.performanceAnalyzer.getMetrics();
        
        // Update difficulty controller
        this.difficultyController.update(metrics);
        
        // Update commentary generator
        this.commentaryGenerator.update(gameState, metrics);
        
        // Update AI state for display
        this.updateAIState(metrics);
        
        // Update UI with AI information
        this.updateUI();
    }

    /**
     * Handle game events from GameEngine
     * @param {string} event - Event type
     * @param {Object} data - Event data
     */
    onGameEvent(event, data) {
        console.log(`🤖 AI Event: ${event}`, data);
        
        switch (event) {
            case 'gameStart':
                this.onGameStart(data);
                break;
            case 'gameOver':
                this.onGameOver(data);
                break;
            case 'foodConsumed':
                this.onFoodConsumed(data);
                break;
            case 'movement':
                this.onMovement(data);
                break;
            case 'pause':
                this.onPause(data);
                break;
            case 'resume':
                this.onResume(data);
                break;
        }
        
        // Forward events to commentary generator
        this.commentaryGenerator.onEvent(event, data);
    }

    /**
     * Handle game start event
     * @param {Object} data - Game start data
     */
    onGameStart(data) {
        this.isActive = true;
        this.gameStartTime = Date.now();
        
        // Record event in performance analyzer
        this.performanceAnalyzer.recordEvent('gameStart', data);
        
        // Notify difficulty controller
        this.difficultyController.onNewGame();
        
        // Update AI state
        this.aiState.lastCommentary = this.commentaryGenerator.getCurrentMessage();
        
        console.log('🤖 AI Engine activated for new game');
    }

    /**
     * Handle game over event
     * @param {Object} data - Game over data
     */
    onGameOver(data) {
        const survivalTime = this.gameStartTime ? Date.now() - this.gameStartTime : 0;
        
        // Enrich data with survival time
        const enrichedData = {
            ...data,
            survivalTime
        };
        
        // Record event in performance analyzer
        this.performanceAnalyzer.recordEvent('gameOver', enrichedData);
        
        // Notify difficulty controller
        this.difficultyController.onGameOver();
        
        // Update adaptation level based on games played
        const metrics = this.performanceAnalyzer.getMetrics();
        this.aiState.adaptationLevel = Math.min(1.0, metrics.gamesPlayed / 10);
        
        // Save AI state
        this.saveAIState();
        
        console.log(`🤖 Game over analysis complete. Survival time: ${survivalTime}ms`);
    }

    /**
     * Handle food consumption event
     * @param {Object} data - Food consumption data
     */
    onFoodConsumed(data) {
        // Record event in performance analyzer
        this.performanceAnalyzer.recordEvent('foodConsumed', data);
        
        // Notify difficulty controller to increase speed
        this.difficultyController.onFoodConsumed();
        
        console.log('🤖 Food consumption analyzed');
    }

    /**
     * Handle movement event
     * @param {Object} data - Movement data (x, y, direction)
     */
    onMovement(data) {
        // Record movement for pattern analysis
        this.performanceAnalyzer.recordEvent('movement', data);
    }

    /**
     * Handle pause event
     * @param {Object} data - Pause data
     */
    onPause(data) {
        // AI can continue analyzing during pause
        console.log('🤖 Game paused - AI analysis continues');
    }

    /**
     * Handle resume event
     * @param {Object} data - Resume data
     */
    onResume(data) {
        console.log('🤖 Game resumed - AI analysis active');
    }

    /**
     * Get optimal food position using smart placement AI
     * @param {Snake} snake - Current snake instance
     * @returns {Object} Optimal food position {x, y}
     */
    getOptimalFoodPosition(snake) {
        const metrics = this.performanceAnalyzer.getMetrics();
        const skillLevel = metrics.skillLevel || 'beginner';
        const movementPatterns = metrics.movementPatterns || [];
        
        const position = this.foodPlacer.getPosition(snake, skillLevel, movementPatterns);
        
        console.log(`🤖 Smart food placement: ${position.x}, ${position.y} (skill: ${skillLevel})`);
        return position;
    }

    /**
     * Get current game speed from difficulty controller
     * @returns {number} Current speed in milliseconds
     */
    getCurrentSpeed() {
        return this.difficultyController.getCurrentSpeed();
    }

    /**
     * Get current AI commentary message
     * @returns {string} Current commentary message
     */
    getCurrentCommentary() {
        return this.commentaryGenerator.getCurrentMessage();
    }

    /**
     * Get current AI state for UI display
     * @returns {Object} AI state information
     */
    getAIState() {
        return {
            ...this.aiState,
            skillLevel: this.performanceAnalyzer.getSkillLevel(),
            gamesPlayed: this.performanceAnalyzer.getMetrics().gamesPlayed,
            currentSpeed: this.difficultyController.getCurrentSpeed(),
            difficultyInfo: this.difficultyController.getDifficultyInfo()
        };
    }

    /**
     * Update AI state based on current metrics
     * @param {Object} metrics - Performance metrics
     */
    updateAIState(metrics) {
        // Update difficulty display
        this.aiState.currentDifficulty = this.difficultyController.getDifficultyName();
        
        // Update detected pattern
        const playerPreference = metrics.playerPreference || 'balanced';
        this.aiState.detectedPattern = this.formatPatternDisplay(playerPreference, metrics);
        
        // Update commentary
        const currentCommentary = this.commentaryGenerator.getCurrentMessage();
        if (currentCommentary && currentCommentary !== this.aiState.lastCommentary) {
            this.aiState.lastCommentary = currentCommentary;
            
            // Add to history
            this.aiState.commentaryHistory.push({
                message: currentCommentary,
                timestamp: Date.now()
            });
            
            // Keep only last 10 messages
            if (this.aiState.commentaryHistory.length > 10) {
                this.aiState.commentaryHistory.shift();
            }
        }
    }

    /**
     * Format pattern display for UI
     * @param {string} preference - Player preference
     * @param {Object} metrics - Performance metrics
     * @returns {string} Formatted pattern display
     */
    formatPatternDisplay(preference, metrics) {
        if (metrics.gamesPlayed < 3) {
            return 'Learning your style...';
        }
        
        const skillLevel = metrics.skillLevel || 'beginner';
        const preferenceMap = {
            'edge-runner': 'Edge Runner',
            'center-player': 'Center Player',
            'balanced': 'Balanced Player'
        };
        
        const formattedPreference = preferenceMap[preference] || 'Analyzing...';
        const capitalizedSkill = skillLevel.charAt(0).toUpperCase() + skillLevel.slice(1);
        
        return `${capitalizedSkill} ${formattedPreference}`;
    }

    /**
     * Update UI elements with AI information
     */
    updateUI() {
        // Update AI commentary
        const commentary = this.getCurrentCommentary();
        if (commentary && window.updateAICommentary) {
            window.updateAICommentary(commentary);
        }
        
        // Update AI stats
        if (window.updateAIStats) {
            window.updateAIStats(
                this.aiState.currentDifficulty,
                this.aiState.detectedPattern
            );
        }
    }

    /**
     * Save AI state using robust data storage
     */
    saveAIState() {
        if (!window.dataStorage) {
            console.warn('DataStorage not available, using fallback');
            this.saveAIStateFallback();
            return;
        }

        const success = window.dataStorage.save(
            window.dataStorage.keys.AI_STATE, 
            this.aiState
        );

        if (success) {
            console.log('🤖 AI state saved successfully');
        } else {
            console.warn('🤖 AI state save failed, trying fallback');
            this.saveAIStateFallback();
        }
    }

    /**
     * Load AI state using robust data storage
     */
    loadAIState() {
        if (!window.dataStorage) {
            console.warn('DataStorage not available, using fallback');
            this.loadAIStateFallback();
            return;
        }

        const defaultAIState = {
            currentDifficulty: 'Adaptive',
            detectedPattern: 'Learning...',
            lastCommentary: '',
            commentaryHistory: [],
            adaptationLevel: 0
        };

        const loadedState = window.dataStorage.load(
            window.dataStorage.keys.AI_STATE, 
            defaultAIState
        );

        if (loadedState) {
            this.aiState = {
                ...this.aiState,
                ...loadedState
            };
            console.log('🤖 AI state loaded successfully');
        } else {
            console.log('🤖 Using default AI state');
        }
    }

    /**
     * Fallback save method for when DataStorage is unavailable
     */
    saveAIStateFallback() {
        try {
            const dataToSave = {
                aiState: this.aiState,
                timestamp: Date.now(),
                version: '1.0'
            };
            
            localStorage.setItem('snakeAIState', JSON.stringify(dataToSave));
            console.log('🤖 AI state saved via fallback');
        } catch (error) {
            console.warn('🤖 Fallback save also failed:', error);
        }
    }

    /**
     * Fallback load method for when DataStorage is unavailable
     */
    loadAIStateFallback() {
        try {
            const savedData = localStorage.getItem('snakeAIState');
            
            if (savedData) {
                const parsed = JSON.parse(savedData);
                
                if (parsed.aiState) {
                    this.aiState = {
                        ...this.aiState,
                        ...parsed.aiState
                    };
                    
                    console.log('🤖 AI state loaded via fallback');
                }
            }
        } catch (error) {
            console.warn('🤖 Fallback load failed:', error);
            // Continue with default values
        }
    }

    /**
     * Reset AI state and all components
     */
    reset() {
        // Reset all AI components
        this.performanceAnalyzer.reset();
        this.difficultyController.reset();
        this.commentaryGenerator.reset();
        
        // Reset AI state
        this.aiState = {
            currentDifficulty: 'Adaptive',
            detectedPattern: 'Learning...',
            lastCommentary: '',
            commentaryHistory: [],
            adaptationLevel: 0
        };
        
        // Reset timing
        this.lastUpdateTime = 0;
        this.gameStartTime = null;
        this.isActive = false;
        
        // Clear stored data
        if (window.dataStorage) {
            window.dataStorage.remove(window.dataStorage.keys.AI_STATE);
        } else {
            try {
                localStorage.removeItem('snakeAIState');
            } catch (error) {
                console.warn('🤖 Failed to clear AI state:', error);
            }
        }
        
        console.log('🤖 AI Engine reset complete');
    }

    /**
     * Get comprehensive AI analytics for debugging
     * @returns {Object} Complete AI analytics
     */
    getAnalytics() {
        return {
            performanceMetrics: this.performanceAnalyzer.getMetrics(),
            difficultyInfo: this.difficultyController.getDifficultyInfo(),
            commentaryStats: this.commentaryGenerator.getStats(),
            aiState: this.aiState,
            isActive: this.isActive,
            adaptationLevel: this.aiState.adaptationLevel
        };
    }

    /**
     * Force AI to provide specific commentary
     * @param {string} situation - Commentary situation
     * @param {Object} context - Additional context
     */
    triggerCommentary(situation, context = {}) {
        const message = this.commentaryGenerator.generateContextualMessage(situation, context);
        if (message) {
            this.commentaryGenerator.setMessage(message);
            this.updateUI();
        }
    }
}