# Design Document - AI Snake: Retro Revival

## Overview

AI Snake: Retro Revival implements a sophisticated artificial intelligence system layered on top of classic Snake gameplay. The design emphasizes modular architecture with clear separation between game logic, AI intelligence, and presentation layers. The AI engine continuously learns from player behavior to provide adaptive difficulty, strategic food placement, and personalized coaching.

The system uses a real-time analysis approach where the AI engine operates on a separate update cycle (150ms intervals) from the main game loop (60 FPS) to ensure smooth performance while maintaining intelligent behavior.

## Architecture

### High-Level Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Presentation  │    │   Game Logic    │    │   AI Engine     │
│     Layer       │◄──►│     Layer       │◄──►│     Layer       │
└─────────────────┘    └─────────────────┘    └─────────────────┘
│                      │                      │
├─ Canvas Renderer     ├─ Snake Controller    ├─ Performance Analyzer
├─ UI Controller       ├─ Collision Detector  ├─ Difficulty Controller  
├─ Input Handler       ├─ Game State Manager  ├─ Food Placer
└─ Audio Manager       └─ Score Manager       └─ Commentary Generator
```

### Component Interaction Flow

1. **Input Layer**: Captures keyboard input and UI interactions
2. **Game Logic**: Processes game rules, collision detection, state management
3. **AI Engine**: Analyzes gameplay data and makes intelligent decisions
4. **Presentation**: Renders visual elements and updates UI displays

## Components and Interfaces

### Core Game Components

#### GameEngine
```javascript
class GameEngine {
  constructor(canvas, aiEngine)
  start()
  pause()
  reset()
  update()           // Main game loop (60 FPS)
  render()
  handleInput(key)
}
```

#### Snake
```javascript
class Snake {
  constructor(startX, startY)
  move(direction)
  grow()
  checkSelfCollision()
  getHead()
  getBody()
}
```

#### Grid
```javascript
class Grid {
  constructor(width, height, cellSize)
  isValidPosition(x, y)
  checkWallCollision(x, y)
  getRandomPosition()
}
```

### AI Engine Components

#### AIEngine (Main Controller)
```javascript
class AIEngine {
  constructor()
  update(gameState)                    // AI update cycle (150ms)
  getOptimalFoodPosition(snake, grid)
  getCurrentSpeed()
  onGameEvent(event, data)
  savePlayerData()
}
```

#### PerformanceAnalyzer
```javascript
class PerformanceAnalyzer {
  recordEvent(event, data)
  getSkillLevel()                      // 'beginner' | 'intermediate' | 'advanced' | 'expert'
  getMovementPatterns()
  calculateEfficiency()
  getMetrics()
}
```

#### AdaptiveDifficultyController
```javascript
class AdaptiveDifficultyController {
  update(performanceMetrics)
  getCurrentSpeed()
  getDifficultyName()
  adjustForSkillLevel(level)
}
```

#### SmartFoodPlacer
```javascript
class SmartFoodPlacer {
  getPosition(snake, grid, skillLevel, patterns)
  analyzePlayerPreferences(movements)
  avoidUnfairPlacements(snake, position)
  createChallengingPath(snake, skillLevel)
}
```

#### AICommentaryGenerator
```javascript
class AICommentaryGenerator {
  update(gameState, metrics)
  onEvent(event, data)
  getCurrentMessage()
  generateContextualMessage(situation)
}
```

## Data Models

### GameState
```javascript
{
  isPlaying: boolean,
  isPaused: boolean,
  score: number,
  level: number,
  snake: Snake,
  food: { x: number, y: number },
  direction: 'up' | 'down' | 'left' | 'right',
  speed: number
}
```

### PlayerMetrics
```javascript
{
  skillLevel: 'beginner' | 'intermediate' | 'advanced' | 'expert',
  gamesPlayed: number,
  averageScore: number,
  averageSurvivalTime: number,
  recentScores: number[],
  movementPatterns: MovementPattern[],
  deathCauses: { wall: number, self: number }
}
```

### MovementPattern
```javascript
{
  edgePreference: number,        // 0-1 ratio of edge vs center movement
  averageSpeed: number,          // pixels per millisecond
  directionChanges: number,      // changes per minute
  timestamp: number
}
```

### AIState
```javascript
{
  currentDifficulty: string,
  detectedPattern: string,
  lastCommentary: string,
  commentaryHistory: string[],
  adaptationLevel: number        // 0-1 how much AI has learned
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Core Game Mechanics Properties

**Property 1: Snake Movement Consistency**
*For any* game state where the game is active, the snake should move at regular intervals in its current direction without requiring player input
**Validates: Requirements 1.1**

**Property 2: Direction Change Validation**
*For any* valid direction input, the snake should change direction unless the new direction would cause immediate self-collision (180-degree turn)
**Validates: Requirements 1.2**

**Property 3: Food Consumption Growth**
*For any* snake position and food position, when the snake head collides with food, the snake length should increase by exactly one segment and the food should be removed
**Validates: Requirements 1.3**

**Property 4: Wall Collision Detection**
*For any* snake head position that exceeds grid boundaries, the game state should transition to game over
**Validates: Requirements 1.4**

**Property 5: Self-Collision Detection**
*For any* snake configuration where the head position matches any body segment position, the game state should transition to game over
**Validates: Requirements 1.5**

### Scoring System Properties

**Property 6: Score Increment Consistency**
*For any* food consumption event, the score should increase by exactly 10 points
**Validates: Requirements 2.1**

**Property 7: Score Display Synchronization**
*For any* game state, the displayed score should match the internal score value
**Validates: Requirements 2.2**

**Property 8: High Score Persistence**
*For any* score that exceeds the current high score, the new high score should be saved to localStorage and persist across sessions
**Validates: Requirements 2.3**

**Property 9: Level Progression Logic**
*For any* snake length that is a multiple of 5, the level counter should equal (snake length / 5)
**Validates: Requirements 2.5**

### AI Performance Analysis Properties

**Property 10: Event Recording Completeness**
*For any* food consumption event, the AI engine should record the event with timestamp, survival time, and score context
**Validates: Requirements 3.2**

**Property 11: Game End Metrics Calculation**
*For any* game end event, the AI should calculate and store performance metrics including average score, survival time, and death cause
**Validates: Requirements 3.3**

**Property 12: Movement Pattern Detection**
*For any* sequence of movement data with sufficient samples, the AI should classify the player's navigation preference as edge-running, center-playing, or balanced
**Validates: Requirements 3.4**

**Property 13: Skill Level Classification**
*For any* player with 3 or more completed games, the AI should assign a skill level based on performance metrics
**Validates: Requirements 3.5**

### Adaptive Difficulty Properties

**Property 14: Speed Progression During Game**
*For any* food consumption event during active gameplay, the move interval should decrease by exactly 2 milliseconds
**Validates: Requirements 4.4**

**Property 15: Speed Reset on New Game**
*For any* new game start after game over, the speed should reset to the base speed appropriate for the detected skill level
**Validates: Requirements 4.5**

### Smart Food Placement Properties

**Property 16: Beginner Food Placement Safety**
*For any* food placement when player skill level is beginner, the food position should not be in corners or within 2 cells of walls
**Validates: Requirements 5.1**

**Property 17: Food-Snake Collision Avoidance**
*For any* generated food position, the position should not overlap with any segment of the snake
**Validates: Requirements 5.4**

**Property 18: Pattern-Responsive Food Placement**
*For any* player demonstrating edge-running patterns, the AI should occasionally place food in center areas to encourage movement variety
**Validates: Requirements 5.5**

### AI Commentary Properties

**Property 19: High Score Achievement Recognition**
*For any* new high score achievement, the AI should display a congratulatory message
**Validates: Requirements 6.2**

**Property 20: Performance Improvement Detection**
*For any* sequence of games showing improvement in score or survival time, the AI should display encouraging messages
**Validates: Requirements 6.3**

**Property 21: Struggle Pattern Response**
*For any* sequence of multiple quick deaths, the AI should provide helpful tips related to detected weaknesses
**Validates: Requirements 6.4**

**Property 22: Commentary Uniqueness**
*For any* sequence of 5 consecutive AI messages, no message should be repeated
**Validates: Requirements 6.5**

### User Interface Properties

**Property 23: UI Data Display Completeness**
*For any* game state, the UI should display score, high score, level, AI difficulty, and detected pattern with correct values
**Validates: Requirements 7.4**

### Game Control Properties

**Property 24: Pause State Management**
*For any* active game, pressing pause should freeze the game state, and pressing pause again should resume from the exact same state
**Validates: Requirements 8.2, 8.3**

**Property 25: Reset State Consistency**
*For any* game state, pressing reset should return the game to the same initial state with score 0, level 1, and snake at starting position
**Validates: Requirements 8.4**

### Data Persistence Properties

**Property 26: Game End Data Persistence**
*For any* game end event, performance statistics should be saved to localStorage and be retrievable in future sessions
**Validates: Requirements 9.1**

**Property 27: Storage Data Completeness**
*For any* data storage operation, the saved data should include games played, total score, survival times, death causes, and movement patterns
**Validates: Requirements 9.3**

## Error Handling

### Input Validation
- Validate all keyboard inputs before processing
- Ignore invalid direction changes (180-degree turns)
- Handle rapid key presses gracefully without input lag

### AI Engine Error Handling
- Gracefully handle localStorage unavailability
- Recover from corrupted saved data by initializing defaults
- Continue functioning if AI calculations fail (fallback to basic difficulty)
- Validate all AI-generated positions before placement

### Game State Error Handling
- Prevent invalid snake positions through boundary checking
- Handle edge cases in collision detection (simultaneous collisions)
- Ensure game state consistency during pause/resume cycles
- Validate food placement to prevent impossible positions

### Performance Error Handling
- Implement frame rate monitoring and adjustment
- Fallback to simpler AI calculations if performance drops
- Handle canvas rendering failures gracefully
- Manage memory usage to prevent browser crashes

## Testing Strategy

### Dual Testing Approach
This project will use both unit testing and property-based testing to ensure comprehensive coverage:

- **Unit tests** verify specific examples, edge cases, and error conditions
- **Property tests** verify universal properties that should hold across all inputs
- Together they provide comprehensive coverage: unit tests catch concrete bugs, property tests verify general correctness

### Property-Based Testing Framework
We will use **fast-check** as the property-based testing library for JavaScript. Each property-based test will:
- Run a minimum of 100 iterations to ensure thorough testing
- Be tagged with comments explicitly referencing the correctness property from this design document
- Use the format: `**Feature: ai-snake-retro, Property {number}: {property_text}**`

### Unit Testing Approach
Unit tests will focus on:
- Specific game scenarios (snake eating food in corner, collision edge cases)
- AI algorithm correctness with known input data
- UI state management during game transitions
- Error handling with invalid inputs
- Integration between game engine and AI engine

### Test Categories

#### Game Logic Tests
- Snake movement and growth mechanics
- Collision detection accuracy
- Score calculation and level progression
- Game state transitions (start, pause, game over)

#### AI Engine Tests
- Performance metric calculations
- Skill level classification accuracy
- Food placement algorithm correctness
- Commentary generation logic

#### Integration Tests
- Game engine and AI engine communication
- Data persistence and retrieval
- UI updates reflecting internal state changes
- Input handling and game response

#### Performance Tests
- Frame rate consistency under various conditions
- AI calculation timing requirements
- Memory usage monitoring
- Responsive input handling

### Testing Requirements
- Each correctness property must be implemented by a single property-based test
- Property-based tests should be placed as close to implementation as possible for early error detection
- All tests must pass before considering any component complete
- Test coverage should include both happy path and error scenarios