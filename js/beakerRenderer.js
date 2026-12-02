/**
 * Block 10: Beaker Fluid & Pouring Physics Renderer
 * Renders the pouring stream, multi-wave water surface, splash droplets, and bubbles.
 */
export class BeakerRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = canvas.width;
    this.height = canvas.height;

    // Padding matching CSS graduation mark bounds
    this.topBound = 48;
    this.bottomBound = this.height - 22;
    this.usableHeight = this.bottomBound - this.topBound;

    this.displayFill = 0; // Smoothed fill ratio (0 to 1)
    this.wavePhase = 0;
    this.bubbles = [];
    this.droplets = [];

    this._seedBubbles(28);
  }

  _seedBubbles(count) {
    for (let i = 0; i < count; i++) {
      this.bubbles.push({
        x: Math.random() * this.width,
        y: this.height - Math.random() * 200,
        r: 1.2 + Math.random() * 3.2,
        speed: 0.4 + Math.random() * 1.1,
        wobble: Math.random() * Math.PI * 2,
      });
    }
  }

  _spawnSplash(surfaceY, intensity) {
    if (intensity <= 0.05 || Math.random() > 0.55) return;
    const centerX = this.width / 2;
    this.droplets.push({
      x: centerX + (Math.random() - 0.5) * 14,
      y: surfaceY - 2,
      vx: (Math.random() - 0.5) * (2.5 + intensity * 3),
      vy: -(1.5 + Math.random() * (2.5 + intensity * 2)),
      r: 1 + Math.random() * 2,
      life: 1,
    });
  }

  /**
   * Render one animation frame
   * @param {number} targetFill - Ratio from 0.0 to 1.0
   * @param {number} flowIntensity - 0.0 (stopped) to 1.0 (full torrent)
   */
  render(targetFill, flowIntensity) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    // Smoothly interpolate water height
    const clampedTarget = Math.max(0, Math.min(1, targetFill));
    this.displayFill += (clampedTarget - this.displayFill) * 0.08;

    const waterHeight = this.displayFill * this.usableHeight;
    const surfaceY = this.bottomBound - waterHeight;
    const centerX = this.width / 2;

    this.wavePhase += 0.06 + flowIntensity * 0.06;

    // 1. Draw Pouring Water Stream (from top nozzle down to water surface)
    if (flowIntensity > 0.01) {
      const streamWidth = 4 + flowIntensity * 11;
      const streamGrad = ctx.createLinearGradient(
        centerX - streamWidth,
        0,
        centerX + streamWidth,
        0
      );
      streamGrad.addColorStop(0, 'rgba(0, 180, 216, 0.35)');
      streamGrad.addColorStop(0.45, 'rgba(144, 224, 239, 0.92)');
      streamGrad.addColorStop(0.55, 'rgba(255, 255, 255, 0.95)');
      streamGrad.addColorStop(1, 'rgba(0, 150, 199, 0.4)');

      ctx.save();
      ctx.fillStyle = streamGrad;
      ctx.beginPath();
      // Slight organic taper as stream falls
      ctx.moveTo(centerX - streamWidth * 0.65, 0);
      ctx.lineTo(centerX + streamWidth * 0.65, 0);
      ctx.lineTo(centerX + streamWidth * 0.45, surfaceY + 4);
      ctx.lineTo(centerX - streamWidth * 0.45, surfaceY + 4);
      ctx.closePath();
      ctx.fill();

      // Impact foam glow at surface contact
      const impactGrad = ctx.createRadialGradient(
        centerX,
        surfaceY,
        1,
        centerX,
        surfaceY,
        streamWidth * 2.4
      );
      impactGrad.addColorStop(0, 'rgba(255, 255, 255, 0.85)');
      impactGrad.addColorStop(0.5, 'rgba(72, 202, 228, 0.45)');
      impactGrad.addColorStop(1, 'rgba(0, 180, 216, 0)');
      ctx.fillStyle = impactGrad;
      ctx.beginPath();
      ctx.ellipse(centerX, surfaceY, streamWidth * 2.4, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      this._spawnSplash(surfaceY, flowIntensity);
    }

    // 2. Draw Water Body with Back & Front Wave Layers
    if (this.displayFill > 0.002) {
      // Back wave (darker depth)
      this._drawWaveLayer(
        surfaceY,
        3.5 + flowIntensity * 3,
        0.025,
        this.wavePhase * 0.85,
        'rgba(2, 62, 138, 0.55)'
      );

      // Front main water body
      const bodyGrad = ctx.createLinearGradient(0, surfaceY, 0, this.height);
      bodyGrad.addColorStop(0, 'rgba(0, 180, 216, 0.78)');
      bodyGrad.addColorStop(0.45, 'rgba(0, 119, 182, 0.86)');
      bodyGrad.addColorStop(1, 'rgba(3, 4, 94, 0.94)');

      this._drawWaveLayer(
        surfaceY,
        4.5 + flowIntensity * 4.5,
        0.032,
        this.wavePhase,
        bodyGrad,
        true
      );

      // 3. Rising Bubbles inside Water
      this._updateAndDrawBubbles(surfaceY);
    }

    // 4. Splash Droplets above Surface
    this._updateAndDrawDroplets();
  }

  _drawWaveLayer(baseY, amplitude, frequency, phase, fillStyle, drawMeniscus = false) {
    const ctx = this.ctx;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, this.height);

    for (let x = 0; x <= this.width; x += 4) {
      // Dampen waves near edges, amplify near center stream impact
      const distFromCenter = Math.abs(x - this.width / 2) / (this.width / 2);
      const impactBoost = 1 + (1 - distFromCenter) * 0.65;
      // Subtle upward meniscus curve at glass walls
      const meniscus = drawMeniscus ? Math.pow(distFromCenter, 6) * -3.5 : 0;

      const y =
        baseY +
        Math.sin(x * frequency + phase) * amplitude * impactBoost +
        Math.cos(x * frequency * 1.8 - phase * 1.2) * (amplitude * 0.35) +
        meniscus;

      ctx.lineTo(x, y);
    }

    ctx.lineTo(this.width, this.height);
    ctx.closePath();
    ctx.fillStyle = fillStyle;
    ctx.fill();

    // Bright surface highlight line
    if (drawMeniscus) {
      ctx.strokeStyle = 'rgba(144, 224, 239, 0.85)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.restore();
  }

  _updateAndDrawBubbles(surfaceY) {
    const ctx = this.ctx;
    ctx.save();
    for (const b of this.bubbles) {
      b.y -= b.speed;
      b.wobble += 0.05;
      b.x += Math.sin(b.wobble) * 0.35;

      if (b.y < surfaceY + 6) {
        b.y = this.height - 8 - Math.random() * 20;
        b.x = 20 + Math.random() * (this.width - 40);
      }

      if (b.y > surfaceY + 4) {
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(202, 240, 248, 0.28)';
        ctx.fill();
      }
    }
    ctx.restore();
  }

  _updateAndDrawDroplets() {
    const ctx = this.ctx;
    ctx.save();
    for (let i = this.droplets.length - 1; i >= 0; i--) {
      const d = this.droplets[i];
      d.x += d.vx;
      d.y += d.vy;
      d.vy += 0.22; // gravity
      d.life -= 0.045;

      if (d.life <= 0) {
        this.droplets.splice(i, 1);
        continue;
      }

      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(144, 224, 239, ${d.life})`;
      ctx.fill();
    }
    ctx.restore();
  }
}
