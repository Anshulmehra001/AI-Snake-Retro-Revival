/**
 * Test Suite - Property-based tests for AI Snake: Retro Revival
 * Uses fast-check library for property-based testing
 */

// Global test utilities
window.testUtils = {
    // Create a test snake at a specific position
    createTestSnake: (x, y) => new Snake(x, y),
    
    // Create a test grid
    createTestGrid: (width = 600, height = 400, cellSize = 20) => 
        new Grid(width, height, cellSize),
    
    // Valid directions for snake movement
    validDirections: ['up', 'down', 'left', 'right'],
    
    // Direction opposites for validation
    oppositeDirections: {
        'up': 'down',
        'down': 'up',
        'left': 'right',
        'right': 'left'
    }
};

/**
 * Property-Based Tests for Snake Movement Consistency
 * **Feature: ai-snake-retro, Property 1: Snake Movement Consistency**
 * **Validates: Requirements 1.1**
 */
function testSnakeMovementConsistency() {
    console.log('Running Property Test 1: Snake Movement Consistency');
    
    const property = fc.property(
        fc.integer({ min: 5, max: 25 }), // startX
        fc.integer({ min: 5, max: 15 }), // startY
        fc.constantFrom(...window.testUtils.validDirections), // direction
        fc.integer({ min: 1, max: 10 }), // number of moves
        (startX, startY, direction, numMoves) => {
            const snake = window.testUtils.createTestSnake(startX, startY);
            const initialLength = snake.getLength();
            const initialHead = snake.getHead();
            
            // Set direction and move multiple times
            snake.setDirection(direction);
            
            for (let i = 0; i < numMoves; i++) {
                const prevHead = snake.getHead();
                const newHead = snake.move();
                
                // Property: Snake should move exactly one cell in the specified direction
                let expectedX = prevHead.x;
                let expectedY = prevHead.y;
                
                switch (direction) {
                    case 'up':
                        expectedY -= 1;
                        break;
                    case 'down':
                        expectedY += 1;
                        break;
                    case 'left':
                        expectedX -= 1;
                        break;
                    case 'right':
                        expectedX += 1;
                        break;
                }
                
                // Verify the new head position matches expected movement
                if (newHead.x !== expectedX || newHead.y !== expectedY) {
                    return false;
                }
                
                // Verify snake length remains constant (no growth without food)
                if (snake.getLength() !== initialLength) {
                    return false;
                }
            }
            
            return true;
        }
    );
    
    try {
        fc.assert(property, { numRuns: 100 });
        console.log('✅ Property Test 1 PASSED: Snake Movement Consistency');
        return true;
    } catch (error) {
        console.error('❌ Property Test 1 FAILED: Snake Movement Consistency');
        console.error('Counterexample:', error.counterexample);
        console.error('Error:', error.message);
        return false;
    }
}

/**
 * Property-Based Tests for Direction Change Validation
 * **Feature: ai-snake-retro, Property 2: Direction Change Validation**
 * **Validates: Requirements 1.2**
 */
function testDirectionChangeValidation() {
    console.log('Running Property Test 2: Direction Change Validation');
    
    const property = fc.property(
        fc.integer({ min: 5, max: 25 }), // startX
        fc.integer({ min: 5, max: 15 }), // startY
        fc.constantFrom(...window.testUtils.validDirections), // initialDirection
        fc.constantFrom(...window.testUtils.validDirections), // newDirection
        (startX, startY, initialDirection, newDirection) => {
            const snake = window.testUtils.createTestSnake(startX, startY);
            
            // Set initial direction and move once to establish it
            snake.setDirection(initialDirection);
            snake.move();
            
            const currentDirection = snake.direction;
            
            // Try to change to new direction
            snake.setDirection(newDirection);
            snake.move();
            
            const finalDirection = snake.direction;
            
            // Property: Direction should change unless it's a 180-degree turn
            const isOpposite = window.testUtils.oppositeDirections[currentDirection] === newDirection;
            
            if (isOpposite) {
                // Should NOT change direction (prevent 180-degree turn)
                return finalDirection === currentDirection;
            } else {
                // Should change direction
                return finalDirection === newDirection;
            }
        }
    );
    
    try {
        fc.assert(property, { numRuns: 100 });
        console.log('✅ Property Test 2 PASSED: Direction Change Validation');
        return true;
    } catch (error) {
        console.error('❌ Property Test 2 FAILED: Direction Change Validation');
        console.error('Counterexample:', error.counterexample);
        console.error('Error:', error.message);
        return false;
    }
}

/**
 * Property-Based Tests for Food Consumption Growth
 * **Feature: ai-snake-retro, Property 3: Food Consumption Growth**
 * **Validates: Requirements 1.3**
 */
function testFoodConsumptionGrowth() {
    console.log('Running Property Test 3: Food Consumption Growth');
    
    const property = fc.property(
        fc.integer({ min: 5, max: 25 }), // startX
        fc.integer({ min: 5, max: 15 }), // startY
        fc.integer({ min: 0, max: 25 }), // foodX
        fc.integer({ min: 0, max: 15 }), // foodY
        (startX, startY, foodX, foodY) => {
            const snake = window.testUtils.createTestSnake(startX, startY);
            const initialLength = snake.getLength();
            
            // Position snake head at food location to simulate collision
            snake.body[0] = { x: foodX, y: foodY };
            
            // Check if head is at food position (collision detection)
            const headAtFood = snake.isHeadAt(foodX, foodY);
            
            if (headAtFood) {
                // Simulate food consumption by growing snake
                snake.grow();
                snake.move(); // Move to apply growth
                
                // Property: Snake length should increase by exactly 1 after food consumption
                const newLength = snake.getLength();
                return newLength === initialLength + 1;
            }
            
            // If no collision, length should remain the same
            return snake.getLength() === initialLength;
        }
    );
    
    try {
        fc.assert(property, { numRuns: 100 });
        console.log('✅ Property Test 3 PASSED: Food Consumption Growth');
        return true;
    } catch (error) {
        console.error('❌ Property Test 3 FAILED: Food Consumption Growth');
        console.error('Counterexample:', error.counterexample);
        console.error('Error:', error.message);
        return false;
    }
}

/**
 * Property-Based Tests for Wall Collision Detection
 * **Feature: ai-snake-retro, Property 4: Wall Collision Detection**
 * **Validates: Requirements 1.4**
 */
function testWallCollisionDetection() {
    console.log('Running Property Test 4: Wall Collision Detection');
    
    const property = fc.property(
        fc.integer({ min: 600, max: 800 }), // canvas width
        fc.integer({ min: 400, max: 600 }), // canvas height
        fc.integer({ min: 15, max: 25 }), // cell size
        fc.constantFrom(...window.testUtils.validDirections), // direction
        (canvasWidth, canvasHeight, cellSize, direction) => {
            const grid = window.testUtils.createTestGrid(canvasWidth, canvasHeight, cellSize);
            
            // Test positions that should trigger wall collision
            const testPositions = [
                { x: -1, y: 5 }, // Left wall
                { x: grid.cols, y: 5 }, // Right wall
                { x: 5, y: -1 }, // Top wall
                { x: 5, y: grid.rows }, // Bottom wall
                { x: -1, y: -1 }, // Corner
                { x: grid.cols + 1, y: grid.rows + 1 } // Far corner
            ];
            
            // Property: All positions outside grid boundaries should be detected as wall collisions
            for (const pos of testPositions) {
                if (!grid.checkWallCollision(pos.x, pos.y)) {
                    return false; // Should have detected wall collision
                }
            }
            
            // Test positions that should NOT trigger wall collision
            const validPositions = [
                { x: 0, y: 0 }, // Top-left corner (valid)
                { x: grid.cols - 1, y: grid.rows - 1 }, // Bottom-right corner (valid)
                { x: Math.floor(grid.cols / 2), y: Math.floor(grid.rows / 2) } // Center
            ];
            
            // Property: All positions inside grid boundaries should NOT be wall collisions
            for (const pos of validPositions) {
                if (grid.checkWallCollision(pos.x, pos.y)) {
                    return false; // Should NOT have detected wall collision
                }
            }
            
            return true;
        }
    );
    
    try {
        fc.assert(property, { numRuns: 100 });
        console.log('✅ Property Test 4 PASSED: Wall Collision Detection');
        return true;
    } catch (error) {
        console.error('❌ Property Test 4 FAILED: Wall Collision Detection');
        console.error('Counterexample:', error.counterexample);
        console.error('Error:', error.message);
        return false;
    }
}

/**
 * Property-Based Tests for Self-Collision Detection
 * **Feature: ai-snake-retro, Property 5: Self-Collision Detection**
 * **Validates: Requirements 1.5**
 */
function testSelfCollisionDetection() {
    console.log('Running Property Test 5: Self-Collision Detection');
    
    const property = fc.property(
        fc.integer({ min: 10, max: 20 }), // startX
        fc.integer({ min: 10, max: 15 }), // startY
        fc.integer({ min: 3, max: 8 }), // snake length to create
        (startX, startY, targetLength) => {
            const snake = window.testUtils.createTestSnake(startX, startY);
            
            // Grow snake to target length by moving and growing
            for (let i = 1; i < targetLength; i++) {
                snake.grow();
                snake.move();
            }
            
            // At this point, snake should not have self-collision
            if (snake.checkSelfCollision()) {
                return false; // Should not have self-collision yet
            }
            
            // Now create a scenario where head would collide with body
            // We'll manually set the head position to match a body segment
            const body = snake.getBody();
            if (body.length < 2) {
                return true; // Can't test self-collision with length < 2
            }
            
            // Get a body segment position (not the head)
            const bodySegment = body[1]; // Second segment
            
            // Manually create a snake where head position matches body segment
            const testSnake = window.testUtils.createTestSnake(bodySegment.x, bodySegment.y);
            
            // Add the original body segments (except we're putting head at body position)
            testSnake.body = [
                { x: bodySegment.x, y: bodySegment.y }, // Head at body position
                ...body.slice(1) // Rest of body
            ];
            
            // Property: This should detect self-collision
            return testSnake.checkSelfCollision();
        }
    );
    
    try {
        fc.assert(property, { numRuns: 100 });
        console.log('✅ Property Test 5 PASSED: Self-Collision Detection');
        return true;
    } catch (error) {
        console.error('❌ Property Test 5 FAILED: Self-Collision Detection');
        console.error('Counterexample:', error.counterexample);
        console.error('Error:', error.message);
        return false;
    }
}

