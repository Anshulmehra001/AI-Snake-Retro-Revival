/**
 * PerformanceAnalyzer Class - AI Performance Analysis
 * Tracks player behavior, analyzes performance, and classifies skill level
 * Requirements: 3.1, 3.2, 3.3, 3.4, 3.5
 */
class PerformanceAnalyzer {
    constructor() {
        // Event recording system
        this.events = [];
        this.currentGameEvents = [];
        this.gameStartTime = null;
        
        // Movement pattern tracking
        this.movementHistory = [];
        this.currentGameMovements = [];
        
        // Performance metrics storage
        this.metrics = {
            gamesPlayed: 0,
            totalScore: 0,
            averageScore: 0,
            totalSurvivalTime: 0,
            averageSurvivalTime: 0,
            recentScores: [],
            deathCauses: {
                wall: 0,
                self: 0
            },
            movementPatterns: []
        };
        
        // Skill level classification
        this.skillLevel = 'beginner';
        
        // Load persisted data
        this.loadData();
    }

    /**
     * Record a game event with timestamp and context
     * @param {string} eventType - Type of event ('gameStart', 'foodConsumed', 'gameOver', 'movement')
     * @param {Object} data - Event data
     */
    recordEvent(eventType, data) {
        const event = {
            type: eventType,
            timestamp: Date.now(),
            data: { ...data }
        };
        
        this.events.push(event);
        this.currentGameEvents.push(event);
        
        // Handle specific event types
        switch (eventType) {
            case 'gameStart':
                this.onGameStart(data);
                break;
            case 'foodConsumed':
                this.onFoodConsumed(data);
                break;
            case 'gameOver':
                this.onGameOver(data);
                break;
            case 'movement':
                this.onMovement(data);
                break;
        }
    }

    /**
     * Handle game start event
     * @param {Object} data - Game start data
     */
    onGameStart(data) {
        this.gameStartTime = Date.now();
        this.currentGameEvents = [];
        this.currentGameMovements = [];
    }

    /**
     * Handle food consumption event
     * @param {Object} data - Food consumption data (score, survivalTime)
     */
    onFoodConsumed(data) {
        const survivalTime = this.gameStartTime ? Date.now() - this.gameStartTime : 0;
        
        // Record event with survival time and score context
        const enrichedData = {
            ...data,
            survivalTime,
            score: data.score || 0
        };
        
        // Store enriched event
        this.currentGameEvents[this.currentGameEvents.length - 1].data = enrichedData;
    }

    /**
     * Handle movement event
     * @param {Object} data - Movement data (x, y, direction)
     */
    onMovement(data) {
        this.currentGameMovements.push({
            x: data.x,
            y: data.y,
            direction: data.direction,
            timestamp: Date.now()
        });
    }

    /**
     * Handle game over event and calculate metrics
     * @param {Object} data - Game over data (score, level, length, cause)
     */
    onGameOver(data) {
        const survivalTime = this.gameStartTime ? Date.now() - this.gameStartTime : 0;
        
        // Update games played
        this.metrics.gamesPlayed++;
        
        // Update score metrics
        this.metrics.totalScore += data.score || 0;
        this.metrics.recentScores.push(data.score || 0);
        
        // Keep only last 10 scores
        if (this.metrics.recentScores.length > 10) {
            this.metrics.recentScores.shift();
        }
        
        // Calculate average score
        this.metrics.averageScore = this.metrics.totalScore / this.metrics.gamesPlayed;
        
        // Update survival time metrics
        this.metrics.totalSurvivalTime += survivalTime;
        this.metrics.averageSurvivalTime = this.metrics.totalSurvivalTime / this.metrics.gamesPlayed;
        
        // Update death causes
        if (data.cause === 'wall') {
            this.metrics.deathCauses.wall++;
        } else if (data.cause === 'self') {
            this.metrics.deathCauses.self++;
        }
        
        // Analyze movement patterns for this game
        const pattern = this.analyzeMovementPattern(this.currentGameMovements);
        if (pattern) {
            this.metrics.movementPatterns.push(pattern);
            
            // Keep only last 5 patterns
            if (this.metrics.movementPatterns.length > 5) {
                this.metrics.movementPatterns.shift();
            }
        }
        
        // Update skill level classification if we have enough games
        if (this.metrics.gamesPlayed >= 3) {
            this.updateSkillLevel();
        }
        
        // Persist data
        this.saveData();
    }

