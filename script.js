// Canvas setup
const backgroundCanvas = document.getElementById('backgroundCanvas');
const heartCanvas = document.getElementById('heartCanvas');
const bgCtx = backgroundCanvas.getContext('2d');
const ctx = heartCanvas.getContext('2d');

// Adjust canvas size
function resizeCanvas() {
    backgroundCanvas.width = window.innerWidth;
    backgroundCanvas.height = window.innerHeight;
    heartCanvas.width = window.innerWidth;
    heartCanvas.height = window.innerHeight;
}

resizeCanvas();
window.addEventListener('resize', resizeCanvas);

// Particle class
class Particle {
    constructor(x, y, isText = false, isHeart = false, isBackground = false) {
        this.x = x;
        this.y = y;
        this.originalX = x;
        this.originalY = y;
        this.vx = (Math.random() - 0.5) * 0.5;
        this.vy = (Math.random() - 0.5) * 0.5;
        this.size = isText ? Math.random() * 2 + 1 : Math.random() * 3 + 1;
        this.life = 1;
        this.decay = Math.random() * 0.01 + 0.002;
        this.color = isText ? '#ffffff' : isBackground ? this.getRandomColor() : '#ff69b4';
        this.isText = isText;
        this.isHeart = isHeart;
        this.isBackground = isBackground;
        this.angle = Math.random() * Math.PI * 2;
        this.radius = Math.random() * 2 + 1;
        this.pulseSize = 1;
        this.pulseSpeed = Math.random() * 0.1 + 0.05;
        this.speed = Math.random() * 0.005 + 0.002; // Much slower speeds for electrons
    }

    getRandomColor() {
        const colors = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#96ceb4', '#feca57', '#ff9ff3', '#54a0ff', '#5f27cd', '#00d2d3', '#ff9f43'];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    update(mouseNearby = false) {
        if (this.isText) {
            // Text particles move in a gentle circular motion
            this.angle += 0.02;
            this.x = this.originalX + Math.cos(this.angle) * this.radius;
            this.y = this.originalY + Math.sin(this.angle) * this.radius;
        } else if (this.isHeart) {
            // Heart outline particles move like electrons along the wire
            this.angle += this.speed; // Individual speed for each particle
            const isMobile = window.innerWidth <= 768;
            const heartSize = Math.min(heartCanvas.width, heartCanvas.height) * (isMobile ? 0.8 : 1.2);
            const heartPoints = getHeartPoints(heartCanvas.width / 2, heartCanvas.height / 2, heartSize);
            const pointIndex = Math.floor((this.angle / (Math.PI * 2)) * heartPoints.length) % heartPoints.length;
            this.x = heartPoints[pointIndex].x;
            this.y = heartPoints[pointIndex].y;
        } else if (this.isBackground) {
            // Background particles move randomly
            this.x += this.vx;
            this.y += this.vy;
            
            // Bounce off edges
            if (this.x < 0 || this.x > backgroundCanvas.width) this.vx *= -1;
            if (this.y < 0 || this.y > backgroundCanvas.height) this.vy *= -1;
        } else {
            // Mouse particles stay in place
            this.x = this.originalX;
            this.y = this.originalY;
        }
        
        // Pulse effect when mouse is nearby
        if (mouseNearby) {
            this.pulseSize = 1 + Math.sin(Date.now() * this.pulseSpeed) * 0.5;
        } else {
            this.pulseSize = 1;
        }
        
        // Only apply decay to mouse particles, not heart, text, or background particles
        if (!this.isText && !this.isHeart && !this.isBackground) {
            this.life -= this.decay;
            if (this.life < 0) this.life = 0;
        }
    }

    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.life;
        ctx.fillStyle = this.color;
        ctx.shadowColor = this.color;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size * this.pulseSize, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
    }
}

// Heart outline points
function getHeartPoints(centerX, centerY, size) {
    const points = [];
    for (let angle = 0; angle < Math.PI * 2; angle += 0.01) { // Fewer points for cleaner outline
        const t = angle;
        const x = centerX + 16 * Math.pow(Math.sin(t), 3) * size * 0.015;
        const y = centerY - (13 * Math.cos(t) - 5 * Math.cos(2*t) - 2 * Math.cos(3*t) - Math.cos(4*t)) * size * 0.015;
        points.push({x, y});
    }
    return points;
}

// Check if mouse is near heart outline
function isMouseNearHeart(mouseX, mouseY, heartPoints, threshold = 60) { // Adjusted threshold for smaller heart
    for (let point of heartPoints) {
        const distance = Math.sqrt((mouseX - point.x) ** 2 + (mouseY - point.y) ** 2);
        if (distance < threshold) {
            return true;
        }
    }
    return false;
}

// Text particle positions for "з 20 летіем МІя" - now empty since we use HTML text
function getTextParticles(centerX, centerY) {
    return []; // No particle text, using HTML text instead
}

// Particle arrays
let heartOutlineParticles = [];
let textParticles = [];
let mouseParticles = [];
let backgroundParticles = [];
let heartPoints = [];

