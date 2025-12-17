/**
 * Integration Tests for AI Snake: Retro Revival
 * Tests complete game sessions, AI adaptation, and cross-session persistence
 * Requirements: 3.5, 9.2, 10.1, 10.2
 */

// Integration test utilities
window.integrationTestUtils = {
    // Create a complete game environment for testing
    createTestEnvironment: () => {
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
                strokeRect: () => {},
                shadowColor: '',
                shadowBlur: 0,
                font: '',
                textAlign: '',
                textBaseline: '',
                fillText: () => {},
                save: () => {},
                restore: () => {},
                translate: () => {},
                scale: () => {}
            }),
            tabIndex: 0,
            focus: () => {},
            addEventListener: () => {}
        };
        
        const mockElements = {
            startBtn: { textContent: '', disabled: false, addEventListener: () => {} },
            pauseBtn: { textContent: '', disabled: false, addEventListener: () => {} },
            resetBtn: { textContent: '', disabled: false, addEventListener: () => {} },
            score: { textContent: '0' },
            highScore: { textContent: '0' },
            level: { textContent: '1' },
            aiCommentary: { textContent: '', style: { animation: '' } },
            aiDifficulty: { textContent: '' },
            aiPattern: { textContent: '' },
            aiSkillLevel: { textContent: '' },
            aiGamesPlayed: { textContent: '' }
        };
        
        return { mockCanvas, mockElements };
    },
    
    // Mock localStorage for testing
    createMockStorage: () => {
        return {
            data: {},
            getItem: function(key) { return this.data[key] || null; },
            setItem: function(key, value) { this.data[key] = value; },
            removeItem: function(key) { delete this.data[key]; },
            clear: function() { this.data = {}; }
        };
    },
    
    // Simulate a complete game session
    simulateGameSession: async (gameEngine, moves, foodPositions = []) => {
        return new Promise((resolve) => {
            gameEngine.start();
            
            let moveIndex = 0;
            const moveInterval = setInterval(() => {
                if (moveIndex >= moves.length || gameEngine.gameState.isGameOver) {
                    clearInterval(moveInterval);
                    resolve(gameEngine.getGameStatistics());
                    return;
                }
                
                const move = moves[moveIndex];
                gameEngine.handleInput(move);
                gameEngine.update();
                
                moveIndex++;
            }, 50); // Fast simulation
        });
    }
};

/**
 * Integration Test 1: Complete Game Session Flow
 * Tests full game flow from start to finish
 * Requirements: 10.1, 10.2
 */