    /**
     * Analyze movement pattern from movement history
     * @param {Array} movements - Array of movement data
     * @returns {Object} Movement pattern analysis
     */
    analyzeMovementPattern(movements) {
        if (movements.length < 10) {
            return null; // Not enough data
        }
        
        // Calculate edge preference (0-1 ratio)
        // Assuming grid is 30x20 (600/20 x 400/20)
        const gridCols = 30;
        const gridRows = 20;
        const edgeThreshold = 3; // Within 3 cells of edge
        
        let edgeMovements = 0;
        let centerMovements = 0;
        
        movements.forEach(move => {
            const isNearEdge = 
                move.x < edgeThreshold || 
                move.x >= gridCols - edgeThreshold ||
                move.y < edgeThreshold || 
                move.y >= gridRows - edgeThreshold;
            
            if (isNearEdge) {
                edgeMovements++;
            } else {
                centerMovements++;
            }
        });
        
        const totalMovements = edgeMovements + centerMovements;
        const edgePreference = totalMovements > 0 ? edgeMovements / totalMovements : 0.5;
        
        // Calculate direction changes per minute
        let directionChanges = 0;
        for (let i = 1; i < movements.length; i++) {
            if (movements[i].direction !== movements[i - 1].direction) {
                directionChanges++;
            }
        }
        
        const timeSpan = movements.length > 1 
            ? (movements[movements.length - 1].timestamp - movements[0].timestamp) / 1000 / 60 
            : 1;
        const directionChangesPerMinute = directionChanges / timeSpan;
        
        return {
            edgePreference,
            directionChanges: directionChangesPerMinute,
            timestamp: Date.now()
        };
    }

    /**
     * Update skill level classification based on performance metrics
     */
    updateSkillLevel() {
        const avgScore = this.metrics.averageScore;
        const avgSurvivalTime = this.metrics.averageSurvivalTime / 1000; // Convert to seconds
        const recentAvgScore = this.metrics.recentScores.length > 0
            ? this.metrics.recentScores.reduce((a, b) => a + b, 0) / this.metrics.recentScores.length
            : 0;
        
        // Skill level classification logic
        // Based on average score and survival time
        
        if (recentAvgScore >= 200 && avgSurvivalTime >= 120) {
            this.skillLevel = 'expert';
        } else if (recentAvgScore >= 120 && avgSurvivalTime >= 60) {
            this.skillLevel = 'advanced';
        } else if (recentAvgScore >= 50 && avgSurvivalTime >= 30) {
            this.skillLevel = 'intermediate';
        } else {
            this.skillLevel = 'beginner';
        }
    }

    /**
     * Get current skill level
     * @returns {string} Skill level ('beginner', 'intermediate', 'advanced', 'expert')
     */
    getSkillLevel() {
        return this.skillLevel;
    }

    /**
     * Get movement patterns
     * @returns {Array} Array of movement patterns
     */
    getMovementPatterns() {
        return this.metrics.movementPatterns;
    }

    /**
     * Get detected player preference (edge vs center)
     * @returns {string} 'edge-runner', 'center-player', or 'balanced'
     */
    getPlayerPreference() {
        if (this.metrics.movementPatterns.length === 0) {
            return 'balanced';
        }
        
        // Calculate average edge preference from recent patterns
        const avgEdgePreference = this.metrics.movementPatterns.reduce(
            (sum, pattern) => sum + pattern.edgePreference, 
            0
        ) / this.metrics.movementPatterns.length;
        
        if (avgEdgePreference > 0.7) {
            return 'edge-runner';
        } else if (avgEdgePreference < 0.3) {
            return 'center-player';
        } else {
            return 'balanced';
        }
    }

    /**
     * Get all performance metrics
     * @returns {Object} Performance metrics
     */
    getMetrics() {
        return {
            ...this.metrics,
            skillLevel: this.skillLevel,
            playerPreference: this.getPlayerPreference()
        };
    }

    /**
     * Calculate efficiency score (0-1)
     * @returns {number} Efficiency score
     */
    calculateEfficiency() {
        if (this.metrics.gamesPlayed === 0) {
            return 0;
        }
        
        // Efficiency based on score per survival time
        const scorePerSecond = this.metrics.averageScore / (this.metrics.averageSurvivalTime / 1000);
        
        // Normalize to 0-1 range (assuming max efficiency is 2 points per second)
        return Math.min(scorePerSecond / 2, 1);
    }

