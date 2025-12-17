/**
 * Grid Class - Manages game board coordinates and boundaries
 * Handles coordinate validation, collision detection, and position utilities
 */
class Grid {
    constructor(width, height, cellSize) {
        this.width = width;
        this.height = height;
        this.cellSize = cellSize;
        this.cols = Math.floor(width / cellSize);
        this.rows = Math.floor(height / cellSize);
    }

    /**
     * Check if a position is within valid grid boundaries
     * @param {number} x - X coordinate
     * @param {number} y - Y coordinate
     * @returns {boolean} True if position is valid
     */
    isValidPosition(x, y) {
        return x >= 0 && x < this.cols && y >= 0 && y < this.rows;
    }

    /**
     * Check if a position collides with walls (grid boundaries)
     * @param {number} x - X coordinate
     * @param {number} y - Y coordinate
     * @returns {boolean} True if position hits a wall
     */
    checkWallCollision(x, y) {
        return !this.isValidPosition(x, y);
    }

    /**
     * Get a random valid position within the grid
     * @returns {Object} Object with x and y coordinates
     */
    getRandomPosition() {
        return {
            x: Math.floor(Math.random() * this.cols),
            y: Math.floor(Math.random() * this.rows)
        };
    }

    /**
     * Convert grid coordinates to pixel coordinates
     * @param {number} x - Grid X coordinate
     * @param {number} y - Grid Y coordinate
     * @returns {Object} Pixel coordinates
     */
    gridToPixel(x, y) {
        return {
            x: x * this.cellSize,
            y: y * this.cellSize
        };
    }

    /**
     * Convert pixel coordinates to grid coordinates
     * @param {number} pixelX - Pixel X coordinate
     * @param {number} pixelY - Pixel Y coordinate
     * @returns {Object} Grid coordinates
     */
    pixelToGrid(pixelX, pixelY) {
        return {
            x: Math.floor(pixelX / this.cellSize),
            y: Math.floor(pixelY / this.cellSize)
        };
    }

    /**
     * Get the center pixel position of a grid cell
     * @param {number} x - Grid X coordinate
     * @param {number} y - Grid Y coordinate
     * @returns {Object} Center pixel coordinates
     */
    getCellCenter(x, y) {
        const pixel = this.gridToPixel(x, y);
        return {
            x: pixel.x + this.cellSize / 2,
            y: pixel.y + this.cellSize / 2
        };
    }

    /**
     * Check if two positions are the same
     * @param {Object} pos1 - First position {x, y}
     * @param {Object} pos2 - Second position {x, y}
     * @returns {boolean} True if positions match
     */
    positionsEqual(pos1, pos2) {
        return pos1.x === pos2.x && pos1.y === pos2.y;
    }

    /**
     * Get all valid positions in the grid
     * @returns {Array} Array of all valid {x, y} positions
     */
    getAllPositions() {
        const positions = [];
        for (let x = 0; x < this.cols; x++) {
            for (let y = 0; y < this.rows; y++) {
                positions.push({ x, y });
            }
        }
        return positions;
    }

    /**
     * Get positions that are not occupied by given positions
     * @param {Array} occupiedPositions - Array of {x, y} positions to exclude
     * @returns {Array} Array of available positions
     */
    getAvailablePositions(occupiedPositions) {
        const allPositions = this.getAllPositions();
        return allPositions.filter(pos => 
            !occupiedPositions.some(occupied => 
                this.positionsEqual(pos, occupied)
            )
        );
    }
}