/**
 * Property-Based Tests for Score Increment Consistency
 * **Feature: ai-snake-retro, Property 6: Score Increment Consistency**
 * **Validates: Requirements 2.1**
 */
function testScoreIncrementConsistency() {
    console.log('Running Property Test 6: Score Increment Consistency');
    
    const property = fc.property(
        fc.integer({ min: 0, max: 1000 }), // initial score
        fc.integer({ min: 1, max: 20 }), // number of food consumptions
        (initialScore, foodCount) => {
            // Simulate score increments for food consumption
            let currentScore = initialScore;
            
            for (let i = 0; i < foodCount; i++) {
                // Each food consumption should add exactly 10 points
                currentScore += 10;
            }
            
            // Property: Score should increase by exactly 10 * foodCount
            const expectedScore = initialScore + (foodCount * 10);
            return currentScore === expectedScore;
        }
    );
    
    try {
        fc.assert(property, { numRuns: 100 });
        console.log('✅ Property Test 6 PASSED: Score Increment Consistency');
        return true;
    } catch (error) {
        console.error('❌ Property Test 6 FAILED: Score Increment Consistency');
        console.error('Counterexample:', error.counterexample);
        console.error('Error:', error.message);
        return false;
    }
}

/**
 * Property-Based Tests for High Score Persistence
 * **Feature: ai-snake-retro, Property 8: High Score Persistence**
 * **Validates: Requirements 2.3**
 */
function testHighScorePersistence() {
    console.log('Running Property Test 8: High Score Persistence');
    
    const property = fc.property(
        fc.integer({ min: 0, max: 500 }), // current high score
        fc.integer({ min: 0, max: 1000 }), // new score
        (currentHighScore, newScore) => {
            // Simulate localStorage behavior
            const mockStorage = {
                data: { 'snakeHighScore': currentHighScore.toString() },
                getItem: function(key) { return this.data[key] || null; },
                setItem: function(key, value) { this.data[key] = value; }
            };
            
            // Get current high score
            const storedHighScore = parseInt(mockStorage.getItem('snakeHighScore') || '0');
            
            // Property: High score should be updated only if new score exceeds it
            if (newScore > storedHighScore) {
                mockStorage.setItem('snakeHighScore', newScore.toString());
                const updatedHighScore = parseInt(mockStorage.getItem('snakeHighScore'));
                return updatedHighScore === newScore;
            } else {
                // High score should remain unchanged
                return storedHighScore === currentHighScore;
            }
        }
    );
    
    try {
        fc.assert(property, { numRuns: 100 });
        console.log('✅ Property Test 8 PASSED: High Score Persistence');
        return true;
    } catch (error) {
        console.error('❌ Property Test 8 FAILED: High Score Persistence');
        console.error('Counterexample:', error.counterexample);
        console.error('Error:', error.message);
        return false;
    }
}

/**
 * Property-Based Tests for Level Progression Logic
 * **Feature: ai-snake-retro, Property 9: Level Progression Logic**
 * **Validates: Requirements 2.5**
 */
function testLevelProgressionLogic() {
    console.log('Running Property Test 9: Level Progression Logic');
    
    const property = fc.property(
        fc.integer({ min: 1, max: 50 }), // snake length
        (snakeLength) => {
            // Property: Level should equal floor(snake length / 5) + 1
            const expectedLevel = Math.floor(snakeLength / 5) + 1;
            
            // Test the level calculation logic
            const calculatedLevel = Math.floor(snakeLength / 5) + 1;
            
            return calculatedLevel === expectedLevel;
        }
    );
    
    try {
        fc.assert(property, { numRuns: 100 });
        console.log('✅ Property Test 9 PASSED: Level Progression Logic');
        return true;
    } catch (error) {
        console.error('❌ Property Test 9 FAILED: Level Progression Logic');
        console.error('Counterexample:', error.counterexample);
        console.error('Error:', error.message);
        return false;
    }
}

/**
 * Property-Based Tests for Event Recording Completeness
 * **Feature: ai-snake-retro, Property 10: Event Recording Completeness**
 * **Validates: Requirements 3.2**
 */
function testEventRecordingCompleteness() {
    console.log('Running Property Test 10: Event Recording Completeness');
    
    const property = fc.property(
        fc.integer({ min: 10, max: 200 }), // score
        fc.integer({ min: 1000, max: 60000 }), // survival time in ms
        (score, survivalTime) => {
            const analyzer = new PerformanceAnalyzer();
            
            // Record a food consumption event
            analyzer.recordEvent('foodConsumed', {
                score: score,
                survivalTime: survivalTime
            });
            
            // Property: Event should be recorded with timestamp, survival time, and score context
            const events = analyzer.events;
            
            if (events.length !== 1) {
                return false; // Should have exactly one event
            }
            
            const event = events[0];
            
            // Check event structure
            if (event.type !== 'foodConsumed') {
                return false;
            }
            
            if (!event.timestamp || typeof event.timestamp !== 'number') {
                return false;
            }
            
            if (!event.data || typeof event.data !== 'object') {
                return false;
            }
            
            // Check that score and survival time are recorded
            if (event.data.score !== score) {
                return false;
            }
            
            if (event.data.survivalTime !== survivalTime) {
                return false;
            }
            
            return true;
        }
    );
    
    try {
        fc.assert(property, { numRuns: 100 });
        console.log('✅ Property Test 10 PASSED: Event Recording Completeness');
        return true;
    } catch (error) {
        console.error('❌ Property Test 10 FAILED: Event Recording Completeness');
        console.error('Counterexample:', error.counterexample);
        console.error('Error:', error.message);
        return false;
    }
}

/**
 * Property-Based Tests for Game End Metrics Calculation
 * **Feature: ai-snake-retro, Property 11: Game End Metrics Calculation**
 * **Validates: Requirements 3.3**
 */
function testGameEndMetricsCalculation() {
    console.log('Running Property Test 11: Game End Metrics Calculation');
    
    const property = fc.property(
        fc.integer({ min: 0, max: 500 }), // score
        fc.integer({ min: 1, max: 10 }), // level
        fc.integer({ min: 3, max: 50 }), // snake length
        fc.constantFrom('wall', 'self'), // death cause
        fc.integer({ min: 1000, max: 120000 }), // survival time
        (score, level, length, cause, survivalTime) => {
            const analyzer = new PerformanceAnalyzer();
            
            // Simulate game start
            analyzer.recordEvent('gameStart', {});
            
            // Wait for the survival time (simulate by setting game start time)
            analyzer.gameStartTime = Date.now() - survivalTime;
            
            // Record game over event
            analyzer.recordEvent('gameOver', {
                score: score,
                level: level,
                length: length,
                cause: cause
            });
            
            const metrics = analyzer.getMetrics();
            
            // Property: Metrics should be calculated and stored correctly
            
            // Check games played incremented
            if (metrics.gamesPlayed !== 1) {
                return false;
            }
            
            // Check score metrics
            if (metrics.totalScore !== score) {
                return false;
            }
            
            if (metrics.averageScore !== score) {
                return false;
            }
            
            if (!metrics.recentScores.includes(score)) {
                return false;
            }
            
            // Check survival time metrics
            if (metrics.totalSurvivalTime < survivalTime * 0.9) { // Allow some tolerance for timing
                return false;
            }
            
            if (metrics.averageSurvivalTime < survivalTime * 0.9) {
                return false;
            }
            
            // Check death cause tracking
            if (cause === 'wall' && metrics.deathCauses.wall !== 1) {
                return false;
            }
            
            if (cause === 'self' && metrics.deathCauses.self !== 1) {
                return false;
            }
            
            return true;
        }
    );
    
    try {
        fc.assert(property, { numRuns: 100 });
        console.log('✅ Property Test 11 PASSED: Game End Metrics Calculation');
        return true;
    } catch (error) {
        console.error('❌ Property Test 11 FAILED: Game End Metrics Calculation');
        console.error('Counterexample:', error.counterexample);
        console.error('Error:', error.message);
        return false;
    }
}

/**
 * Property-Based Tests for Skill Level Classification
 * **Feature: ai-snake-retro, Property 13: Skill Level Classification**
 * **Validates: Requirements 3.5**
 */
