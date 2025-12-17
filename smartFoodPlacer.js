/**
 * SmartFoodPlacer Class - Intelligent Food Placement AI
 * Places food strategically based on player skill level and movement patterns
 * Requirements: 5.1, 5.4, 5.5
 */
class SmartFoodPlacer {
    constructor(grid) {
        this.grid = grid;
        
        // Safety margins for different skill levels
        this.safetyMargins = {
            'beginner': 2,      // Stay 2 cells away from walls
            'intermediate': 1,   // Stay 1 cell away from walls
            'advanced': 0,      // Can place anywhere
            'expert': 0         // Can place anywhere
        };
        
        // Challenge factors for different skill levels
        this.challengeFactors = {
            'beginner': 0.2,     // 20% challenging positions
            'intermediate': 0.4, // 40% challenging positions
            'advanced': 0.7,     // 70% challenging positions
            'expert': 0.8        // 80% challenging positions
        };
    }

    /**
     * Get optimal food position based on snake, skill level, and movement patterns
     * @param {Snake} snake - Current snake instance
     * @param {string} skillLevel - Player skill level ('beginner', 'intermediate', 'advanced', 'expert')
     * @param {Array} movementPatterns - Array of recent movement patterns
     * @returns {Object} Food position {x, y}
     */
    getPosition(snake, skillLevel = 'beginner', movementPatterns = []) {
        // Get all available positions (not occupied by snake)
        const occupiedPositions = snake.getOccupiedPositions();
        let availablePositions = this.grid.getAvailablePositions(occupiedPositions);
        
        if (availablePositions.length === 0) {
            // Game won - no available positions
            return { x: -1, y: -1 };
        }
        
        // Apply skill-based filtering
        availablePositions = this.filterBySkillLevel(availablePositions, skillLevel);
        
        if (availablePositions.length === 0) {
            // Fallback to any available position if filtering is too restrictive
            availablePositions = this.grid.getAvailablePositions(occupiedPositions);
        }
        
        // Apply pattern-responsive placement
        const preferredPositions = this.applyPatternResponse(
            availablePositions, 
            movementPatterns, 
            skillLevel
        );
        
        // Select final position based on challenge level
        return this.selectFinalPosition(
            preferredPositions.length > 0 ? preferredPositions : availablePositions,
            snake,
            skillLevel
        );
    }

    /**
     * Filter positions based on skill level safety requirements
     * @param {Array} positions - Available positions
     * @param {string} skillLevel - Player skill level
     * @returns {Array} Filtered positions
     */
    filterBySkillLevel(positions, skillLevel) {
        const safetyMargin = this.safetyMargins[skillLevel] || 0;
        
        if (safetyMargin === 0) {
            return positions; // No filtering for advanced/expert
        }
        
        // Filter out positions too close to walls
        return positions.filter(pos => {
            return pos.x >= safetyMargin && 
                   pos.x < this.grid.cols - safetyMargin &&
                   pos.y >= safetyMargin && 
                   pos.y < this.grid.rows - safetyMargin;
        });
    }

    /**
     * Apply pattern-responsive placement logic
     * @param {Array} positions - Available positions
     * @param {Array} movementPatterns - Recent movement patterns
     * @param {string} skillLevel - Player skill level
     * @returns {Array} Pattern-responsive positions
     */
    applyPatternResponse(positions, movementPatterns, skillLevel) {
        if (movementPatterns.length === 0) {
            return positions; // No pattern data available
        }
        
        // Calculate average edge preference from recent patterns
        const avgEdgePreference = movementPatterns.reduce(
            (sum, pattern) => sum + (pattern.edgePreference || 0.5), 
            0
        ) / movementPatterns.length;
        
        // If player shows strong edge-running preference (>0.7), encourage center play
        if (avgEdgePreference > 0.7) {
            const centerPositions = this.getCenterPositions(positions);
            
            // For beginners, be more gentle with center encouragement
            if (skillLevel === 'beginner') {
                // Only occasionally (30% chance) encourage center play
                if (Math.random() < 0.3 && centerPositions.length > 0) {
                    return centerPositions;
                }
            } else {
                // For intermediate+ players, more frequently encourage variety
                if (Math.random() < 0.6 && centerPositions.length > 0) {
                    return centerPositions;
                }
            }
        }
        
        // If player shows center preference (<0.3), occasionally encourage edge exploration
        if (avgEdgePreference < 0.3 && skillLevel !== 'beginner') {
            const edgePositions = this.getEdgePositions(positions);
            
            if (Math.random() < 0.4 && edgePositions.length > 0) {
                return edgePositions;
            }
        }
        
        return positions; // No pattern adjustment needed
    }

