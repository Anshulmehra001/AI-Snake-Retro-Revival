/**
 * AICommentaryGenerator Class - AI Commentary and Coaching System
 * Provides contextual feedback, achievement recognition, and improvement detection
 * Requirements: 6.1, 6.2, 6.3, 6.4, 6.5
 */
class AICommentaryGenerator {
    constructor() {
        // Message history for uniqueness tracking
        this.messageHistory = [];
        this.maxHistorySize = 5; // Track last 5 messages for uniqueness
        
        // Current commentary state
        this.currentMessage = '';
        this.lastUpdateTime = 0;
        
        // Achievement tracking
        this.lastHighScore = 0;
        this.lastScore = 0;
        this.recentPerformance = [];
        this.strugglingCount = 0;
        
        // Message templates organized by context
        this.messageTemplates = {
            welcome: [
                "Welcome to AI Snake! Let's see what you've got! 🐍",
                "Ready to slither? I'll be watching your moves! 🎮",
                "Time to show off those snake skills! 🚀",
                "Let's play! I'm here to help you improve! ✨"
            ],
            highScore: [
                "🎉 NEW HIGH SCORE! You're on fire!",
                "🏆 Amazing! That's your best score yet!",
                "🌟 Incredible performance! New personal record!",
                "🎊 Outstanding! You've outdone yourself!"
            ],
            improvement: [
                "📈 Nice improvement! You're getting better!",
                "🔥 Great progress! Keep it up!",
                "⬆️ I can see you're learning! Well done!",
                "💪 Your skills are definitely improving!",
                "🎯 Better and better each game!"
            ],
            struggle: [
                "💡 Try staying away from the edges when you're learning!",
                "🎯 Focus on smooth movements - no need to rush!",
                "🧠 Plan your path ahead - think before you turn!",
                "🐌 Slow and steady wins the race! Take your time!",
                "🔄 Try using the center of the screen more often!",
                "⚡ Quick tip: Avoid sharp turns when you're moving fast!"
            ],
            encouragement: [
                "🌟 Don't give up! Every expert was once a beginner!",
                "💫 You're doing great! Keep practicing!",
                "🎮 Each game makes you better! Keep going!",
                "🚀 I believe in you! Try again!",
                "✨ Practice makes perfect! You've got this!"
            ],
            skillProgression: {
                beginner: [
                    "🌱 Great start! You're learning the basics!",
                    "📚 Nice work, beginner! Keep practicing!",
                    "🎯 Good job getting the hang of it!"
                ],
                intermediate: [
                    "🎯 Solid intermediate play! You're improving!",
                    "⚡ Nice moves! You're getting more confident!",
                    "🔥 Good intermediate skills showing!"
                ],
                advanced: [
                    "🏆 Advanced player detected! Impressive!",
                    "🌟 Your advanced skills are showing!",
                    "💎 Excellent advanced gameplay!"
                ],
                expert: [
                    "👑 Expert level achieved! You're a master!",
                    "🎖️ Incredible expert performance!",
                    "🏅 Master-level skills on display!"
                ]
            }
        };
        
        // Load previous high score for comparison
        this.loadHighScore();
    }

    /**
     * Update commentary based on current game state and metrics
     * @param {Object} gameState - Current game state
     * @param {Object} metrics - Performance metrics from PerformanceAnalyzer
     */
    update(gameState, metrics) {
        // Don't update too frequently (every 2 seconds max)
        const now = Date.now();
        if (now - this.lastUpdateTime < 2000) {
            return;
        }
        
        this.lastUpdateTime = now;
        
        // Check for various commentary triggers
        this.checkForHighScoreAchievement(gameState.score);
        this.checkForImprovement(metrics);
        this.checkForStrugglePattern(metrics);
        
        // Update skill level commentary if appropriate
        if (metrics.skillLevel && metrics.gamesPlayed >= 3) {
            this.updateSkillLevelCommentary(metrics.skillLevel);
        }
    }

    /**
     * Handle specific game events
     * @param {string} event - Event type
     * @param {Object} data - Event data
     */
    onEvent(event, data) {
        switch (event) {
            case 'gameStart':
                this.onGameStart();
                break;
            case 'gameOver':
                this.onGameOver(data);
                break;
            case 'foodConsumed':
                this.onFoodConsumed(data);
                break;
            case 'highScore':
                this.onHighScoreAchieved(data);
                break;
        }
    }