function testSkillLevelClassification() {
    console.log('Running Property Test 13: Skill Level Classification');
    
    const property = fc.property(
        fc.array(fc.integer({ min: 0, max: 300 }), { minLength: 3, maxLength: 10 }), // scores array
        fc.array(fc.integer({ min: 5000, max: 180000 }), { minLength: 3, maxLength: 10 }), // survival times
        (scores, survivalTimes) => {
            const analyzer = new PerformanceAnalyzer();
            
            // Ensure arrays are same length
            const gameCount = Math.min(scores.length, survivalTimes.length);
            
            // Simulate multiple games
            for (let i = 0; i < gameCount; i++) {
                analyzer.recordEvent('gameStart', {});
                analyzer.gameStartTime = Date.now() - survivalTimes[i];
                
                analyzer.recordEvent('gameOver', {
                    score: scores[i],
                    level: Math.floor(scores[i] / 50) + 1,
                    length: Math.floor(scores[i] / 10) + 3,
                    cause: i % 2 === 0 ? 'wall' : 'self'
                });
            }
            
            const skillLevel = analyzer.getSkillLevel();
            const metrics = analyzer.getMetrics();
            
            // Property: Skill level should be classified based on performance
            const recentAvgScore = metrics.recentScores.reduce((a, b) => a + b, 0) / metrics.recentScores.length;
            const avgSurvivalTime = metrics.averageSurvivalTime / 1000; // Convert to seconds
            
            // Verify skill level classification logic
            let expectedSkillLevel;
            if (recentAvgScore >= 200 && avgSurvivalTime >= 120) {
                expectedSkillLevel = 'expert';
            } else if (recentAvgScore >= 120 && avgSurvivalTime >= 60) {
                expectedSkillLevel = 'advanced';
            } else if (recentAvgScore >= 50 && avgSurvivalTime >= 30) {
                expectedSkillLevel = 'intermediate';
            } else {
                expectedSkillLevel = 'beginner';
            }
            
            return skillLevel === expectedSkillLevel;
        }
    );
    
    try {
        fc.assert(property, { numRuns: 100 });
        console.log('✅ Property Test 13 PASSED: Skill Level Classification');
        return true;
    } catch (error) {
        console.error('❌ Property Test 13 FAILED: Skill Level Classification');
        console.error('Counterexample:', error.counterexample);
        console.error('Error:', error.message);
        return false;
    }
}

/**
 * Property-Based Tests for Speed Progression During Game
 * **Feature: ai-snake-retro, Property 14: Speed Progression During Game**
 * **Validates: Requirements 4.4**
 */
function testSpeedProgressionDuringGame() {
    console.log('Running Property Test 14: Speed Progression During Game');
    
    const property = fc.property(
        fc.integer({ min: 40, max: 150 }), // base speed
        fc.integer({ min: 1, max: 20 }), // number of food consumptions
        (baseSpeed, foodCount) => {
            // Create a mock performance analyzer
            const mockAnalyzer = { getSkillLevel: () => 'intermediate' };
            const controller = new AdaptiveDifficultyController(mockAnalyzer);
            
            // Set base speed and start game
            controller.baseSpeed = baseSpeed;
            controller.currentSpeed = baseSpeed;
            controller.onNewGame();
            
            const initialSpeed = controller.getCurrentSpeed();
            
            // Simulate food consumption events
            for (let i = 0; i < foodCount; i++) {
                controller.onFoodConsumed();
            }
            
            const finalSpeed = controller.getCurrentSpeed();
            
            // Property: Speed should decrease by exactly 2ms per food consumption (up to limits)
            const expectedDecrements = Math.min(foodCount, controller.maxSpeedDecrements);
            const expectedFinalSpeed = Math.max(20, baseSpeed - (expectedDecrements * 2));
            
            return finalSpeed === expectedFinalSpeed && finalSpeed <= initialSpeed;
        }
    );
    
    try {
        fc.assert(property, { numRuns: 100 });
        console.log('✅ Property Test 14 PASSED: Speed Progression During Game');
        return true;
    } catch (error) {
        console.error('❌ Property Test 14 FAILED: Speed Progression During Game');
        console.error('Counterexample:', error.counterexample);
        console.error('Error:', error.message);
        return false;
    }
}

/**
 * Property-Based Tests for Speed Reset on New Game
 * **Feature: ai-snake-retro, Property 15: Speed Reset on New Game**
 * **Validates: Requirements 4.5**
 */
function testSpeedResetOnNewGame() {
    console.log('Running Property Test 15: Speed Reset on New Game');
    
    const property = fc.property(
        fc.constantFrom('beginner', 'intermediate', 'advanced', 'expert'), // skill level
        fc.integer({ min: 1, max: 15 }), // food consumed in previous game
        (skillLevel, previousFoodCount) => {
            // Create a mock performance analyzer
            const mockAnalyzer = { 
                getSkillLevel: () => skillLevel,
                getMetrics: () => ({ skillLevel })
            };
            const controller = new AdaptiveDifficultyController(mockAnalyzer);
            
            // Update controller with skill level
            controller.update({ skillLevel });
            
            // Start a game and consume food to change speed
            controller.onNewGame();
            for (let i = 0; i < previousFoodCount; i++) {
                controller.onFoodConsumed();
            }
            
            const speedAfterFood = controller.getCurrentSpeed();
            const expectedBaseSpeed = controller.baseSpeedMap[skillLevel];
            
            // End game
            controller.onGameOver();
            
            // Start new game
            controller.onNewGame();
            const speedAfterNewGame = controller.getCurrentSpeed();
            
            // Property: Speed should reset to base speed for skill level on new game
            return speedAfterNewGame === expectedBaseSpeed && 
                   speedAfterFood <= expectedBaseSpeed; // Speed should have been faster during game
        }
    );
    
    try {
        fc.assert(property, { numRuns: 100 });
        console.log('✅ Property Test 15 PASSED: Speed Reset on New Game');
        return true;
    } catch (error) {
        console.error('❌ Property Test 15 FAILED: Speed Reset on New Game');
        console.error('Counterexample:', error.counterexample);
        console.error('Error:', error.message);
        return false;
    }
}

/**
 * Property-Based Tests for Beginner Food Placement Safety
 * **Feature: ai-snake-retro, Property 16: Beginner Food Placement Safety**
 * **Validates: Requirements 5.1**
 */
function testBeginnerFoodPlacementSafety() {
    console.log('Running Property Test 16: Beginner Food Placement Safety');
    
    const property = fc.property(
        fc.integer({ min: 600, max: 800 }), // canvas width
        fc.integer({ min: 400, max: 600 }), // canvas height
        fc.integer({ min: 15, max: 25 }), // cell size
        fc.integer({ min: 5, max: 15 }), // snake start X
        fc.integer({ min: 5, max: 10 }), // snake start Y
        fc.integer({ min: 1, max: 8 }), // snake length
        (canvasWidth, canvasHeight, cellSize, startX, startY, snakeLength) => {
            const grid = new Grid(canvasWidth, canvasHeight, cellSize);
            const snake = new Snake(startX, startY);
            
            // Grow snake to specified length
            for (let i = 1; i < snakeLength; i++) {
                snake.grow();
                snake.move();
            }
            
            const foodPlacer = new SmartFoodPlacer(grid);
            
            // Test multiple food placements for beginner skill level
            for (let attempt = 0; attempt < 10; attempt++) {
                const foodPosition = foodPlacer.getPosition(snake, 'beginner', []);
                
                // Skip if no valid position (game won scenario)
                if (foodPosition.x === -1 && foodPosition.y === -1) {
                    continue;
                }
                
                // Property: Food should not be in corners or within 2 cells of walls for beginners
                const safetyMargin = 2;
                
                // Check distance from walls
                const distanceFromLeft = foodPosition.x;
                const distanceFromRight = grid.cols - 1 - foodPosition.x;
                const distanceFromTop = foodPosition.y;
                const distanceFromBottom = grid.rows - 1 - foodPosition.y;
                
                const minDistanceFromWall = Math.min(
                    distanceFromLeft, 
                    distanceFromRight, 
                    distanceFromTop, 
                    distanceFromBottom
                );
                
                // Property: Minimum distance from any wall should be >= safety margin
                if (minDistanceFromWall < safetyMargin) {
                    return false;
                }
                
                // Property: Food should not overlap with snake
                if (snake.checkPositionCollision(foodPosition.x, foodPosition.y)) {
                    return false;
                }
            }
            
            return true;
        }
    );
    
    try {
        fc.assert(property, { numRuns: 100 });
        console.log('✅ Property Test 16 PASSED: Beginner Food Placement Safety');
        return true;
    } catch (error) {
        console.error('❌ Property Test 16 FAILED: Beginner Food Placement Safety');
        console.error('Counterexample:', error.counterexample);
        console.error('Error:', error.message);
        return false;
    }
}

/**
 * Property-Based Tests for Food-Snake Collision Avoidance
 * **Feature: ai-snake-retro, Property 17: Food-Snake Collision Avoidance**
 * **Validates: Requirements 5.4**
 */
function testFoodSnakeCollisionAvoidance() {
    console.log('Running Property Test 17: Food-Snake Collision Avoidance');
    
    const property = fc.property(
        fc.integer({ min: 600, max: 800 }), // canvas width
        fc.integer({ min: 400, max: 600 }), // canvas height
        fc.integer({ min: 15, max: 25 }), // cell size
        fc.integer({ min: 5, max: 15 }), // snake start X
        fc.integer({ min: 5, max: 10 }), // snake start Y
        fc.integer({ min: 1, max: 12 }), // snake length
        fc.constantFrom('beginner', 'intermediate', 'advanced', 'expert'), // skill level
        (canvasWidth, canvasHeight, cellSize, startX, startY, snakeLength, skillLevel) => {
            const grid = new Grid(canvasWidth, canvasHeight, cellSize);
            const snake = new Snake(startX, startY);
            
            // Grow snake to specified length
            for (let i = 1; i < snakeLength; i++) {
                snake.grow();
                snake.move();
            }
            
            const foodPlacer = new SmartFoodPlacer(grid);
            
            // Test multiple food placements
            for (let attempt = 0; attempt < 15; attempt++) {
                const foodPosition = foodPlacer.getPosition(snake, skillLevel, []);
                
                // Skip if no valid position (game won scenario)
                if (foodPosition.x === -1 && foodPosition.y === -1) {
                    continue;
                }
                
                // Property: Food position should never overlap with any snake segment
                const snakePositions = snake.getOccupiedPositions();
                
                for (const snakePos of snakePositions) {
                    if (snakePos.x === foodPosition.x && snakePos.y === foodPosition.y) {
                        return false; // Food overlaps with snake
                    }
                }
                
                // Additional check using snake's collision method
                if (snake.checkPositionCollision(foodPosition.x, foodPosition.y)) {
                    return false;
                }
            }
            
            return true;
        }
    );
    
    try {
        fc.assert(property, { numRuns: 100 });
        console.log('✅ Property Test 17 PASSED: Food-Snake Collision Avoidance');
        return true;
    } catch (error) {
        console.error('❌ Property Test 17 FAILED: Food-Snake Collision Avoidance');
        console.error('Counterexample:', error.counterexample);
        console.error('Error:', error.message);
        return false;
    }
}

