/**
 * app.js
 * Main application coordinator
 */

class PhotoFinishApp {
    constructor() {
        this.videoHandler = null;
        this.photoFinishGenerator = null;
        this.uiController = null;
        
        this.init();
    }
    
    init() {
        // Initialize all components
        this.videoHandler = new VideoHandler();
        this.uiController = new UIController();
        
        // Store reference globally for event handlers
        window.app = this;
    }
    
    /**
     * Called when video is loaded and ready
     */
    onVideoReady() {
        // Create photo finish generator with video element
        const videoElement = this.videoHandler.getVideoElement();
        this.photoFinishGenerator = new PhotoFinishGenerator(videoElement);
        
        // Set initial values
        this.photoFinishGenerator.setScanLinePosition(this.uiController.getScanLinePosition());
        this.photoFinishGenerator.setFrameSkip(this.uiController.getFrameSkip());
        this.photoFinishGenerator.setHorizontalMode(this.uiController.isHorizontalMode());
        
        // Enable UI controls
        this.uiController.enableScanLine();
        this.uiController.setButtonsEnabled({
            generate: true,
            reset: true
        });
    }
    
    /**
     * Called when scan line position changes
     */
    onScanLinePositionChanged(position) {
        if (this.photoFinishGenerator) {
            this.photoFinishGenerator.setScanLinePosition(position);
        }
    }
    
    /**
     * Called when frame skip changes
     */
    onFrameSkipChanged(skip) {
        if (this.photoFinishGenerator) {
            this.photoFinishGenerator.setFrameSkip(skip);
        }
    }
    
    /**
     * Called when horizontal mode changes
     */
    onHorizontalModeChanged(enabled) {
        if (this.photoFinishGenerator) {
            this.photoFinishGenerator.setHorizontalMode(enabled);
        }
    }
    
    /**
     * Start photo-finish generation
     */
    async startGeneration() {
        if (!this.photoFinishGenerator) {
            if (window.toast) {
                window.toast.warning('Please load a video first');
            } else {
                alert('Please load a video first');
            }
            return;
        }
        
        // Update UI
        this.uiController.setButtonsEnabled({
            generate: false,
            stop: true,
            reset: false,
            download: false
        });
        this.uiController.showProgress();
        
        // Set up callbacks
        this.photoFinishGenerator.onProgress = (progress) => {
            this.uiController.updateProgress(progress);
        };
        
        this.photoFinishGenerator.onComplete = () => {
            this.onGenerationComplete();
        };
        
        this.photoFinishGenerator.onError = (error) => {
            this.onGenerationError(error);
        };
        
        // Start generation
        try {
            await this.photoFinishGenerator.generate();
        } catch (error) {
            this.onGenerationError(error);
        }
    }
    
    /**
     * Stop generation
     */
    stopGeneration() {
        if (this.photoFinishGenerator) {
            this.photoFinishGenerator.stop();
        }
        
        // Update UI
        this.uiController.setButtonsEnabled({
            generate: true,
            stop: false,
            reset: true
        });
        this.uiController.hideProgress();
    }
    
    /**
     * Called when generation completes successfully
     */
    onGenerationComplete() {
        // Get dimensions
        const dimensions = this.photoFinishGenerator.getOutputDimensions();
        
        // Update UI
        this.uiController.hideProgress();
        this.uiController.showResult(dimensions.width, dimensions.height);
        this.uiController.setButtonsEnabled({
            generate: true,
            stop: false,
            reset: true,
            download: true
        });
        
        // Show success message
        if (window.toast) {
            window.toast.success('Photo-finish generation complete!');
        }
        console.log('Photo-finish generation complete!');
    }
    
    /**
     * Called when generation encounters an error
     */
    onGenerationError(error) {
        console.error('Generation error:', error);
        if (window.toast) {
            window.toast.error(`Error generating photo-finish: ${error.message}`);
        } else {
            alert(`Error generating photo-finish: ${error.message}`);
        }
        
        // Reset UI
        this.uiController.hideProgress();
        this.uiController.setButtonsEnabled({
            generate: true,
            stop: false,
            reset: true
        });
    }
    
    /**
     * Reset application
     */
    reset() {
        // Stop any ongoing generation
        if (this.photoFinishGenerator && this.photoFinishGenerator.isActive()) {
            this.photoFinishGenerator.stop();
        }
        
        // Reset video
        const videoElement = this.videoHandler.getVideoElement();
        videoElement.pause();
        videoElement.currentTime = 0;
        
        // Clear result
        this.uiController.hideResult();
        this.uiController.hideProgress();
        
        // Reset buttons
        this.uiController.setButtonsEnabled({
            generate: true,
            stop: false,
            reset: true,
            download: false
        });
    }
    
    /**
     * Download result as PNG
     */
    downloadResult() {
        if (!this.photoFinishGenerator) {
            if (window.toast) {
                window.toast.warning('No result to download');
            } else {
                alert('No result to download');
            }
            return;
        }
        
        try {
            // Get PNG data URL
            const dataURL = this.photoFinishGenerator.exportAsPNG();
            
            // Create download link
            const link = document.createElement('a');
            link.download = `photo-finish-${Date.now()}.png`;
            link.href = dataURL;
            
            // Trigger download
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            if (window.toast) {
                window.toast.success('Photo-finish image downloaded successfully');
            }
            console.log('Photo-finish image downloaded successfully');
        } catch (error) {
            console.error('Error downloading image:', error);
            if (window.toast) {
                window.toast.error(`Error downloading image: ${error.message}`);
            } else {
                alert(`Error downloading image: ${error.message}`);
            }
        }
    }
}

// Initialize app when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        new PhotoFinishApp();
    });
} else {
    new PhotoFinishApp();
}
