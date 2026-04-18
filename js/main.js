import { CanvasManager } from './canvas.js';
import { ToolManager } from './tools.js';
import { AnimationManager } from './animation.js';
import { ExportManager } from './export.js';

class PixelAnimationStudio {
    constructor() {
        this.currentTool = 'brush';
        this.currentColor = '#000000';
        this.brushSize = 1;
        this.zoom = 1;
        this.showGrid = false;
        this.onionSkin = false;
        this.fps = 8;
        this.currentTheme = 'dark';
        this.bgColorMode = 'transparent';
        this.bgColor = '#ffffff';
        this.currentLang = 'zh';
        
        this.translations = {
            zh: {
                appTitle: '像素动画工作室',
                brush: '画笔',
                eraser: '橡皮擦',
                fill: '填充',
                picker: '取色器',
                grid: '网格',
                clear: '清空',
                undo: '撤销',
                redo: '重做',
                fit: '适应',
                theme: '主题',
                colors: '颜色',
                canvas: '画布',
                size: '尺寸:',
                brushSize: '画笔大小:',
                background: '背景:',
                transparent: '透明',
                color: '颜色',
                custom: '自定义',
                export: '导出',
                transparentBg: '透明背景',
                bgColor: '背景色',
                spriteSheet: '精灵图',
                frame: '帧',
                onion: '洋葱皮',
                projectSaved: '项目已保存！',
                projectLoaded: '项目已加载！',
                newProjectConfirm: '创建新项目？未保存的更改将丢失。',
                failedToLoad: '加载保存的项目失败:',
                mobileTitle: '请在PC端使用',
                mobileDesc: '此应用专为桌面浏览器设计，请使用电脑访问以获得最佳体验。',
                stillContinue: '继续使用',
                importImage: '导入图片',
                cropTitle: '裁剪图片',
                cropHint: '拖动选择要保留的区域',
                cancel: '取消',
                confirm: '确认',
                project: '项目',
                saveProject: '保存项目',
                loadProject: '导入项目',
                projectSavedFile: '项目已保存为文件！',
                projectLoadedFile: '项目已导入！'
            },
            en: {
                appTitle: 'Pixel Animation Studio',
                brush: 'Brush',
                eraser: 'Eraser',
                fill: 'Fill',
                picker: 'Picker',
                grid: 'Grid',
                clear: 'Clear',
                undo: 'Undo',
                redo: 'Redo',
                fit: 'Fit',
                theme: 'Theme',
                colors: 'Colors',
                canvas: 'Canvas',
                size: 'Size:',
                brushSize: 'Brush Size:',
                background: 'Background:',
                transparent: 'Transparent',
                color: 'Color',
                custom: 'Custom',
                export: 'Export',
                transparentBg: 'Transparent Background',
                bgColor: 'Background Color',
                spriteSheet: 'Sprite Sheet',
                frame: 'Frame',
                onion: 'Onion',
                projectSaved: 'Project saved!',
                projectLoaded: 'Project loaded!',
                newProjectConfirm: 'Create a new project? Unsaved changes will be lost.',
                failedToLoad: 'Failed to load saved project:',
                mobileTitle: 'Please Use on PC',
                mobileDesc: 'This app is designed for desktop browsers. Please visit on a computer for the best experience.',
                stillContinue: 'Continue Anyway',
                importImage: 'Import Image',
                cropTitle: 'Crop Image',
                cropHint: 'Drag to select the area to keep',
                cancel: 'Cancel',
                confirm: 'Confirm',
                project: 'Project',
                saveProject: 'Save Project',
                loadProject: 'Load Project',
                projectSavedFile: 'Project saved as file!',
                projectLoadedFile: 'Project loaded!'
            }
        };
        
        this.canvasManager = new CanvasManager();
        this.toolManager = new ToolManager(this);
        this.animationManager = new AnimationManager(this);
        this.exportManager = new ExportManager(this);
        
        this.recentColors = [];
        this.maxRecentColors = 10;
        
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setupPalette();
        this.canvasManager.init(32);
        this.animationManager.addFrame();
        this.loadFromStorage();
        this.updateCurrentColorDisplay();
        this.applyLanguage();
        this.setBgMode('transparent');
        
        requestAnimationFrame(() => {
            this.zoomFit();
            this.checkAndShowMobileWarning();
        });
    }