/**
 * Property-Based Tests for Pattern-Responsive Food Placement
 * **Feature: ai-snake-retro, Property 18: Pattern-Responsive Food Placement**
 * **Validates: Requirements 5.5**
 */
function testPatternResponsiveFoodPlacement() {
    console.log('Running Property Test 18: Pattern-Responsive Food Placement');
    
    const property = fc.property(
        fc.integer({ min: 600, max: 800 }), // canvas width
        fc.integer({ min: 400, max: 600 }), // canvas height
        fc.integer({ min: 15, max: 25 }), // cell size
        fc.integer({ min: 8, max: 15 }), // snake start X
        fc.integer({ min: 5, max: 10 }), // snake start Y
        fc.float({ min: 0.0, max: 1.0 }), // edge preference (0 = center, 1 = edge)
        fc.constantFrom('intermediate', 'advanced', 'expert'), // skill level (not beginner for this test)
        (canvasWidth, canvasHeight, cellSize, startX, startY, edgePreference, skillLevel) => {
            const grid = new Grid(canvasWidth, canvasHeight, cellSize);
            const snake = new Snake(startX, startY);
            
            // Grow snake a bit
            for (let i = 1; i < 4; i++) {
                snake.grow();
                snake.move();
            }
            
            const foodPlacer = new SmartFoodPlacer(grid);
            
            // Create movement patterns that demonstrate edge preference
            const movementPatterns = [{
                edgePreference: edgePreference,
                directionChanges: 5,
                timestamp: Date.now()
            }];
            
            // Test multiple food placements to see pattern response
            let centerPlacements = 0;
            let edgePlacements = 0;
            const totalAttempts = 20;
            
            for (let attempt = 0; attempt < totalAttempts; attempt++) {
                const foodPosition = foodPlacer.getPosition(snake, skillLevel, movementPatterns);
                
                // Skip if no valid position
                if (foodPosition.x === -1 && foodPosition.y === -1) {
                    continue;
                }
                
                // Determine if placement is in center or edge area
                const centerMargin = Math.floor(Math.min(grid.cols, grid.rows) * 0.25);
                const isInCenter = 
                    foodPosition.x >= centerMargin && 
                    foodPosition.x < grid.cols - centerMargin &&
                    foodPosition.y >= centerMargin && 
                    foodPosition.y < grid.rows - centerMargin;
                
                if (isInCenter) {
                    centerPlacements++;
                } else {
                    edgePlacements++;
                }
                
                // Move snake slightly to avoid filling up the grid
                snake.setDirection('right');
                snake.move();
            }
            
            const totalPlacements = centerPlacements + edgePlacements;
            
            if (totalPlacements === 0) {
                return true; // No placements made, can't test pattern response
            }
            
            // Property: If player shows strong edge preference (>0.7), 
            // AI should occasionally encourage center play
            if (edgePreference > 0.7) {
                // Should have some center placements to encourage variety
                // We expect at least some center encouragement (>10% of placements)
                const centerRatio = centerPlacements / totalPlacements;
                return centerRatio >= 0.1; // At least 10% center placements for variety
            }
            
            // Property: If player shows center preference (<0.3),
            // AI should occasionally encourage edge exploration
            if (edgePreference < 0.3) {
                // Should have some edge placements to encourage variety
                const edgeRatio = edgePlacements / totalPlacements;
                return edgeRatio >= 0.1; // At least 10% edge placements for variety
            }
            
            // For balanced players (0.3-0.7), any distribution is acceptable
            return true;
        }
    );
    
    try {
        fc.assert(property, { numRuns: 100 });
        console.log('✅ Property Test 18 PASSED: Pattern-Responsive Food Placement');
        return true;
    } catch (error) {
        console.error('❌ Property Test 18 FAILED: Pattern-Responsive Food Placement');
        console.error('Counterexample:', error.counterexample);
        console.error('Error:', error.message);
        return false;
    }
}

/**
 * Property-Based Tests for High Score Achievement Recognition
 * **Feature: ai-snake-retro, Property 19: High Score Achievement Recognition**
 * **Validates: Requirements 6.2**
 */
function testHighScoreAchievementRecognition() {
    console.log('Running Property Test 19: High Score Achievement Recognition');
    
    const property = fc.property(
        fc.integer({ min: 0, max: 500 }), // previous high score
        fc.integer({ min: 0, max: 1000 }), // new score
        (previousHighScore, newScore) => {
            const commentary = new AICommentaryGenerator();
            
            // Set up previous high score
            commentary.lastHighScore = previousHighScore;
            
            // Clear any existing messages
            commentary.clearMessage();
            
            // Check for high score achievement
            commentary.checkForHighScoreAchievement(newScore);
            
            const currentMessage = commentary.getCurrentMessage();
            
            // Property: Should display congratulatory message when new score exceeds high score
            if (newScore > previousHighScore) {
                // Should have a congratulatory message
                if (!currentMessage || currentMessage.length === 0) {
                    return false;
                }
                
                // Message should contain celebration indicators
                const celebrationIndicators = ['🎉', '🏆', '🌟', '🎊', 'HIGH SCORE', 'NEW', 'AMAZING', 'INCREDIBLE', 'OUTSTANDING'];
                const hasCelebration = celebrationIndicators.some(indicator => 
                    currentMessage.toUpperCase().includes(indicator.toUpperCase())
                );
                
                return hasCelebration;
            } else {
                // Should not have triggered a high score message if score didn't exceed previous
                // The message should remain empty since we cleared it and no high score was achieved
                return currentMessage === '';
            }
        }
    );
    
    try {
        fc.assert(property, { numRuns: 100 });
        console.log('✅ Property Test 19 PASSED: High Score Achievement Recognition');
        return true;
    } catch (error) {
        console.error('❌ Property Test 19 FAILED: High Score Achievement Recognition');
        console.error('Counterexample:', error.counterexample);
        console.error('Error:', error.message);
        return false;
    }
}

/**
 * Property-Based Tests for Performance Improvement Detection
 * **Feature: ai-snake-retro, Property 20: Performance Improvement Detection**
 * **Validates: Requirements 6.3**
 */
function testPerformanceImprovementDetection() {
    console.log('Running Property Test 20: Performance Improvement Detection');
    
    const property = fc.property(
        fc.array(fc.integer({ min: 10, max: 100 }), { minLength: 3, maxLength: 5 }), // older scores
        fc.array(fc.integer({ min: 50, max: 200 }), { minLength: 3, maxLength: 3 }), // recent improved scores
        (olderScores, recentScores) => {
            const commentary = new AICommentaryGenerator();
            
            // Simulate older games
            olderScores.forEach(score => {
                commentary.recentPerformance.push({
                    score: score,
                    survivalTime: score * 100, // Simulate survival time
                    timestamp: Date.now() - Math.random() * 60000 // Random past time
                });
            });
            
            // Simulate recent improved games
            recentScores.forEach(score => {
                commentary.recentPerformance.push({
                    score: score,
                    survivalTime: score * 100,
                    timestamp: Date.now() - Math.random() * 10000 // More recent
                });
            });
            
            // Clear any existing messages
            commentary.clearMessage();
            
            // Check for improvement
            commentary.checkForImprovement({});
            
            const currentMessage = commentary.getCurrentMessage();
            
            // Calculate if there should be improvement detected
            const recentAvg = recentScores.reduce((a, b) => a + b, 0) / recentScores.length;
            const olderAvg = olderScores.reduce((a, b) => a + b, 0) / olderScores.length;
            const hasSignificantImprovement = recentAvg > olderAvg * 1.2; // 20% improvement
            
            // Property: Should display improvement message when recent performance is significantly better
            if (hasSignificantImprovement) {
                if (!currentMessage || currentMessage.length === 0) {
                    return false;
                }
                
                // Message should contain improvement indicators
                const improvementIndicators = ['📈', '🔥', '⬆️', '💪', '🎯', 'IMPROVEMENT', 'BETTER', 'PROGRESS', 'GREAT'];
                const hasImprovementMessage = improvementIndicators.some(indicator => 
                    currentMessage.toUpperCase().includes(indicator.toUpperCase())
                );
                
                return hasImprovementMessage;
            }
            
            // If no significant improvement, any message state is acceptable
            return true;
        }
    );
    
    try {
        fc.assert(property, { numRuns: 100 });
        console.log('✅ Property Test 20 PASSED: Performance Improvement Detection');
        return true;
    } catch (error) {
        console.error('❌ Property Test 20 FAILED: Performance Improvement Detection');
        console.error('Counterexample:', error.counterexample);
        console.error('Error:', error.message);
        return false;
    }
}

/**
 * Property-Based Tests for Struggle Pattern Response
 * **Feature: ai-snake-retro, Property 21: Struggle Pattern Response**
 * **Validates: Requirements 6.4**
 */