    /**
     * Save data using robust data storage
     */
    saveData() {
        if (!window.dataStorage) {
            console.warn('DataStorage not available, using fallback');
            this.saveDataFallback();
            return;
        }

        const dataToSave = {
            metrics: this.metrics,
            skillLevel: this.skillLevel,
            timestamp: Date.now()
        };

        const success = window.dataStorage.save(
            window.dataStorage.keys.PERFORMANCE_DATA, 
            dataToSave
        );

        if (!success) {
            console.warn('Performance data save failed, trying fallback');
            this.saveDataFallback();
        }
    }

    /**
     * Load data using robust data storage
     */
    loadData() {
        if (!window.dataStorage) {
            console.warn('DataStorage not available, using fallback');
            this.loadDataFallback();
            return;
        }

        const defaultData = {
            metrics: {
                gamesPlayed: 0,
                totalScore: 0,
                averageScore: 0,
                totalSurvivalTime: 0,
                averageSurvivalTime: 0,
                recentScores: [],
                deathCauses: { wall: 0, self: 0 },
                movementPatterns: []
            },
            skillLevel: 'beginner'
        };

        const loadedData = window.dataStorage.load(
            window.dataStorage.keys.PERFORMANCE_DATA, 
            defaultData
        );

        if (loadedData) {
            // Restore metrics with validation
            if (loadedData.metrics && typeof loadedData.metrics === 'object') {
                this.metrics = {
                    ...this.metrics,
                    ...loadedData.metrics
                };

                // Validate critical arrays
                if (!Array.isArray(this.metrics.recentScores)) {
                    this.metrics.recentScores = [];
                }
                if (!Array.isArray(this.metrics.movementPatterns)) {
                    this.metrics.movementPatterns = [];
                }
                if (!this.metrics.deathCauses || typeof this.metrics.deathCauses !== 'object') {
                    this.metrics.deathCauses = { wall: 0, self: 0 };
                }
            }
            
            // Restore skill level with validation
            if (loadedData.skillLevel && 
                ['beginner', 'intermediate', 'advanced', 'expert'].includes(loadedData.skillLevel)) {
                this.skillLevel = loadedData.skillLevel;
            }

            console.log('📊 Performance data loaded successfully');
        } else {
            console.log('📊 Using default performance data');
        }
    }

    /**
     * Fallback save method for when DataStorage is unavailable
     */
    saveDataFallback() {
        try {
            const dataToSave = {
                metrics: this.metrics,
                skillLevel: this.skillLevel,
                timestamp: Date.now()
            };
            
            localStorage.setItem('snakePerformanceData', JSON.stringify(dataToSave));
        } catch (error) {
            console.warn('📊 Fallback save also failed:', error);
        }
    }

    /**
     * Fallback load method for when DataStorage is unavailable
     */
    loadDataFallback() {
        try {
            const savedData = localStorage.getItem('snakePerformanceData');
            
            if (savedData) {
                const parsed = JSON.parse(savedData);
                
                // Restore metrics
                if (parsed.metrics) {
                    this.metrics = {
                        ...this.metrics,
                        ...parsed.metrics
                    };
                }
                
                // Restore skill level
                if (parsed.skillLevel) {
                    this.skillLevel = parsed.skillLevel;
                }
            }
        } catch (error) {
            console.warn('📊 Fallback load failed:', error);
            // Continue with default values
        }
    }

    /**
     * Reset all data (for testing or user request)
     */
    reset() {
        this.events = [];
        this.currentGameEvents = [];
        this.gameStartTime = null;
        this.movementHistory = [];
        this.currentGameMovements = [];
        
        this.metrics = {
            gamesPlayed: 0,
            totalScore: 0,
            averageScore: 0,
            totalSurvivalTime: 0,
            averageSurvivalTime: 0,
            recentScores: [],
            deathCauses: {
                wall: 0,
                self: 0
            },
            movementPatterns: []
        };
        
        this.skillLevel = 'beginner';
        
        // Clear stored data
        if (window.dataStorage) {
            window.dataStorage.remove(window.dataStorage.keys.PERFORMANCE_DATA);
        } else {
            try {
                localStorage.removeItem('snakePerformanceData');
            } catch (error) {
                console.warn('📊 Failed to clear performance data:', error);
            }
        }
    }
}