    checkAndShowMobileWarning() {
        const warning = document.getElementById('mobile-warning');
        const continueBtn = document.getElementById('btn-still-continue');
        const langBtn = document.getElementById('btn-mobile-lang');
        
        const isDesktop = this.checkIsDesktop();
        
        if (isDesktop) {
            warning.classList.add('hidden');
            continueBtn.style.display = 'none';
            return;
        }
        
        const dismissed = localStorage.getItem('pixelAnimationStudio_mobileDismissed');
        if (dismissed) {
            warning.classList.add('hidden');
            continueBtn.style.display = 'none';
        } else {
            warning.classList.remove('hidden');
            continueBtn.style.display = 'block';
        }
        
        continueBtn.addEventListener('click', () => {
            warning.classList.add('hidden');
            localStorage.setItem('pixelAnimationStudio_mobileDismissed', 'true');
        });
        
        langBtn.addEventListener('click', () => {
            this.toggleLanguage();
        });
    }

    checkIsDesktop() {
        const screenWidth = window.innerWidth;
        const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
        const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        const isWideScreen = screenWidth >= 1024;
        
        if (isWideScreen && !isMobile) {
            return true;
        }
        
        if (isMobile && !isWideScreen) {
            return false;
        }
        
        if (isWideScreen && isTouchDevice) {
            const hasMouseEvents = 'onmousedown' in window;
            return hasMouseEvents;
        }
        
        return !isTouchDevice;
    }