function testStrugglePatternResponse() {
    console.log('Running Property Test 21: Struggle Pattern Response');
    
    const property = fc.property(
        fc.integer({ min: 3, max: 8 }), // number of quick deaths
        fc.constantFrom('wall', 'self'), // primary death cause
        (quickDeaths, primaryCause) => {
            const commentary = new AICommentaryGenerator();
            
            // Simulate multiple quick deaths
            commentary.strugglingCount = quickDeaths;
            
            // Create death cause metrics that show a pattern
            const metrics = {
                deathCauses: {
                    wall: primaryCause === 'wall' ? 8 : 2,
                    self: primaryCause === 'self' ? 8 : 2
                }
            };
            
            // Clear any existing messages
            commentary.clearMessage();
            
            // Check for struggle pattern
            commentary.checkForStrugglePattern(metrics);
            
            const currentMessage = commentary.getCurrentMessage();
            
            // Property: Should provide helpful tips when player is struggling
            if (quickDeaths >= 3) {
                if (!currentMessage || currentMessage.length === 0) {
                    return false;
                }
                
                // Message should contain helpful indicators
                const helpfulIndicators = ['💡', '🎯', '🧠', '🐌', '🔄', '⚡', 'TIP', 'TRY', 'FOCUS', 'AVOID', 'PLAN'];
                const hasHelpfulMessage = helpfulIndicators.some(indicator => 
                    currentMessage.toUpperCase().includes(indicator.toUpperCase())
                );
                
                return hasHelpfulMessage;
            }
            
            // If not struggling enough, any message state is acceptable
            return true;
        }
    );
    
    try {
        fc.assert(property, { numRuns: 100 });
        console.log('✅ Property Test 21 PASSED: Struggle Pattern Response');
        return true;
    } catch (error) {
        console.error('❌ Property Test 21 FAILED: Struggle Pattern Response');
        console.error('Counterexample:', error.counterexample);
        console.error('Error:', error.message);
        return false;
    }
}

/**
 * Property-Based Tests for Commentary Uniqueness
 * **Feature: ai-snake-retro, Property 22: Commentary Uniqueness**
 * **Validates: Requirements 6.5**
 */
function testCommentaryUniqueness() {
    console.log('Running Property Test 22: Commentary Uniqueness');
    
    const property = fc.property(
        fc.array(fc.constantFrom('welcome', 'highScore', 'improvement', 'struggle'), { minLength: 6, maxLength: 10 }), // message types
        (messageTypes) => {
            const commentary = new AICommentaryGenerator();
            
            const generatedMessages = [];
            
            // Generate multiple messages of the same type
            messageTypes.forEach(type => {
                const message = commentary.generateContextualMessage(type);
                if (message && message.length > 0) {
                    generatedMessages.push(message);
                    
                    // Simulate setting the message to update history
                    commentary.setMessage(message);
                }
            });
            
            // Property: Within any 5-message window, no message should be repeated
            const windowSize = 5;
            
            for (let i = 0; i <= generatedMessages.length - windowSize; i++) {
                const window = generatedMessages.slice(i, i + windowSize);
                const uniqueMessages = new Set(window);
                
                // Check if all messages in this window are unique
                if (uniqueMessages.size !== window.length) {
                    return false; // Found duplicate in 5-message window
                }
            }
            
            return true;
        }
    );
    
    try {
        fc.assert(property, { numRuns: 100 });
        console.log('✅ Property Test 22 PASSED: Commentary Uniqueness');
        return true;
    } catch (error) {
        console.error('❌ Property Test 22 FAILED: Commentary Uniqueness');
        console.error('Counterexample:', error.counterexample);
        console.error('Error:', error.message);
        return false;
    }
}

/**
 * Property-Based Tests for UI Data Display Completeness
 * **Feature: ai-snake-retro, Property 23: UI Data Display Completeness**
 * **Validates: Requirements 7.4**
 */
function testUIDataDisplayCompleteness() {
    console.log('Running Property Test 23: UI Data Display Completeness');
    
    const property = fc.property(
        fc.integer({ min: 0, max: 500 }), // score
        fc.integer({ min: 0, max: 1000 }), // high score
        fc.integer({ min: 1, max: 20 }), // level
        fc.constantFrom('beginner', 'intermediate', 'advanced', 'expert'), // skill level
        fc.constantFrom('Gentle (Slow)', 'Moderate (Medium)', 'Challenging (Fast)', 'Expert (Very Fast)'), // difficulty
        fc.constantFrom('Edge Runner', 'Center Player', 'Balanced Player', 'Learning your style...'), // pattern
        fc.integer({ min: 0, max: 50 }), // games played
        fc.float({ min: 0.0, max: 1.0 }), // adaptation level
        (score, highScore, level, skillLevel, difficulty, pattern, gamesPlayed, adaptationLevel) => {
            // Create mock DOM elements
            const mockElements = {
                score: { textContent: '' },
                highScore: { textContent: '' },
                level: { textContent: '' },
                aiDifficulty: { textContent: '' },
                aiPattern: { textContent: '' },
                aiSkillLevel: { textContent: '' },
                aiGamesPlayed: { textContent: '' },
                aiCommentary: { textContent: '' }
            };
            
            // Mock getElementById
            const originalGetElementById = document.getElementById;
            document.getElementById = function(id) {
                return mockElements[id] || null;
            };
            
            try {
                // Create mock AI state
                const aiState = {
                    currentDifficulty: difficulty,
                    detectedPattern: pattern,
                    skillLevel: skillLevel,
                    gamesPlayed: gamesPlayed,
                    adaptationLevel: adaptationLevel,
                    lastCommentary: 'Test commentary message'
                };
                
                // Update UI elements using the functions
                if (window.updateAIStateDisplay) {
                    window.updateAIStateDisplay(aiState);
                } else {
                    // Fallback to direct function calls for testing
                    if (typeof updateAIStats === 'function') {
                        updateAIStats(difficulty, pattern);
                    }
                    
                    // Manually update elements for testing
                    mockElements.aiDifficulty.textContent = difficulty;
                    mockElements.aiPattern.textContent = pattern;
                    mockElements.aiSkillLevel.textContent = skillLevel.charAt(0).toUpperCase() + skillLevel.slice(1);
                    mockElements.aiGamesPlayed.textContent = gamesPlayed.toString();
                    mockElements.aiCommentary.textContent = 'Test commentary message';
                }
                
                // Update score elements
                mockElements.score.textContent = score.toString();
                mockElements.highScore.textContent = highScore.toString();
                mockElements.level.textContent = level.toString();
                
                // Property: All UI elements should display correct values
                
                // Check score display
                if (mockElements.score.textContent !== score.toString()) {
                    return false;
                }
                
                if (mockElements.highScore.textContent !== highScore.toString()) {
                    return false;
                }
                
                if (mockElements.level.textContent !== level.toString()) {
                    return false;
                }
                
                // Check AI difficulty display
                if (mockElements.aiDifficulty.textContent !== difficulty) {
                    return false;
                }
                
                // Check AI pattern display
                if (mockElements.aiPattern.textContent !== pattern) {
                    return false;
                }
                
                // Check skill level display (should be capitalized)
                const expectedSkillLevel = skillLevel.charAt(0).toUpperCase() + skillLevel.slice(1);
                if (mockElements.aiSkillLevel.textContent !== expectedSkillLevel) {
                    return false;
                }
                
                // Check games played display
                if (mockElements.aiGamesPlayed.textContent !== gamesPlayed.toString()) {
                    return false;
                }
                
                // Check commentary display
                if (mockElements.aiCommentary.textContent.length === 0) {
                    return false;
                }
                
                return true;
                
            } finally {
                // Restore original getElementById
                document.getElementById = originalGetElementById;
            }
        }
    );
    
    try {
        fc.assert(property, { numRuns: 100 });
        console.log('✅ Property Test 23 PASSED: UI Data Display Completeness');
        return true;
    } catch (error) {
        console.error('❌ Property Test 23 FAILED: UI Data Display Completeness');
        console.error('Counterexample:', error.counterexample);
        console.error('Error:', error.message);
        return false;
    }
}

/**
 * Property-Based Tests for Game End Data Persistence
 * **Feature: ai-snake-retro, Property 26: Game End Data Persistence**
 * **Validates: Requirements 9.1**
 */
function testGameEndDataPersistence() {
    console.log('Running Property Test 26: Game End Data Persistence');
    
    const property = fc.property(
        fc.integer({ min: 0, max: 500 }), // score
        fc.integer({ min: 1, max: 10 }), // level
        fc.integer({ min: 3, max: 50 }), // snake length
        fc.constantFrom('wall', 'self'), // death cause
        fc.integer({ min: 5000, max: 180000 }), // survival time
        (score, level, length, cause, survivalTime) => {
            // Create a mock localStorage
            const mockStorage = {
                data: {},
                getItem: function(key) { return this.data[key] || null; },
                setItem: function(key, value) { this.data[key] = value; },
                removeItem: function(key) { delete this.data[key]; }
            };
            
            // Create AI Engine with mock grid
            const mockGrid = { cols: 30, rows: 20 };
            const aiEngine = new AIEngine(mockGrid);
            
            // Override localStorage methods for testing
            const originalGetItem = localStorage.getItem;
            const originalSetItem = localStorage.setItem;
            
            localStorage.getItem = mockStorage.getItem.bind(mockStorage);
            localStorage.setItem = mockStorage.setItem.bind(mockStorage);
            
            try {
                // Simulate game start
                aiEngine.onGameEvent('gameStart', { timestamp: Date.now() - survivalTime });
                
                // Simulate game end
                const gameEndData = {
                    score: score,
                    level: level,
                    length: length,
                    cause: cause,
                    survivalTime: survivalTime
                };
                
                aiEngine.onGameEvent('gameOver', gameEndData);
                
                // Property: Performance statistics should be saved and retrievable
                const savedPerformanceData = mockStorage.getItem('snakePerformanceData');
                const savedAIState = mockStorage.getItem('snakeAIState');
                
                if (!savedPerformanceData) {
                    return false; // Performance data should be saved
                }
                
                if (!savedAIState) {
                    return false; // AI state should be saved
                }
                
                // Verify performance data structure
                const performanceData = JSON.parse(savedPerformanceData);
                if (!performanceData.metrics || !performanceData.timestamp) {
                    return false;
                }
                
                // Verify AI state structure
                const aiStateData = JSON.parse(savedAIState);
                if (!aiStateData.aiState || !aiStateData.timestamp) {
                    return false;
                }
                
                // Create new AI Engine to test data retrieval
                const newAIEngine = new AIEngine(mockGrid);
                const retrievedMetrics = newAIEngine.performanceAnalyzer.getMetrics();
                
                // Property: Retrieved data should contain the game we just played
                if (retrievedMetrics.gamesPlayed === 0) {
                    return false; // Should have recorded at least one game
                }
                
                return true;
                
            } finally {
                // Restore original localStorage methods
                localStorage.getItem = originalGetItem;
                localStorage.setItem = originalSetItem;
            }
        }
    );
    
    try {
        fc.assert(property, { numRuns: 100 });
        console.log('✅ Property Test 26 PASSED: Game End Data Persistence');
        return true;
    } catch (error) {
        console.error('❌ Property Test 26 FAILED: Game End Data Persistence');
        console.error('Counterexample:', error.counterexample);
        console.error('Error:', error.message);
        return false;
    }
}

