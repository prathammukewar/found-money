// Draws the share card on a canvas. Shows a total and a count, never names or states.
import { formatMoney } from './checklist.js';

const W = 1080;
const H = 1350;
const GREEN = '#0a6b3b';
const GREEN_BG = '#0b4f2e';
const PAPER = '#fffdf7';
const INK = '#16160f';
const SOFT = '#5a5646';
const MARKER = '#ffe45e';
const RED = '#b42318';

const DISPLAY = '"Bricolage Grotesque", system-ui, sans-serif';
const MONO = '"IBM Plex Mono", ui-monospace, monospace';

let fontsReady = null;
export function loadCardFonts() {
  if (!fontsReady) {
    fontsReady = document.fonts
      ? Promise.all([
          document.fonts.load(`800 120px ${DISPLAY}`),
          document.fonts.load(`700 40px ${DISPLAY}`),
          document.fonts.load(`700 32px ${MONO}`),
          document.fonts.load(`500 28px ${MONO}`),
        ]).catch(() => null)
      : Promise.resolve();
  }
  return fontsReady;
}

function fitFont(ctx, text, weight, family, maxSize, maxWidth) {
  let size = maxSize;
  ctx.font = `${weight} ${size}px ${family}`;
  while (size > 24 && ctx.measureText(text).width > maxWidth) {
    size -= 4;
    ctx.font = `${weight} ${size}px ${family}`;
  }
  return size;
}

function zigzagRect(ctx, x, y, w, h, tooth = 24, depth = 12) {
  ctx.beginPath();
  ctx.moveTo(x, y + depth);
  for (let i = 0; i < w; i += tooth) {
    ctx.lineTo(x + i + tooth / 2, y);
    ctx.lineTo(Math.min(x + i + tooth, x + w), y + depth);
  }
  ctx.lineTo(x + w, y + h - depth);
  for (let i = w; i > 0; i -= tooth) {
    ctx.lineTo(x + i - tooth / 2, y + h);
    ctx.lineTo(Math.max(x + i - tooth, x), y + h - depth);
  }
  ctx.closePath();
}

function dashed(ctx, x1, x2, y) {
  ctx.save();
  ctx.strokeStyle = '#b9ad90';
  ctx.lineWidth = 3;
  ctx.setLineDash([14, 10]);
  ctx.beginPath();
  ctx.moveTo(x1, y);
  ctx.lineTo(x2, y);
  ctx.stroke();
  ctx.restore();
}

