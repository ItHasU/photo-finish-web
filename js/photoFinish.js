/**
 * photoFinish.js
 * Core algorithm for generating photo-finish images from video
 */

class PhotoFinishGenerator {
    constructor(videoElement) {
        this.videoElement = videoElement;
        this.outputCanvas = document.getElementById('resultCanvas');
        this.outputCtx = this.outputCanvas.getContext('2d');
        
        // Temporary canvas for frame extraction
        this.tempCanvas = document.getElementById('videoCanvas');
        this.tempCtx = this.tempCanvas.getContext('2d');
        
        this.isGenerating = false;
        this.shouldStop = false;
        this.currentColumn = 0;
        this.totalColumns = 0;
        this.scanLinePosition = 0.5; // 0 to 1
        this.frameSkip = 1;
        this.isHorizontalMode = false;
        
        this.onProgress = null;
        this.onComplete = null;
        this.onError = null;
    }
    
    /**
     * Set scan line position (0 to 1)
     */
    setScanLinePosition(position) {
        this.scanLinePosition = Math.max(0, Math.min(1, position));
    }
    
    /**
     * Set frame skip (process every Nth frame)
     */
    setFrameSkip(skip) {
        this.frameSkip = Math.max(1, Math.floor(skip));
    }
    
    /**
     * Set horizontal mode
     */
    setHorizontalMode(enabled) {
        this.isHorizontalMode = enabled;
    }
    
    /**
     * Generate photo-finish image
     */
    async generate() {
        if (this.isGenerating) {
            console.warn('Generation already in progress');
            return;
        }
        
        this.isGenerating = true;
        this.shouldStop = false;
        this.currentColumn = 0;
        
        try {
            // Check if requestVideoFrameCallback is supported
            const useRequestVideoFrameCallback = 'requestVideoFrameCallback' in HTMLVideoElement.prototype;
            
            if (useRequestVideoFrameCallback) {
                await this.generateWithRequestVideoFrameCallback();
            } else {
                await this.generateWithSeekMethod();
            }
            
            if (!this.shouldStop && this.onComplete) {
                this.onComplete();
            }
        } catch (error) {
            console.error('Error during generation:', error);
            if (this.onError) {
                this.onError(error);
            }
        } finally {
            this.isGenerating = false;
            this.shouldStop = false;
        }
    }
    
    /**
     * Generate using requestVideoFrameCallback API (more precise)
     */
    async generateWithRequestVideoFrameCallback() {
        return new Promise((resolve, reject) => {
            const video = this.videoElement;
            const duration = video.duration;
            const fps = 30; // Assume 30 fps if not available
            
            // Initialize output canvas
            this.initializeOutputCanvas(duration, fps);
            
            let frameCount = 0;
            video.currentTime = 0;
            
            const processFrame = (now, metadata) => {
                if (this.shouldStop) {
                    resolve();
                    return;
                }
                
                // Process frame if it matches skip pattern
                if (frameCount % this.frameSkip === 0) {
                    this.extractAndDrawColumn();
                    
                    // Update progress
                    const progress = this.currentColumn / this.totalColumns;
                    if (this.onProgress) {
                        this.onProgress(progress);
                    }
                }
                
                frameCount++;
                
                // Continue to next frame
                if (video.currentTime < duration) {
                    video.requestVideoFrameCallback(processFrame);
                } else {
                    resolve();
                }
            };
            
            // Start playback
            video.muted = true;
            video.play().then(() => {
                video.requestVideoFrameCallback(processFrame);
            }).catch(reject);
        });
    }
    
    /**
     * Generate using seek method (fallback for browsers without requestVideoFrameCallback)
     */
    async generateWithSeekMethod() {
        const video = this.videoElement;
        const duration = video.duration;
        const fps = 30; // Assume 30 fps
        const frameTime = 1 / fps;
        
        // Initialize output canvas
        this.initializeOutputCanvas(duration, fps);
        
        // Process each frame by seeking
        for (let time = 0; time < duration; time += frameTime * this.frameSkip) {
            if (this.shouldStop) break;
            
            await this.seekToTime(time);
            this.extractAndDrawColumn();
            
            // Update progress
            const progress = this.currentColumn / this.totalColumns;
            if (this.onProgress) {
                this.onProgress(progress);
            }
        }
    }
    
    /**
     * Initialize output canvas
     */
    initializeOutputCanvas(duration, fps) {
        const video = this.videoElement;
        const framesPerSecond = fps / this.frameSkip;
        
        if (this.isHorizontalMode) {
            // For horizontal scan line: width = video width, height = duration * fps
            this.outputCanvas.width = video.videoWidth;
            this.outputCanvas.height = Math.floor(duration * framesPerSecond);
            this.totalColumns = this.outputCanvas.height;
        } else {
            // For vertical scan line: width = duration * fps, height = video height
            this.outputCanvas.width = Math.floor(duration * framesPerSecond);
            this.outputCanvas.height = video.videoHeight;
            this.totalColumns = this.outputCanvas.width;
        }
        
        // Clear canvas
        this.outputCtx.fillStyle = '#000';
        this.outputCtx.fillRect(0, 0, this.outputCanvas.width, this.outputCanvas.height);
        
        // Initialize temp canvas
        this.tempCanvas.width = video.videoWidth;
        this.tempCanvas.height = video.videoHeight;
        
        this.currentColumn = 0;
    }
    
    /**
     * Extract single column/row and draw to output canvas
     */
    extractAndDrawColumn() {
        const video = this.videoElement;
        
        // Draw current frame to temp canvas
        this.tempCtx.drawImage(video, 0, 0, this.tempCanvas.width, this.tempCanvas.height);
        
        if (this.isHorizontalMode) {
            // Extract horizontal row
            const scanY = Math.floor(this.scanLinePosition * this.tempCanvas.height);
            const imageData = this.tempCtx.getImageData(0, scanY, this.tempCanvas.width, 1);
            
            // Draw to output canvas
            this.outputCtx.putImageData(imageData, 0, this.currentColumn);
        } else {
            // Extract vertical column
            const scanX = Math.floor(this.scanLinePosition * this.tempCanvas.width);
            const imageData = this.tempCtx.getImageData(scanX, 0, 1, this.tempCanvas.height);
            
            // Draw to output canvas
            this.outputCtx.putImageData(imageData, this.currentColumn, 0);
        }
        
        this.currentColumn++;
    }
    
    /**
     * Seek to specific time in video
     */
    seekToTime(time) {
        return new Promise((resolve) => {
            const video = this.videoElement;
            
            const onSeeked = () => {
                video.removeEventListener('seeked', onSeeked);
                // Small delay to ensure frame is ready
                setTimeout(resolve, 10);
            };
            
            video.addEventListener('seeked', onSeeked);
            video.currentTime = time;
        });
    }
    
    /**
     * Stop generation
     */
    stop() {
        this.shouldStop = true;
        
        // Pause video if playing
        if (this.videoElement && !this.videoElement.paused) {
            this.videoElement.pause();
        }
    }
    
    /**
     * Export canvas as PNG data URL
     */
    exportAsPNG() {
        return this.outputCanvas.toDataURL('image/png');
    }
    
    /**
     * Get output canvas dimensions
     */
    getOutputDimensions() {
        return {
            width: this.outputCanvas.width,
            height: this.outputCanvas.height
        };
    }
    
    /**
     * Check if currently generating
     */
    isActive() {
        return this.isGenerating;
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PhotoFinishGenerator;
}