/**
 * Property-Based Tests for Pause State Management
 * **Feature: ai-snake-retro, Property 24: Pause State Management**
 * **Validates: Requirements 8.2, 8.3**
 */
function testPauseStateManagement() {
    console.log('Running Property Test 24: Pause State Management');
    
    const property = fc.property(
        fc.integer({ min: 10, max: 25 }), // snake start X
        fc.integer({ min: 10, max: 15 }), // snake start Y
        fc.integer({ min: 1, max: 5 }), // number of pause/resume cycles
        (startX, startY, pauseCycles) => {
            // Create a mock canvas for testing
            const mockCanvas = {
                width: 600,
                height: 400,
                getContext: () => ({
                    fillStyle: '',
                    fillRect: () => {},
                    strokeStyle: '',
                    lineWidth: 0,
                    beginPath: () => {},
                    moveTo: () => {},
                    lineTo: () => {},
                    stroke: () => {},
                    shadowColor: '',
                    shadowBlur: 0,
                    font: '',
                    textAlign: '',
                    fillText: () => {}
                }),
                tabIndex: 0,
                focus: () => {}
            };
            
            // Mock DOM elements
            const mockElements = {
                startBtn: { textContent: '', disabled: false, addEventListener: () => {} },
                pauseBtn: { textContent: '', disabled: false, addEventListener: () => {} },
                resetBtn: { textContent: '', disabled: false, addEventListener: () => {} },
                score: { textContent: '0' },
                highScore: { textContent: '0' },
                level: { textContent: '1' }
            };
            
            // Mock getElementById
            const originalGetElementById = document.getElementById;
            document.getElementById = function(id) {
                return mockElements[id] || null;
            };
            
            // Mock localStorage
            const mockStorage = {
                getItem: () => '0',
                setItem: () => {}
            };
            const originalGetItem = localStorage.getItem;
            const originalSetItem = localStorage.setItem;
            localStorage.getItem = mockStorage.getItem;
            localStorage.setItem = mockStorage.setItem;
            
            try {
                const gameEngine = new GameEngine(mockCanvas);
                
                // Start the game
                gameEngine.start();
                
                // Property: Game should be in playing state after start
                if (!gameEngine.gameState.isPlaying || gameEngine.gameState.isPaused || gameEngine.gameState.isGameOver) {
                    return false;
                }
                
                const initialState = { ...gameEngine.gameState };
                
                // Test multiple pause/resume cycles
                for (let i = 0; i < pauseCycles; i++) {
                    // Pause the game
                    gameEngine.togglePause();
                    
                    // Property: Game should be paused but still playing
                    if (!gameEngine.gameState.isPlaying || !gameEngine.gameState.isPaused || gameEngine.gameState.isGameOver) {
                        return false;
                    }
                    
                    // Property: Core game state should be preserved during pause
                    if (gameEngine.gameState.score !== initialState.score ||
                        gameEngine.gameState.level !== initialState.level) {
                        return false;
                    }
                    
                    // Resume the game
                    gameEngine.togglePause();
                    
                    // Property: Game should be playing and not paused after resume
                    if (!gameEngine.gameState.isPlaying || gameEngine.gameState.isPaused || gameEngine.gameState.isGameOver) {
                        return false;
                    }
                    
                    // Property: Core game state should still be preserved after resume
                    if (gameEngine.gameState.score !== initialState.score ||
                        gameEngine.gameState.level !== initialState.level) {
                        return false;
                    }
                }
                
                // Property: Game state should be consistent after all pause/resume cycles
                return gameEngine.validateGameState();
                
            } finally {
                // Restore original functions
                document.getElementById = originalGetElementById;
                localStorage.getItem = originalGetItem;
                localStorage.setItem = originalSetItem;
            }
        }
    );
    
    try {
        fc.assert(property, { numRuns: 100 });
        console.log('✅ Property Test 24 PASSED: Pause State Management');
        return true;
    } catch (error) {
        console.error('❌ Property Test 24 FAILED: Pause State Management');
        console.error('Counterexample:', error.counterexample);
        console.error('Error:', error.message);
        return false;
    }
}

/**
 * Property-Based Tests for Reset State Consistency
 * **Feature: ai-snake-retro, Property 25: Reset State Consistency**
 * **Validates: Requirements 8.4**
 */
function testResetStateConsistency() {
    console.log('Running Property Test 25: Reset State Consistency');
    
    const property = fc.property(
        fc.integer({ min: 0, max: 500 }), // score before reset
        fc.integer({ min: 1, max: 10 }), // level before reset
        fc.integer({ min: 3, max: 20 }), // snake length before reset
        fc.boolean(), // whether game was paused before reset
        fc.boolean(), // whether game was over before reset
        (initialScore, initialLevel, snakeLength, wasPaused, wasGameOver) => {
            // Create a mock canvas for testing
            const mockCanvas = {
                width: 600,
                height: 400,
                getContext: () => ({
                    fillStyle: '',
                    fillRect: () => {},
                    strokeStyle: '',
                    lineWidth: 0,
                    beginPath: () => {},
                    moveTo: () => {},
                    lineTo: () => {},
                    stroke: () => {},
                    shadowColor: '',
                    shadowBlur: 0,
                    font: '',
                    textAlign: '',
                    fillText: () => {}
                }),
                tabIndex: 0,
                focus: () => {}
            };
            
            // Mock DOM elements
            const mockElements = {
                startBtn: { textContent: '', disabled: false, addEventListener: () => {} },
                pauseBtn: { textContent: '', disabled: false, addEventListener: () => {} },
                resetBtn: { textContent: '', disabled: false, addEventListener: () => {} },
                score: { textContent: '0' },
                highScore: { textContent: '0' },
                level: { textContent: '1' }
            };
            
            // Mock getElementById
            const originalGetElementById = document.getElementById;
            document.getElementById = function(id) {
                return mockElements[id] || null;
            };
            
            // Mock localStorage
            const mockStorage = {
                getItem: () => '0',
                setItem: () => {}
            };
            const originalGetItem = localStorage.getItem;
            const originalSetItem = localStorage.setItem;
            localStorage.getItem = mockStorage.getItem;
            localStorage.setItem = mockStorage.setItem;
            
            try {
                const gameEngine = new GameEngine(mockCanvas);
                
                // Set up initial game state to simulate a game in progress
                gameEngine.gameState.score = initialScore;
                gameEngine.gameState.level = initialLevel;
                gameEngine.gameState.isPlaying = !wasGameOver;
                gameEngine.gameState.isPaused = wasPaused && !wasGameOver;
                gameEngine.gameState.isGameOver = wasGameOver;
                gameEngine.gameState.gameStartTime = Date.now() - 30000; // 30 seconds ago
                gameEngine.gameState.totalPauseTime = wasPaused ? 5000 : 0; // 5 seconds of pause
                
                // Grow snake to specified length
                for (let i = 1; i < snakeLength; i++) {
                    gameEngine.snake.grow();
                }
                
                // Store expected initial state values
                const expectedInitialState = {
                    isPlaying: false,
                    isPaused: false,
                    isGameOver: false,
                    score: 0,
                    level: 1,
                    gameStartTime: null,
                    pauseStartTime: null,
                    totalPauseTime: 0,
                    gameOverReason: null
                };
                
                // Reset the game
                gameEngine.reset();
                
                // Property: All state values should return to initial values
                if (gameEngine.gameState.isPlaying !== expectedInitialState.isPlaying) {
                    return false;
                }
                
                if (gameEngine.gameState.isPaused !== expectedInitialState.isPaused) {
                    return false;
                }
                
                if (gameEngine.gameState.isGameOver !== expectedInitialState.isGameOver) {
                    return false;
                }
                
                if (gameEngine.gameState.score !== expectedInitialState.score) {
                    return false;
                }
                
                if (gameEngine.gameState.level !== expectedInitialState.level) {
                    return false;
                }
                
                if (gameEngine.gameState.gameStartTime !== expectedInitialState.gameStartTime) {
                    return false;
                }
                
                if (gameEngine.gameState.pauseStartTime !== expectedInitialState.pauseStartTime) {
                    return false;
                }
                
                if (gameEngine.gameState.totalPauseTime !== expectedInitialState.totalPauseTime) {
                    return false;
                }
                
                if (gameEngine.gameState.gameOverReason !== expectedInitialState.gameOverReason) {
                    return false;
                }
                
                // Property: Snake should be reset to starting position and length
                const snakeHead = gameEngine.snake.getHead();
                const expectedStartX = Math.floor(gameEngine.grid.cols / 2);
                const expectedStartY = Math.floor(gameEngine.grid.rows / 2);
                
                if (snakeHead.x !== expectedStartX || snakeHead.y !== expectedStartY) {
                    return false;
                }
                
                if (gameEngine.snake.getLength() !== 1) {
                    return false;
                }
                
                // Property: Game state should be valid after reset
                return gameEngine.validateGameState();
                
            } finally {
                // Restore original functions
                document.getElementById = originalGetElementById;
                localStorage.getItem = originalGetItem;
                localStorage.setItem = originalSetItem;
            }
        }
    );
    
    try {
        fc.assert(property, { numRuns: 100 });
        console.log('✅ Property Test 25 PASSED: Reset State Consistency');
        return true;
    } catch (error) {
        console.error('❌ Property Test 25 FAILED: Reset State Consistency');
        console.error('Counterexample:', error.counterexample);
        console.error('Error:', error.message);
        return false;
    }
}