async function testCompleteGameSession() {
    console.log('Running Integration Test 1: Complete Game Session Flow');
    
    try {
        const { mockCanvas, mockElements } = window.integrationTestUtils.createTestEnvironment();
        const mockStorage = window.integrationTestUtils.createMockStorage();
        
        // Mock DOM and storage
        const originalGetElementById = document.getElementById;
        const originalGetItem = localStorage.getItem;
        const originalSetItem = localStorage.setItem;
        
        document.getElementById = (id) => mockElements[id] || null;
        localStorage.getItem = mockStorage.getItem.bind(mockStorage);
        localStorage.setItem = mockStorage.setItem.bind(mockStorage);
        
        try {
            // Create game engine
            const gameEngine = new GameEngine(mockCanvas);
            
            // Test 1: Initial state should be correct
            if (gameEngine.gameState.isPlaying || gameEngine.gameState.isPaused || gameEngine.gameState.isGameOver) {
                console.error('❌ Test failed: Initial state incorrect');
                return false;
            }
            
            // Test 2: Start game
            gameEngine.start();
            
            if (!gameEngine.gameState.isPlaying || gameEngine.gameState.isPaused || gameEngine.gameState.isGameOver) {
                console.error('❌ Test failed: Game should be playing after start');
                return false;
            }
            
            // Test 3: Simulate gameplay - move and eat food
            const initialScore = gameEngine.gameState.score;
            
            // Position snake to eat food
            gameEngine.snake.body[0] = { x: gameEngine.food.x, y: gameEngine.food.y };
            gameEngine.update();
            
            if (gameEngine.gameState.score <= initialScore) {
                console.error('❌ Test failed: Score should increase after eating food');
                return false;
            }
            
            // Test 4: Pause game
            gameEngine.togglePause();
            
            if (!gameEngine.gameState.isPaused) {
                console.error('❌ Test failed: Game should be paused');
                return false;
            }
            
            const scoreWhilePaused = gameEngine.gameState.score;
            
            // Test 5: Resume game
            gameEngine.togglePause();
            
            if (gameEngine.gameState.isPaused) {
                console.error('❌ Test failed: Game should be resumed');
                return false;
            }
            
            if (gameEngine.gameState.score !== scoreWhilePaused) {
                console.error('❌ Test failed: Score should be preserved during pause/resume');
                return false;
            }
            
            // Test 6: Trigger game over by wall collision
            gameEngine.snake.body[0] = { x: -1, y: 10 }; // Outside grid
            gameEngine.update();
            
            if (!gameEngine.gameState.isGameOver) {
                console.error('❌ Test failed: Game should be over after wall collision');
                return false;
            }
            
            if (gameEngine.gameState.gameOverReason !== 'wall') {
                console.error('❌ Test failed: Game over reason should be wall');
                return false;
            }
            
            // Test 7: Verify AI Engine recorded the game
            const aiMetrics = gameEngine.aiEngine.performanceAnalyzer.getMetrics();
            
            if (aiMetrics.gamesPlayed !== 1) {
                console.error('❌ Test failed: AI should have recorded 1 game');
                return false;
            }
            
            // Test 8: Reset game
            gameEngine.reset();
            
            if (gameEngine.gameState.isPlaying || gameEngine.gameState.isPaused || gameEngine.gameState.isGameOver) {
                console.error('❌ Test failed: Game should be reset to initial state');
                return false;
            }
            
            if (gameEngine.gameState.score !== 0 || gameEngine.gameState.level !== 1) {
                console.error('❌ Test failed: Score and level should be reset');
                return false;
            }
            
            console.log('✅ Integration Test 1 PASSED: Complete Game Session Flow');
            return true;
            
        } finally {
            // Restore original functions
            document.getElementById = originalGetElementById;
            localStorage.getItem = originalGetItem;
            localStorage.setItem = originalSetItem;
        }
        
    } catch (error) {
        console.error('❌ Integration Test 1 FAILED: Complete Game Session Flow');
        console.error('Error:', error.message);
        console.error('Stack:', error.stack);
        return false;
    }
}

/**
 * Integration Test 2: AI Adaptation Over Multiple Games
 * Tests AI learning and adaptation across multiple game sessions
 * Requirements: 3.5
 */
