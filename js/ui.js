/**
 * ui.js
 * Handles all UI interactions and controls
 */

class UIController {
    constructor() {
        // Scan line elements
        this.scanLineOverlay = document.getElementById('scanLineOverlay');
        this.scanLine = document.getElementById('scanLine');
        this.scanLineHandle = document.getElementById('scanLineHandle');
        this.scanLineSlider = document.getElementById('scanLineSlider');
        this.scanLineValue = document.getElementById('scanLineValue');
        this.horizontalModeCheckbox = document.getElementById('horizontalMode');
        
        // Control buttons
        this.generateBtn = document.getElementById('generateBtn');
        this.stopBtn = document.getElementById('stopBtn');
        this.resetBtn = document.getElementById('resetBtn');
        this.downloadBtn = document.getElementById('downloadBtn');
        
        // Frame skip control
        this.frameSkipSlider = document.getElementById('frameSkipSlider');
        this.frameSkipValue = document.getElementById('frameSkipValue');
        
        // Progress elements
        this.progressContainer = document.getElementById('progressContainer');
        this.progressFill = document.getElementById('progressFill');
        this.progressText = document.getElementById('progressText');
        
        // Result elements
        this.resultCanvas = document.getElementById('resultCanvas');
        this.resultPlaceholder = document.getElementById('resultPlaceholder');
        this.resultInfo = document.getElementById('resultInfo');
        
        // Video container for drag interactions
        this.videoContainer = document.getElementById('videoContainer');
        
        this.isDragging = false;
        this.scanLinePosition = 0.5; // 0 to 1
        
        this.init();
    }
    
    init() {
        // Scan line slider
        this.scanLineSlider.addEventListener('input', (e) => this.updateScanLineFromSlider(e));
        
        // Horizontal mode toggle
        this.horizontalModeCheckbox.addEventListener('change', (e) => this.toggleHorizontalMode(e));
        
        // Frame skip slider
        this.frameSkipSlider.addEventListener('input', (e) => this.updateFrameSkip(e));
        
        // Scan line dragging
        this.scanLineHandle.addEventListener('mousedown', (e) => this.startDragging(e));
        this.scanLineHandle.addEventListener('touchstart', (e) => this.startDragging(e));
        
        document.addEventListener('mousemove', (e) => this.onDrag(e));
        document.addEventListener('touchmove', (e) => this.onDrag(e));
        
        document.addEventListener('mouseup', () => this.stopDragging());
        document.addEventListener('touchend', () => this.stopDragging());
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
        
        // Button handlers (will be connected by app.js)
        this.generateBtn.addEventListener('click', () => {
            if (window.app) window.app.startGeneration();
        });
        
        this.stopBtn.addEventListener('click', () => {
            if (window.app) window.app.stopGeneration();
        });
        
        this.resetBtn.addEventListener('click', () => {
            if (window.app) window.app.reset();
        });
        
        this.downloadBtn.addEventListener('click', () => {
            if (window.app) window.app.downloadResult();
        });
    }
    
    /**
     * Enable scan line controls when video is loaded
     */
    enableScanLine() {
        this.scanLineOverlay.classList.add('active');
        this.scanLineSlider.disabled = false;
        this.updateScanLineVisual();
    }
    
    /**
     * Disable scan line controls
     */
    disableScanLine() {
        this.scanLineOverlay.classList.remove('active');
        this.scanLineSlider.disabled = true;
    }
    
    /**
     * Update scan line from slider
     */
    updateScanLineFromSlider(event) {
        this.scanLinePosition = event.target.value / 100;
        this.updateScanLineVisual();
        
        // Notify app
        if (window.app) {
            window.app.onScanLinePositionChanged(this.scanLinePosition);
        }
    }
    
    /**
     * Update scan line visual position
     */
    updateScanLineVisual() {
        const isHorizontal = this.horizontalModeCheckbox.checked;
        
        // Update classes
        this.scanLine.classList.toggle('vertical', !isHorizontal);
        this.scanLine.classList.toggle('horizontal', isHorizontal);
        this.scanLineHandle.classList.toggle('vertical-mode', !isHorizontal);
        this.scanLineHandle.classList.toggle('horizontal-mode', isHorizontal);
        
        if (isHorizontal) {
            // Horizontal scan line
            this.scanLine.style.top = `${this.scanLinePosition * 100}%`;
            this.scanLine.style.left = '0';
            this.scanLineHandle.style.top = `${this.scanLinePosition * 100}%`;
            this.scanLineHandle.style.left = '50%';
        } else {
            // Vertical scan line
            this.scanLine.style.left = `${this.scanLinePosition * 100}%`;
            this.scanLine.style.top = '0';
            this.scanLineHandle.style.left = `${this.scanLinePosition * 100}%`;
            this.scanLineHandle.style.top = '50%';
        }
        
        // Update value display
        this.scanLineValue.textContent = `${Math.round(this.scanLinePosition * 100)}%`;
        this.scanLineSlider.value = this.scanLinePosition * 100;
    }
    
    /**
     * Toggle horizontal mode
     */
    toggleHorizontalMode(event) {
        this.updateScanLineVisual();
        
        // Notify app
        if (window.app) {
            window.app.onHorizontalModeChanged(event.target.checked);
        }
    }
    
    /**
     * Start dragging scan line handle
     */
    startDragging(event) {
        event.preventDefault();
        this.isDragging = true;
        this.scanLineHandle.style.cursor = 'grabbing';
    }
    