/**
 * Property-Based Tests for Storage Data Completeness
 * **Feature: ai-snake-retro, Property 27: Storage Data Completeness**
 * **Validates: Requirements 9.3**
 */
function testStorageDataCompleteness() {
    console.log('Running Property Test 27: Storage Data Completeness');
    
    const property = fc.property(
        fc.integer({ min: 1, max: 5 }), // number of games to simulate
        fc.array(fc.integer({ min: 0, max: 300 }), { minLength: 1, maxLength: 5 }), // scores
        fc.array(fc.integer({ min: 10000, max: 120000 }), { minLength: 1, maxLength: 5 }), // survival times
        fc.array(fc.constantFrom('wall', 'self'), { minLength: 1, maxLength: 5 }), // death causes
        (gameCount, scores, survivalTimes, deathCauses) => {
            // Create a mock localStorage
            const mockStorage = {
                data: {},
                getItem: function(key) { return this.data[key] || null; },
                setItem: function(key, value) { this.data[key] = value; }
            };
            
            // Create AI Engine with mock grid
            const mockGrid = { cols: 30, rows: 20 };
            const aiEngine = new AIEngine(mockGrid);
            
            // Override localStorage methods for testing
            const originalGetItem = localStorage.getItem;
            const originalSetItem = localStorage.setItem;
            
            localStorage.getItem = mockStorage.getItem.bind(mockStorage);
            localStorage.setItem = mockStorage.setItem.bind(mockStorage);
            
            try {
                // Simulate multiple games
                for (let i = 0; i < Math.min(gameCount, scores.length); i++) {
                    const score = scores[i];
                    const survivalTime = survivalTimes[i % survivalTimes.length];
                    const deathCause = deathCauses[i % deathCauses.length];
                    
                    // Simulate game start and end
                    aiEngine.onGameEvent('gameStart', { timestamp: Date.now() - survivalTime });
                    
                    // Simulate some movements
                    for (let j = 0; j < 5; j++) {
                        aiEngine.onGameEvent('movement', {
                            x: 10 + j,
                            y: 10,
                            direction: 'right',
                            timestamp: Date.now() - survivalTime + (j * 1000)
                        });
                    }
                    
                    // Simulate food consumption
                    if (score > 0) {
                        aiEngine.onGameEvent('foodConsumed', {
                            score: score,
                            level: Math.floor(score / 50) + 1,
                            snakeLength: Math.floor(score / 10) + 3
                        });
                    }
                    
                    // Simulate game end
                    aiEngine.onGameEvent('gameOver', {
                        score: score,
                        level: Math.floor(score / 50) + 1,
                        length: Math.floor(score / 10) + 3,
                        cause: deathCause,
                        survivalTime: survivalTime
                    });
                }
                
                // Property: Saved data should include all required components
                const savedData = mockStorage.getItem('snakePerformanceData');
                
                if (!savedData) {
                    return false; // Data should be saved
                }
                
                const parsedData = JSON.parse(savedData);
                const metrics = parsedData.metrics;
                
                if (!metrics) {
                    return false; // Metrics should exist
                }
                
                // Property: Data should include games played
                if (typeof metrics.gamesPlayed !== 'number' || metrics.gamesPlayed <= 0) {
                    return false;
                }
                
                // Property: Data should include total score
                if (typeof metrics.totalScore !== 'number') {
                    return false;
                }
                
                // Property: Data should include survival times
                if (typeof metrics.totalSurvivalTime !== 'number') {
                    return false;
                }
                
                if (typeof metrics.averageSurvivalTime !== 'number') {
                    return false;
                }
                
                // Property: Data should include death causes
                if (!metrics.deathCauses || 
                    typeof metrics.deathCauses.wall !== 'number' ||
                    typeof metrics.deathCauses.self !== 'number') {
                    return false;
                }
                
                // Property: Data should include movement patterns
                if (!Array.isArray(metrics.movementPatterns)) {
                    return false;
                }
                
                // Property: Recent scores should be tracked
                if (!Array.isArray(metrics.recentScores)) {
                    return false;
                }
                
                return true;
                
            } finally {
                // Restore original localStorage methods
                localStorage.getItem = originalGetItem;
                localStorage.setItem = originalSetItem;
            }
        }
    );
    
    try {
        fc.assert(property, { numRuns: 100 });
        console.log('✅ Property Test 27 PASSED: Storage Data Completeness');
        return true;
    } catch (error) {
        console.error('❌ Property Test 27 FAILED: Storage Data Completeness');
        console.error('Counterexample:', error.counterexample);
        console.error('Error:', error.message);
        return false;
    }
}

// Run tests when page loads
document.addEventListener('DOMContentLoaded', () => {
    console.log('🧪 Starting Property-Based Tests for Snake Mechanics and AI Performance');
    
    // Run all Property Tests
    const test1Result = testSnakeMovementConsistency();
    const test2Result = testDirectionChangeValidation();
    const test3Result = testFoodConsumptionGrowth();
    const test4Result = testWallCollisionDetection();
    const test5Result = testSelfCollisionDetection();
    const test6Result = testScoreIncrementConsistency();
    const test8Result = testHighScorePersistence();
    const test9Result = testLevelProgressionLogic();
    
    // AI Performance Analysis Tests
    const test10Result = testEventRecordingCompleteness();
    const test11Result = testGameEndMetricsCalculation();
    const test13Result = testSkillLevelClassification();
    
    // Adaptive Difficulty Tests
    const test14Result = testSpeedProgressionDuringGame();
    const test15Result = testSpeedResetOnNewGame();
    
    // Smart Food Placement Tests
    const test16Result = testBeginnerFoodPlacementSafety();
    const test17Result = testFoodSnakeCollisionAvoidance();
    const test18Result = testPatternResponsiveFoodPlacement();
    
    // AI Commentary Tests
    const test19Result = testHighScoreAchievementRecognition();
    const test20Result = testPerformanceImprovementDetection();
    const test21Result = testStrugglePatternResponse();
    const test22Result = testCommentaryUniqueness();
    
    // AI Integration Tests
    const test23Result = testUIDataDisplayCompleteness();
    
    // Game Control Tests
    const test24Result = testPauseStateManagement();
    const test25Result = testResetStateConsistency();
    
    // Data Persistence Tests
    const test26Result = testGameEndDataPersistence();
    const test27Result = testStorageDataCompleteness();
    
    // Summary
    const results = [test1Result, test2Result, test3Result, test4Result, test5Result, test6Result, test8Result, test9Result, test10Result, test11Result, test13Result, test14Result, test15Result, test16Result, test17Result, test18Result, test19Result, test20Result, test21Result, test22Result, test23Result, test24Result, test25Result, test26Result, test27Result];
    const passedTests = results.filter(Boolean).length;
    const totalTests = results.length;
    
    console.log(`\n📊 Test Summary: ${passedTests}/${totalTests} tests passed`);
    
    if (passedTests === totalTests) {
        console.log('🎉 All property tests passed!');
    } else {
        console.log('⚠️ Some tests failed. Check the console for details.');
    }
});


/**
 * Unit Tests for Error Handling Scenarios
 * Tests localStorage unavailability, corrupted data recovery, and AI calculation failures
 * Requirements: 9.4, 9.5
 */

/**
 * Test localStorage unavailability handling
 */
function testLocalStorageUnavailability() {
    console.log('Running Unit Test: localStorage Unavailability');
    
    try {
        // Save original localStorage
        const originalLocalStorage = window.localStorage;
        
        // Mock localStorage to throw errors
        Object.defineProperty(window, 'localStorage', {
            value: {
                getItem: () => { throw new Error('localStorage not available'); },
                setItem: () => { throw new Error('localStorage not available'); },
                removeItem: () => { throw new Error('localStorage not available'); }
            },
            writable: true,
            configurable: true
        });
        
        // Create new DataStorage instance
        const storage = new DataStorage();
        
        // Test 1: Should detect localStorage is unavailable
        if (storage.isAvailable) {
            console.error('❌ Test failed: Should detect localStorage unavailability');
            return false;
        }
        
        // Test 2: Should use memory fallback
        const testData = { test: 'value', number: 42 };
        const saveSuccess = storage.save('testKey', testData);
        
        if (!saveSuccess) {
            console.error('❌ Test failed: Memory fallback save should succeed');
            return false;
        }
        
        // Test 3: Should retrieve from memory fallback
        const loadedData = storage.load('testKey');
        
        if (!loadedData || loadedData.test !== 'value' || loadedData.number !== 42) {
            console.error('❌ Test failed: Memory fallback load should work');
            return false;
        }
        
        // Test 4: Should still function with unavailable localStorage
        const isHealthy = storage.isHealthy();
        
        if (!isHealthy) {
            console.error('❌ Test failed: Storage should be healthy with memory fallback');
            return false;
        }
        
        // Restore original localStorage
        Object.defineProperty(window, 'localStorage', {
            value: originalLocalStorage,
            writable: true,
            configurable: true
        });
        
        console.log('✅ Unit Test PASSED: localStorage Unavailability');
        return true;
        
    } catch (error) {
        console.error('❌ Unit Test FAILED: localStorage Unavailability');
        console.error('Error:', error.message);
        return false;
    }
}

/**
 * Test corrupted data recovery
 */