async function testAIAdaptationOverMultipleGames() {
    console.log('Running Integration Test 2: AI Adaptation Over Multiple Games');
    
    try {
        const { mockCanvas, mockElements } = window.integrationTestUtils.createTestEnvironment();
        const mockStorage = window.integrationTestUtils.createMockStorage();
        
        // Mock DOM and storage
        const originalGetElementById = document.getElementById;
        const originalGetItem = localStorage.getItem;
        const originalSetItem = localStorage.setItem;
        
        document.getElementById = (id) => mockElements[id] || null;
        localStorage.getItem = mockStorage.getItem.bind(mockStorage);
        localStorage.setItem = mockStorage.setItem.bind(mockStorage);
        
        try {
            // Create game engine
            const gameEngine = new GameEngine(mockCanvas);
            
            // Test 1: Initial skill level should be beginner
            const initialSkillLevel = gameEngine.aiEngine.performanceAnalyzer.getSkillLevel();
            
            if (initialSkillLevel !== 'beginner') {
                console.error('❌ Test failed: Initial skill level should be beginner');
                return false;
            }
            
            // Test 2: Initial speed should be for beginners
            const initialSpeed = gameEngine.aiEngine.getCurrentSpeed();
            
            if (initialSpeed !== 80) { // Beginner speed
                console.error('❌ Test failed: Initial speed should be 80ms for beginners');
                return false;
            }
            
            // Simulate multiple games with improving performance
            const gameSessions = [
                { score: 30, survivalTime: 15000, cause: 'wall' },
                { score: 50, survivalTime: 25000, cause: 'wall' },
                { score: 80, survivalTime: 40000, cause: 'self' },
                { score: 120, survivalTime: 60000, cause: 'self' },
                { score: 150, survivalTime: 75000, cause: 'wall' }
            ];
            
            for (let i = 0; i < gameSessions.length; i++) {
                const session = gameSessions[i];
                
                // Start game
                gameEngine.start();
                
                // Simulate game progress
                gameEngine.gameState.score = session.score;
                gameEngine.gameState.level = Math.floor(session.score / 50) + 1;
                
                // Simulate food consumption events
                const foodCount = Math.floor(session.score / 10);
                for (let j = 0; j < foodCount; j++) {
                    gameEngine.aiEngine.onGameEvent('foodConsumed', {
                        score: (j + 1) * 10,
                        level: Math.floor((j + 1) / 5) + 1,
                        snakeLength: j + 3
                    });
                }
                
                // Simulate movements
                for (let j = 0; j < 20; j++) {
                    gameEngine.aiEngine.onGameEvent('movement', {
                        x: 10 + j,
                        y: 10,
                        direction: 'right',
                        timestamp: Date.now()
                    });
                }
                
                // End game
                gameEngine.gameState.gameStartTime = Date.now() - session.survivalTime;
                gameEngine.gameOver(session.cause);
                
                // Reset for next game
                gameEngine.reset();
            }
            
            // Test 3: After multiple games, skill level should improve
            const finalMetrics = gameEngine.aiEngine.performanceAnalyzer.getMetrics();
            
            if (finalMetrics.gamesPlayed !== gameSessions.length) {
                console.error(`❌ Test failed: Should have recorded ${gameSessions.length} games, got ${finalMetrics.gamesPlayed}`);
                return false;
            }
            
            // Test 4: Average score should reflect improvement
            if (finalMetrics.averageScore < 50) {
                console.error('❌ Test failed: Average score should show improvement');
                return false;
            }
            
            // Test 5: Skill level should have progressed from beginner
            const finalSkillLevel = gameEngine.aiEngine.performanceAnalyzer.getSkillLevel();
            
            if (finalSkillLevel === 'beginner') {
                console.error('❌ Test failed: Skill level should have progressed beyond beginner');
                return false;
            }
            
            console.log(`   Skill progression: ${initialSkillLevel} → ${finalSkillLevel}`);
            console.log(`   Average score: ${finalMetrics.averageScore.toFixed(1)}`);
            console.log(`   Games played: ${finalMetrics.gamesPlayed}`);
            
            // Test 6: AI difficulty should adapt to skill level
            const finalSpeed = gameEngine.aiEngine.getCurrentSpeed();
            
            if (finalSpeed >= initialSpeed) {
                console.error('❌ Test failed: Speed should have increased (decreased interval) with skill improvement');
                return false;
            }
            
            // Test 7: AI commentary should be contextual
            const commentary = gameEngine.aiEngine.getCurrentCommentary();
            
            if (!commentary || commentary.length === 0) {
                console.error('❌ Test failed: AI should provide commentary');
                return false;
            }
            
            console.log('✅ Integration Test 2 PASSED: AI Adaptation Over Multiple Games');
            return true;
            
        } finally {
            // Restore original functions
            document.getElementById = originalGetElementById;
            localStorage.getItem = originalGetItem;
            localStorage.setItem = originalSetItem;
        }
        
    } catch (error) {
        console.error('❌ Integration Test 2 FAILED: AI Adaptation Over Multiple Games');
        console.error('Error:', error.message);
        console.error('Stack:', error.stack);
        return false;
    }
}

/**
 * Integration Test 3: Cross-Session Data Persistence
 * Tests that AI learning persists across browser sessions
 * Requirements: 9.2
 */
