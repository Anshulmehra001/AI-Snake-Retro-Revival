/**
 * Main Application Entry Point
 * Initializes the game engine and starts the application
 */

// Global game instance
let gameEngine;

/**
 * Initialize the application when DOM is loaded
 */
document.addEventListener('DOMContentLoaded', function() {
    console.log('🐍 AI Snake: Retro Revival - Initializing...');
    
    // Check data storage health
    checkStorageHealth();
    
    // Get canvas element
    const canvas = document.getElementById('gameCanvas');
    
    if (!canvas) {
        console.error('Canvas element not found!');
        displayError('Game canvas not found. Please refresh the page.');
        return;
    }
    
    // Initialize game engine with error handling
    try {
        gameEngine = new GameEngine(canvas);
        console.log('✅ Game Engine initialized successfully');
        
        // Initial render
        gameEngine.render();
        
        // Make canvas focusable and focus it for keyboard input
        canvas.focus();
        
        // Display welcome message from AI Engine
        if (gameEngine.aiEngine) {
            gameEngine.aiEngine.triggerCommentary('gameStart');
        } else {
            updateAICommentary('Welcome to AI Snake! I\'ll analyze your play style and adapt the game difficulty. Use arrow keys or WASD to control the snake.');
        }
        
        console.log('🎮 Game ready! Press Start or Space to begin.');
        
        // Set up periodic storage health checks
        setInterval(checkStorageHealth, 60000); // Check every minute
        
    } catch (error) {
        console.error('Failed to initialize game:', error);
        displayError('Failed to initialize game. Please refresh the page.');
        
        // Try to save error information for debugging
        if (window.dataStorage) {
            window.dataStorage.logError('Game initialization failed', error);
        }
    }
});

/**
 * Update AI commentary display
 * @param {string} message - Message to display
 */
function updateAICommentary(message) {
    const commentaryElement = document.getElementById('aiCommentary');
    if (commentaryElement) {
        commentaryElement.textContent = message;
        // Add fade-in animation
        commentaryElement.style.animation = 'none';
        setTimeout(() => {
            commentaryElement.style.animation = 'fadeIn 0.5s ease-in';
        }, 10);
    }
}

/**
 * Update AI stats display
 * @param {string} difficulty - Current difficulty level
 * @param {string} pattern - Detected movement pattern
 */
function updateAIStats(difficulty = 'Adaptive', pattern = 'Learning...') {
    const difficultyElement = document.getElementById('aiDifficulty');
    const patternElement = document.getElementById('aiPattern');
    
    if (difficultyElement) {
        difficultyElement.textContent = difficulty;
    }
    
    if (patternElement) {
        patternElement.textContent = pattern;
    }
}

/**
 * Update comprehensive AI state display
 * @param {Object} aiState - Complete AI state from AIEngine
 */
function updateAIStateDisplay(aiState) {
    if (!aiState) return;
    
    // Update difficulty display
    updateAIStats(aiState.currentDifficulty, aiState.detectedPattern);
    
    // Update skill level display
    const skillLevelElement = document.getElementById('aiSkillLevel');
    if (skillLevelElement && aiState.skillLevel) {
        const capitalizedSkill = aiState.skillLevel.charAt(0).toUpperCase() + aiState.skillLevel.slice(1);
        skillLevelElement.textContent = capitalizedSkill;
    }
    
    // Update games played
    const gamesPlayedElement = document.getElementById('aiGamesPlayed');
    if (gamesPlayedElement && aiState.gamesPlayed !== undefined) {
        gamesPlayedElement.textContent = aiState.gamesPlayed;
    }
    
    // Update commentary if available
    if (aiState.lastCommentary) {
        updateAICommentary(aiState.lastCommentary);
    }
    
    // Add visual indicators for AI adaptation level
    const aiPanel = document.querySelector('.ai-panel');
    if (aiPanel && aiState.adaptationLevel !== undefined) {
        const adaptationLevel = Math.round(aiState.adaptationLevel * 100);
        aiPanel.setAttribute('data-adaptation', adaptationLevel);
        
        // Add CSS class based on adaptation level
        aiPanel.classList.remove('learning', 'adapting', 'adapted');
        if (adaptationLevel < 30) {
            aiPanel.classList.add('learning');
        } else if (adaptationLevel < 70) {
            aiPanel.classList.add('adapting');
        } else {
            aiPanel.classList.add('adapted');
        }
    }
}

