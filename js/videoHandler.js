/**
 * videoHandler.js
 * Handles video upload, webcam recording, and video player management
 */

class VideoHandler {
    constructor() {
        this.videoElement = document.getElementById('videoPlayer');
        this.videoPlaceholder = document.getElementById('videoPlaceholder');
        this.fileInput = document.getElementById('fileInput');
        this.webcamBtn = document.getElementById('webcamBtn');
        this.stopWebcamBtn = document.getElementById('stopWebcamBtn');
        this.videoInfo = document.getElementById('videoInfo');
        
        this.mediaRecorder = null;
        this.recordedChunks = [];
        this.stream = null;
        
        this.init();
    }
    
    init() {
        // File upload handler
        this.fileInput.addEventListener('change', (e) => this.handleFileUpload(e));
        
        // Webcam recording handlers
        this.webcamBtn.addEventListener('click', () => this.startWebcamRecording());
        this.stopWebcamBtn.addEventListener('click', () => this.stopWebcamRecording());
        
        // Video loaded handler
        this.videoElement.addEventListener('loadedmetadata', () => this.onVideoLoaded());
    }
    
    /**
     * Handle video file upload
     */
    handleFileUpload(event) {
        const file = event.target.files[0];
        if (!file) return;
        
        // Validate file type
        if (!file.type.startsWith('video/')) {
            this.showError('Please select a valid video file (MP4, WebM, etc.)');
            return;
        }
        
        // Create object URL and load video
        const url = URL.createObjectURL(file);
        this.loadVideo(url, file.name);
    }
    
    /**
     * Start webcam recording
     */
    async startWebcamRecording() {
        try {
            // Check if MediaRecorder is supported
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                this.showError('Webcam recording is not supported in this browser');
                return;
            }
            
            // Request webcam access
            this.stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    width: { ideal: 1280 },
                    height: { ideal: 720 }
                },
                audio: false
            });
            
            // Display webcam feed in video element
            this.videoElement.srcObject = this.stream;
            this.videoElement.muted = true;
            this.videoElement.play();
            
            // Show video element
            this.videoPlaceholder.classList.add('hidden');
            this.videoElement.classList.add('active');
            
            // Update UI
            this.webcamBtn.style.display = 'none';
            this.stopWebcamBtn.style.display = 'inline-flex';
            this.videoInfo.textContent = '🔴 Recording from webcam... Click "Stop Recording" when finished';
            
            // Initialize MediaRecorder
            this.recordedChunks = [];
            const options = {
                mimeType: this.getSupportedMimeType()
            };
            
            this.mediaRecorder = new MediaRecorder(this.stream, options);
            
            this.mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    this.recordedChunks.push(event.data);
                }
            };
            
            this.mediaRecorder.onstop = () => {
                this.processRecordedVideo();
            };
            
            // Start recording
            this.mediaRecorder.start();
            
        } catch (error) {
            console.error('Error accessing webcam:', error);
            this.showError('Could not access webcam. Please ensure you have granted camera permissions.');
        }
    }
    
    /**
     * Stop webcam recording
     */
    stopWebcamRecording() {
        if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
            this.mediaRecorder.stop();
        }
        
        // Stop all tracks
        if (this.stream) {
            this.stream.getTracks().forEach(track => track.stop());
            this.stream = null;
        }
        
        // Update UI
        this.webcamBtn.style.display = 'inline-flex';
        this.stopWebcamBtn.style.display = 'none';
    }
    
    /**
     * Process recorded video
     */
    processRecordedVideo() {
        const blob = new Blob(this.recordedChunks, {
            type: this.getSupportedMimeType()
        });
        
        const url = URL.createObjectURL(blob);
        this.loadVideo(url, 'recorded-video');
    }
    
    /**
     * Get supported MIME type for MediaRecorder
     */
    getSupportedMimeType() {
        const types = [
            'video/webm;codecs=vp9',
            'video/webm;codecs=vp8',
            'video/webm',
            'video/mp4'
        ];
        
        for (const type of types) {
            if (MediaRecorder.isTypeSupported(type)) {
                return type;
            }
        }
        
        return 'video/webm';
    }
    
    /**
     * Load video from URL
     */
    loadVideo(url, filename) {
        // Clear any existing srcObject
        this.videoElement.srcObject = null;
        
        // Set new video source
        this.videoElement.src = url;
        this.videoElement.load();
        
        // Show video element
        this.videoPlaceholder.classList.add('hidden');
        this.videoElement.classList.add('active');
        
        // Update info
        this.videoInfo.textContent = `Loaded: ${filename}`;
    }
    
    /**
     * Called when video metadata is loaded
     */
    onVideoLoaded() {
        const duration = this.videoElement.duration;
        const width = this.videoElement.videoWidth;
        const height = this.videoElement.videoHeight;
        
        this.videoInfo.textContent = 
            `Duration: ${this.formatDuration(duration)} | Resolution: ${width}x${height}`;
        
        // Notify app that video is ready
        if (window.app) {
            window.app.onVideoReady();
        }
    }
    
    /**
     * Format duration in seconds to MM:SS
     */
    formatDuration(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    }
    
    /**
     * Show error message
     */
    showError(message) {
        if (window.toast) {
            window.toast.error(message);
        } else {
            alert(message);
        }
        console.error(message);
    }
    
    /**
     * Get video element
     */
    getVideoElement() {
        return this.videoElement;
    }
    
    /**
     * Check if video is loaded
     */
    isVideoLoaded() {
        return this.videoElement.src || this.videoElement.srcObject;
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = VideoHandler;
}