async function testCrossSessionDataPersistence() {
    console.log('Running Integration Test 3: Cross-Session Data Persistence');
    
    try {
        const { mockCanvas, mockElements } = window.integrationTestUtils.createTestEnvironment();
        const mockStorage = window.integrationTestUtils.createMockStorage();
        
        // Mock DOM and storage
        const originalGetElementById = document.getElementById;
        const originalGetItem = localStorage.getItem;
        const originalSetItem = localStorage.setItem;
        const originalRemoveItem = localStorage.removeItem;
        
        document.getElementById = (id) => mockElements[id] || null;
        localStorage.getItem = mockStorage.getItem.bind(mockStorage);
        localStorage.setItem = mockStorage.setItem.bind(mockStorage);
        localStorage.removeItem = mockStorage.removeItem.bind(mockStorage);
        
        try {
            // Session 1: Play some games and build up AI data
            console.log('   Simulating Session 1...');
            const gameEngine1 = new GameEngine(mockCanvas);
            
            // Play 3 games with varying performance
            for (let i = 0; i < 3; i++) {
                gameEngine1.start();
                gameEngine1.gameState.score = 50 + (i * 30);
                gameEngine1.gameState.gameStartTime = Date.now() - 30000;
                
                // Simulate food consumption
                for (let j = 0; j < 5; j++) {
                    gameEngine1.aiEngine.onGameEvent('foodConsumed', {
                        score: (j + 1) * 10,
                        level: 1,
                        snakeLength: j + 3
                    });
                }
                
                gameEngine1.gameOver('wall');
                gameEngine1.reset();
            }
            
            // Get metrics from session 1
            const session1Metrics = gameEngine1.aiEngine.performanceAnalyzer.getMetrics();
            const session1SkillLevel = gameEngine1.aiEngine.performanceAnalyzer.getSkillLevel();
            const session1GamesPlayed = session1Metrics.gamesPlayed;
            const session1AvgScore = session1Metrics.averageScore;
            
            console.log(`   Session 1 - Games: ${session1GamesPlayed}, Avg Score: ${session1AvgScore.toFixed(1)}, Skill: ${session1SkillLevel}`);
            
            // Test 1: Data should be saved to storage
            const savedPerformanceData = mockStorage.getItem('snakePerformanceData');
            const savedAIState = mockStorage.getItem('snakeAIState');
            
            if (!savedPerformanceData) {
                console.error('❌ Test failed: Performance data should be saved');
                return false;
            }
            
            if (!savedAIState) {
                console.error('❌ Test failed: AI state should be saved');
                return false;
            }
            
            // Session 2: Create new game engine (simulating browser restart)
            console.log('   Simulating Session 2 (new browser session)...');
            const gameEngine2 = new GameEngine(mockCanvas);
            
            // Test 2: New session should load previous data
            const session2Metrics = gameEngine2.aiEngine.performanceAnalyzer.getMetrics();
            const session2SkillLevel = gameEngine2.aiEngine.performanceAnalyzer.getSkillLevel();
            const session2GamesPlayed = session2Metrics.gamesPlayed;
            
            console.log(`   Session 2 - Games: ${session2GamesPlayed}, Skill: ${session2SkillLevel}`);
            
            if (session2GamesPlayed !== session1GamesPlayed) {
                console.error(`❌ Test failed: Games played should persist (expected ${session1GamesPlayed}, got ${session2GamesPlayed})`);
                return false;
            }
            
            if (session2SkillLevel !== session1SkillLevel) {
                console.error(`❌ Test failed: Skill level should persist (expected ${session1SkillLevel}, got ${session2SkillLevel})`);
                return false;
            }
            
            // Test 3: Play more games in session 2
            gameEngine2.start();
            gameEngine2.gameState.score = 100;
            gameEngine2.gameState.gameStartTime = Date.now() - 45000;
            
            for (let j = 0; j < 10; j++) {
                gameEngine2.aiEngine.onGameEvent('foodConsumed', {
                    score: (j + 1) * 10,
                    level: 2,
                    snakeLength: j + 3
                });
            }
            
            gameEngine2.gameOver('self');
            
            // Test 4: Games played should accumulate across sessions
            const finalMetrics = gameEngine2.aiEngine.performanceAnalyzer.getMetrics();
            const expectedTotalGames = session1GamesPlayed + 1;
            
            if (finalMetrics.gamesPlayed !== expectedTotalGames) {
                console.error(`❌ Test failed: Total games should be ${expectedTotalGames}, got ${finalMetrics.gamesPlayed}`);
                return false;
            }
            
            // Test 5: Average score should reflect all games
            if (finalMetrics.averageScore <= session1AvgScore) {
                console.error('❌ Test failed: Average score should reflect new high-scoring game');
                return false;
            }
            
            console.log(`   Final - Games: ${finalMetrics.gamesPlayed}, Avg Score: ${finalMetrics.averageScore.toFixed(1)}`);
            
            // Test 6: High score should persist
            const highScore1 = parseInt(mockStorage.getItem('snakeHighScore') || '0');
            
            if (highScore1 < 100) {
                console.error('❌ Test failed: High score should be saved');
                return false;
            }
            
            // Session 3: Verify high score persists
            const gameEngine3 = new GameEngine(mockCanvas);
            
            if (gameEngine3.highScore !== highScore1) {
                console.error('❌ Test failed: High score should persist across sessions');
                return false;
            }
            
            console.log('✅ Integration Test 3 PASSED: Cross-Session Data Persistence');
            return true;
            
        } finally {
            // Restore original functions
            document.getElementById = originalGetElementById;
            localStorage.getItem = originalGetItem;
            localStorage.setItem = originalSetItem;
            localStorage.removeItem = originalRemoveItem;
        }
        
    } catch (error) {
        console.error('❌ Integration Test 3 FAILED: Cross-Session Data Persistence');
        console.error('Error:', error.message);
        console.error('Stack:', error.stack);
        return false;
    }
}