// Mouse and touch tracking
let mouseX = 0;
let mouseY = 0;

// Mouse events for desktop
document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    
    // Add particles at mouse position
    for (let i = 0; i < 2; i++) {
        mouseParticles.push(new Particle(mouseX, mouseY));
    }
});

// Touch events for mobile
document.addEventListener('touchmove', (e) => {
    e.preventDefault(); // Prevent scrolling
    const touch = e.touches[0];
    mouseX = touch.clientX;
    mouseY = touch.clientY;
    
    // Add particles at touch position
    for (let i = 0; i < 2; i++) {
        mouseParticles.push(new Particle(mouseX, mouseY));
    }
});

document.addEventListener('touchstart', (e) => {
    e.preventDefault(); // Prevent default touch behavior
    const touch = e.touches[0];
    mouseX = touch.clientX;
    mouseY = touch.clientY;
});

    // Initialize particles
function initializeParticles() {
    const centerX = heartCanvas.width / 2;
    const centerY = heartCanvas.height / 2;
    // Adjust heart size for mobile devices
    const isMobile = window.innerWidth <= 768;
    const heartSize = Math.min(heartCanvas.width, heartCanvas.height) * (isMobile ? 0.8 : 1.2);
    
    // Create heart outline points
    heartPoints = getHeartPoints(centerX, centerY, heartSize);
    heartOutlineParticles = [];
    
    // Create more particles for the outline
    for (let point of heartPoints) {
        if (Math.random() < 0.3) { // Much fewer particles for cleaner look
            const particle = new Particle(point.x, point.y, false, true);
            particle.angle = Math.random() * Math.PI * 2; // Random starting position
            heartOutlineParticles.push(particle);
        }
    }
    
    // Create text particles
    textParticles = getTextParticles(centerX, centerY);
    
    // Create background particles (fewer on mobile for better performance)
    backgroundParticles = [];
    const particleCount = isMobile ? 25 : 50;
    for (let i = 0; i < particleCount; i++) {
        backgroundParticles.push(new Particle(
            Math.random() * backgroundCanvas.width,
            Math.random() * backgroundCanvas.height,
            false, false, true
        ));
    }
}

// Animation loop
function animate() {
    // Clear canvases
    bgCtx.fillStyle = 'rgba(0, 0, 0, 0.1)';
    bgCtx.fillRect(0, 0, backgroundCanvas.width, backgroundCanvas.height);
    
    ctx.clearRect(0, 0, heartCanvas.width, heartCanvas.height);
    
    // Update and draw background particles
    backgroundParticles.forEach(particle => {
        particle.update();
        particle.draw(bgCtx);
    });
    
    // Check if mouse is near heart
    const mouseNearby = isMouseNearHeart(mouseX, mouseY, heartPoints);
    
    // Update and draw heart outline particles
    heartOutlineParticles.forEach(particle => {
        particle.update(mouseNearby);
        particle.draw(ctx);
    });
    
    // Text is now rendered as HTML, no need to draw particles
    
    // Update and draw mouse particles
    mouseParticles = mouseParticles.filter(particle => {
        particle.update();
        particle.draw(ctx);
        return particle.life > 0;
    });
    
    // Keep heart outline particles stable - no new particles needed
    
    requestAnimationFrame(animate);
}

// Initialize and start animation
initializeParticles();
animate();

// Reinitialize particles on resize
window.addEventListener('resize', () => {
    setTimeout(initializeParticles, 100);
});

// Add click and touch effect - impulse effect
function createImpulseEffect(x, y) {
    // Create impulse effect - particles jump in a circle around click/touch point
    for (let i = 0; i < 20; i++) {
        const angle = (i / 20) * Math.PI * 2;
        const radius = 30 + Math.random() * 20;
        const particle = new Particle(
            x + Math.cos(angle) * radius,
            y + Math.sin(angle) * radius
        );
        particle.vx = Math.cos(angle) * 5;
        particle.vy = Math.sin(angle) * 5;
        particle.size = Math.random() * 4 + 2;
        particle.color = particle.getRandomColor(); // Random color for impulse particles
        mouseParticles.push(particle);
    }
}

// Click effect for desktop
document.addEventListener('click', (e) => {
    createImpulseEffect(e.clientX, e.clientY);
});

// Touch effect for mobile
document.addEventListener('touchend', (e) => {
    e.preventDefault();
    const touch = e.changedTouches[0];
    createImpulseEffect(touch.clientX, touch.clientY);
});

// Add keyboard effect
document.addEventListener('keydown', (e) => {
    const centerX = heartCanvas.width / 2;
    const centerY = heartCanvas.height / 2;
    
    for (let i = 0; i < 20; i++) {
        const particle = new Particle(centerX, centerY);
        particle.vx = (Math.random() - 0.5) * 6;
        particle.vy = (Math.random() - 0.5) * 6;
        particle.size = Math.random() * 3 + 1;
        mouseParticles.push(particle);
    }
}); 