    /**
     * Handle drag movement
     */
    onDrag(event) {
        if (!this.isDragging) return;
        
        event.preventDefault();
        
        const rect = this.videoContainer.getBoundingClientRect();
        const isHorizontal = this.horizontalModeCheckbox.checked;
        
        let position;
        if (event.touches && event.touches.length > 0) {
            // Touch event
            const touch = event.touches[0];
            position = isHorizontal
                ? (touch.clientY - rect.top) / rect.height
                : (touch.clientX - rect.left) / rect.width;
        } else {
            // Mouse event
            position = isHorizontal
                ? (event.clientY - rect.top) / rect.height
                : (event.clientX - rect.left) / rect.width;
        }
        
        // Clamp to 0-1
        this.scanLinePosition = Math.max(0, Math.min(1, position));
        
        this.updateScanLineVisual();
        
        // Notify app
        if (window.app) {
            window.app.onScanLinePositionChanged(this.scanLinePosition);
        }
    }
    
    /**
     * Stop dragging
     */
    stopDragging() {
        this.isDragging = false;
        this.scanLineHandle.style.cursor = 'move';
    }
    
    /**
     * Update frame skip value
     */
    updateFrameSkip(event) {
        const value = parseInt(event.target.value);
        this.frameSkipValue.textContent = value === 1 ? '1 (all frames)' : value;
        
        // Notify app
        if (window.app) {
            window.app.onFrameSkipChanged(value);
        }
    }
    
    /**
     * Handle keyboard shortcuts
     */
    handleKeyboard(event) {
        // Don't handle if user is typing in an input
        if (event.target.tagName === 'INPUT') return;
        
        const video = document.getElementById('videoPlayer');
        
        switch (event.key) {
            case ' ':
                event.preventDefault();
                if (video && (video.src || video.srcObject)) {
                    if (video.paused) {
                        video.play();
                    } else {
                        video.pause();
                    }
                }
                break;
                
            case 'ArrowLeft':
                event.preventDefault();
                this.scanLinePosition = Math.max(0, this.scanLinePosition - 0.01);
                this.updateScanLineVisual();
                if (window.app) {
                    window.app.onScanLinePositionChanged(this.scanLinePosition);
                }
                break;
                
            case 'ArrowRight':
                event.preventDefault();
                this.scanLinePosition = Math.min(1, this.scanLinePosition + 0.01);
                this.updateScanLineVisual();
                if (window.app) {
                    window.app.onScanLinePositionChanged(this.scanLinePosition);
                }
                break;
                
            case 'ArrowUp':
                event.preventDefault();
                if (this.horizontalModeCheckbox.checked) {
                    this.scanLinePosition = Math.max(0, this.scanLinePosition - 0.01);
                    this.updateScanLineVisual();
                    if (window.app) {
                        window.app.onScanLinePositionChanged(this.scanLinePosition);
                    }
                }
                break;
                
            case 'ArrowDown':
                event.preventDefault();
                if (this.horizontalModeCheckbox.checked) {
                    this.scanLinePosition = Math.min(1, this.scanLinePosition + 0.01);
                    this.updateScanLineVisual();
                    if (window.app) {
                        window.app.onScanLinePositionChanged(this.scanLinePosition);
                    }
                }
                break;
                
            case 'g':
            case 'G':
                if (!this.generateBtn.disabled) {
                    if (window.app) window.app.startGeneration();
                }
                break;
        }
    }
    
    /**
     * Show progress bar
     */
    showProgress() {
        this.progressContainer.style.display = 'block';
        this.updateProgress(0);
    }
    
    /**
     * Hide progress bar
     */
    hideProgress() {
        this.progressContainer.style.display = 'none';
    }
    
    /**
     * Update progress
     */
    updateProgress(progress) {
        const percentage = Math.round(progress * 100);
        this.progressFill.style.width = `${percentage}%`;
        this.progressText.textContent = `Processing: ${percentage}%`;
    }
    
    /**
     * Show result canvas
     */
    showResult(width, height) {
        this.resultPlaceholder.classList.add('hidden');
        this.resultCanvas.classList.add('active');
        this.resultInfo.textContent = `Image dimensions: ${width} x ${height} pixels`;
    }
    
    /**
     * Hide result canvas
     */
    hideResult() {
        this.resultPlaceholder.classList.remove('hidden');
        this.resultCanvas.classList.remove('active');
        this.resultInfo.textContent = '';
    }
    
    /**
     * Enable/disable buttons
     */
    setButtonsEnabled(states) {
        if (states.generate !== undefined) {
            this.generateBtn.disabled = !states.generate;
        }
        if (states.stop !== undefined) {
            this.stopBtn.style.display = states.stop ? 'inline-flex' : 'none';
        }
        if (states.reset !== undefined) {
            this.resetBtn.disabled = !states.reset;
        }
        if (states.download !== undefined) {
            this.downloadBtn.disabled = !states.download;
        }
    }
    
    /**
     * Get current scan line position
     */
    getScanLinePosition() {
        return this.scanLinePosition;
    }
    
    /**
     * Get frame skip value
     */
    getFrameSkip() {
        return parseInt(this.frameSkipSlider.value);
    }
    
    /**
     * Get horizontal mode state
     */
    isHorizontalMode() {
        return this.horizontalModeCheckbox.checked;
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = UIController;
}
