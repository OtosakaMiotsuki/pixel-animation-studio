export class AnimationManager {
    constructor(app) {
        this.app = app;
        this.frames = [];
        this.currentFrameIndex = 0;
        this.isPlaying = false;
        this.playbackInterval = null;
        
        this.framesContainer = document.getElementById('frames-container');
    }

    addFrame() {
        const frameData = new Array(this.app.canvasManager.size * this.app.canvasManager.size).fill(null);
        this.frames.push(frameData);
        this.currentFrameIndex = this.frames.length - 1;
        
        this.app.canvasManager.loadPixelData(frameData);
        this.updateFrameThumbnails();
        this.selectFrame(this.currentFrameIndex);
    }

    duplicateFrame() {
        if (this.frames.length === 0) return;
        
        const currentData = this.app.canvasManager.getPixelData();
        const duplicate = [...currentData];
        
        this.frames.splice(this.currentFrameIndex + 1, 0, duplicate);
        this.currentFrameIndex++;
        
        this.updateFrameThumbnails();
        this.selectFrame(this.currentFrameIndex);
    }

    deleteFrame() {
        if (this.frames.length <= 1) return;
        
        this.frames.splice(this.currentFrameIndex, 1);
        
        if (this.currentFrameIndex >= this.frames.length) {
            this.currentFrameIndex = this.frames.length - 1;
        }
        
        this.app.canvasManager.loadPixelData(this.frames[this.currentFrameIndex]);
        this.updateFrameThumbnails();
        this.selectFrame(this.currentFrameIndex);
    }

    selectFrame(index) {
        if (index < 0 || index >= this.frames.length) return;
        
        this.app.canvasManager.saveState();
        this.currentFrameIndex = index;
        this.app.canvasManager.loadPixelData(this.frames[index]);
        
        this.updateFrameThumbnails();
        this.updateOnionSkin();
        
        document.querySelectorAll('.frame-item').forEach((item, i) => {
            item.classList.toggle('active', i === index);
        });
    }

    updateCurrentFrame() {
        if (this.frames.length === 0) return;
        
        this.frames[this.currentFrameIndex] = this.app.canvasManager.getPixelData();
        this.updateFrameThumbnails();
    }

    updateFrameThumbnails() {
        this.framesContainer.innerHTML = '';
        
        this.frames.forEach((frameData, index) => {
            const frameItem = document.createElement('div');
            frameItem.className = 'frame-item';
            frameItem.classList.toggle('active', index === this.currentFrameIndex);
            frameItem.draggable = true;
            frameItem.dataset.index = index;
            
            const thumbnailCanvas = document.createElement('canvas');
            thumbnailCanvas.width = this.app.canvasManager.size;
            thumbnailCanvas.height = this.app.canvasManager.size;
            
            const ctx = thumbnailCanvas.getContext('2d');
            this.renderFrameToContext(frameData, ctx, this.app.canvasManager.size);
            
            const frameNumber = document.createElement('div');
            frameNumber.className = 'frame-number';
            frameNumber.textContent = index + 1;
            
            frameItem.appendChild(thumbnailCanvas);
            frameItem.appendChild(frameNumber);
            
            frameItem.addEventListener('click', () => {
                this.selectFrame(index);
            });
            
            frameItem.addEventListener('dragstart', (e) => {
                e.dataTransfer.setData('text/plain', index);
                frameItem.classList.add('dragging');
                e.dataTransfer.effectAllowed = 'move';
            });
            
            frameItem.addEventListener('dragend', () => {
                frameItem.classList.remove('dragging');
                document.querySelectorAll('.frame-item').forEach(item => {
                    item.classList.remove('drag-over');
                });
            });
            
            frameItem.addEventListener('dragover', (e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
                frameItem.classList.add('drag-over');
            });
            
            frameItem.addEventListener('dragleave', () => {
                frameItem.classList.remove('drag-over');
            });
            
            frameItem.addEventListener('drop', (e) => {
                e.preventDefault();
                frameItem.classList.remove('drag-over');
                const fromIndex = parseInt(e.dataTransfer.getData('text/plain'));
                const toIndex = index;
                if (fromIndex !== toIndex) {
                    this.reorderFrame(fromIndex, toIndex);
                }
            });
            
            this.framesContainer.appendChild(frameItem);
        });
        
        const activeFrame = this.framesContainer.querySelector('.frame-item.active');
        if (activeFrame) {
            activeFrame.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        }
    }

    reorderFrame(fromIndex, toIndex) {
        if (fromIndex === toIndex) return;
        
        const frameData = this.frames.splice(fromIndex, 1)[0];
        this.frames.splice(toIndex, 0, frameData);
        
        if (this.currentFrameIndex === fromIndex) {
            this.currentFrameIndex = toIndex;
        } else if (fromIndex < this.currentFrameIndex && toIndex >= this.currentFrameIndex) {
            this.currentFrameIndex--;
        } else if (fromIndex > this.currentFrameIndex && toIndex <= this.currentFrameIndex) {
            this.currentFrameIndex++;
        }
        
        this.updateFrameThumbnails();
    }

    renderFrameToContext(frameData, ctx, size) {
        ctx.clearRect(0, 0, size, size);
        
        for (let y = 0; y < size; y++) {
            for (let x = 0; x < size; x++) {
                const color = frameData[y * size + x];
                if (color) {
                    ctx.fillStyle = color;
                    ctx.fillRect(x, y, 1, 1);
                }
            }
        }
    }

    nextFrame() {
        if (this.currentFrameIndex < this.frames.length - 1) {
            this.selectFrame(this.currentFrameIndex + 1);
        } else {
            this.selectFrame(0);
        }
    }

    prevFrame() {
        if (this.currentFrameIndex > 0) {
            this.selectFrame(this.currentFrameIndex - 1);
        } else {
            this.selectFrame(this.frames.length - 1);
        }
    }

    firstFrame() {
        this.selectFrame(0);
    }

    lastFrame() {
        this.selectFrame(this.frames.length - 1);
    }

    togglePlayback() {
        if (this.isPlaying) {
            this.stopPlayback();
        } else {
            this.startPlayback();
        }
    }

    startPlayback() {
        if (this.frames.length < 2) return;
        
        this.isPlaying = true;
        document.getElementById('btn-play').classList.add('playing');
        document.getElementById('btn-play').textContent = '⏸';
        
        this.playbackInterval = setInterval(() => {
            this.nextFrame();
        }, 1000 / this.app.fps);
    }

    stopPlayback() {
        this.isPlaying = false;
        document.getElementById('btn-play').classList.remove('playing');
        document.getElementById('btn-play').textContent = '▶';
        
        if (this.playbackInterval) {
            clearInterval(this.playbackInterval);
            this.playbackInterval = null;
        }
    }

    updatePlayback() {
        if (this.isPlaying) {
            this.stopPlayback();
            this.startPlayback();
        }
    }

    updateOnionSkin() {
        if (this.app.onionSkin && this.currentFrameIndex > 0) {
            const previousFrame = this.frames[this.currentFrameIndex - 1];
            this.app.canvasManager.drawOnionSkin(previousFrame);
        } else {
            this.app.canvasManager.clearOnionSkin();
        }
    }

    resizeFrames(newSize) {
        const oldSize = this.app.canvasManager.size === newSize ? newSize : (newSize > 32 ? 32 : 16);
        
        this.frames = this.frames.map(frameData => {
            const newFrame = new Array(newSize * newSize).fill(null);
            
            for (let y = 0; y < Math.min(oldSize, newSize); y++) {
                for (let x = 0; x < Math.min(oldSize, newSize); x++) {
                    const oldIndex = y * oldSize + x;
                    const newIndex = y * newSize + x;
                    newFrame[newIndex] = frameData[oldIndex];
                }
            }
            
            return newFrame;
        });
        
        if (this.frames.length === 0) {
            this.addFrame();
        }
    }

    getFrameData() {
        return this.frames;
    }

    loadFrameData(frames) {
        if (!frames || frames.length === 0) return;
        
        this.frames = frames;
        this.currentFrameIndex = 0;
        this.app.canvasManager.loadPixelData(this.frames[0]);
        this.updateFrameThumbnails();
        this.updateOnionSkin();
    }

    clearAllFrames() {
        this.stopPlayback();
        this.frames = [];
        this.currentFrameIndex = 0;
        this.updateFrameThumbnails();
    }

    getAllFramesForExport() {
        return this.frames.map(frameData => {
            const canvas = document.createElement('canvas');
            canvas.width = this.app.canvasManager.size;
            canvas.height = this.app.canvasManager.size;
            const ctx = canvas.getContext('2d');
            this.renderFrameToContext(frameData, ctx, this.app.canvasManager.size);
            return canvas;
        });
    }
}