/**
 * Display error message to user
 * @param {string} message - Error message to display
 */
function displayError(message) {
    const commentaryElement = document.getElementById('aiCommentary');
    if (commentaryElement) {
        commentaryElement.innerHTML = `<span style="color: #ff0066;">⚠️ ${message}</span>`;
    }
}

/**
 * Handle window resize to maintain game proportions
 */
window.addEventListener('resize', function() {
    // Ensure canvas maintains proper aspect ratio on mobile
    const canvas = document.getElementById('gameCanvas');
    if (canvas && window.innerWidth <= 768) {
        const container = canvas.parentElement;
        const maxWidth = container.clientWidth - 40; // Account for padding
        if (canvas.width > maxWidth) {
            const scale = maxWidth / canvas.width;
            canvas.style.width = maxWidth + 'px';
            canvas.style.height = (canvas.height * scale) + 'px';
        }
    }
});

/**
 * Handle visibility change to pause game when tab is not active
 */
document.addEventListener('visibilitychange', function() {
    if (gameEngine && gameEngine.gameState.isPlaying && !gameEngine.gameState.isPaused) {
        if (document.hidden) {
            // Tab became hidden, pause the game
            gameEngine.togglePause();
            updateAICommentary('Game paused - tab not active. Click here when you\'re ready to continue!');
        }
    }
});

/**
 * Prevent default behavior for arrow keys to avoid page scrolling
 */
document.addEventListener('keydown', function(event) {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(event.code)) {
        event.preventDefault();
    }
});

/**
 * Enhanced focus management for accessibility
 */
function setupFocusManagement() {
    const canvas = document.getElementById('gameCanvas');
    const startBtn = document.getElementById('startBtn');
    const pauseBtn = document.getElementById('pauseBtn');
    const resetBtn = document.getElementById('resetBtn');
    
    // Focus canvas when game starts
    if (startBtn) {
        startBtn.addEventListener('click', () => {
            setTimeout(() => canvas.focus(), 100);
        });
    }
    
    // Maintain focus on canvas during gameplay
    if (canvas) {
        canvas.addEventListener('blur', () => {
            if (gameEngine && gameEngine.gameState.isPlaying && !gameEngine.gameState.isPaused) {
                // Refocus canvas if game is playing
                setTimeout(() => canvas.focus(), 50);
            }
        });
    }
    
    // Announce game state changes to screen readers
    const announcer = document.createElement('div');
    announcer.setAttribute('role', 'status');
    announcer.setAttribute('aria-live', 'polite');
    announcer.setAttribute('aria-atomic', 'true');
    announcer.className = 'sr-only';
    announcer.id = 'game-announcer';
    document.body.appendChild(announcer);
}

/**
 * Announce message to screen readers
 * @param {string} message - Message to announce
 */
function announceToScreenReader(message) {
    const announcer = document.getElementById('game-announcer');
    if (announcer) {
        announcer.textContent = message;
        // Clear after announcement
        setTimeout(() => {
            announcer.textContent = '';
        }, 1000);
    }
}

// Initialize focus management when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    setupFocusManagement();
});

/**
 * Global error handler
 */
window.addEventListener('error', function(event) {
    console.error('Global error:', event.error);
    displayError('An unexpected error occurred. Please refresh the page.');
});

/**
 * Check storage health and display warnings if needed
 */
function checkStorageHealth() {
    if (!window.dataStorage) {
        console.warn('💾 DataStorage not available');
        return;
    }

    const isHealthy = window.dataStorage.isHealthy();
    const stats = window.dataStorage.getStorageStats();
    
    if (!isHealthy) {
        console.warn('💾 Storage health check failed');
        displayError('Data storage issues detected. Your progress may not be saved properly.');
    }
    
    // Log storage statistics
    console.log(`💾 Storage: ${stats.storageType}, Size: ${stats.totalSizeKB}KB, Errors: ${stats.errors}`);
    
    // Warn if storage is getting full (approaching 4MB)
    if (stats.totalSize > 4 * 1024 * 1024 * 0.8) { // 80% of 4MB
        console.warn('💾 Storage approaching capacity limit');
    }
}

/**
 * Handle critical errors with graceful degradation
 * @param {Error} error - The error that occurred
 * @param {string} context - Context where error occurred
 */
