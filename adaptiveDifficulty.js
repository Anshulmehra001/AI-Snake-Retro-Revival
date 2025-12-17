/**
 * AdaptiveDifficultyController Class - Dynamic Difficulty Adjustment
 * Adjusts game speed and difficulty based on player skill level and performance
 * Requirements: 4.1, 4.2, 4.3, 4.4, 4.5
 */
class AdaptiveDifficultyController {
    constructor(performanceAnalyzer) {
        this.performanceAnalyzer = performanceAnalyzer;
        
        // Base speed settings for each skill level (milliseconds per move)
        this.baseSpeedMap = {
            'beginner': 80,
            'intermediate': 60,
            'advanced': 40,
            'expert': 40
        };
        
        // Current game speed
        this.currentSpeed = 150; // Default starting speed
        this.baseSpeed = 150;
        
        // Speed adjustment tracking
        this.speedDecrements = 0;
        this.maxSpeedDecrements = 50; // Prevent speed from getting too fast
        
        // Difficulty display
        this.difficultyName = 'Adaptive';
        
        // Game state tracking
        this.isGameActive = false;
    }

    /**
     * Update difficulty based on performance metrics
     * @param {Object} performanceMetrics - Current performance metrics
     */
    update(performanceMetrics) {
        if (!performanceMetrics) {
            return;
        }
        
        const skillLevel = performanceMetrics.skillLevel || 'beginner';
        
        // Update base speed based on skill level
        this.adjustForSkillLevel(skillLevel);
        
        // Update difficulty display name
        this.updateDifficultyName(skillLevel, performanceMetrics);
    }

    /**
     * Adjust base speed for detected skill level
     * @param {string} skillLevel - Player skill level
     */
    adjustForSkillLevel(skillLevel) {
        const newBaseSpeed = this.baseSpeedMap[skillLevel] || this.baseSpeedMap['beginner'];
        
        // Only update base speed if it's different
        if (this.baseSpeed !== newBaseSpeed) {
            this.baseSpeed = newBaseSpeed;
            
            // If game is not active, update current speed to new base
            if (!this.isGameActive) {
                this.currentSpeed = this.baseSpeed;
                this.speedDecrements = 0;
            }
        }
    }

    /**
     * Handle food consumption - gradually increase speed during gameplay
     */
    onFoodConsumed() {
        if (!this.isGameActive) {
            return;
        }
        
        // Gradually decrease move interval by 2ms (increase speed)
        if (this.speedDecrements < this.maxSpeedDecrements) {
            this.currentSpeed = Math.max(20, this.currentSpeed - 2); // Minimum 20ms
            this.speedDecrements++;
        }
    }

    /**
     * Handle new game start - reset speed to base level
     */
    onNewGame() {
        this.isGameActive = true;
        this.currentSpeed = this.baseSpeed;
        this.speedDecrements = 0;
    }

    /**
     * Handle game over - mark game as inactive
     */
    onGameOver() {
        this.isGameActive = false;
    }

    /**
     * Get current game speed
     * @returns {number} Current speed in milliseconds per move
     */
    getCurrentSpeed() {
        return this.currentSpeed;
    }

    /**
     * Get difficulty display name
     * @returns {string} Human-readable difficulty name
     */
    getDifficultyName() {
        return this.difficultyName;
    }

    /**
     * Update difficulty display name based on skill level and performance
     * @param {string} skillLevel - Current skill level
     * @param {Object} metrics - Performance metrics
     */
    updateDifficultyName(skillLevel, metrics) {
        const speedCategory = this.getSpeedCategory();
        
        // Create descriptive difficulty name
        switch (skillLevel) {
            case 'beginner':
                this.difficultyName = `Gentle (${speedCategory})`;
                break;
            case 'intermediate':
                this.difficultyName = `Moderate (${speedCategory})`;
                break;
            case 'advanced':
                this.difficultyName = `Challenging (${speedCategory})`;
                break;
            case 'expert':
                this.difficultyName = `Expert (${speedCategory})`;
                break;
            default:
                this.difficultyName = `Adaptive (${speedCategory})`;
        }
    }

    /**
     * Get speed category for display
     * @returns {string} Speed category description
     */
    getSpeedCategory() {
        if (this.currentSpeed >= 80) {
            return 'Slow';
        } else if (this.currentSpeed >= 60) {
            return 'Medium';
        } else if (this.currentSpeed >= 40) {
            return 'Fast';
        } else {
            return 'Very Fast';
        }
    }

    /**
     * Get detailed difficulty information
     * @returns {Object} Difficulty information
     */
    getDifficultyInfo() {
        return {
            currentSpeed: this.currentSpeed,
            baseSpeed: this.baseSpeed,
            speedDecrements: this.speedDecrements,
            difficultyName: this.difficultyName,
            speedCategory: this.getSpeedCategory(),
            isGameActive: this.isGameActive
        };
    }

    /**
     * Manually set speed (for testing or special modes)
     * @param {number} speed - Speed in milliseconds per move
     */
    setSpeed(speed) {
        if (speed >= 20 && speed <= 200) {
            this.currentSpeed = speed;
        }
    }

    /**
     * Reset to default settings
     */
    reset() {
        this.currentSpeed = 150;
        this.baseSpeed = 150;
        this.speedDecrements = 0;
        this.difficultyName = 'Adaptive';
        this.isGameActive = false;
    }

    /**
     * Get recommended speed for a specific skill level (static method)
     * @param {string} skillLevel - Skill level
     * @returns {number} Recommended base speed
     */
    static getRecommendedSpeed(skillLevel) {
        const speedMap = {
            'beginner': 80,
            'intermediate': 60,
            'advanced': 40,
            'expert': 40
        };
        
        return speedMap[skillLevel] || speedMap['beginner'];
    }

    /**
     * Calculate speed progression for a given number of food consumptions
     * @param {number} baseSpeed - Starting speed
     * @param {number} foodCount - Number of food items consumed
     * @returns {number} Final speed after progression
     */
    static calculateProgressedSpeed(baseSpeed, foodCount) {
        const decrementPerFood = 2;
        const minSpeed = 20;
        const maxDecrements = 50;
        
        const actualDecrements = Math.min(foodCount, maxDecrements);
        const finalSpeed = Math.max(minSpeed, baseSpeed - (actualDecrements * decrementPerFood));
        
        return finalSpeed;
    }
}