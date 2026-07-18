import React, { useEffect, useRef } from 'react';
import { GameTheme } from '../types';

interface BackgroundCanvasProps {
  theme: GameTheme;
}

export const BackgroundCanvas: React.FC<BackgroundCanvasProps> = ({ theme }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mouseRef = useRef({ x: -1000, y: -1000, active: false });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;

    // Parallax tracking variables (lerp for buttery smoothness)
    let targetParallaxX = 0;
    let targetParallaxY = 0;
    let currentParallaxX = 0;
    let currentParallaxY = 0;

    // Handle ResizeObserver
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width: w, height: h } = entry.contentRect;
        width = canvas.width = w;
        height = canvas.height = h;
      }
    });

    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    // Set mouse position and compute target parallax offsets
    const handleMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;
      mouseRef.current = {
        x: mouseX,
        y: mouseY,
        active: true
      };

      // Map coordinates to centered offset range [-25, 25] px for parallax
      targetParallaxX = ((e.clientX - window.innerWidth / 2) / (window.innerWidth / 2)) * 25;
      targetParallaxY = ((e.clientY - window.innerHeight / 2) / (window.innerHeight / 2)) * 15;
    };

    const handleMouseLeave = () => {
      mouseRef.current.active = false;
      targetParallaxX = 0;
      targetParallaxY = 0;
    };

    window.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseleave', handleMouseLeave);

    // ==========================================
    // PARTICLE CLASSES WITH DETAILED AAA GRAPHICS
    // ==========================================

    class Firefly {
      x: number;
      y: number;
      size: number;
      speedX: number;
      speedY: number;
      angle: number;
      angleSpeed: number;
      brightness: number;
      brightnessSpeed: number;

      constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.size = Math.random() * 2.0 + 1.2;
        this.speedX = (Math.random() - 0.5) * 0.4;
        this.speedY = (Math.random() - 0.5) * 0.4;
        this.angle = Math.random() * Math.PI * 2;
        this.angleSpeed = Math.random() * 0.015 - 0.0075;
        this.brightness = Math.random();
        this.brightnessSpeed = Math.random() * 0.015 + 0.008;
      }

      update() {
        // Drifting natural floating movement
        this.x += this.speedX + Math.sin(this.angle) * 0.12;
        this.y += this.speedY + Math.cos(this.angle) * 0.12;
        this.angle += this.angleSpeed;

        // Soft brightness pulsing
        this.brightness += this.brightnessSpeed;
        if (this.brightness > 1 || this.brightness < 0.25) {
          this.brightnessSpeed = -this.brightnessSpeed;
        }

        // Steer away slightly from active mouse cursor
        if (mouseRef.current.active) {
          const dx = this.x - mouseRef.current.x;
          const dy = this.y - mouseRef.current.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 120) {
            const force = (120 - dist) / 120;
            this.x += (dx / dist) * force * 1.2;
            this.y += (dy / dist) * force * 1.2;
          }
        }

        // Seamless wrap around edges
        if (this.x < -20) this.x = width + 20;
        if (this.x > width + 20) this.x = -20;
        if (this.y < -20) this.y = height + 20;
        if (this.y > height + 20) this.y = -20;
      }

      draw(c: CanvasRenderingContext2D, currentTheme: GameTheme) {
        let color = '';
        if (currentTheme === 'forest') {
          color = `rgba(163, 230, 53, ${0.35 + this.brightness * 0.55})`; // neon green-yellow
        } else if (currentTheme === 'dark') {
          color = `rgba(147, 197, 253, ${0.35 + this.brightness * 0.55})`; // soft light blue
        } else {
          color = `rgba(245, 158, 11, ${0.3 + this.brightness * 0.55})`; // warm amber glow
        }

        c.save();
        c.beginPath();
        c.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        c.fillStyle = color;
        c.shadowColor = color;
        c.shadowBlur = this.size * 6;
        c.fill();
        c.restore();
      }
    }

    class Leaf {
      x: number;
      y: number;
      size: number;
      speedY: number;
      speedX: number;
      angle: number;
      spinSpeed: number;
      phase: number;
      phaseSpeed: number;

      constructor() {
        this.x = Math.random() * width;
        this.y = -20 - Math.random() * height;
        this.size = Math.random() * 8 + 5; // varying size
        this.speedY = Math.random() * 0.6 + 0.35; // slow drift
        this.speedX = (Math.random() - 0.1) * 0.3; // drift slightly rightward (wind direction)
        this.angle = Math.random() * Math.PI * 2;
        this.spinSpeed = Math.random() * 0.015 - 0.0075;
        this.phase = Math.random() * Math.PI * 2;
        this.phaseSpeed = Math.random() * 0.01 + 0.005;
      }

      update() {
        this.y += this.speedY;
        this.x += this.speedX + Math.sin(this.phase) * 0.4;
        this.angle += this.spinSpeed;
        this.phase += this.phaseSpeed;

        if (this.y > height + 20) {
          this.y = -20;
          this.x = Math.random() * width;
        }
      }

      draw(c: CanvasRenderingContext2D, currentTheme: GameTheme) {
        let color = '';
        if (currentTheme === 'forest') {
          color = '#2d4a0f'; // deep forest foliage
        } else if (currentTheme === 'dark') {
          color = '#1e293b'; // twilight navy leaf
        } else {
          color = '#ca6a04'; // amber golden leaf
        }

        c.save();
        c.translate(this.x, this.y);
        c.rotate(this.angle);
        c.beginPath();
        c.moveTo(0, -this.size);
        c.quadraticCurveTo(this.size / 2, -this.size / 2, 0, this.size);
        c.quadraticCurveTo(-this.size / 2, -this.size / 2, 0, -this.size);
        c.fillStyle = color;
        c.globalAlpha = 0.4;
        c.fill();
        c.restore();
      }
    }

    class Pollen {
      x: number;
      y: number;
      size: number;
      speedY: number;
      speedX: number;
      alpha: number;
      angle: number;
      angleSpeed: number;

      constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.size = Math.random() * 1.5 + 0.5;
        this.speedY = -(Math.random() * 0.35 + 0.12); // slowly rise upwards
        this.speedX = (Math.random() - 0.4) * 0.25;
        this.alpha = Math.random() * 0.55 + 0.15;
        this.angle = Math.random() * Math.PI * 2;
        this.angleSpeed = Math.random() * 0.015 - 0.0075;
      }

      update() {
        this.y += this.speedY;
        this.x += this.speedX + Math.sin(this.angle) * 0.15;
        this.angle += this.angleSpeed;

        if (this.y < -15) {
          this.y = height + 15;
          this.x = Math.random() * width;
        }
        if (this.x < -15) this.x = width + 15;
        if (this.x > width + 15) this.x = -15;
      }

      draw(c: CanvasRenderingContext2D, currentTheme: GameTheme) {
        c.save();
        c.globalAlpha = this.alpha;
        c.beginPath();
        c.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        
        let color = '';
        if (currentTheme === 'forest') {
          color = 'rgba(250, 204, 21, 0.55)'; // glowing gold pollen
        } else if (currentTheme === 'dark') {
          color = 'rgba(168, 85, 247, 0.45)'; // purple star dust
        } else {
          color = 'rgba(253, 186, 116, 0.5)'; // cozy amber dust
        }

        c.fillStyle = color;
        c.shadowColor = color;
        c.shadowBlur = this.size * 3.5;
        c.fill();
        c.restore();
      }
    }

    class Butterfly {
      x: number;
      y: number;
      size: number;
      vx: number;
      vy: number;
      flutterPhase: number;
      flutterSpeed: number;
      color: string;

      constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height * 0.6 + height * 0.1;
        this.size = Math.random() * 3.5 + 3.5;
        this.vx = (Math.random() * 0.5 + 0.25) * (Math.random() > 0.5 ? 1 : -1);
        this.vy = (Math.random() - 0.5) * 0.3;
        this.flutterPhase = Math.random() * Math.PI * 2;
        this.flutterSpeed = Math.random() * 0.12 + 0.08;

        const colors = ['#00d2ff', '#ff9d00', '#ec4899', '#a855f7', '#10b981'];
        this.color = colors[Math.floor(Math.random() * colors.length)];
      }

      update() {
        this.x += this.vx;
        this.y += this.vy + Math.sin(this.flutterPhase) * 0.35;
        this.flutterPhase += this.flutterSpeed;

        if (Math.random() < 0.015) {
          this.vy += (Math.random() - 0.5) * 0.25;
        }

        // Screen boundaries
        if (this.x < -40) { this.x = width + 40; }
        if (this.x > width + 40) { this.x = -40; }
        if (this.y < -40) { this.y = height + 40; }
        if (this.y > height + 40) { this.y = -40; }
      }

      draw(c: CanvasRenderingContext2D) {
        c.save();
        c.translate(this.x, this.y);
        c.rotate(Math.atan2(this.vy, this.vx) * 0.3 + Math.sin(this.flutterPhase) * 0.15);

        // Wing width scales dynamically to animate flapping wings
        const wingW = this.size * Math.abs(Math.sin(this.flutterPhase * 2.2));
        c.fillStyle = this.color;
        c.shadowColor = this.color;
        c.shadowBlur = 6;

        // Left Wing
        c.beginPath();
        c.ellipse(-wingW / 2, -this.size / 2, wingW / 2, this.size / 2, -Math.PI / 6, 0, Math.PI * 2);
        c.fill();

        // Right Wing
        c.beginPath();
        c.ellipse(wingW / 2, -this.size / 2, wingW / 2, this.size / 2, Math.PI / 6, 0, Math.PI * 2);
        c.fill();

        // Bottom wings (smaller, softer)
        c.fillStyle = 'rgba(255, 255, 255, 0.45)';
        c.beginPath();
        c.ellipse(-wingW / 3, this.size / 4, wingW / 3, this.size / 3, -Math.PI / 4, 0, Math.PI * 2);
        c.ellipse(wingW / 3, this.size / 4, wingW / 3, this.size / 3, Math.PI / 4, 0, Math.PI * 2);
        c.fill();

        // Little butterfly body
        c.fillStyle = '#0f172a';
        c.beginPath();
        c.ellipse(0, 0, 1.2, this.size * 0.65, 0, 0, Math.PI * 2);
        c.fill();

        c.restore();
      }
    }

    // ==========================================
    // INITIALIZE PARTICLES & ELEMENTS
    // ==========================================

    const firefliesCount = 22;
    const leavesCount = 12;
    const pollenCount = 30;
    const butterfliesCount = 2;

    const fireflies: Firefly[] = Array.from({ length: firefliesCount }, () => new Firefly());
    const leaves: Leaf[] = Array.from({ length: leavesCount }, () => new Leaf());
    const pollenList: Pollen[] = Array.from({ length: pollenCount }, () => new Pollen());
    const butterflies: Butterfly[] = Array.from({ length: butterfliesCount }, () => new Butterfly());

    // Light sun rays beams setup
    const rayAngle = -Math.PI / 6.5; // beautiful diagonal angle
    const rayCount = 4;
    const rays = Array.from({ length: rayCount }, (_, i) => ({
      offset: (width / rayCount) * i + Math.random() * 80,
      width: Math.random() * 130 + 70,
      opacity: Math.random() * 0.12 + 0.04,
      speed: Math.random() * 0.004 + 0.0015,
      phase: Math.random() * Math.PI * 2,
    }));

    // Grass blades parameters at the bottom
    const grassCount = Math.floor(width / 14);
    const grassBlades = Array.from({ length: grassCount }, (_, i) => ({
      x: i * 15 + Math.random() * 7,
      h: Math.random() * 38 + 22,
      tilt: 0,
      tiltSpeed: Math.random() * 0.025 + 0.01,
      phase: Math.random() * Math.PI * 2
    }));

    // Wind wave variable for environmental branches & grass swaying
    let windPhase = 0;

    // ==========================================
    // RENDER LOOP
    // ==========================================

    const render = () => {
      // 1. Lerp Parallax values for ultra smooth cinematic ease
      currentParallaxX += (targetParallaxX - currentParallaxX) * 0.04;
      currentParallaxY += (targetParallaxY - currentParallaxY) * 0.04;

      windPhase += 0.015; // steady elegant wind speed

      // 2. Base Background Gradient
      let bgGrad = ctx.createRadialGradient(
        width / 2, height / 2, 10,
        width / 2, height / 2, Math.max(width, height) * 0.8
      );

      if (theme === 'forest') {
        bgGrad.addColorStop(0, '#16311b'); // forest-light
        bgGrad.addColorStop(1, '#050c06'); // forest-deep
      } else if (theme === 'dark') {
        bgGrad.addColorStop(0, '#0f172a'); // slate 900
        bgGrad.addColorStop(1, '#020617'); // slate 950
      } else {
        bgGrad.addColorStop(0, '#fafaf9'); // stone 50
        bgGrad.addColorStop(1, '#e7e5e4'); // stone 200
      }

      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // 3. SUNLIGHT BLOOM & LENS GLOW (Top-Left of Screen)
      ctx.save();
      let sunGlow = ctx.createRadialGradient(
        width * 0.15 + currentParallaxX * 0.15,
        height * 0.15 + currentParallaxY * 0.1,
        0,
        width * 0.15 + currentParallaxX * 0.15,
        height * 0.15 + currentParallaxY * 0.1,
        Math.max(width, height) * 0.38
      );

      // Pulse the bloom/glow subtly to simulate moving air/leaves blocking light
      const sunPulseFactor = 0.85 + Math.sin(windPhase) * 0.15;
      if (theme === 'forest') {
        sunGlow.addColorStop(0, `rgba(255, 230, 160, ${0.16 * sunPulseFactor})`);
        sunGlow.addColorStop(0.5, `rgba(255, 200, 100, ${0.06 * sunPulseFactor})`);
        sunGlow.addColorStop(1, 'rgba(0,0,0,0)');
      } else if (theme === 'dark') {
        sunGlow.addColorStop(0, `rgba(168, 85, 247, ${0.12 * sunPulseFactor})`);
        sunGlow.addColorStop(0.5, `rgba(139, 92, 246, ${0.04 * sunPulseFactor})`);
        sunGlow.addColorStop(1, 'rgba(0,0,0,0)');
      } else {
        sunGlow.addColorStop(0, `rgba(254, 215, 170, ${0.14 * sunPulseFactor})`);
        sunGlow.addColorStop(0.5, `rgba(253, 186, 116, ${0.04 * sunPulseFactor})`);
        sunGlow.addColorStop(1, 'rgba(0,0,0,0)');
      }
      ctx.fillStyle = sunGlow;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();

      // Radial glows bottom-right (Cyan accent)
      if (theme === 'forest') {
        ctx.save();
        let cyanGlow = ctx.createRadialGradient(
          width * 0.85 + currentParallaxX * 0.3,
          height * 0.85 + currentParallaxY * 0.2,
          0,
          width * 0.85 + currentParallaxX * 0.3,
          height * 0.85 + currentParallaxY * 0.2,
          Math.max(width, height) * 0.45
        );
        cyanGlow.addColorStop(0, 'rgba(6, 182, 212, 0.08)');
        cyanGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = cyanGlow;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
      }

      // 4. CHRONIC SUNLIGHT BEAMS PASSING THROUGH COVERS
      ctx.save();
      rays.forEach((ray) => {
        ray.phase += ray.speed;
        const currentOpacity = ray.opacity + Math.sin(ray.phase) * 0.025;
        
        ctx.beginPath();
        // A long slanted ray matching the angle
        const rayStart = ray.offset + Math.sin(ray.phase) * 16 + (currentParallaxX * 0.4);
        ctx.moveTo(rayStart, 0);
        ctx.lineTo(rayStart + ray.width, 0);
        ctx.lineTo(rayStart + ray.width + Math.tan(rayAngle) * height, height);
        ctx.lineTo(rayStart + Math.tan(rayAngle) * height, height);
        ctx.closePath();

        let rayGrad = ctx.createLinearGradient(rayStart, 0, rayStart + Math.tan(rayAngle) * height, height);
        if (theme === 'forest') {
          rayGrad.addColorStop(0, `rgba(253, 224, 71, ${currentOpacity})`); // golden yellow
          rayGrad.addColorStop(1, 'rgba(253, 224, 71, 0)');
        } else if (theme === 'dark') {
          rayGrad.addColorStop(0, `rgba(168, 85, 247, ${currentOpacity * 0.75})`); // violet/purple
          rayGrad.addColorStop(1, 'rgba(168, 85, 247, 0)');
        } else {
          rayGrad.addColorStop(0, `rgba(254, 215, 170, ${currentOpacity})`); // cozy cream/orange
          rayGrad.addColorStop(1, 'rgba(254, 215, 170, 0)');
        }

        ctx.fillStyle = rayGrad;
        ctx.fill();
      });
      ctx.restore();

      // 5. PARALLAX FOREST HILLS SILHOUETTES
      // Far Layer trees silhouette
      ctx.save();
      ctx.translate(currentParallaxX * 0.12, currentParallaxY * 0.08);
      ctx.globalAlpha = 0.05;
      ctx.fillStyle = theme === 'forest' ? '#14532d' : theme === 'dark' ? '#0f172a' : '#78716c';
      ctx.beginPath();
      ctx.moveTo(0, height);
      for (let x = 0; x <= width + 100; x += 110) {
        ctx.lineTo(x, height - 130 + Math.sin(x * 0.004) * 35);
      }
      ctx.lineTo(width, height);
      ctx.fill();
      ctx.restore();

      // Middle Layer trees silhouette
      ctx.save();
      ctx.translate(currentParallaxX * 0.35, currentParallaxY * 0.22);
      ctx.globalAlpha = 0.09;
      ctx.fillStyle = theme === 'forest' ? '#166534' : theme === 'dark' ? '#1e293b' : '#a8a29e';
      ctx.beginPath();
      ctx.moveTo(0, height);
      for (let x = 0; x <= width + 100; x += 80) {
        ctx.lineTo(x, height - 90 + Math.cos(x * 0.007) * 25);
      }
      ctx.lineTo(width, height);
      ctx.fill();
      ctx.restore();

      // 6. VOLUMETRIC FOG CLOUDS (Slow horizontal drifting near bottom)
      ctx.save();
      const fogTime = windPhase * 0.1;
      
      // Fog Puff 1
      const fogX1 = width * 0.28 + Math.sin(fogTime * 0.7) * 120 + (currentParallaxX * 0.65);
      const fogY1 = height - 40 + Math.cos(fogTime * 0.5) * 12 + (currentParallaxY * 0.45);
      let fogGrad1 = ctx.createRadialGradient(fogX1, fogY1, 20, fogX1, fogY1, Math.max(width, height) * 0.28);
      if (theme === 'forest') {
        fogGrad1.addColorStop(0, 'rgba(21, 128, 61, 0.07)');
        fogGrad1.addColorStop(1, 'rgba(0,0,0,0)');
      } else if (theme === 'dark') {
        fogGrad1.addColorStop(0, 'rgba(88, 28, 135, 0.05)');
        fogGrad1.addColorStop(1, 'rgba(0,0,0,0)');
      } else {
        fogGrad1.addColorStop(0, 'rgba(212, 163, 115, 0.04)');
        fogGrad1.addColorStop(1, 'rgba(0,0,0,0)');
      }
      ctx.fillStyle = fogGrad1;
      ctx.beginPath();
      ctx.arc(fogX1, fogY1, Math.max(width, height) * 0.3, 0, Math.PI * 2);
      ctx.fill();

      // Fog Puff 2
      const fogX2 = width * 0.72 + Math.cos(fogTime * 0.8) * 140 + (currentParallaxX * 0.65);
      const fogY2 = height - 25 + Math.sin(fogTime * 0.6) * 15 + (currentParallaxY * 0.45);
      let fogGrad2 = ctx.createRadialGradient(fogX2, fogY2, 20, fogX2, fogY2, Math.max(width, height) * 0.32);
      if (theme === 'forest') {
        fogGrad2.addColorStop(0, 'rgba(132, 204, 22, 0.05)');
        fogGrad2.addColorStop(1, 'rgba(0,0,0,0)');
      } else if (theme === 'dark') {
        fogGrad2.addColorStop(0, 'rgba(124, 58, 237, 0.04)');
        fogGrad2.addColorStop(1, 'rgba(0,0,0,0)');
      } else {
        fogGrad2.addColorStop(0, 'rgba(254, 215, 170, 0.04)');
        fogGrad2.addColorStop(1, 'rgba(0,0,0,0)');
      }
      ctx.fillStyle = fogGrad2;
      ctx.beginPath();
      ctx.arc(fogX2, fogY2, Math.max(width, height) * 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 7. SWAYING FOREST CORNER CANOPY & VINES
      // Top-Left corner branch
      ctx.save();
      ctx.translate(currentParallaxX * 0.8, currentParallaxY * 0.5);
      ctx.translate(-20, -20);
      ctx.rotate(Math.sin(windPhase * 0.65) * 0.02); // sway branch
      
      ctx.strokeStyle = theme === 'forest' ? '#1a3311' : theme === 'dark' ? '#0a0f1d' : '#57534e';
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(width * 0.15, height * 0.1, width * 0.35, height * 0.05);
      ctx.stroke();

      // Foliage on the branch
      ctx.fillStyle = theme === 'forest' ? '#166534' : theme === 'dark' ? '#1e293b' : '#a8a29e';
      const leavesOnBranch = 10;
      for (let i = 0; i < leavesOnBranch; i++) {
        const ratio = i / leavesOnBranch;
        const bx = ratio * width * 0.35;
        const by = height * 0.02 + Math.sin(ratio * Math.PI) * 20 + Math.sin(windPhase + i) * 3;
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(Math.sin(windPhase * 0.8 + i) * 0.06);
        ctx.beginPath();
        ctx.ellipse(0, 0, 22 + i, 12 + i * 0.5, -Math.PI / 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();

      // 8. FLOWING INGREDIENT ELEMENT UPDATES & RENDERS
      // Pollen particles
      pollenList.forEach((pollen) => {
        pollen.update();
        pollen.draw(ctx, theme);
      });

      // Falling leaves
      leaves.forEach((leaf) => {
        leaf.update();
        leaf.draw(ctx, theme);
      });

      // Fireflies
      fireflies.forEach((firefly) => {
        firefly.update();
        firefly.draw(ctx, theme);
      });

      // Graceful butterflies
      butterflies.forEach((butterfly) => {
        butterfly.update();
        butterfly.draw(ctx);
      });

      // 9. ANIMATED SWAYING GRASS (Bottom border)
      ctx.save();
      ctx.translate(currentParallaxX * 0.9, currentParallaxY * 0.6);
      ctx.beginPath();
      grassBlades.forEach((blade) => {
        // Incorporate general wind + individual blade cycles
        blade.phase += blade.tiltSpeed;
        blade.tilt = Math.sin(blade.phase + windPhase) * 10; // sway range in pixels

        ctx.moveTo(blade.x, height);
        ctx.quadraticCurveTo(
          blade.x + blade.tilt * 0.4, height - blade.h * 0.5,
          blade.x + blade.tilt, height - blade.h
        );
        ctx.quadraticCurveTo(
          blade.x + blade.tilt * 0.65, height - blade.h * 0.5,
          blade.x + 3.5, height
        );
      });
      
      if (theme === 'forest') {
        ctx.fillStyle = 'rgba(21, 128, 61, 0.22)'; // forest emerald
      } else if (theme === 'dark') {
        ctx.fillStyle = 'rgba(30, 41, 59, 0.26)'; // slate navy
      } else {
        ctx.fillStyle = 'rgba(120, 113, 108, 0.16)'; // stone tan
      }
      ctx.fill();
      ctx.restore();

      // 10. DYNAMIC MOUSE LIGHT AURA ACCENT
      if (mouseRef.current.active) {
        ctx.save();
        let radialGlow = ctx.createRadialGradient(
          mouseRef.current.x, mouseRef.current.y, 0,
          mouseRef.current.x, mouseRef.current.y, 160
        );
        
        if (theme === 'forest') {
          radialGlow.addColorStop(0, 'rgba(163, 230, 53, 0.07)');
          radialGlow.addColorStop(1, 'rgba(163, 230, 53, 0)');
        } else if (theme === 'dark') {
          radialGlow.addColorStop(0, 'rgba(139, 92, 246, 0.07)');
          radialGlow.addColorStop(1, 'rgba(139, 92, 246, 0)');
        } else {
          radialGlow.addColorStop(0, 'rgba(251, 191, 36, 0.05)');
          radialGlow.addColorStop(1, 'rgba(251, 191, 36, 0)');
        }

        ctx.fillStyle = radialGlow;
        ctx.fillRect(0, 0, width, height);
        ctx.restore();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [theme]);

  return (
    <div ref={containerRef} className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none z-0">
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
};
