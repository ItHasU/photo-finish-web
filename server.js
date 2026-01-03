#!/usr/bin/env node

/**
 * Simple HTTP server for serving the photo-finish application
 * Run with: node server.js [port]
 * Default port: 8080
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const PORT = process.argv[2] || 8080;

// MIME types for different file extensions
const MIME_TYPES = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'application/javascript',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.webm': 'video/webm',
    '.mp4': 'video/mp4',
    '.woff': 'font/woff',
    '.woff2': 'font/woff2',
    '.ttf': 'font/ttf',
    '.eot': 'application/vnd.ms-fontobject',
    '.otf': 'font/otf'
};

// Get local network IP addresses
function getLocalIPAddresses() {
    const interfaces = os.networkInterfaces();
    const addresses = [];
    
    for (const name of Object.keys(interfaces)) {
        for (const iface of interfaces[name]) {
            // Skip internal and non-IPv4 addresses
            if (iface.family === 'IPv4' && !iface.internal) {
                addresses.push(iface.address);
            }
        }
    }
    
    return addresses;
}

// Create HTTP server
const server = http.createServer((req, res) => {
    // Parse URL and remove query string
    let filePath = req.url.split('?')[0];
    
    // Default to index.html
    if (filePath === '/') {
        filePath = '/index.html';
    }
    
    // Build full file path
    const fullPath = path.join(__dirname, filePath);
    
    // Security check: ensure the path is within the current directory
    const relativePath = path.relative(__dirname, fullPath);
    if (relativePath.startsWith('..') || path.isAbsolute(relativePath)) {
        res.writeHead(403, { 'Content-Type': 'text/plain' });
        res.end('403 Forbidden');
        return;
    }
    
    // Check if file exists
    fs.access(fullPath, fs.constants.R_OK, (err) => {
        if (err) {
            res.writeHead(404, { 'Content-Type': 'text/plain' });
            res.end('404 Not Found');
            console.log(`404: ${filePath}`);
            return;
        }
        
        // Get file extension and MIME type
        const ext = path.extname(fullPath).toLowerCase();
        const mimeType = MIME_TYPES[ext] || 'application/octet-stream';
        
        // Read and serve file
        fs.readFile(fullPath, (err, data) => {
            if (err) {
                res.writeHead(500, { 'Content-Type': 'text/plain' });
                res.end('500 Internal Server Error');
                console.error(`Error reading file: ${err.message}`);
                return;
            }
            
            res.writeHead(200, { 
                'Content-Type': mimeType,
                'Cache-Control': 'no-cache'
            });
            res.end(data);
            console.log(`200: ${filePath}`);
        });
    });
});

// Start server
server.listen(PORT, () => {
    console.log('\n========================================');
    console.log('📸 Photo Finish Generator Server');
    console.log('========================================\n');
    console.log(`Server is running on port ${PORT}\n`);
    console.log('Access the application from:\n');
    console.log(`  Local:   http://localhost:${PORT}`);
    
    const localIPs = getLocalIPAddresses();
    if (localIPs.length > 0) {
        console.log('\n  Network: (accessible from your phone)');
        localIPs.forEach(ip => {
            console.log(`           http://${ip}:${PORT}`);
        });
    }
    
    console.log('\n========================================');
    console.log('Press Ctrl+C to stop the server');
    console.log('========================================\n');
});

// Handle server errors
server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        console.error(`\nError: Port ${PORT} is already in use.`);
        console.error('Try a different port: node server.js [port]\n');
    } else {
        console.error(`\nServer error: ${err.message}\n`);
    }
    process.exit(1);
});

// Handle graceful shutdown
process.on('SIGINT', () => {
    console.log('\n\nShutting down server...');
    server.close(() => {
        console.log('Server stopped.\n');
        process.exit(0);
    });
});