    /**
     * Get positions in the center area of the grid
     * @param {Array} positions - Available positions
     * @returns {Array} Center positions
     */
    getCenterPositions(positions) {
        const centerMargin = Math.floor(Math.min(this.grid.cols, this.grid.rows) * 0.25);
        
        return positions.filter(pos => {
            return pos.x >= centerMargin && 
                   pos.x < this.grid.cols - centerMargin &&
                   pos.y >= centerMargin && 
                   pos.y < this.grid.rows - centerMargin;
        });
    }

    /**
     * Get positions near the edges of the grid
     * @param {Array} positions - Available positions
     * @returns {Array} Edge positions
     */
    getEdgePositions(positions) {
        const edgeMargin = Math.floor(Math.min(this.grid.cols, this.grid.rows) * 0.25);
        
        return positions.filter(pos => {
            return pos.x < edgeMargin || 
                   pos.x >= this.grid.cols - edgeMargin ||
                   pos.y < edgeMargin || 
                   pos.y >= this.grid.rows - edgeMargin;
        });
    }

    /**
     * Select final position based on challenge level and strategy
     * @param {Array} positions - Candidate positions
     * @param {Snake} snake - Current snake instance
     * @param {string} skillLevel - Player skill level
     * @returns {Object} Selected position {x, y}
     */
    selectFinalPosition(positions, snake, skillLevel) {
        if (positions.length === 0) {
            return { x: -1, y: -1 };
        }
        
        const challengeFactor = this.challengeFactors[skillLevel] || 0.2;
        
        // Decide whether to create a challenging or easy placement
        const shouldChallenge = Math.random() < challengeFactor;
        
        if (shouldChallenge && skillLevel !== 'beginner') {
            return this.selectChallengingPosition(positions, snake);
        } else {
            return this.selectSafePosition(positions, snake);
        }
    }

    /**
     * Select a challenging position that creates interesting navigation
     * @param {Array} positions - Available positions
     * @param {Snake} snake - Current snake instance
     * @returns {Object} Challenging position
     */
    selectChallengingPosition(positions, snake) {
        const head = snake.getHead();
        
        // Calculate distances and select positions that require navigation skill
        const positionsWithDistance = positions.map(pos => ({
            ...pos,
            distance: this.calculateManhattanDistance(head, pos),
            navigationComplexity: this.calculateNavigationComplexity(pos, snake)
        }));
        
        // Sort by navigation complexity (higher is more challenging)
        positionsWithDistance.sort((a, b) => b.navigationComplexity - a.navigationComplexity);
        
        // Select from top 25% most challenging positions
        const challengingCount = Math.max(1, Math.floor(positionsWithDistance.length * 0.25));
        const challengingPositions = positionsWithDistance.slice(0, challengingCount);
        
        // Randomly select from challenging positions
        const randomIndex = Math.floor(Math.random() * challengingPositions.length);
        return challengingPositions[randomIndex];
    }

    /**
     * Select a safe, accessible position
     * @param {Array} positions - Available positions
     * @param {Snake} snake - Current snake instance
     * @returns {Object} Safe position
     */
    selectSafePosition(positions, snake) {
        const head = snake.getHead();
        
        // Calculate distances and select easily accessible positions
        const positionsWithDistance = positions.map(pos => ({
            ...pos,
            distance: this.calculateManhattanDistance(head, pos),
            accessibility: this.calculateAccessibility(pos, snake)
        }));
        
        // Sort by accessibility (higher is more accessible)
        positionsWithDistance.sort((a, b) => b.accessibility - a.accessibility);
        
        // Select from top 50% most accessible positions
        const accessibleCount = Math.max(1, Math.floor(positionsWithDistance.length * 0.5));
        const accessiblePositions = positionsWithDistance.slice(0, accessibleCount);
        
        // Randomly select from accessible positions
        const randomIndex = Math.floor(Math.random() * accessiblePositions.length);
        return accessiblePositions[randomIndex];
    }