    /**
     * Handle game start event
     */
    onGameStart() {
        // Show welcome message occasionally
        if (Math.random() < 0.3) { // 30% chance
            this.setMessage(this.getRandomMessage('welcome'));
        }
    }

    /**
     * Handle game over event
     * @param {Object} data - Game over data
     */
    onGameOver(data) {
        this.lastScore = data.score || 0;
        this.recentPerformance.push({
            score: this.lastScore,
            survivalTime: data.survivalTime || 0,
            timestamp: Date.now()
        });
        
        // Keep only last 5 games for performance tracking
        if (this.recentPerformance.length > 5) {
            this.recentPerformance.shift();
        }
        
        // Check if this was a quick death (struggling)
        if (data.survivalTime && data.survivalTime < 10000) { // Less than 10 seconds
            this.strugglingCount++;
        } else {
            this.strugglingCount = Math.max(0, this.strugglingCount - 1);
        }
    }

    /**
     * Handle food consumption event
     * @param {Object} data - Food consumption data
     */
    onFoodConsumed(data) {
        // Occasional encouragement on food consumption
        if (data.score && data.score > 0 && Math.random() < 0.1) { // 10% chance
            this.setMessage("Nice catch! 🍎");
        }
    }

    /**
     * Handle high score achievement
     * @param {Object} data - High score data
     */
    onHighScoreAchieved(data) {
        this.setMessage(this.getRandomMessage('highScore'));
        this.lastHighScore = data.score;
        this.saveHighScore();
    }

    /**
     * Check for high score achievement
     * @param {number} currentScore - Current game score
     */
    checkForHighScoreAchievement(currentScore) {
        if (currentScore > this.lastHighScore) {
            this.onHighScoreAchieved({ score: currentScore });
        }
    }

    /**
     * Check for performance improvement
     * @param {Object} metrics - Performance metrics
     */
    checkForImprovement(metrics) {
        if (this.recentPerformance.length < 3) {
            return; // Need at least 3 games to detect improvement
        }
        
        // Compare recent average to older average
        const recentGames = this.recentPerformance.slice(-3);
        const olderGames = this.recentPerformance.slice(0, -3);
        
        if (olderGames.length === 0) {
            return;
        }
        
        const recentAvgScore = recentGames.reduce((sum, game) => sum + game.score, 0) / recentGames.length;
        const olderAvgScore = olderGames.reduce((sum, game) => sum + game.score, 0) / olderGames.length;
        
        // Check for significant improvement (20% or more)
        if (recentAvgScore > olderAvgScore * 1.2) {
            this.setMessage(this.getRandomMessage('improvement'));
        }
    }

    /**
     * Check for struggle patterns and provide helpful tips
     * @param {Object} metrics - Performance metrics
     */
    checkForStrugglePattern(metrics) {
        // If player has multiple quick deaths, provide tips
        if (this.strugglingCount >= 3) {
            this.setMessage(this.getRandomMessage('struggle'));
            this.strugglingCount = 0; // Reset after giving tip
        }
        
        // Check for specific struggle patterns based on death causes
        if (metrics.deathCauses) {
            const totalDeaths = metrics.deathCauses.wall + metrics.deathCauses.self;
            
            if (totalDeaths >= 5) {
                const wallDeathRatio = metrics.deathCauses.wall / totalDeaths;
                const selfDeathRatio = metrics.deathCauses.self / totalDeaths;
                
                // If mostly wall deaths, suggest staying away from edges
                if (wallDeathRatio > 0.7) {
                    this.setMessage("💡 I notice you hit walls often - try staying in the center!");
                }
                
                // If mostly self-collision deaths, suggest planning ahead
                if (selfDeathRatio > 0.7) {
                    this.setMessage("🧠 Plan your path ahead to avoid running into yourself!");
                }
            }
        }
    }

    /**
     * Update commentary based on skill level progression
     * @param {string} skillLevel - Current skill level
     */
    updateSkillLevelCommentary(skillLevel) {
        // Occasionally comment on skill level (10% chance)
        if (Math.random() < 0.1 && this.messageTemplates.skillProgression[skillLevel]) {
            this.setMessage(this.getRandomMessage('skillProgression', skillLevel));
        }
    }

