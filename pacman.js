// ===== BOARD =====
let board;
const rowCount = 21;
const columnCount = 19;
const tileSize = 32;
const boardWidth = columnCount * tileSize;
const boardHeight = rowCount * tileSize;
let context;

// ===== IMAGES =====
let wallImage;
let blueGhostImage;
let orangeGhostImage;
let pinkGhostImage;
let redGhostImage;
let pacmanRightImage;
let pacmanLeftImage;
let pacmanUpImage;
let pacmanDownImage;

// X = wall, O = skip, P = pac man, ' ' = food
// Ghosts: b = blue, o = orange, p = pink, r = red
const tileMap = [
    "XXXXXXXXXXXXXXXXXXX",
    "X        X        X",
    "X XX XXX X XXX XX X",
    "X                 X",
    "X XX X XXXXX X XX X",
    "X    X       X    X",
    "XXXX XXXX XXXX XXXX",
    "OOOX X       X XOOO",
    "XXXX X XXrXX X XXXX",
    "O       bpo       O",
    "XXXX X XXXXX X XXXX",
    "OOOX X       X XOOO",
    "XXXX X XXXXX X XXXX",
    "X        X        X",
    "X XX XXX X XXX XX X",
    "X  X     P     X  X",
    "XX X X XXXXX X X XX",
    "X    X   X   X    X",
    "X XXXXXX X XXXXXX X",
    "X                 X",
    "XXXXXXXXXXXXXXXXXXX" 
];

// ===== OBJECT SETS =====
const walls = new Set();
const foods = new Set();
const ghosts = new Set();
let pacman;

// ===== GAME STATE =====
const directions = ['U','D','L','R']; //up down left right
let score = 0;
let lives = 3;
let gameOver = false;

// ===== BLOCK CLASS =====
class Block {
    constructor(image, x, y, width, height) {
        this.image = image;
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.startX = x;
        this.startY = y;
        this.direction = 'R';
        this.velocityX = 0;
        this.velocityY = 0;
    }

    updateDirection(direction) {
        const prevDirection = this.direction;
        this.direction = direction;
        this.updateVelocity();

        this.x += this.velocityX;
        this.y += this.velocityY;

        for (let wall of walls) {
            if (collision(this, wall)) {
                this.x -= this.velocityX;
                this.y -= this.velocityY;
                this.direction = prevDirection;
                this.updateVelocity();
                return;
            }
        }
    }

    updateVelocity() {
        if (this.direction === 'U') {
            this.velocityX = 0;
            this.velocityY = -tileSize/4;
        } else if (this.direction === 'D') {
            this.velocityX = 0;
            this.velocityY = tileSize/4;
        } else if (this.direction === 'L') {
            this.velocityX = -tileSize/4;
            this.velocityY = 0;
        } else if (this.direction === 'R') {
            this.velocityX = tileSize/4;
            this.velocityY = 0;
        }
    }

    reset() {
        this.x = this.startX;
        this.y = this.startY;
        this.velocityX = 0;
        this.velocityY = 0;
        this.direction = 'R';
    }
}

// ===== WINDOW ONLOAD =====
window.onload = function() {
    board = document.getElementById("board");
    board.width = boardWidth;
    board.height = boardHeight;
    context = board.getContext("2d"); // used for drawing on a board 

    loadImages();
    loadMap();
    update();
    document.addEventListener("keyup", movePacman);
}

// ===== LOAD IMAGES =====
function loadImages() {
    wallImage = new Image();
    wallImage.src = "./wall.jpg";

    blueGhostImage = new Image();
    blueGhostImage.src = "./blueghost.png";

    orangeGhostImage = new Image();
    orangeGhostImage.src = "./orangeghost.png";

    pinkGhostImage = new Image();
    pinkGhostImage.src = "./pinkghost.png";

    redGhostImage = new Image();
    redGhostImage.src = "./redghost.png";

    pacmanRightImage = new Image();
    pacmanRightImage.src = "./pacmanright.png";

    pacmanLeftImage = new Image();
    pacmanLeftImage.src = "./pacmanleft.png";

    pacmanUpImage = new Image();
    pacmanUpImage.src = "./pacmanup.png";

    pacmanDownImage = new Image();
    pacmanDownImage.src = "./pacmandown.png";
}

