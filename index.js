const canvas = document.querySelector(".my-canvas");
const ctx = canvas.getContext("2d", {willReadFrequently: true});
const pencilButton = document.querySelector("#pencilButton");
const eraserButton = document.querySelector("#eraserButton");
const clearButton = document.querySelector("#clearButton");
const undoButton = document.querySelector("#undoButton");
const sizeInput = document.querySelector("#brushSize");
const sizeLabel = document.querySelector("#sizeLabel");
const colorInput = document.querySelector("#brushColor");
const triangleButton = document.querySelector("#triangleButton");

ctx.canvas.width = 480;
ctx.canvas.height = 320;

let lastX = undefined;
let lastY = undefined;
let currentTool = "pencil";

let brushColor = "black";
let brushSize = 5;

let undoStack = [];
const MAX_HISTORY = 30;

const tools = {
    pencil: {
        onIdle: onIdle,
        onEnable: onPencilDraw
    },
    eraser: {
        onIdle: onIdle,
        onEnable: onErase
    },
    triangle: {
        onIdle: onIdle,
        onEnable: onIdle,
    }
};

function onIdle(x, y) {
    lastX = x;
    lastY = y;
}

function onPencilDraw(x, y) {
    ctx.strokeStyle = brushColor;
    ctx.lineWidth = brushSize;
    ctx.beginPath();
    ctx.moveTo(lastX, lastY);
    ctx.lineTo(x, y);
    ctx.stroke();

    lastX = x;
    lastY = y;
}

function onErase(x, y) {
    ctx.strokeStyle = "white";
    ctx.lineWidth = brushSize;
    ctx.beginPath();
    ctx.moveTo(lastX, lastY);
    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.strokeStyle = brushColor;

    lastX = x;
    lastY = y;
}

function clearCanvas() {
    saveState();
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function saveState() {
    undoStack.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
    if (undoStack.length > MAX_HISTORY) {
        undoStack.shift();
    }
}

function undo() {
    if (undoStack.length === 0) {
        return;
    }
    const previous = undoStack.pop();
    ctx.putImageData(previous, 0, 0);
}

function onTriangle(x, y) {
    size = brushSize * 3;
    ctx.fillStyle = brushColor;
    ctx.beginPath();
    ctx.moveTo(x, y - size);
    ctx.lineTo(x - size, y + size);
    ctx.lineTo(x + size, y + size);
    ctx.closePath();
    ctx.fill();
}

pencilButton.addEventListener("click", function() {
    currentTool = "pencil";
    console.log(currentTool);
});

eraserButton.addEventListener("click", function() {
    currentTool = "eraser";
    console.log(currentTool);
});

clearButton.addEventListener("click", clearCanvas);

undoButton.addEventListener("click", undo);

sizeInput.addEventListener("input", function() {
    sizeLabel.textContent = sizeInput.value;
    brushSize = Number(sizeInput.value);
});

colorInput.addEventListener("input", function() {
    brushColor = colorInput.value;
});

triangleButton.addEventListener("click", function() {
    currentTool = "triangle";
    console.log(currentTool);
});

const stateMachine = state();

canvas.addEventListener("mousemove", function(event) {
    stateMachine.next(event);
});

canvas.addEventListener("mousedown", function(event) {
    if (currentTool === "triangle") {
        onTriangle(event.offsetX, event.offsetY);
    }
    stateMachine.next(event);
});

canvas.addEventListener("mouseup", function(event) {
    stateMachine.next(event);
});

window.addEventListener("mouseup", function(event) {
    stateMachine.next(event);
});

function state() {
    const STATE = {
        IDLE: "idle",
        ENABLE: "enable"
    }

    let currentState = STATE.IDLE;

    return {
        next: (event) => {
            switch(event.type) {
                case "mousemove":
                    if (currentState === STATE.IDLE) {
                        tools[currentTool].onIdle(event.offsetX, event.offsetY);
                    }
                    else if (currentState === STATE.ENABLE) {
                        tools[currentTool].onEnable(event.offsetX, event.offsetY);
                    }
                    break;
                case "mouseup":
                    if (currentState === STATE.ENABLE) {
                        currentState = STATE.IDLE;
                    }
                    break;
                case "mousedown":
                    if (currentState === STATE.IDLE) {
                        currentState = STATE.ENABLE;
                        saveState();
                    }
                    break;
            }
        }
    }
}
