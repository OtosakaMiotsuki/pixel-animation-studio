export class CanvasManager {
    constructor() {
        this.mainCanvas = document.getElementById('main-canvas');
        this.previewCanvas = document.getElementById('preview-canvas');
        this.gridCanvas = document.getElementById('grid-canvas');
        this.container = document.getElementById('canvas-container');
        
        this.mainCtx = this.mainCanvas.getContext('2d');
        this.previewCtx = this.previewCanvas.getContext('2d');
        this.gridCtx = this.gridCanvas.getContext('2d');
        
        this.size = 32;
        this.basePixelSize = 15;
        this.pixelSize = 15;
        this.pixels = [];
        this.history = [];
        this.maxHistory = 50;
        this.historyIndex = -1;
        this.showGrid = false;
        this.isDrawing = false;
        this.lastPixel = null;
    }

    init(size) {
        this.size = size;
        this.basePixelSize = Math.max(4, Math.floor(Math.min(500, 500) / size));
        this.pixelSize = this.basePixelSize;
        this.resizeCanvas();
        this.clear();
        this.saveState();
    }

    resizeCanvas() {
        const width = this.size * this.pixelSize;
        const height = this.size * this.pixelSize;
        
        [this.mainCanvas, this.previewCanvas, this.gridCanvas].forEach(canvas => {
            canvas.width = width;
            canvas.height = height;
        });
        
        this.container.style.width = width + 'px';
        this.container.style.height = height + 'px';
        
        this.updateCheckerboardSize();
        this.drawGrid();
        this.redraw();
    }

    updateCheckerboardSize() {
        const pixelSize = this.pixelSize;
        
        this.container.style.backgroundImage = `
            linear-gradient(45deg, var(--checker-dark) 25%, transparent 25%),
            linear-gradient(-45deg, var(--checker-dark) 25%, transparent 25%),
            linear-gradient(45deg, transparent 75%, var(--checker-dark) 75%),
            linear-gradient(-45deg, transparent 75%, var(--checker-dark) 75%)
        `;
        this.container.style.backgroundSize = `${pixelSize * 2}px ${pixelSize * 2}px`;
        this.container.style.backgroundPosition = `0 0, 0 ${pixelSize}px, ${pixelSize}px ${-pixelSize}px, ${-pixelSize}px 0px`;
    }

    setPixelSize(size) {
        this.pixelSize = Math.max(2, size);
        this.resizeCanvas();
    }

    resize(newSize) {
        const oldPixels = [...this.pixels];
        const oldSize = this.size;
        
        this.size = newSize;
        this.pixels = [];
        
        const ratio = newSize / oldSize;
        
        if (ratio >= 1) {
            // 放大：每个像素扩展为多个像素
            for (let y = 0; y < newSize; y++) {
                for (let x = 0; x < newSize; x++) {
                    const oldX = Math.floor(x / ratio);
                    const oldY = Math.floor(y / ratio);
                    this.pixels.push(oldPixels[oldY * oldSize + oldX]);
                }
            }
        } else {
            // 缩小：多个像素融合为一个，取最多的颜色
            for (let y = 0; y < newSize; y++) {
                for (let x = 0; x < newSize; x++) {
                    const colorCounts = new Map();
                    let maxCount = 0;
                    let dominantColor = null;
                    
                    const startX = Math.floor(x / ratio);
                    const endX = Math.floor((x + 1) / ratio);
                    const startY = Math.floor(y / ratio);
                    const endY = Math.floor((y + 1) / ratio);
                    
                    for (let py = startY; py < endY; py++) {
                        for (let px = startX; px < endX; px++) {
                            if (px < oldSize && py < oldSize) {
                                const color = oldPixels[py * oldSize + px];
                                const count = (colorCounts.get(color) || 0) + 1;
                                colorCounts.set(color, count);
                                
                                if (count > maxCount) {
                                    maxCount = count;
                                    dominantColor = color;
                                } else if (count === maxCount && color !== null) {
                                    // 如果数量相同，非透明色优先
                                    if (dominantColor === null) {
                                        dominantColor = color;
                                    }
                                }
                            }
                        }
                    }
                    
                    this.pixels.push(dominantColor);
                }
            }
        }
        
        this.resizeCanvas();
        this.saveState();
    }

    clear() {
        this.pixels = new Array(this.size * this.size).fill(null);
        this.redraw();
    }

    getPixel(x, y) {
        if (x < 0 || x >= this.size || y < 0 || y >= this.size) {
            return null;
        }
        return this.pixels[y * this.size + x];
    }

    setPixel(x, y, color) {
        if (x < 0 || x >= this.size || y < 0 || y >= this.size) {
            return;
        }
        this.pixels[y * this.size + x] = color;
    }

    drawBrush(x, y, color, brushSize = 1) {
        const halfSize = Math.floor(brushSize / 2);
        for (let dy = -halfSize; dy <= halfSize; dy++) {
            for (let dx = -halfSize; dx <= halfSize; dx++) {
                const px = x + dx;
                const py = y + dy;
                if (px >= 0 && px < this.size && py >= 0 && py < this.size) {
                    if (color === null) {
                        this.setPixel(px, py, null);
                    } else {
                        this.setPixel(px, py, color);
                    }
                }
            }
        }
    }

    floodFill(startX, startY, fillColor) {
        const targetColor = this.getPixel(startX, startY);
        
        if (targetColor === fillColor) {
            return;
        }
        
        const stack = [[startX, startY]];
        const visited = new Set();
        
        while (stack.length > 0) {
            const [x, y] = stack.pop();
            const key = `${x},${y}`;
            
            if (visited.has(key)) {
                continue;
            }
            
            if (x < 0 || x >= this.size || y < 0 || y >= this.size) {
                continue;
            }
            
            if (this.getPixel(x, y) !== targetColor) {
                continue;
            }
            
            visited.add(key);
            this.setPixel(x, y, fillColor);
            
            stack.push([x + 1, y]);
            stack.push([x - 1, y]);
            stack.push([x, y + 1]);
            stack.push([x, y - 1]);
        }
        
        this.redraw();
    }

    pickColor(x, y) {
        return this.getPixel(x, y);
    }

    redraw() {
        this.mainCtx.clearRect(0, 0, this.mainCanvas.width, this.mainCanvas.height);
        
        for (let y = 0; y < this.size; y++) {
            for (let x = 0; x < this.size; x++) {
                const color = this.getPixel(x, y);
                if (color) {
                    this.mainCtx.fillStyle = color;
                    this.mainCtx.fillRect(
                        x * this.pixelSize,
                        y * this.pixelSize,
                        this.pixelSize,
                        this.pixelSize
                    );
                }
            }
        }
    }

    drawGrid() {
        this.gridCtx.clearRect(0, 0, this.gridCanvas.width, this.gridCanvas.height);
        
        if (!this.showGrid) {
            return;
        }
        
        this.gridCtx.strokeStyle = 'rgba(128, 128, 128, 0.3)';
        this.gridCtx.lineWidth = 1;
        
        for (let x = 0; x <= this.size; x++) {
            this.gridCtx.beginPath();
            this.gridCtx.moveTo(x * this.pixelSize, 0);
            this.gridCtx.lineTo(x * this.pixelSize, this.size * this.pixelSize);
            this.gridCtx.stroke();
        }
        
        for (let y = 0; y <= this.size; y++) {
            this.gridCtx.beginPath();
            this.gridCtx.moveTo(0, y * this.pixelSize);
            this.gridCtx.lineTo(this.size * this.pixelSize, y * this.pixelSize);
            this.gridCtx.stroke();
        }
    }

    toggleGrid(show) {
        this.showGrid = show;
        this.drawGrid();
    }

    drawOnionSkin(previousFramePixels) {
        this.previewCtx.clearRect(0, 0, this.previewCanvas.width, this.previewCanvas.height);
        
        if (!previousFramePixels) {
            return;
        }
        
        this.previewCtx.globalAlpha = 0.3;
        
        for (let y = 0; y < this.size; y++) {
            for (let x = 0; x < this.size; x++) {
                const color = previousFramePixels[y * this.size + x];
                if (color) {
                    this.previewCtx.fillStyle = color;
                    this.previewCtx.fillRect(
                        x * this.pixelSize,
                        y * this.pixelSize,
                        this.pixelSize,
                        this.pixelSize
                    );
                }
            }
        }
        
        this.previewCtx.globalAlpha = 1;
    }

    clearOnionSkin() {
        this.previewCtx.clearRect(0, 0, this.previewCanvas.width, this.previewCanvas.height);
    }

    saveState() {
        this.history = this.history.slice(0, this.historyIndex + 1);
        this.history.push(JSON.parse(JSON.stringify(this.pixels)));
        
        if (this.history.length > this.maxHistory) {
            this.history.shift();
        }
        
        this.historyIndex = this.history.length - 1;
    }

    saveBeforeAction() {
        this.saveState();
    }

    undo() {
        if (this.historyIndex > 0) {
            this.historyIndex--;
            this.pixels = JSON.parse(JSON.stringify(this.history[this.historyIndex]));
            this.redraw();
            if (this.app && this.app.animationManager) {
                this.app.animationManager.updateCurrentFrame();
            }
        }
    }

    redo() {
        if (this.historyIndex < this.history.length - 1) {
            this.historyIndex++;
            this.pixels = JSON.parse(JSON.stringify(this.history[this.historyIndex]));
            this.redraw();
            if (this.app && this.app.animationManager) {
                this.app.animationManager.updateCurrentFrame();
            }
        }
    }

    getPixelData() {
        return [...this.pixels];
    }

    loadPixelData(data) {
        this.pixels = [...data];
        this.redraw();
    }

    drawImage(img) {
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = this.size;
        tempCanvas.height = this.size;
        const tempCtx = tempCanvas.getContext('2d');
        
        tempCtx.drawImage(img, 0, 0, this.size, this.size);
        const imageData = tempCtx.getImageData(0, 0, this.size, this.size);
        
        for (let i = 0; i < this.pixels.length; i++) {
            const r = imageData.data[i * 4];
            const g = imageData.data[i * 4 + 1];
            const b = imageData.data[i * 4 + 2];
            const a = imageData.data[i * 4 + 3];
            
            if (a > 0) {
                this.pixels[i] = `rgba(${r},${g},${b},${a / 255})`;
            } else {
                this.pixels[i] = null;
            }
        }
        
        this.redraw();
    }

    importAndPixelateImage(img) {
        const pixelSize = Math.max(1, Math.floor(Math.max(img.width, img.height) / this.size));
        const scaledWidth = Math.ceil(img.width / pixelSize);
        const scaledHeight = Math.ceil(img.height / pixelSize);
        
        const smallCanvas = document.createElement('canvas');
        smallCanvas.width = scaledWidth;
        smallCanvas.height = scaledHeight;
        const smallCtx = smallCanvas.getContext('2d');
        
        smallCtx.imageSmoothingEnabled = true;
        smallCtx.imageSmoothingQuality = 'medium';
        smallCtx.drawImage(img, 0, 0, scaledWidth, scaledHeight);
        
        const smallImageData = smallCtx.getImageData(0, 0, scaledWidth, scaledHeight);
        
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = img.width;
        tempCanvas.height = img.height;
        const tempCtx = tempCanvas.getContext('2d');
        
        tempCtx.imageSmoothingEnabled = false;
        tempCtx.drawImage(smallCanvas, 0, 0, img.width, img.height);
        
        const finalCanvas = document.createElement('canvas');
        finalCanvas.width = this.size;
        finalCanvas.height = this.size;
        const finalCtx = finalCanvas.getContext('2d');
        
        finalCtx.imageSmoothingEnabled = false;
        
        const aspectRatio = img.width / img.height;
        let drawWidth, drawHeight, offsetX, offsetY;
        
        if (aspectRatio > 1) {
            drawWidth = this.size;
            drawHeight = Math.round(this.size / aspectRatio);
            offsetX = 0;
            offsetY = Math.floor((this.size - drawHeight) / 2);
        } else {
            drawHeight = this.size;
            drawWidth = Math.round(this.size * aspectRatio);
            offsetX = Math.floor((this.size - drawWidth) / 2);
            offsetY = 0;
        }
        
        finalCtx.drawImage(tempCanvas, offsetX, offsetY, drawWidth, drawHeight);
        
        const imageData = finalCtx.getImageData(0, 0, this.size, this.size);
        
        for (let i = 0; i < this.pixels.length; i++) {
            const r = imageData.data[i * 4];
            const g = imageData.data[i * 4 + 1];
            const b = imageData.data[i * 4 + 2];
            const a = imageData.data[i * 4 + 3];
            
            if (a > 128) {
                this.pixels[i] = `rgb(${r},${g},${b})`;
            } else {
                this.pixels[i] = null;
            }
        }
        
        this.redraw();
    }
}