// ===== LOAD MAP =====
function loadMap() {
    walls.clear();
    foods.clear();
    ghosts.clear();

    for (let r = 0; r < rowCount; r++) {
        for (let c = 0; c < columnCount; c++) {
            const char = tileMap[r][c];
            const x = c * tileSize;
            const y = r * tileSize;

            if (char === "X") walls.add(new Block(wallImage, x, y, tileSize, tileSize));
            else if (char === "b") ghosts.add(new Block(blueGhostImage, x, y, tileSize, tileSize));
            else if (char === "o") ghosts.add(new Block(orangeGhostImage, x, y, tileSize, tileSize));
            else if (char === "p") ghosts.add(new Block(pinkGhostImage, x, y, tileSize, tileSize));
            else if (char === "r") ghosts.add(new Block(redGhostImage, x, y, tileSize, tileSize));
            else if (char === "P") pacman = new Block(pacmanRightImage, x, y, tileSize, tileSize);
            else if (char === " ") foods.add(new Block(null, x+14, y+14, 4, 4));
        }
    }

    // initialize ghosts direction
    for (let ghost of ghosts) {
        ghost.updateDirection(directions[Math.floor(Math.random() * 4)]);
    }
}

// ===== GAME LOOP =====
function update() {
    if (gameOver) return;
    move();
    draw();
    setTimeout(update, 50); // 20 FPS
}

// ===== DRAW =====
function draw() {
    context.clearRect(0, 0, board.width, board.height);

    // Pacman
    context.drawImage(pacman.image, pacman.x, pacman.y, pacman.width, pacman.height);

    // Ghosts
    for (let ghost of ghosts) {
        context.drawImage(ghost.image, ghost.x, ghost.y, ghost.width, ghost.height);
    }

    // Walls
    for (let wall of walls) {
        context.drawImage(wall.image, wall.x, wall.y, wall.width, wall.height);
    }

    // Food
    context.fillStyle = "white";
    for (let food of foods) context.fillRect(food.x, food.y, food.width, food.height);

    // Score & Lives
    context.font = "14px Arial";
    if (gameOver) context.fillText("Game Over: " + score, 10, 20);
    else context.fillText(`Lives: ${lives}  Score: ${score}`, 10, 20);
}

// ===== MOVE LOGIC =====
function move() {
    // Move Pacman
    pacman.x += pacman.velocityX;
    pacman.y += pacman.velocityY;

    // Pacman wall collision
    for (let wall of walls) {
        if (collision(pacman, wall)) {
            pacman.x -= pacman.velocityX;
            pacman.y -= pacman.velocityY;
            break;
        }
    }

    // Ghosts movement
    for (let ghost of ghosts) {
        ghost.x += ghost.velocityX;
        ghost.y += ghost.velocityY;

        // special middle exit logic
        if (Math.floor(ghost.y) === tileSize * 9 && ghost.direction !== 'U' && ghost.direction !== 'D') {
            ghost.updateDirection('U');
        }

        // wall collision
        for (let wall of walls) {
            if (collision(ghost, wall)) {
                ghost.x -= ghost.velocityX;
                ghost.y -= ghost.velocityY;
                ghost.updateDirection(directions[Math.floor(Math.random() * 4)]);
            }
        }

        // collision with Pacman
        if (collision(ghost, pacman)) {
            lives--;
            if (lives === 0) {
                gameOver = true;
                return;
            }
            resetPositions();
        }
    }

    // Food collision
    let foodEaten = null;
    for (let food of foods) {
        if (collision(pacman, food)) {
            foodEaten = food;
            score += 10;
            break;
        }
    }
    if (foodEaten) foods.delete(foodEaten);

    // Next level
    if (foods.size === 0) {
        loadMap();
        resetPositions();
    }
}

// ===== PACMAN CONTROLS =====
function movePacman(e) {
    if (gameOver) return;

    if (e.code === "ArrowUp" || e.code === "KeyW") pacman.updateDirection('U');
    else if (e.code === "ArrowDown" || e.code === "KeyS") pacman.updateDirection('D');
    else if (e.code === "ArrowLeft" || e.code === "KeyA") pacman.updateDirection('L');
    else if (e.code === "ArrowRight" || e.code === "KeyD") pacman.updateDirection('R');

    updatePacmanImage();
}

function updatePacmanImage() {
    if (pacman.direction === 'U') pacman.image = pacmanUpImage;
    else if (pacman.direction === 'D') pacman.image = pacmanDownImage;
    else if (pacman.direction === 'L') pacman.image = pacmanLeftImage;
    else if (pacman.direction === 'R') pacman.image = pacmanRightImage;
}
// ===== MOBILE CONTROL FUNCTION =====
function setDirection(dir) {
    if (gameOver) return;

    pacman.updateDirection(dir);
    updatePacmanImage();
}


// ===== COLLISION =====
function collision(a, b) {
    return a.x < b.x + b.width &&
           a.x + a.width > b.x &&
           a.y < b.y + b.height &&
           a.y + a.height > b.y;
}

// ===== RESET =====
function resetPositions() {
    pacman.reset();
    for (let ghost of ghosts) {
        ghost.reset();
        ghost.updateDirection(directions[Math.floor(Math.random() * 4)]);
    }
}