    setupEventListeners() {
        document.getElementById('btn-lang').addEventListener('click', () => {
            this.toggleLanguage();
        });

        document.querySelectorAll('.tool-btn[data-tool]').forEach(btn => {
            btn.addEventListener('click', () => {
                this.setTool(btn.dataset.tool);
            });
        });

        document.getElementById('btn-grid').addEventListener('click', () => {
            this.toggleGrid();
        });

        document.getElementById('btn-clear').addEventListener('click', () => {
            this.clearCanvas();
        });

        document.getElementById('btn-undo').addEventListener('click', () => {
            this.undo();
        });

        document.getElementById('btn-redo').addEventListener('click', () => {
            this.redo();
        });

        document.getElementById('color-picker').addEventListener('input', (e) => {
            this.setColor(e.target.value);
        });

        document.getElementById('btn-transparent').addEventListener('click', () => {
            this.setColor(null);
        });

        document.getElementById('canvas-size').addEventListener('change', (e) => {
            this.resizeCanvas(parseInt(e.target.value));
        });

        document.getElementById('brush-size').addEventListener('input', (e) => {
            this.setBrushSize(parseInt(e.target.value));
        });

        document.getElementById('zoom-in').addEventListener('click', () => {
            this.zoomIn();
        });

        document.getElementById('zoom-out').addEventListener('click', () => {
            this.zoomOut();
        });

        document.getElementById('zoom-fit').addEventListener('click', () => {
            this.zoomFit();
        });

        document.getElementById('btn-add-frame').addEventListener('click', () => {
            this.animationManager.addFrame();
        });

        document.getElementById('btn-duplicate-frame').addEventListener('click', () => {
            this.animationManager.duplicateFrame();
        });

        document.getElementById('btn-delete-frame').addEventListener('click', () => {
            this.animationManager.deleteFrame();
        });

        document.getElementById('btn-onion').addEventListener('click', () => {
            this.toggleOnionSkin();
        });

        document.getElementById('fps-input').addEventListener('change', (e) => {
            this.setFPS(parseInt(e.target.value));
        });

        document.getElementById('btn-play').addEventListener('click', () => {
            this.animationManager.togglePlayback();
        });

        document.getElementById('btn-prev').addEventListener('click', () => {
            this.animationManager.prevFrame();
        });

        document.getElementById('btn-next').addEventListener('click', () => {
            this.animationManager.nextFrame();
        });

        document.getElementById('btn-first').addEventListener('click', () => {
            this.animationManager.firstFrame();
        });

        document.getElementById('btn-last').addEventListener('click', () => {
            this.animationManager.lastFrame();
        });

        document.getElementById('btn-export-png').addEventListener('click', () => {
            this.exportManager.exportPNG();
        });

        document.getElementById('btn-export-sprite').addEventListener('click', () => {
            this.exportManager.exportSpriteSheet();
        });

        document.getElementById('btn-export-gif').addEventListener('click', () => {
            this.exportManager.exportGIF();
        });

        document.getElementById('btn-export-jpg').addEventListener('click', () => {
            this.exportManager.exportJPG();
        });

        document.getElementById('btn-export-webp').addEventListener('click', () => {
            this.exportManager.exportWebP();
        });

        document.querySelectorAll('.theme-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.setTheme(btn.dataset.theme);
            });
        });

        document.getElementById('btn-bg-transparent').addEventListener('click', () => {
            this.setBgMode('transparent');
        });

        document.getElementById('btn-bg-color').addEventListener('click', () => {
            this.setBgMode('color');
        });

        document.querySelectorAll('.bg-quick-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.setBgColor(btn.dataset.color);
                document.querySelectorAll('.bg-quick-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                document.getElementById('bg-color-picker').value = btn.dataset.color;
            });
        });

        document.getElementById('bg-color-picker').addEventListener('input', (e) => {
            this.setBgColor(e.target.value);
            document.querySelectorAll('.bg-quick-btn').forEach(b => b.classList.remove('active'));
        });

        document.getElementById('btn-save').addEventListener('click', () => {
            this.saveProjectToFile();
        });

        document.getElementById('btn-load-project').addEventListener('click', () => {
            document.getElementById('load-project-input').click();
        });

        document.getElementById('load-project-input').addEventListener('change', (e) => {
            this.loadProjectFromFile(e);
        });

        document.getElementById('btn-import-image').addEventListener('click', () => {
            document.getElementById('import-image-input').click();
        });

        document.getElementById('import-image-input').addEventListener('change', (e) => {
            this.importImageToFrame(e);
        });

        document.getElementById('btn-new').addEventListener('click', () => {
            this.newProject();
        });

        document.addEventListener('keydown', (e) => {
            this.handleKeyboard(e);
        });

        this.setupTimelineResize();
    }

    setupTimelineResize() {
        const timeline = document.getElementById('timeline');
        const handle = document.getElementById('timeline-resize-handle');
        const framesContainer = document.getElementById('frames-container');
        
        let isResizing = false;
        let startY, startHeight;
        const minHeight = 120;
        const maxHeight = window.innerHeight * 0.5;
        
        const startResize = (e) => {
            isResizing = true;
            startY = e.clientY || e.touches[0].clientY;
            startHeight = timeline.offsetHeight;
            handle.classList.add('dragging');
            document.body.style.cursor = 'ns-resize';
            document.body.style.userSelect = 'none';
            e.preventDefault();
        };
        
        const doResize = (e) => {
            if (!isResizing) return;
            const clientY = e.clientY || (e.touches ? e.touches[0].clientY : 0);
            const delta = startY - clientY;
            let newHeight = startHeight + delta;
            newHeight = Math.max(minHeight, Math.min(maxHeight, newHeight));
            timeline.style.height = newHeight + 'px';
            
            const controlsHeight = 90;
            const availableHeight = newHeight - controlsHeight;
            const frameSize = Math.max(60, Math.min(120, availableHeight));
            framesContainer.dataset.frameSize = frameSize;
            
            document.querySelectorAll('.frame-item').forEach(item => {
                item.style.width = frameSize + 'px';
                item.style.height = frameSize + 'px';
                const canvas = item.querySelector('canvas');
                if (canvas) {
                    canvas.style.width = '100%';
                    canvas.style.height = '100%';
                }
            });
        };
        
        const stopResize = () => {
            if (!isResizing) return;
            isResizing = false;
            handle.classList.remove('dragging');
            document.body.style.cursor = '';
            document.body.style.userSelect = '';
        };
        
        handle.addEventListener('mousedown', startResize);
        document.addEventListener('mousemove', doResize);
        document.addEventListener('mouseup', stopResize);
        handle.addEventListener('touchstart', startResize);
        document.addEventListener('touchmove', doResize);
        document.addEventListener('touchend', stopResize);
    }

    setupPalette() {
        const palette = document.getElementById('palette');
        const colors = [
            '#000000', '#1d2b53', '#7e2553', '#008751',
            '#ab5236', '#5f574f', '#c2c3c7', '#fff1e8',
            '#ff004d', '#ffa300', '#ffec27', '#00e436',
            '#29adff', '#83769c', '#ff77a8', '#ffccaa',
            '#291814', '#111d35', '#422136', '#125359',
            '#742f29', '#49333b', '#a28879', '#f2e6d9',
            '#be1250', '#ff6c24', '#a8c773', '#62b559',
            '#38a7ff', '#516e6e', '#775381', '#b57d90'
        ];

        colors.forEach(color => {
            const div = document.createElement('div');
            div.className = 'palette-color';
            div.style.backgroundColor = color;
            div.addEventListener('click', () => {
                this.setColor(color);
            });
            palette.appendChild(div);
        });
    }

    setTool(tool) {
        this.currentTool = tool;
        document.querySelectorAll('.tool-btn[data-tool]').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tool === tool);
        });
    }

    setColor(color) {
        if (color) {
            this.currentColor = color;
            this.addToRecentColors(color);
        } else {
            this.currentColor = null;
        }
        this.updateCurrentColorDisplay();
        document.getElementById('color-picker').value = color || '#000000';
    }

    updateCurrentColorDisplay() {
        const display = document.getElementById('current-color');
        if (this.currentColor) {
            display.style.backgroundColor = this.currentColor;
            display.classList.remove('transparent');
        } else {
            display.style.background = 'transparent';
            display.classList.add('transparent');
        }
    }

    addToRecentColors(color) {
        this.recentColors = this.recentColors.filter(c => c !== color);
        this.recentColors.unshift(color);
        if (this.recentColors.length > this.maxRecentColors) {
            this.recentColors.pop();
        }
        this.updateRecentColorsDisplay();
    }

    updateRecentColorsDisplay() {
        const container = document.getElementById('recent-colors');
        container.innerHTML = '';
        this.recentColors.forEach(color => {
            const div = document.createElement('div');
            div.className = 'recent-color';
            div.style.backgroundColor = color;
            div.addEventListener('click', () => {
                this.setColor(color);
            });
            container.appendChild(div);
        });
    }

    setBrushSize(size) {
        this.brushSize = size;
        document.getElementById('brush-size-value').textContent = size;
    }

    toggleGrid() {
        this.showGrid = !this.showGrid;
        document.getElementById('btn-grid').classList.toggle('active', this.showGrid);
        this.canvasManager.toggleGrid(this.showGrid);
    }

    toggleOnionSkin() {
        this.onionSkin = !this.onionSkin;
        document.getElementById('btn-onion').classList.toggle('active', this.onionSkin);
        this.animationManager.updateOnionSkin();
    }

    clearCanvas() {
        this.canvasManager.clear();
        this.animationManager.updateCurrentFrame();
    }

    resizeCanvas(size) {
        this.canvasManager.resize(size);
        this.animationManager.resizeFrames(size);
        this.zoomFit();
    }

    zoomIn() {
        this.zoom = Math.min(this.zoom * 1.25, 5);
        this.applyZoom();
    }

    zoomOut() {
        this.zoom = Math.max(this.zoom / 1.25, 0.25);
        this.applyZoom();
    }

    applyZoom() {
        this.canvasManager.pixelSize = Math.max(2, Math.round(this.canvasManager.basePixelSize * this.zoom));
        this.canvasManager.resizeCanvas();
        document.getElementById('zoom-level').textContent = Math.round(this.zoom * 100) + '%';
    }

    zoomFit() {
        const maxSize = Math.min(window.innerWidth - 400, window.innerHeight - 250);
        const targetPixelSize = Math.floor(maxSize / this.canvasManager.size);
        this.zoom = targetPixelSize / this.canvasManager.basePixelSize;
        this.applyZoom();
    }

    setFPS(fps) {
        this.fps = Math.max(1, Math.min(30, fps));
        this.animationManager.updatePlayback();
    }

    handleKeyboard(e) {
        if (e.ctrlKey || e.metaKey) {
            if (e.key === 'z') {
                e.preventDefault();
                this.undo();
            } else if (e.key === 'y') {
                e.preventDefault();
                this.redo();
            }
        } else {
            switch(e.key.toLowerCase()) {
                case 'b':
                    this.setTool('brush');
                    break;
                case 'e':
                    this.setTool('eraser');
                    break;
                case 'g':
                    this.setTool('fill');
                    break;
                case 'i':
                    this.setTool('picker');
                    break;
                case ' ':
                    e.preventDefault();
                    this.animationManager.togglePlayback();
                    break;
                case '+':
                case '=':
                    this.zoomIn();
                    break;
                case '-':
                    this.zoomOut();
                    break;
            }
        }
    }

    undo() {
        this.canvasManager.undo();
        this.animationManager.updateCurrentFrame();
    }

    redo() {
        this.canvasManager.redo();
        this.animationManager.updateCurrentFrame();
    }

    saveToStorage() {
        const data = {
            frames: this.animationManager.getFrameData(),
            currentFrame: this.animationManager.currentFrameIndex,
            canvasSize: this.canvasManager.size,
            fps: this.fps
        };
        localStorage.setItem('pixelAnimationStudio', JSON.stringify(data));
        this.showNotification('Project saved!');
    }

    loadFromStorage() {
        const saved = localStorage.getItem('pixelAnimationStudio');
        if (saved) {
            try {
                const data = JSON.parse(saved);
                this.resizeCanvas(data.canvasSize || 32);
                this.animationManager.loadFrameData(data.frames);
                this.setFPS(data.fps || 8);
            } catch (e) {
                console.error('Failed to load saved project:', e);
            }
        }

        const savedTheme = localStorage.getItem('pixelAnimationStudio_theme');
        if (savedTheme) {
            this.setTheme(savedTheme);
        }

        const savedLang = localStorage.getItem('pixelAnimationStudio_lang');
        if (savedLang) {
            this.currentLang = savedLang;
        }
    }

    setTheme(theme) {
        this.currentTheme = theme;
        document.body.className = theme === 'dark' ? '' : `theme-${theme}`;
        
        document.querySelectorAll('.theme-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.theme === theme);
        });
        
        localStorage.setItem('pixelAnimationStudio_theme', theme);
    }

    toggleLanguage() {
        this.currentLang = this.currentLang === 'zh' ? 'en' : 'zh';
        this.applyLanguage();
        localStorage.setItem('pixelAnimationStudio_lang', this.currentLang);
    }

    applyLanguage() {
        const t = this.translations[this.currentLang];
        
        document.querySelectorAll('[data-i18n]').forEach(element => {
            const key = element.getAttribute('data-i18n');
            if (t[key]) {
                element.textContent = t[key];
            }
        });
        
        document.documentElement.lang = this.currentLang;
    }

    setBgMode(mode) {
        this.bgColorMode = mode;
        
        document.getElementById('btn-bg-transparent').classList.toggle('active', mode === 'transparent');
        document.getElementById('btn-bg-color').classList.toggle('active', mode === 'color');
        
        const colorSection = document.getElementById('bg-color-section');
        if (mode === 'color') {
            colorSection.classList.add('visible');
        } else {
            colorSection.classList.remove('visible');
        }
        
        this.updateCanvasBackground();
    }

    setBgColor(color) {
        this.bgColor = color;
        
        if (this.bgColorMode === 'color') {
            this.updateCanvasBackground();
        }
    }

    updateCanvasBackground() {
        const container = document.getElementById('canvas-container');
        
        if (this.bgColorMode === 'transparent') {
            container.style.backgroundColor = '';
            container.style.backgroundImage = '';
            this.canvasManager.updateCheckerboardSize();
        } else {
            container.style.backgroundColor = this.bgColor;
            container.style.backgroundImage = 'none';
        }
    }

    newProject() {
        const t = this.translations[this.currentLang];
        if (confirm(t.newProjectConfirm)) {
            localStorage.removeItem('pixelAnimationStudio');
            this.animationManager.clearAllFrames();
            this.animationManager.addFrame();
            this.setFPS(8);
        }
    }

    saveProjectToFile() {
        try {
            const projectData = {
                version: '1.0',
                type: 'pixel-animation',
                canvasSize: this.canvasManager.size,
                fps: this.fps,
                currentFrame: this.animationManager.currentFrameIndex,
                frames: this.animationManager.getFrameData(),
                bgColor: this.bgColor,
                bgColorMode: this.bgColorMode,
                theme: this.currentTheme,
                lang: this.currentLang
            };
            
            const json = JSON.stringify(projectData, null, 2);
            const blob = new Blob([json], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            
            const a = document.createElement('a');
            a.href = url;
            a.download = `pixel-animation-${Date.now()}.pxa`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            
            this.showNotification(this.currentLang === 'zh' ? '项目已保存为文件！' : 'Project saved as file!');
        } catch (err) {
            console.error('Save error:', err);
            alert(this.currentLang === 'zh' ? '保存项目失败：' + err.message : 'Failed to save project: ' + err.message);
        }
    }

    loadProjectFromFile(e) {
        const file = e.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = (event) => {
            try {
                const projectData = JSON.parse(event.target.result);
                
                if (projectData.type !== 'pixel-animation') {
                    throw new Error('Invalid project file');
                }
                
                this.resizeCanvas(projectData.canvasSize || 32);
                this.animationManager.loadFrameData(projectData.frames);
                this.setFPS(projectData.fps || 8);
                
                if (projectData.currentFrame !== undefined) {
                    this.animationManager.selectFrame(projectData.currentFrame);
                }
                
                if (projectData.bgColor) {
                    this.bgColor = projectData.bgColor;
                }
                if (projectData.bgColorMode) {
                    this.bgColorMode = projectData.bgColorMode;
                    this.updateCanvasBackground();
                }
                
                if (projectData.theme) {
                    this.setTheme(projectData.theme);
                }
                
                this.showNotification(this.currentLang === 'zh' ? '项目已导入！' : 'Project loaded!');
            } catch (err) {
                console.error('Failed to load project:', err);
                alert(this.currentLang === 'zh' ? '导入项目文件失败！' : 'Failed to load project file!');
            }
        };
        reader.readAsText(file);
        e.target.value = '';
    }

    loadImage(e) {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            const img = new Image();
            img.onload = () => {
                this.canvasManager.drawImage(img);
                this.animationManager.updateCurrentFrame();
            };
            img.src = event.target.result;
        };
        reader.readAsDataURL(file);
        e.target.value = '';
    }

    importImageToFrame(e) {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (event) => {
            const img = new Image();
            img.onload = () => {
                this.showCropModal(img);
            };
            img.src = event.target.result;
        };
        reader.readAsDataURL(file);
        e.target.value = '';
    }

    showCropModal(img) {
        const modal = document.getElementById('crop-modal');
        const canvas = document.getElementById('crop-canvas');
        const ctx = canvas.getContext('2d');
        const selection = document.getElementById('crop-selection');
        
        const maxSize = 600;
        const scale = Math.min(maxSize / img.width, maxSize / img.height, 1);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        
        modal.classList.remove('hidden');
        
        const minDim = Math.min(canvas.width, canvas.height);
        let cropSize = minDim * 0.8;
        let cropX = (canvas.width - cropSize) / 2;
        let cropY = (canvas.height - cropSize) / 2;
        
        selection.style.display = 'block';
        selection.style.left = cropX + 'px';
        selection.style.top = cropY + 'px';
        selection.style.width = cropSize + 'px';
        selection.style.height = cropSize + 'px';
        
        let isDragging = false;
        let isResizing = false;
        let dragStartX, dragStartY;
        let resizeStartX, resizeStartY, resizeStartSize;
        
        const getPos = (e) => {
            const rect = canvas.getBoundingClientRect();
            const clientX = e.touches ? e.touches[0].clientX : e.clientX;
            const clientY = e.touches ? e.touches[0].clientY : e.clientY;
            return {
                x: clientX - rect.left,
                y: clientY - rect.top
            };
        };
        
        const updateSelection = () => {
            selection.style.left = cropX + 'px';
            selection.style.top = cropY + 'px';
            selection.style.width = cropSize + 'px';
            selection.style.height = cropSize + 'px';
        };
        
        const isNearEdge = (pos) => {
            const edge = 10;
            const right = cropX + cropSize;
            const bottom = cropY + cropSize;
            
            return (
                Math.abs(pos.x - right) < edge && Math.abs(pos.y - bottom) < edge
            );
        };
        
        const startAction = (e) => {
            e.preventDefault();
            const pos = getPos(e);
            
            if (isNearEdge(pos)) {
                isResizing = true;
                resizeStartX = pos.x;
                resizeStartY = pos.y;
                resizeStartSize = cropSize;
            } else if (
                pos.x >= cropX && pos.x <= cropX + cropSize &&
                pos.y >= cropY && pos.y <= cropY + cropSize
            ) {
                isDragging = true;
                dragStartX = pos.x - cropX;
                dragStartY = pos.y - cropY;
            }
        };
        
        const moveAction = (e) => {
            e.preventDefault();
            const pos = getPos(e);
            
            if (isResizing) {
                const dx = pos.x - resizeStartX;
                const dy = pos.y - resizeStartY;
                const delta = Math.max(dx, dy);
                
                const newSize = Math.max(50, Math.min(minDim, resizeStartSize + delta));
                cropSize = newSize;
                
                cropX = Math.max(0, Math.min(canvas.width - cropSize, cropX));
                cropY = Math.max(0, Math.min(canvas.height - cropSize, cropY));
                
                updateSelection();
            } else if (isDragging) {
                cropX = pos.x - dragStartX;
                cropY = pos.y - dragStartY;
                
                cropX = Math.max(0, Math.min(canvas.width - cropSize, cropX));
                cropY = Math.max(0, Math.min(canvas.height - cropSize, cropY));
                
                updateSelection();
            }
        };
        
        const endAction = () => {
            isDragging = false;
            isResizing = false;
        };
        
        canvas.addEventListener('mousedown', startAction);
        document.addEventListener('mousemove', moveAction);
        document.addEventListener('mouseup', endAction);
        canvas.addEventListener('touchstart', startAction);
        document.addEventListener('touchmove', moveAction);
        document.addEventListener('touchend', endAction);
        
        document.getElementById('btn-crop-cancel').onclick = () => {
            modal.classList.add('hidden');
            canvas.removeEventListener('mousedown', startAction);
            document.removeEventListener('mousemove', moveAction);
            document.removeEventListener('mouseup', endAction);
            canvas.removeEventListener('touchstart', startAction);
            document.removeEventListener('touchmove', moveAction);
            document.removeEventListener('touchend', endAction);
        };
        
        document.getElementById('btn-crop-confirm').onclick = () => {
            const realX = cropX / scale;
            const realY = cropY / scale;
            const realSize = cropSize / scale;
            
            this.processCroppedImage(img, realX, realY, realSize, realSize);
            
            modal.classList.add('hidden');
            canvas.removeEventListener('mousedown', startAction);
            document.removeEventListener('mousemove', moveAction);
            document.removeEventListener('mouseup', endAction);
            canvas.removeEventListener('touchstart', startAction);
            document.removeEventListener('touchmove', moveAction);
            document.removeEventListener('touchend', endAction);
        };
    }

    processCroppedImage(img, cropX, cropY, cropWidth, cropHeight) {
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = cropWidth;
        tempCanvas.height = cropHeight;
        const tempCtx = tempCanvas.getContext('2d');
        
        tempCtx.drawImage(img, cropX, cropY, cropWidth, cropHeight, 0, 0, cropWidth, cropHeight);
        
        const croppedImg = new Image();
        croppedImg.onload = () => {
            this.canvasManager.importAndPixelateImage(croppedImg);
            this.animationManager.updateCurrentFrame();
            this.showNotification(this.currentLang === 'zh' ? '图片已导入并像素化！' : 'Image imported and pixelated!');
        };
        croppedImg.src = tempCanvas.toDataURL();
    }

    showNotification(message) {
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: var(--accent-color);
            color: white;
            padding: 12px 20px;
            border-radius: 8px;
            z-index: 2000;
            animation: slideIn 0.3s ease;
        `;
        notification.textContent = message;
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transition = 'opacity 0.3s';
            setTimeout(() => notification.remove(), 300);
        }, 2000);
    }
}

// Initialize the app
window.addEventListener('DOMContentLoaded', () => {
    new PixelAnimationStudio();
});