/**
 * Integration Test 4: Performance and Frame Rate
 * Tests that the game maintains smooth 60 FPS performance
 * Requirements: 10.1, 10.2
 */
async function testPerformanceAndFrameRate() {
    console.log('Running Integration Test 4: Performance and Frame Rate');
    
    try {
        const { mockCanvas, mockElements } = window.integrationTestUtils.createTestEnvironment();
        const mockStorage = window.integrationTestUtils.createMockStorage();
        
        // Mock DOM and storage
        const originalGetElementById = document.getElementById;
        const originalGetItem = localStorage.getItem;
        const originalSetItem = localStorage.setItem;
        
        document.getElementById = (id) => mockElements[id] || null;
        localStorage.getItem = mockStorage.getItem.bind(mockStorage);
        localStorage.setItem = mockStorage.setItem.bind(mockStorage);
        
        try {
            const gameEngine = new GameEngine(mockCanvas);
            
            // Test 1: AI update cycle timing (should be 150ms)
            const aiUpdateInterval = gameEngine.aiEngine.updateInterval;
            
            if (aiUpdateInterval !== 150) {
                console.error('❌ Test failed: AI update interval should be 150ms');
                return false;
            }
            
            // Test 2: Measure AI calculation time
            const aiStartTime = performance.now();
            
            gameEngine.start();
            
            // Simulate game state for AI analysis
            for (let i = 0; i < 10; i++) {
                gameEngine.aiEngine.update(gameEngine.getGameState());
            }
            
            const aiEndTime = performance.now();
            const aiCalculationTime = (aiEndTime - aiStartTime) / 10; // Average per update
            
            console.log(`   AI calculation time: ${aiCalculationTime.toFixed(2)}ms per update`);
            
            // Test 3: AI calculations should complete within 16ms per frame (60 FPS requirement)
            if (aiCalculationTime > 16) {
                console.error(`❌ Test failed: AI calculations too slow (${aiCalculationTime.toFixed(2)}ms > 16ms)`);
                return false;
            }
            
            // Test 4: Test render performance
            const renderStartTime = performance.now();
            
            for (let i = 0; i < 60; i++) {
                gameEngine.render();
            }
            
            const renderEndTime = performance.now();
            const avgRenderTime = (renderEndTime - renderStartTime) / 60;
            
            console.log(`   Average render time: ${avgRenderTime.toFixed(2)}ms per frame`);
            
            // Test 5: Render should complete within 16ms per frame
            if (avgRenderTime > 16) {
                console.error(`❌ Test failed: Rendering too slow (${avgRenderTime.toFixed(2)}ms > 16ms)`);
                return false;
            }
            
            // Test 6: Test update performance
            const updateStartTime = performance.now();
            
            for (let i = 0; i < 60; i++) {
                gameEngine.update();
            }
            
            const updateEndTime = performance.now();
            const avgUpdateTime = (updateEndTime - updateStartTime) / 60;
            
            console.log(`   Average update time: ${avgUpdateTime.toFixed(2)}ms per frame`);
            
            // Test 7: Update should complete within 16ms per frame
            if (avgUpdateTime > 16) {
                console.error(`❌ Test failed: Update too slow (${avgUpdateTime.toFixed(2)}ms > 16ms)`);
                return false;
            }
            
            // Test 8: Combined frame time (update + render + AI)
            const combinedFrameTime = avgUpdateTime + avgRenderTime + (aiCalculationTime / 10); // AI runs less frequently
            
            console.log(`   Combined frame time: ${combinedFrameTime.toFixed(2)}ms`);
            
            if (combinedFrameTime > 16) {
                console.error(`❌ Test failed: Combined frame time too slow (${combinedFrameTime.toFixed(2)}ms > 16ms)`);
                return false;
            }
            
            // Test 9: Memory usage check (basic)
            const memoryBefore = performance.memory ? performance.memory.usedJSHeapSize : 0;
            
            // Run game for a while
            for (let i = 0; i < 1000; i++) {
                gameEngine.update();
                gameEngine.render();
                gameEngine.aiEngine.update(gameEngine.getGameState());
            }
            
            const memoryAfter = performance.memory ? performance.memory.usedJSHeapSize : 0;
            const memoryIncrease = memoryAfter - memoryBefore;
            
            if (performance.memory) {
                console.log(`   Memory increase: ${(memoryIncrease / 1024 / 1024).toFixed(2)}MB`);
                
                // Test 10: Memory increase should be reasonable (< 10MB for 1000 frames)
                if (memoryIncrease > 10 * 1024 * 1024) {
                    console.error('❌ Test failed: Excessive memory usage detected');
                    return false;
                }
            }
            
            console.log('✅ Integration Test 4 PASSED: Performance and Frame Rate');
            return true;
            
        } finally {
            // Restore original functions
            document.getElementById = originalGetElementById;
            localStorage.getItem = originalGetItem;
            localStorage.setItem = originalSetItem;
        }
        
    } catch (error) {
        console.error('❌ Integration Test 4 FAILED: Performance and Frame Rate');
        console.error('Error:', error.message);
        console.error('Stack:', error.stack);
        return false;
    }
}

