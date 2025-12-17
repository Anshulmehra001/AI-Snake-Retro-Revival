/**
 * Snake Class - Manages snake entity, movement, and collision detection
 * Handles snake growth, direction changes, and self-collision detection
 */
class Snake {
    constructor(startX, startY) {
        this.body = [{ x: startX, y: startY }];
        this.direction = 'right';
        this.nextDirection = 'right';
        this.growing = false;
    }

    /**
     * Get the head position of the snake
     * @returns {Object} Head position {x, y}
     */
    getHead() {
        return this.body[0];
    }

    /**
     * Get the entire body of the snake
     * @returns {Array} Array of body segments {x, y}
     */
    getBody() {
        return [...this.body];
    }

    /**
     * Get the tail position of the snake
     * @returns {Object} Tail position {x, y}
     */
    getTail() {
        return this.body[this.body.length - 1];
    }

    /**
     * Set the next direction for the snake
     * Prevents 180-degree turns that would cause immediate self-collision
     * @param {string} newDirection - 'up', 'down', 'left', 'right'
     */
    setDirection(newDirection) {
        const opposites = {
            'up': 'down',
            'down': 'up',
            'left': 'right',
            'right': 'left'
        };

        // Prevent 180-degree turns
        if (opposites[newDirection] !== this.direction) {
            this.nextDirection = newDirection;
        }
    }

    /**
     * Move the snake one step in the current direction
     * @returns {Object} New head position after movement
     */
    move() {
        // Update direction at the start of movement
        this.direction = this.nextDirection;

        const head = this.getHead();
        const newHead = { ...head };

        // Calculate new head position based on direction
        switch (this.direction) {
            case 'up':
                newHead.y -= 1;
                break;
            case 'down':
                newHead.y += 1;
                break;
            case 'left':
                newHead.x -= 1;
                break;
            case 'right':
                newHead.x += 1;
                break;
        }

        // Add new head to the front
        this.body.unshift(newHead);

        // Remove tail unless growing
        if (!this.growing) {
            this.body.pop();
        } else {
            this.growing = false;
        }

        return newHead;
    }

    /**
     * Make the snake grow by one segment on next move
     */
    grow() {
        this.growing = true;
    }

    /**
     * Check if the snake's head collides with its own body
     * @returns {boolean} True if self-collision detected
     */
    checkSelfCollision() {
        const head = this.getHead();
        const body = this.body.slice(1); // Exclude head from body check

        return body.some(segment => 
            segment.x === head.x && segment.y === head.y
        );
    }

    /**
     * Check if a position collides with any part of the snake
     * @param {number} x - X coordinate to check
     * @param {number} y - Y coordinate to check
     * @returns {boolean} True if position collides with snake
     */
    checkPositionCollision(x, y) {
        return this.body.some(segment => 
            segment.x === x && segment.y === y
        );
    }

    /**
     * Get the current length of the snake
     * @returns {number} Snake length
     */
    getLength() {
        return this.body.length;
    }

    /**
     * Reset the snake to initial state
     * @param {number} startX - Starting X position
     * @param {number} startY - Starting Y position
     */
    reset(startX, startY) {
        this.body = [{ x: startX, y: startY }];
        this.direction = 'right';
        this.nextDirection = 'right';
        this.growing = false;
    }

    /**
     * Get all positions occupied by the snake
     * @returns {Array} Array of occupied positions
     */
    getOccupiedPositions() {
        return this.getBody();
    }

    /**
     * Check if the snake head is at a specific position
     * @param {number} x - X coordinate
     * @param {number} y - Y coordinate
     * @returns {boolean} True if head is at position
     */
    isHeadAt(x, y) {
        const head = this.getHead();
        return head.x === x && head.y === y;
    }
}