// --- 5.1 Data Model ---
const GRID_SIZE = 30;
const gameBoard = document.getElementById('gameBoard');
const scoreElement = document.getElementById('score');
const startButton = document.getElementById('startButton');
const pauseButton = document.getElementById('pauseButton');

let snake = [{ x: 15, y: 15 }];
let direction = { x: 0, y: 0 };
let nextDirection = { x: 0, y: 0 };
let food = getRandomFoodPosition();
let score = 0;
let speed = 200; // Initial speed
let isRunning = false;
let gameLoopInterval;

// --- Game Initialization ---

// Create grid cells
for (let i = 0; i < GRID_SIZE * GRID_SIZE; i++) {
    const cell = document.createElement('div');
    cell.classList.add('grid-cell');
    gameBoard.appendChild(cell);
}

// --- Event Listeners ---
startButton.addEventListener('click', startGame);
pauseButton.addEventListener('click', pauseGame);
document.addEventListener('keydown', handleKeyPress);

// --- 3. Functionality ---

function startGame() {
    // FR-01: Reset game state
    snake = [{ x: 15, y: 15 }];
    direction = { x: 0, y: 0 };
    nextDirection = { x: 1, y: 0 }; // Start moving right
    score = 0;
    speed = 200;
    isRunning = true;
    
    food = getRandomFoodPosition();
    updateScore();

    if (gameLoopInterval) {
        clearInterval(gameLoopInterval);
    }
    gameLoopInterval = setInterval(gameLoop, speed);
    
    pauseButton.textContent = 'Pause';
}

function pauseGame() {
    // FR-02: Pause and resume
    if (!gameLoopInterval) return; // Can't pause if not started

    isRunning = !isRunning;
    if (isRunning) {
        pauseButton.textContent = 'Pause';
    } else {
        pauseButton.textContent = 'Resume';
    }
}

function handleKeyPress(event) {
    // FR-04: Player control
    const keyMap = {
        'ArrowUp': { x: 0, y: -1 },
        'ArrowDown': { x: 0, y: 1 },
        'ArrowLeft': { x: -1, y: 0 },
        'ArrowRight': { x: 1, y: 0 }
    };

    const newDirection = keyMap[event.key];

    if (newDirection) {
        // Prevent 180-degree reversal
        const isOppositeDirection = (newDirection.x === -direction.x && newDirection.y === -direction.y);
        if (!isOppositeDirection && (direction.x !== 0 || direction.y !== 0)) {
            nextDirection = newDirection;
        } else if (direction.x === 0 && direction.y === 0) { // Initial move
             nextDirection = newDirection;
        }
    }
}

function getRandomFoodPosition() {
    // FR-05: Random food generation
    let newFoodPosition;
    while (newFoodPosition == null || onSnake(newFoodPosition)) {
        newFoodPosition = {
            x: Math.floor(Math.random() * GRID_SIZE) + 1,
            y: Math.floor(Math.random() * GRID_SIZE) + 1
        };
    }
    return newFoodPosition;
}

function onSnake(position) {
    return snake.some(segment => segment.x === position.x && segment.y === position.y);
}

function updateScore() {
    // FR-08: Update score display
    scoreElement.textContent = `Score: ${score}`;
}

function updateSpeed() {
    // FR-09: Increase speed
    if (speed > 10) { // Speed limit
        speed -= 2;
        clearInterval(gameLoopInterval);
        gameLoopInterval = setInterval(gameLoop, speed);
    }
}

// --- 5.2 Game Loop ---
function gameLoop() {
    if (!isRunning) {
        return; // 1. Check state
    }
    update(); // 2. Update logic
    draw();   // 3. Draw screen
}

function update() {
    direction = nextDirection;
    // FR-03: Automatic movement
    const head = { x: snake[0].x + direction.x, y: snake[0].y + direction.y };

    // FR-10: Wall-through
    if (head.x > GRID_SIZE) head.x = 1;
    if (head.x < 1) head.x = GRID_SIZE;
    if (head.y > GRID_SIZE) head.y = 1;
    if (head.y < 1) head.y = GRID_SIZE;

    // FR-11: Game over on self-collision
    // Check collision with the rest of the body (excluding the very last segment which will move)
    for (let i = 1; i < snake.length; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) {
            isRunning = false;
            clearInterval(gameLoopInterval);
            alert('Game Over');
            return;
        }
    }

    snake.unshift(head);

    // FR-06: Eat food
    if (head.x === food.x && head.y === food.y) {
        // FR-07: Grow snake
        score++; // FR-08
        updateScore();
        updateSpeed(); // FR-09
        food = getRandomFoodPosition(); // FR-05
    } else {
        snake.pop(); // Don't grow
    }
}

function draw() {
    // Clear board
    const cells = gameBoard.children;
    for (const cell of cells) {
        cell.className = 'grid-cell';
    }

    // Draw snake
    snake.forEach(segment => {
        const cellIndex = (segment.y - 1) * GRID_SIZE + (segment.x - 1);
        if (cells[cellIndex]) {
            cells[cellIndex].classList.add('snake');
        }
    });

    // Draw food
    const foodCellIndex = (food.y - 1) * GRID_SIZE + (food.x - 1);
     if (cells[foodCellIndex]) {
        cells[foodCellIndex].classList.add('food');
    }
}
