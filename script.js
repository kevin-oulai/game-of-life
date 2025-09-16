let columns, rows;
let cellSize = 20;
let grid = [];

let startButton;
let stopButton;
let clearButton;

const maxSickness = 10;

class Cell {
    constructor(x, y, maxAge = 10) {
        this.x = x;
        this.y = y;
        this.state = 0; // 0 for dead, 1 for alive
        this.age = 0;
        this.maxAge = maxAge;
        this.sickness = 0;
    }

    show() {
        if(!isLooping()) {
            stroke(20);
            strokeWeight(1);
        }
        else {
            noStroke();
        }
        if (this.state == 1) {
            let brightness = map(this.maxAge - this.age, 0, this.maxAge, 50, 255);
            if (this.sickness === 0) {
                fill(brightness);
            } else {
                let red = map(this.sickness, 0, 10, brightness, 255);
                let green = map(this.sickness, 0, 10, brightness, 0);
                fill(red, green, 0);
            }
        } else {
            fill(0);
        }
        rect(this.x * cellSize, this.y * cellSize, cellSize, cellSize);
    }

    toggle() {
        this.state = this.state == 1 ? 0 : 1;
    }

    ageCell() {
        if (this.state == 1) {
            this.age++;
            if (this.age > this.maxAge) {
                this.kill();
            }
        }
    }

    kill(){
        this.state = 0;
        this.age = 0;
        this.sickness = 0;
    }

    isAlive() {
        return this.state == 1;
    }

    infect() {
        if (this.state == 1) {
            this.sickness++;
            if (this.age > 0 || this.sickness > 0) {
                // Death probability
                let ageFactor = this.age / this.maxAge;
                let sicknessFactor = this.sickness / maxSickness;
                let deathChance = ageFactor * 0.6 + sicknessFactor * 0.4;

                if (random() < deathChance) {
                    this.kill();
                }
            }
        }
    }

    isSick() {
        return this.sickness > 0;
    }
}

function setup() {
    createCanvas(window.innerWidth, window.innerHeight);
    background(0);
    noLoop();
    columns = width / cellSize;
    rows = height / cellSize;

    // Initialize all the cells to dead
    for (let i = 0; i < columns; i++) {
        grid[i] = [];
        for (let j = 0; j < rows; j++) {
            grid[i][j] = new Cell(i, j, random(5, 20));
        }
    }

    // Add start and stop buttons
    startButton = createButton('Start simulation');
    stopButton = createButton('Stop simulation');
    clearButton = createButton('Clear grid');

    let buttonWidth = 150;
    let buttonHeight = 50;
    let spacing = 50;
    let totalWidth = buttonWidth * 2 + spacing;
    let x = (width - totalWidth) / 2;
    let y = height - buttonHeight - 40;

    startButton.size(buttonWidth, buttonHeight);
    stopButton.size(buttonWidth, buttonHeight);
    clearButton.size(buttonWidth, buttonHeight);

    startButton.position(x, y);
    stopButton.position(x + buttonWidth + spacing, y);
    clearButton.position(x + buttonWidth * 2 + spacing * 2, y);

    startButton.mousePressed(startSimulation);
    stopButton.mousePressed(stopSimulation);
    clearButton.mousePressed(clearGrid);

    frameRate(10);
}

function draw() {
    // Draw the grid
    for (let i = 0; i < columns; i++) {
        for (let j = 0; j < rows; j++) {
            // Show the cell
            grid[i][j].show();

            // Age the cell
            grid[i][j].ageCell();

            // Count alive neighbors
            let aliveNeighbors = 0;
            for (let xOff = -1; xOff <= 1; xOff++) {
                for (let yOff = -1; yOff <= 1; yOff++) {
                    if (xOff === 0 && yOff === 0) continue;
                    let x = i + xOff;
                    let y = j + yOff;
                    if (x >= 0 && x < columns && y >= 0 && y < rows) {
                        if (grid[x][y].isAlive()) {
                            aliveNeighbors++;
                            // Infect the cell based on neighbors
                            if (random() < 0.3 && grid[x][y].isSick() && !grid[i][j].isSick()) {
                                grid[i][j].infect();
                            }
                        }
                    }
                }
            }

            // Conway's Game of Life
            if (grid[i][j].isAlive()) {
                if (aliveNeighbors < 2 || aliveNeighbors > 3) {
                    grid[i][j].kill();
                }
            } else {
                if (aliveNeighbors === 3) {
                    grid[i][j].toggle();
                }
            }
        }
    }
}

function mousePressed() {
    if (isLooping()) return;

    let i = floor(mouseX / cellSize);
    let j = floor(mouseY / cellSize);

    if (i >= 0 && i < columns && j >= 0 && j < rows) {
        grid[i][j].toggle();
        grid[i][j].show();
        if(grid[i][j].isAlive() && random() < 0.3) {
            grid[i][j].infect();
        }
    }
}

function startSimulation() {
    loop();
}

function stopSimulation() {
    noLoop();
}

function clearGrid() {
    if(isLooping()) return;
    for (let i = 0; i < columns; i++) {
        for (let j = 0; j < rows; j++) {
            grid[i][j].kill();
            grid[i][j].show();
        }
    }
}