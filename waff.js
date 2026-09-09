import http from 'http';
import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const PORT = 4000;

const server = http.createServer((req, res) => {
    if (req.url === '/' || req.url === '/index.html') {
        const html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>WaffBank</title>
    <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' rx='20' fill='black'/%3E%3Cpath d='M 25,30 L 35,70 L 50,45 L 65,70 L 75,30' fill='none' stroke='white' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E">
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            width: 100vw;
            height: 100vh;
            overflow: hidden;
            background: #ffffff;
            position: relative;
            font-family: 'Arial', sans-serif;
            display: flex;
            align-items: center;
            justify-content: center;
        }

        #branchCanvas {
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            z-index: 1;
        }

        .content {
            position: relative;
            z-index: 10;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            user-select: none;
            pointer-events: none;
        }

        .logo-container {
            position: relative;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: transform 0.1s linear;
        }

        .brand-name {
            font-size: 48px;
            font-weight: 300;
            color: #000;
            letter-spacing: 12px;
            text-transform: uppercase;
            font-family: 'Georgia', serif;
            text-shadow: 0 0 40px rgba(0, 0, 0, 0.15);
            animation: waffLoading 19s ease-in-out infinite;
        }

        @keyframes waffLoading {
            0%, 100% {
                transform: scale(1);
                opacity: 0.7;
            }
            25% {
                transform: scale(1.04);
                opacity: 1;
            }
            50% {
                transform: scale(0.97);
                opacity: 0.85;
            }
            75% {
                transform: scale(1.02);
                opacity: 1;
            }
        }

        .stock-tracker {
            margin-top: 20px;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 8px;
            opacity: 0;
            transition: opacity 0.5s ease;
        }

        .stock-tracker.visible {
            opacity: 1;
        }

        .stock-price {
            font-size: 20px;
            font-weight: 300;
            color: #999;
            letter-spacing: 2px;
            font-family: 'Georgia', serif;
            min-height: 24px;
            display: flex;
            align-items: center;
        }

        .loading-dots {
            display: inline-flex;
            gap: 6px;
            align-items: center;
        }

        .loading-dot {
            width: 5px;
            height: 5px;
            background: #999;
            border-radius: 50%;
            animation: pulse 1.5s ease-in-out infinite;
        }

        .loading-dot:nth-child(2) {
            animation-delay: 0.2s;
        }

        .loading-dot:nth-child(3) {
            animation-delay: 0.4s;
        }

        @keyframes pulse {
            0%, 100% { 
                opacity: 0.2;
                transform: scale(0.8);
            }
            50% { 
                opacity: 1;
                transform: scale(1.3);
            }
        }
    </style>
</head>
<body>
    <canvas id="branchCanvas"></canvas>
    
    <div class="content">
        <div class="logo-container" id="logoContainer">
            <div class="brand-name">Waff</div>
        </div>
        <div class="stock-tracker" id="stockTracker">
            <div class="stock-price" id="stockPrice">
                <div class="loading-dots">
                    <div class="loading-dot"></div>
                    <div class="loading-dot"></div>
                    <div class="loading-dot"></div>
                </div>
            </div>
        </div>
    </div>

    <script>
        const canvas = document.getElementById('branchCanvas');
        const ctx = canvas.getContext('2d');
        
        // Resize canvas
        function resizeCanvas() {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        }
        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        // Branch class for background
        class Branch {
            constructor(x, y, angle, depth, length, delay = 0) {
                this.x = x;
                this.y = y;
                this.angle = angle;
                this.depth = depth;
                this.length = length;
                this.children = [];
                this.growthProgress = 0;
                this.growthSpeed = 0.003 + Math.random() * 0.005;
                this.maxOpacity = 0.15 + Math.random() * 0.2;
                this.lineWidth = 1 + Math.random() * 1.5;
                this.delay = delay;
                this.nodeSize = 2 + Math.random() * 2;
                
                if (depth > 0) {
                    const branches = 2 + Math.floor(Math.random() * 3);
                    for (let i = 0; i < branches; i++) {
                        const newAngle = angle + (Math.random() - 0.5) * 1.5;
                        const newLength = length * (0.6 + Math.random() * 0.35);
                        const childDelay = delay + 0.5 + Math.random() * 1;
                        const child = new Branch(
                            x + Math.cos(angle) * length,
                            y + Math.sin(angle) * length,
                            newAngle,
                            depth - 1,
                            newLength,
                            childDelay
                        );
                        this.children.push(child);
                    }
                }
            }

            update(frameCount) {
                if (frameCount > this.delay * 60) {
                    if (this.growthProgress < 1) {
                        this.growthProgress += this.growthSpeed;
                    }
                }
                
                this.children.forEach(child => child.update(frameCount));
            }

            draw(ctx) {
                if (this.growthProgress <= 0) return;
                
                const currentLength = this.length * this.growthProgress;
                const endX = this.x + Math.cos(this.angle) * currentLength;
                const endY = this.y + Math.sin(this.angle) * currentLength;
                
                // Draw with visible but subtle opacity
                const opacity = this.maxOpacity * this.growthProgress;
                
                ctx.beginPath();
                ctx.moveTo(this.x, this.y);
                ctx.lineTo(endX, endY);
                ctx.strokeStyle = 'rgba(0, 0, 0, ' + Math.max(0.03, opacity) + ')';
                ctx.lineWidth = Math.max(0.5, this.lineWidth * (1 - this.depth * 0.1));
                ctx.lineCap = 'round';
                ctx.stroke();

                // Draw connection nodes
                if (this.growthProgress >= 0.3) {
                    const nodeOpacity = opacity * 0.6;
                    ctx.beginPath();
                    ctx.arc(endX, endY, this.nodeSize, 0, Math.PI * 2);
                    ctx.fillStyle = 'rgba(0, 0, 0, ' + Math.max(0.02, nodeOpacity) + ')';
                    ctx.fill();
                    
                    // Draw glow effect around nodes
                    const glowOpacity = opacity * 0.3;
                    ctx.beginPath();
                    ctx.arc(endX, endY, this.nodeSize * 2.5, 0, Math.PI * 2);
                    ctx.fillStyle = 'rgba(0, 0, 0, ' + Math.max(0.01, glowOpacity) + ')';
                    ctx.fill();
                }

                if (this.growthProgress >= 0.4) {
                    this.children.forEach(child => {
                        if (child.growthProgress > 0) {
                            child.draw(ctx);
                        }
                    });
                }
            }
        }

        // Create branches
        let branches = [];
        let frameCount = 0;
        
        function createBranches() {
            branches = [];
            const numBranches = 25 + Math.floor(Math.random() * 20);
            
            for (let i = 0; i < numBranches; i++) {
                const x = Math.random() * canvas.width;
                const y = Math.random() * canvas.height;
                const angle = Math.random() * Math.PI * 2;
                const length = 60 + Math.random() * 150;
                const depth = 4 + Math.floor(Math.random() * 3);
                const delay = Math.random() * 3;
                branches.push(new Branch(x, y, angle, depth, length, delay));
            }
        }

        // Logo animation - extremely slow breathing effect
        const logoContainer = document.getElementById('logoContainer');
        let targetScale = 1;
        let currentScale = 1;
        let scaleVelocity = 0;
        let lastTargetChange = Date.now();
        let nextTargetChangeIn = 8000 + Math.random() * 12000; // 8-20 seconds

        function updateLogoScale() {
            const now = Date.now();
            
            // Change target scale randomly every 8-20 seconds
            if (now - lastTargetChange > nextTargetChangeIn) {
                targetScale = 0.93 + Math.random() * 0.14; // 0.93 to 1.07
                lastTargetChange = now;
                nextTargetChangeIn = 8000 + Math.random() * 12000;
            }
            
            // Very smooth spring-like interpolation
            const springForce = 0.0003;
            const damping = 0.92;
            const acceleration = (targetScale - currentScale) * springForce;
            scaleVelocity = (scaleVelocity + acceleration) * damping;
            currentScale += scaleVelocity;
            
            // Apply scale
            logoContainer.style.transform = 'scale(' + currentScale + ')';
            
            requestAnimationFrame(updateLogoScale);
        }

        // Stock price tracker - persistent loading
        const stockTracker = document.getElementById('stockTracker');

        function initializeStockPrice() {
            // Show loading dots and keep them visible
            stockTracker.classList.add('visible');
            
            // The loading animation continues infinitely
            // No price is ever displayed
        }

        // Animation loop for branches
        function animate() {
            frameCount++;
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            // Apply subtle blur to entire canvas
            ctx.save();
            ctx.filter = 'blur(3px)';
            
            // Update and draw branches
            branches.forEach(branch => {
                branch.update(frameCount);
                branch.draw(ctx);
            });
            
            ctx.restore();
            
            // Regenerate branches periodically to keep animation going
            if (frameCount % 600 === 0) { // Every ~10 seconds
                // Add new branches without removing old ones
                const numNewBranches = 5 + Math.floor(Math.random() * 10);
                for (let i = 0; i < numNewBranches; i++) {
                    const x = Math.random() * canvas.width;
                    const y = Math.random() * canvas.height;
                    const angle = Math.random() * Math.PI * 2;
                    const length = 60 + Math.random() * 150;
                    const depth = 4 + Math.floor(Math.random() * 3);
                    const delay = 0;
                    branches.push(new Branch(x, y, angle, depth, length, delay));
                }
                
                // Remove old branches if too many
                if (branches.length > 100) {
                    branches = branches.slice(-80);
                }
            }
            
            requestAnimationFrame(animate);
        }

        // Initialize
        createBranches();
        animate();
        updateLogoScale();
        initializeStockPrice();

        // Redraw branches on resize
        window.addEventListener('resize', () => {
            resizeCanvas();
            createBranches();
            frameCount = 0;
        });
    </script>
</body>
</html>`;

        res.writeHead(200, {
            'Content-Type': 'text/html',
            'Cache-Control': 'no-cache',
            'X-Content-Type-Options': 'nosniff'
        });
        res.end(html);
    } else {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Not Found');
    }
});

server.listen(PORT, () => {
    console.log('Server running at http://localhost:' + PORT);
});

// Graceful shutdown
process.on('SIGINT', () => {
    console.log('\nShutting down server...');
    server.close(() => {
        console.log('Server closed');
        process.exit(0);
    });
});