/**
 * Run all integration tests
 */
async function runAllIntegrationTests() {
    console.log('\n🧪 Starting Integration Tests for AI Snake: Retro Revival\n');
    console.log('=' .repeat(70));
    
    const results = [];
    
    // Run each test
    results.push(await testCompleteGameSession());
    results.push(await testAIAdaptationOverMultipleGames());
    results.push(await testCrossSessionDataPersistence());
    results.push(await testPerformanceAndFrameRate());
    
    // Summary
    console.log('\n' + '='.repeat(70));
    const passedTests = results.filter(Boolean).length;
    const totalTests = results.length;
    
    console.log(`\n📊 Integration Test Summary: ${passedTests}/${totalTests} tests passed`);
    
    if (passedTests === totalTests) {
        console.log('🎉 All integration tests passed!');
        console.log('\n✅ System Integration Complete:');
        console.log('   • Full game flow working correctly');
        console.log('   • AI learning and adaptation functional');
        console.log('   • Cross-session persistence verified');
        console.log('   • Performance meets 60 FPS requirement');
    } else {
        console.log('⚠️ Some integration tests failed. Check the console for details.');
    }
    
    console.log('='.repeat(70) + '\n');
    
    return passedTests === totalTests;
}

// Export for manual testing
window.runAllIntegrationTests = runAllIntegrationTests;
window.testCompleteGameSession = testCompleteGameSession;
window.testAIAdaptationOverMultipleGames = testAIAdaptationOverMultipleGames;
window.testCrossSessionDataPersistence = testCrossSessionDataPersistence;
window.testPerformanceAndFrameRate = testPerformanceAndFrameRate;

// Auto-run tests when loaded (can be disabled by setting window.autoRunIntegrationTests = false)
if (typeof window.autoRunIntegrationTests === 'undefined' || window.autoRunIntegrationTests) {
    document.addEventListener('DOMContentLoaded', () => {
        // Wait a bit for other components to load
        setTimeout(() => {
            runAllIntegrationTests();
        }, 1000);
    });
}