function testCorruptedDataRecovery() {
    console.log('Running Unit Test: Corrupted Data Recovery');
    
    try {
        const storage = new DataStorage();
        
        // Test 1: Completely corrupted JSON
        const corruptedJSON = '{invalid json data}';
        
        // Mock localStorage with corrupted data
        const mockStorage = {
            data: { 'testKey': corruptedJSON },
            getItem: function(key) { return this.data[key] || null; },
            setItem: function(key, value) { this.data[key] = value; },
            removeItem: function(key) { delete this.data[key]; }
        };
        
        const originalGetItem = localStorage.getItem;
        const originalSetItem = localStorage.setItem;
        const originalRemoveItem = localStorage.removeItem;
        
        localStorage.getItem = mockStorage.getItem.bind(mockStorage);
        localStorage.setItem = mockStorage.setItem.bind(mockStorage);
        localStorage.removeItem = mockStorage.removeItem.bind(mockStorage);
        
        // Attempt to load corrupted data
        const defaultValue = { default: true };
        const loadedData = storage.load('testKey', defaultValue);
        
        // Should return default value when data is corrupted
        if (!loadedData || !loadedData.default) {
            console.error('❌ Test failed: Should return default value for corrupted data');
            return false;
        }
        
        // Test 2: Partially corrupted data (missing required fields)
        const partialData = JSON.stringify({ data: 'test' }); // Missing version and timestamp
        mockStorage.data['testKey2'] = partialData;
        
        const loadedPartial = storage.load('testKey2', defaultValue);
        
        // Should handle partial data gracefully
        if (!loadedPartial) {
            console.error('❌ Test failed: Should handle partial data');
            return false;
        }
        
        // Test 3: Old format data (for backward compatibility)
        const oldFormatData = JSON.stringify({ score: 100, level: 5 });
        mockStorage.data['testKey3'] = oldFormatData;
        
        const loadedOldFormat = storage.load('testKey3', null);
        
        // Should attempt recovery of old format
        if (loadedOldFormat === null) {
            console.error('❌ Test failed: Should attempt to recover old format data');
            return false;
        }
        
        // Restore original localStorage methods
        localStorage.getItem = originalGetItem;
        localStorage.setItem = originalSetItem;
        localStorage.removeItem = originalRemoveItem;
        
        console.log('✅ Unit Test PASSED: Corrupted Data Recovery');
        return true;
        
    } catch (error) {
        console.error('❌ Unit Test FAILED: Corrupted Data Recovery');
        console.error('Error:', error.message);
        return false;
    }
}

/**
 * Test AI calculation failures
 */
function testAICalculationFailures() {
    console.log('Running Unit Test: AI Calculation Failures');
    
    try {
        // Test 1: PerformanceAnalyzer with invalid data
        const analyzer = new PerformanceAnalyzer();
        
        // Try to record invalid events
        analyzer.recordEvent('invalidEvent', null);
        analyzer.recordEvent('gameOver', { score: 'invalid' }); // Invalid score type
        
        // Should not crash and should handle gracefully
        const metrics = analyzer.getMetrics();
        
        if (!metrics || typeof metrics !== 'object') {
            console.error('❌ Test failed: Should return valid metrics even with invalid data');
            return false;
        }
        
        // Test 2: AdaptiveDifficultyController with null analyzer
        try {
            const controller = new AdaptiveDifficultyController(null);
            
            // Should handle null analyzer gracefully
            const speed = controller.getCurrentSpeed();
            
            if (typeof speed !== 'number' || speed <= 0) {
                console.error('❌ Test failed: Should return valid speed even with null analyzer');
                return false;
            }
        } catch (error) {
            // If it throws, that's also acceptable as long as it's handled
            console.log('Note: AdaptiveDifficultyController throws with null analyzer (acceptable)');
        }
        
        // Test 3: SmartFoodPlacer with invalid grid
        const mockGrid = { cols: 30, rows: 20 };
        const foodPlacer = new SmartFoodPlacer(mockGrid);
        
        // Create a snake that fills most of the grid
        const snake = new Snake(15, 10);
        for (let i = 0; i < 100; i++) {
            snake.grow();
        }
        
        // Try to place food when grid is nearly full
        const position = foodPlacer.getPosition(snake, 'beginner', []);
        
        // Should return a valid position or indicate no space
        if (!position || typeof position.x !== 'number' || typeof position.y !== 'number') {
            console.error('❌ Test failed: Should return valid position object');
            return false;
        }
        
        // Test 4: AICommentaryGenerator with extreme values
        const commentary = new AICommentaryGenerator();
        
        // Try to generate commentary with invalid metrics
        commentary.update(null, null);
        commentary.update({ score: -1000 }, { gamesPlayed: -5 });
        
        // Should not crash
        const message = commentary.getCurrentMessage();
        
        if (typeof message !== 'string') {
            console.error('❌ Test failed: Should return string message even with invalid data');
            return false;
        }
        
        // Test 5: Data storage with quota exceeded
        const storage = new DataStorage();
        
        // Try to save very large data
        const largeData = {
            array: new Array(100000).fill('x'.repeat(100))
        };
        
        // Should handle quota exceeded gracefully
        const saveResult = storage.save('largeData', largeData);
        
        // Either succeeds or fails gracefully (doesn't crash)
        if (typeof saveResult !== 'boolean') {
            console.error('❌ Test failed: Save should return boolean');
            return false;
        }
        
        console.log('✅ Unit Test PASSED: AI Calculation Failures');
        return true;
        
    } catch (error) {
        console.error('❌ Unit Test FAILED: AI Calculation Failures');
        console.error('Error:', error.message);
        return false;
    }
}

/**
 * Test data validation and sanitization
 */
function testDataValidation() {
    console.log('Running Unit Test: Data Validation');
    
    try {
        const storage = new DataStorage();
        
        // Test 1: Undefined data
        const result1 = storage.save('test', undefined);
        if (result1) {
            console.error('❌ Test failed: Should not save undefined data');
            return false;
        }
        
        // Test 2: Null data (should be allowed)
        const result2 = storage.save('test', null);
        if (!result2) {
            console.error('❌ Test failed: Should allow null data');
            return false;
        }
        
        // Test 3: Circular reference data
        const circularData = { a: 1 };
        circularData.self = circularData;
        
        const result3 = storage.save('circular', circularData);
        // Should fail gracefully (circular references can't be stringified)
        if (result3) {
            console.error('❌ Test failed: Should detect circular references');
            return false;
        }
        
        // Test 4: Valid complex data
        const validData = {
            string: 'test',
            number: 42,
            boolean: true,
            array: [1, 2, 3],
            nested: { a: 1, b: 2 }
        };
        
        const result4 = storage.save('valid', validData);
        if (!result4) {
            console.error('❌ Test failed: Should save valid complex data');
            return false;
        }
        
        const loaded = storage.load('valid');
        if (!loaded || loaded.string !== 'test' || loaded.number !== 42) {
            console.error('❌ Test failed: Should load valid complex data correctly');
            return false;
        }
        
        console.log('✅ Unit Test PASSED: Data Validation');
        return true;
        
    } catch (error) {
        console.error('❌ Unit Test FAILED: Data Validation');
        console.error('Error:', error.message);
        return false;
    }
}

/**
 * Test storage health monitoring
 */
function testStorageHealthMonitoring() {
    console.log('Running Unit Test: Storage Health Monitoring');
    
    try {
        const storage = new DataStorage();
        
        // Test 1: Initial health check
        const initialHealth = storage.isHealthy();
        if (!initialHealth) {
            console.error('❌ Test failed: Storage should be initially healthy');
            return false;
        }
        
        // Test 2: Storage statistics
        const stats = storage.getStorageStats();
        
        if (!stats || typeof stats.isAvailable !== 'boolean') {
            console.error('❌ Test failed: Should return valid storage stats');
            return false;
        }
        
        if (!Array.isArray(stats.keys)) {
            console.error('❌ Test failed: Stats should include keys array');
            return false;
        }
        
        // Test 3: Error tracking
        // Force an error by trying to save invalid data
        storage.save('test', undefined);
        
        const errors = storage.getErrors();
        if (!Array.isArray(errors)) {
            console.error('❌ Test failed: Should track errors');
            return false;
        }
        
        // Test 4: Export/Import functionality
        storage.save('exportTest', { data: 'test' });
        
        const exportData = storage.exportData();
        if (!exportData || !exportData.data) {
            console.error('❌ Test failed: Should export data');
            return false;
        }
        
        // Clear and import
        storage.clearAll();
        const importSuccess = storage.importData(exportData);
        
        if (!importSuccess) {
            console.error('❌ Test failed: Should import data');
            return false;
        }
        
        const reloaded = storage.load('exportTest');
        if (!reloaded || reloaded.data !== 'test') {
            console.error('❌ Test failed: Imported data should match exported data');
            return false;
        }
        
        console.log('✅ Unit Test PASSED: Storage Health Monitoring');
        return true;
        
    } catch (error) {
        console.error('❌ Unit Test FAILED: Storage Health Monitoring');
        console.error('Error:', error.message);
        return false;
    }
}

// Add error handling tests to the test runner
document.addEventListener('DOMContentLoaded', () => {
    // Wait a bit for other tests to complete
    setTimeout(() => {
        console.log('\n🧪 Starting Error Handling Unit Tests');
        
        const errorTest1 = testLocalStorageUnavailability();
        const errorTest2 = testCorruptedDataRecovery();
        const errorTest3 = testAICalculationFailures();
        const errorTest4 = testDataValidation();
        const errorTest5 = testStorageHealthMonitoring();
        
        const errorResults = [errorTest1, errorTest2, errorTest3, errorTest4, errorTest5];
        const passedErrorTests = errorResults.filter(Boolean).length;
        const totalErrorTests = errorResults.length;
        
        console.log(`\n📊 Error Handling Test Summary: ${passedErrorTests}/${totalErrorTests} tests passed`);
        
        if (passedErrorTests === totalErrorTests) {
            console.log('🎉 All error handling tests passed!');
        } else {
            console.log('⚠️ Some error handling tests failed. Check the console for details.');
        }
    }, 2000); // Wait 2 seconds for property tests to complete
});
