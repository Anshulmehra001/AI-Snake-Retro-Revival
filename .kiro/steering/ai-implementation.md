---
inclusion: always
---

# AI Implementation Guidelines

## AI Engine Components

### 1. Adaptive Difficulty System
The AI should monitor player performance and adjust game difficulty dynamically:
- Track success rate (food collected vs deaths)
- Measure average survival time
- Analyze movement efficiency
- Adjust speed and obstacle frequency accordingly

### 2. Smart Food Placement
Food placement should be intelligent, not random:
- Analyze player movement patterns
- Place food in challenging but achievable positions
- Avoid placing food in corners when player is struggling
- Create interesting paths for skilled players

### 3. Pattern Recognition
The AI learns from player behavior:
- Detect if player prefers edges or center
- Identify aggressive vs cautious play styles
- Recognize common movement patterns
- Adapt commentary based on detected patterns

### 4. AI Commentary System
Provide helpful, contextual feedback:
- Encourage players when they're improving
- Offer tips when they're struggling
- Celebrate achievements and milestones
- Keep commentary fresh and non-repetitive

## Implementation Notes
- Use rolling averages for smooth difficulty transitions
- Store player statistics in localStorage
- Update AI state every 100ms (not every frame)
- Keep AI calculations lightweight for performance