---
inclusion: always
---

# AI Snake - Retro Revival Project Standards

## Project Overview
This is a Kiro Heroes Challenge Week 4 submission: "Retro Revival"
- Classic Snake game with modern AI-powered features
- Built to showcase Kiro's ability to handle complex logic and project design

## Code Standards

### JavaScript
- Use ES6+ features (const/let, arrow functions, classes)
- Modular design with separate concerns (game logic, AI engine, rendering)
- Clear function names that describe their purpose
- Add comments for complex AI algorithms

### HTML/CSS
- Semantic HTML5 elements
- Responsive design principles
- Retro aesthetic with modern polish
- Accessibility considerations (ARIA labels, keyboard navigation)

### AI Features
- Adaptive difficulty based on player performance
- Smart food placement using player movement patterns
- Real-time coaching and commentary
- Performance analytics and pattern recognition

## File Structure
```
/
├── index.html          # Main game page
├── styles.css          # Retro-modern styling
├── game.js            # Core game logic
├── aiEngine.js        # AI intelligence system
├── README.md          # Project documentation
└── .kiro/
    ├── steering/      # Development guidelines
    └── specs/         # Feature specifications
```

## Testing Requirements
- Test all keyboard controls (Arrow keys, WASD)
- Verify AI adapts to different play styles
- Check collision detection accuracy
- Ensure game state persistence (high scores)

## Performance Goals
- Smooth 60 FPS gameplay
- Responsive AI calculations (< 16ms per frame)
- Minimal memory footprint
- Fast load times