    /**
     * Set a new commentary message (with uniqueness check)
     * @param {string} message - Message to set
     */
    setMessage(message) {
        // Check if message was used recently
        if (this.messageHistory.includes(message)) {
            return; // Don't repeat recent messages
        }
        
        this.currentMessage = message;
        
        // Add to history and maintain size limit
        this.messageHistory.push(message);
        if (this.messageHistory.length > this.maxHistorySize) {
            this.messageHistory.shift();
        }
    }

    /**
     * Get current commentary message
     * @returns {string} Current message
     */
    getCurrentMessage() {
        return this.currentMessage;
    }

    /**
     * Generate contextual message based on current situation
     * @param {string} situation - Current game situation
     * @param {Object} context - Additional context data
     * @returns {string} Generated message
     */
    generateContextualMessage(situation, context = {}) {
        switch (situation) {
            case 'gameStart':
                return this.getRandomMessage('welcome');
            
            case 'highScore':
                return this.getRandomMessage('highScore');
            
            case 'improvement':
                return this.getRandomMessage('improvement');
            
            case 'struggling':
                return this.getRandomMessage('struggle');
            
            case 'encouragement':
                return this.getRandomMessage('encouragement');
            
            case 'skillLevel':
                if (context.skillLevel && this.messageTemplates.skillProgression[context.skillLevel]) {
                    return this.getRandomMessage('skillProgression', context.skillLevel);
                }
                return this.getRandomMessage('encouragement');
            
            default:
                return '';
        }
    }

    /**
     * Get a random message from a category, ensuring uniqueness
     * @param {string} category - Message category
     * @param {string} subcategory - Optional subcategory
     * @returns {string} Random message
     */
    getRandomMessage(category, subcategory = null) {
        let messages;
        
        if (subcategory && this.messageTemplates[category][subcategory]) {
            messages = this.messageTemplates[category][subcategory];
        } else if (this.messageTemplates[category]) {
            messages = Array.isArray(this.messageTemplates[category]) 
                ? this.messageTemplates[category]
                : Object.values(this.messageTemplates[category]).flat();
        } else {
            return '';
        }
        
        // Filter out recently used messages
        const availableMessages = messages.filter(msg => !this.messageHistory.includes(msg));
        
        // If all messages were used recently, use any message
        const messagesToUse = availableMessages.length > 0 ? availableMessages : messages;
        
        // Return random message
        return messagesToUse[Math.floor(Math.random() * messagesToUse.length)];
    }

    /**
     * Clear current message
     */
    clearMessage() {
        this.currentMessage = '';
    }

    /**
     * Reset commentary state
     */
    reset() {
        this.messageHistory = [];
        this.currentMessage = '';
        this.lastUpdateTime = 0;
        this.recentPerformance = [];
        this.strugglingCount = 0;
    }

    /**
     * Load high score using robust storage
     */
    loadHighScore() {
        if (window.dataStorage) {
            this.lastHighScore = window.dataStorage.load(
                window.dataStorage.keys.HIGH_SCORE, 
                0
            );
        } else {
            // Fallback to localStorage
            try {
                const saved = localStorage.getItem('snakeHighScore');
                this.lastHighScore = saved ? parseInt(saved) : 0;
            } catch (error) {
                console.warn('Failed to load high score for commentary:', error);
                this.lastHighScore = 0;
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
                this.lastHighScore
            );
            
            if (!success) {
                console.warn('High score save failed for commentary, trying fallback');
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
            localStorage.setItem('snakeHighScore', this.lastHighScore.toString());
        } catch (error) {
            console.warn('Failed to save high score for commentary (fallback):', error);
        }
    }

    /**
     * Get commentary statistics for debugging
     * @returns {Object} Commentary statistics
     */
    getStats() {
        return {
            messageHistorySize: this.messageHistory.length,
            currentMessage: this.currentMessage,
            recentPerformanceCount: this.recentPerformance.length,
            strugglingCount: this.strugglingCount,
            lastHighScore: this.lastHighScore
        };
    }
}

// Export for Node.js testing
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AICommentaryGenerator;
}