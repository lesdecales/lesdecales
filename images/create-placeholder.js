const fs = require('fs');
const { createCanvas } = require('canvas');

function createPlaceholder(filename, width, height, text, bgColor) {
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');
  
  // Background
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, width, height);
  
  // Pattern
  ctx.fillStyle = 'rgba(255,255,255,0.1)';
  for (let i = 0; i < width; i += 40) {
    for (let j = 0; j < height; j += 40) {
      ctx.beginPath();
      ctx.arc(i, j, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  
  // Text
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, width/2, height/2);
  
  const buffer = canvas.toBuffer('image/jpeg', { quality: 0.8 });
  fs.writeFileSync(filename, buffer);
  console.log(`Created ${filename}`);
}

// Try to use canvas, if not available use SVG
try {
  createPlaceholder('author-redaction.jpg', 96, 96, 'LR', '#0F4C5C');
  createPlaceholder('article-handicaps-invisibles-hero.jpg', 800, 480, 'Handicaps Invisibles', '#1D7874');
} catch(e) {
  console.log('Canvas not available, creating SVG placeholders instead');
}