function leaderLine(ctx, left, right, x1, x2, y) {
  ctx.font = `600 34px ${MONO}`;
  ctx.fillStyle = INK;
  ctx.textAlign = 'left';
  ctx.fillText(left, x1, y);
  ctx.textAlign = 'right';
  ctx.fillText(right, x2, y);
  const lw = ctx.measureText(left).width;
  const rw = ctx.measureText(right).width;
  ctx.save();
  ctx.fillStyle = '#b9ad90';
  for (let x = x1 + lw + 18; x < x2 - rw - 14; x += 16) {
    ctx.beginPath();
    ctx.arc(x, y - 9, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  ctx.textAlign = 'left';
}

function stamp(ctx, text, cx, cy, angle, color) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.font = `700 46px ${MONO}`;
  const tw = ctx.measureText(text).width + 36 + (text.length - 1) * 6;
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.9;
  ctx.lineWidth = 7;
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(-tw / 2, -40, tw, 80, 12);
  else ctx.rect(-tw / 2, -40, tw, 80);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if ('letterSpacing' in ctx) ctx.letterSpacing = '6px';
  ctx.fillText(text, 3, 3);
  ctx.restore();
}

/**
 * @param {HTMLCanvasElement} canvas
 * @param {{ totalCents: number, placesChecked: number, siteLabel: string }} data
 */
export function drawCard(canvas, { totalCents = 0, placesChecked = 0, siteLabel = '' }) {
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  ctx.textBaseline = 'alphabetic';
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';

  // Background: money green with a fine grid.
  ctx.fillStyle = GREEN_BG;
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= W; x += 54) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 0; y <= H; y += 54) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  // Header on the green.
  ctx.fillStyle = MARKER;
  ctx.font = `700 34px ${MONO}`;
  if ('letterSpacing' in ctx) ctx.letterSpacing = '6px';
  ctx.fillText('FOUND MONEY', 90, 110);
  ctx.textAlign = 'right';
  ctx.fillText('1 IN 7', W - 90, 110);
  ctx.textAlign = 'left';
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';

  // Receipt paper, slightly tilted.
  const rx = 110;
  const ry = 170;
  const rw = 860;
  const rh = 960;
  ctx.save();
  ctx.translate(W / 2, ry + rh / 2);
  ctx.rotate(-0.025);
  ctx.translate(-W / 2, -(ry + rh / 2));
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.35)';
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 18;
  ctx.fillStyle = PAPER;
  zigzagRect(ctx, rx, ry, rw, rh);
  ctx.fill();
  ctx.restore();

  const left = rx + 64;
  const right = rx + rw - 64;
  const inner = right - left;

  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.font = `700 40px ${MONO}`;
  if ('letterSpacing' in ctx) ctx.letterSpacing = '10px';
  ctx.fillText('FOUND MONEY', W / 2 + 5, ry + 96);
  ctx.font = `500 24px ${MONO}`;
  if ('letterSpacing' in ctx) ctx.letterSpacing = '4px';
  ctx.fillStyle = SOFT;
  ctx.fillText('A RECEIPT FOR YOUR OWN MONEY', W / 2 + 2, ry + 140);
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';
  ctx.textAlign = 'left';
  dashed(ctx, left, right, ry + 180);

  const found = totalCents > 0;
  const checked = Math.max(0, placesChecked | 0);
  let line1;
  let big;
  let line3;
  let stampText;
  let bigColor = GREEN;
  if (found) {
    line1 = 'I found';
    big = formatMoney(totalCents, { short: true });
    line3 = 'of my own money.';
    stampText = 'FOUND IT';
  } else if (checked > 0) {
    line1 = 'I checked';
    big = checked === 1 ? '1 place' : `${checked} places`;
    line3 = 'for money with my name on it.';
    stampText = 'YOUR TURN';
  } else {
    line1 = 'There might be';
    big = 'money';
    line3 = 'with your name on it.';
    stampText = '';
  }

  ctx.fillStyle = INK;
  const s1 = fitFont(ctx, line1, 750, DISPLAY, 92, inner);
  ctx.fillText(line1, left, ry + 180 + 40 + s1);

  const bigY = ry + 180 + 40 + s1 + 20;
  const sb = fitFont(ctx, big, 800, DISPLAY, 250, inner);
  ctx.fillStyle = bigColor;
  if ('letterSpacing' in ctx) ctx.letterSpacing = '-6px';
  ctx.fillText(big, left - 6, bigY + sb * 0.86);
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';

  ctx.fillStyle = INK;
  const l3y = bigY + sb * 0.86 + 30;
  const s3 = fitFont(ctx, line3, 750, DISPLAY, 80, inner);
  ctx.fillText(line3, left, l3y + s3);

  const ruleY = Math.max(l3y + s3 + 56, ry + 700);
  dashed(ctx, left, right, ruleY);
  const start = !found && checked === 0;
  leaderLine(ctx, start ? 'TIME IT TAKES' : 'PLACES CHECKED', start ? '20 MIN' : String(checked), left, right, ruleY + 70);
  leaderLine(ctx, 'FINDER FEES PAID', '$0.00', left, right, ruleY + 124);
  dashed(ctx, left, right, ruleY + 168);

  ctx.textAlign = 'center';
  ctx.fillStyle = SOFT;
  const s4 = fitFont(ctx, siteLabel, 500, MONO, 28, inner);
  ctx.font = `500 ${s4}px ${MONO}`;
  ctx.fillText(siteLabel, W / 2, ruleY + 220);
  ctx.textAlign = 'left';

  ctx.font = `750 ${s1}px ${DISPLAY}`;
  const line1W = ctx.measureText(line1).width;
  const stampX = Math.max(left + line1W + 190, right - 170);
  if (found || checked > 0) {
    stamp(ctx, stampText, Math.min(stampX, right - 150), ry + 180 + 40 + s1 * 0.55, -0.16, found ? RED : GREEN);
  }
  ctx.restore();

  // Footer line on the green.
  ctx.fillStyle = PAPER;
  ctx.textAlign = 'center';
  ctx.font = `750 46px ${DISPLAY}`;
  ctx.fillText('Every search is free. Check yours.', W / 2, H - 92);
  ctx.textAlign = 'left';
}