    /**
     * Calculate Manhattan distance between two points
     * @param {Object} pos1 - First position {x, y}
     * @param {Object} pos2 - Second position {x, y}
     * @returns {number} Manhattan distance
     */
    calculateManhattanDistance(pos1, pos2) {
        return Math.abs(pos1.x - pos2.x) + Math.abs(pos1.y - pos2.y);
    }

    /**
     * Calculate navigation complexity for reaching a position
     * @param {Object} position - Target position
     * @param {Snake} snake - Current snake instance
     * @returns {number} Navigation complexity score (higher = more complex)
     */
    calculateNavigationComplexity(position, snake) {
        const head = snake.getHead();
        const body = snake.getBody();
        
        let complexity = 0;
        
        // Distance factor (farther = more complex)
        const distance = this.calculateManhattanDistance(head, position);
        complexity += distance * 0.5;
        
        // Wall proximity factor (closer to walls = more complex)
        const wallDistance = Math.min(
            position.x,
            this.grid.cols - 1 - position.x,
            position.y,
            this.grid.rows - 1 - position.y
        );
        complexity += (3 - wallDistance) * 2; // Higher score for positions closer to walls
        
        // Snake body proximity factor (closer to body = more complex)
        let minBodyDistance = Infinity;
        for (let i = 1; i < body.length; i++) { // Skip head
            const bodyDistance = this.calculateManhattanDistance(position, body[i]);
            minBodyDistance = Math.min(minBodyDistance, bodyDistance);
        }
        
        if (minBodyDistance < Infinity) {
            complexity += (5 - Math.min(minBodyDistance, 5)) * 1.5;
        }
        
        return complexity;
    }

    /**
     * Calculate accessibility score for a position
     * @param {Object} position - Target position
     * @param {Snake} snake - Current snake instance
     * @returns {number} Accessibility score (higher = more accessible)
     */
    calculateAccessibility(position, snake) {
        const head = snake.getHead();
        const body = snake.getBody();
        
        let accessibility = 100; // Start with high accessibility
        
        // Distance factor (closer = more accessible)
        const distance = this.calculateManhattanDistance(head, position);
        accessibility -= distance * 2;
        
        // Wall proximity factor (farther from walls = more accessible)
        const wallDistance = Math.min(
            position.x,
            this.grid.cols - 1 - position.x,
            position.y,
            this.grid.rows - 1 - position.y
        );
        accessibility += wallDistance * 3;
        
        // Snake body proximity factor (farther from body = more accessible)
        let minBodyDistance = Infinity;
        for (let i = 1; i < body.length; i++) { // Skip head
            const bodyDistance = this.calculateManhattanDistance(position, body[i]);
            minBodyDistance = Math.min(minBodyDistance, bodyDistance);
        }
        
        if (minBodyDistance < Infinity) {
            accessibility += Math.min(minBodyDistance, 10) * 2;
        }
        
        return Math.max(0, accessibility);
    }

    /**
     * Analyze player movement preferences from historical data
     * @param {Array} movements - Array of movement data
     * @returns {Object} Movement preference analysis
     */
    analyzePlayerPreferences(movements) {
        if (movements.length === 0) {
            return {
                edgePreference: 0.5,
                averageDistance: 0,
                preferredQuadrant: null
            };
        }
        
        // Calculate edge preference
        const edgeThreshold = 3;
        let edgeMovements = 0;
        
        movements.forEach(move => {
            const isNearEdge = 
                move.x < edgeThreshold || 
                move.x >= this.grid.cols - edgeThreshold ||
                move.y < edgeThreshold || 
                move.y >= this.grid.rows - edgeThreshold;
            
            if (isNearEdge) {
                edgeMovements++;
            }
        });
        
        const edgePreference = edgeMovements / movements.length;
        
        // Calculate average distance from center
        const centerX = this.grid.cols / 2;
        const centerY = this.grid.rows / 2;
        
        const totalDistance = movements.reduce((sum, move) => {
            return sum + Math.sqrt(
                Math.pow(move.x - centerX, 2) + Math.pow(move.y - centerY, 2)
            );
        }, 0);
        
        const averageDistance = totalDistance / movements.length;
        
        return {
            edgePreference,
            averageDistance,
            preferredQuadrant: this.detectPreferredQuadrant(movements)
        };
    }