function handleCriticalError(error, context) {
    console.error(`💥 Critical error in ${context}:`, error);
    
    // Log error to storage if available
    if (window.dataStorage) {
        window.dataStorage.logError(`Critical error in ${context}`, error);
    }
    
    // Display user-friendly error message
    displayError(`A critical error occurred in ${context}. The game will attempt to continue with reduced functionality.`);
    
    // Try to save current state before potential crash
    if (gameEngine && gameEngine.aiEngine) {
        try {
            gameEngine.aiEngine.saveAIState();
        } catch (saveError) {
            console.error('Failed to save state during error handling:', saveError);
        }
    }
}

/**
 * Attempt to recover from storage failures
 * @returns {boolean} True if recovery was successful
 */
function attemptStorageRecovery() {
    console.log('💾 Attempting storage recovery...');
    
    try {
        // Clear potentially corrupted data
        if (window.dataStorage) {
            const errors = window.dataStorage.getErrors();
            
            // If we have many recent errors, clear all data and start fresh
            if (errors.length > 5) {
                console.log('💾 Too many errors, clearing all data for fresh start');
                window.dataStorage.clearAll();
                
                // Reinitialize game components
                if (gameEngine && gameEngine.aiEngine) {
                    gameEngine.aiEngine.performanceAnalyzer.reset();
                    gameEngine.aiEngine.reset();
                }
                
                displayError('Storage was corrupted and has been reset. Your progress has been cleared.');
                return true;
            }
        }
        
        // Try to reinitialize storage
        window.dataStorage = new DataStorage();
        
        if (window.dataStorage.isHealthy()) {
            console.log('💾 Storage recovery successful');
            updateAICommentary('Storage recovered successfully. Your game can continue normally.');
            return true;
        }
        
    } catch (error) {
        console.error('💾 Storage recovery failed:', error);
    }
    
    return false;
}

/**
 * Export data for user backup
 */
function exportGameData() {
    if (!window.dataStorage) {
        displayError('Data export not available - storage system not loaded.');
        return;
    }
    
    try {
        const exportData = window.dataStorage.exportData();
        
        if (exportData) {
            const dataStr = JSON.stringify(exportData, null, 2);
            const dataBlob = new Blob([dataStr], { type: 'application/json' });
            
            // Create download link
            const url = URL.createObjectURL(dataBlob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `snake-game-backup-${new Date().toISOString().split('T')[0]}.json`;
            
            // Trigger download
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            URL.revokeObjectURL(url);
            
            updateAICommentary('Game data exported successfully! Check your downloads folder.');
        } else {
            displayError('Failed to export game data.');
        }
        
    } catch (error) {
        console.error('Export failed:', error);
        displayError('Failed to export game data: ' + error.message);
    }
}

/**
 * Import data from user backup
 * @param {File} file - The backup file to import
 */
function importGameData(file) {
    if (!window.dataStorage) {
        displayError('Data import not available - storage system not loaded.');
        return;
    }
    
    const reader = new FileReader();
    
    reader.onload = function(e) {
        try {
            const importData = JSON.parse(e.target.result);
            
            if (window.dataStorage.importData(importData)) {
                updateAICommentary('Game data imported successfully! Restart the game to see your restored progress.');
            } else {
                displayError('Failed to import some game data. Check console for details.');
            }
            
        } catch (error) {
            console.error('Import failed:', error);
            displayError('Failed to import game data: Invalid file format.');
        }
    };
    
    reader.readAsText(file);
}

/**
 * Enhanced error handler with storage integration
 */
window.addEventListener('error', function(event) {
    handleCriticalError(event.error, 'Global');
    
    // Attempt recovery if it's a storage-related error
    if (event.error.message.includes('localStorage') || 
        event.error.message.includes('storage') ||
        event.error.message.includes('quota')) {
        
        setTimeout(() => {
            if (!attemptStorageRecovery()) {
                displayError('Storage system failed and could not be recovered. Game will run with limited functionality.');
            }
        }, 1000);
    }
});

/**
 * Handle unhandled promise rejections
 */
window.addEventListener('unhandledrejection', function(event) {
    handleCriticalError(new Error(event.reason), 'Promise');
    event.preventDefault(); // Prevent default browser error handling
});

/**
 * Export functions for global access
 */
window.gameEngine = gameEngine;
window.updateAIStateDisplay = updateAIStateDisplay;
window.exportGameData = exportGameData;
window.importGameData = importGameData;
window.checkStorageHealth = checkStorageHealth;