    /**
     * Detect which quadrant of the grid the player prefers
     * @param {Array} movements - Array of movement data
     * @returns {string|null} Preferred quadrant ('top-left', 'top-right', 'bottom-left', 'bottom-right') or null
     */
    detectPreferredQuadrant(movements) {
        if (movements.length === 0) {
            return null;
        }
        
        const centerX = this.grid.cols / 2;
        const centerY = this.grid.rows / 2;
        
        const quadrantCounts = {
            'top-left': 0,
            'top-right': 0,
            'bottom-left': 0,
            'bottom-right': 0
        };
        
        movements.forEach(move => {
            if (move.x < centerX && move.y < centerY) {
                quadrantCounts['top-left']++;
            } else if (move.x >= centerX && move.y < centerY) {
                quadrantCounts['top-right']++;
            } else if (move.x < centerX && move.y >= centerY) {
                quadrantCounts['bottom-left']++;
            } else {
                quadrantCounts['bottom-right']++;
            }
        });
        
        // Find the quadrant with the most movements
        let maxCount = 0;
        let preferredQuadrant = null;
        
        Object.entries(quadrantCounts).forEach(([quadrant, count]) => {
            if (count > maxCount) {
                maxCount = count;
                preferredQuadrant = quadrant;
            }
        });
        
        // Only return a preference if it's significantly higher (>40% of movements)
        if (maxCount > movements.length * 0.4) {
            return preferredQuadrant;
        }
        
        return null;
    }

    /**
     * Ensure food placement avoids unfair situations
     * @param {Snake} snake - Current snake instance
     * @param {Object} position - Proposed food position
     * @returns {boolean} True if position is fair
     */
    avoidUnfairPlacements(snake, position) {
        // Check if position overlaps with snake
        if (snake.checkPositionCollision(position.x, position.y)) {
            return false;
        }
        
        // Check if position is immediately adjacent to snake head (might be unfair)
        const head = snake.getHead();
        const distance = this.calculateManhattanDistance(head, position);
        
        // Positions immediately adjacent to head might be too easy/unfair
        if (distance === 1) {
            return false;
        }
        
        // Position is fair
        return true;
    }

    /**
     * Create a challenging path scenario for skilled players
     * @param {Snake} snake - Current snake instance
     * @param {string} skillLevel - Player skill level
     * @returns {Object|null} Challenging position or null if not applicable
     */
    createChallengingPath(snake, skillLevel) {
        if (skillLevel === 'beginner' || skillLevel === 'intermediate') {
            return null; // Don't create challenging paths for lower skill levels
        }
        
        const head = snake.getHead();
        const body = snake.getBody();
        
        // Find positions that require navigating around the snake's body
        const occupiedPositions = snake.getOccupiedPositions();
        const availablePositions = this.grid.getAvailablePositions(occupiedPositions);
        
        // Look for positions that are "behind" the snake body relative to the head
        const challengingPositions = availablePositions.filter(pos => {
            // Check if there's snake body between head and this position
            return this.hasObstaclesBetween(head, pos, body);
        });
        
        if (challengingPositions.length === 0) {
            return null;
        }
        
        // Select a random challenging position
        const randomIndex = Math.floor(Math.random() * challengingPositions.length);
        return challengingPositions[randomIndex];
    }

    /**
     * Check if there are obstacles (snake body) between two positions
     * @param {Object} start - Start position
     * @param {Object} end - End position
     * @param {Array} obstacles - Array of obstacle positions (snake body)
     * @returns {boolean} True if obstacles exist between positions
     */
    hasObstaclesBetween(start, end, obstacles) {
        // Simple line-of-sight check
        const dx = Math.sign(end.x - start.x);
        const dy = Math.sign(end.y - start.y);
        
        let current = { x: start.x + dx, y: start.y + dy };
        
        while (current.x !== end.x || current.y !== end.y) {
            // Check if current position has an obstacle
            if (obstacles.some(obs => obs.x === current.x && obs.y === current.y)) {
                return true;
            }
            
            // Move towards end position
            if (current.x !== end.x) {
                current.x += dx;
            }
            if (current.y !== end.y) {
                current.y += dy;
            }
            
            // Prevent infinite loop
            if (Math.abs(current.x - start.x) > this.grid.cols || 
                Math.abs(current.y - start.y) > this.grid.rows) {
                break;
            }
        }
        
        return false;
    }
}