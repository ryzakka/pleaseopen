// Only the wet contact patches touch the floor. A narrow outer edge joins
// the heel and ball. The five toes point toward the elevator.
function wetPrint(g) {
  g.beginPath();
  g.moveTo(-6, -27);
  g.bezierCurveTo(-12, -19, -2, -12, -7, -3);
  g.bezierCurveTo(-12, 2, -16, 11, -10, 16);
  g.bezierCurveTo(-3, 20, 12, 15, 12, 7);
  g.bezierCurveTo(12, -2, 8, -9, 8, -21);
  g.bezierCurveTo(8, -30, -1, -33, -6, -27);
  for (const [x, y, r] of [
    [-10, 25, 4.2], [-2, 24, 3], [4, 22, 2.6], [9, 19, 2.2], [13, 15, 1.8],
  ]) {
    g.moveTo(x + r, y);
    g.ellipse(x, y, r, r * 1.2, 0, 0, Math.PI * 2);
  }
  // Dark rim and reflected light keep the marks legible on both marble
  // and unlit tiles, even after the final 15-bit colour conversion.
  g.strokeStyle = "#040b10b0";
  g.lineWidth = 2.6;
  g.stroke();
  const sheen = g.createLinearGradient(0, -30, 0, 30);
  sheen.addColorStop(0, "#ebffff");
  sheen.addColorStop(0.26, "#729ba4");
  sheen.addColorStop(0.56, "#c3e2e2");
  sheen.addColorStop(0.73, "#7eaaac");
  sheen.addColorStop(1, "#f2fffc");
  g.fillStyle = sheen;
  g.fill();
  g.fillRect(13, -4, 1.8, 2.3);
  g.fillRect(16, 6, 2.2, 2.8);
  g.fillRect(-9, -28, 1.7, 1.6);
}

function drawFootprints(g, trail, time) {
  for (const step of trail) {
    const age = time - step.at;
    if (age < 0) break;
    if (age > 1.85) continue;
    const size = step.size;
    const fresh = smooth(age / 0.09) * (1 - smooth((age - 0.66) / 1.19));
    g.save();
    g.translate(480 + step.side * size * 24, step.y);
    g.scale(step.side * size, size * (0.42 + size * 0.27));
    g.rotate(-0.14);
    g.globalAlpha = fresh * (0.29 + size * 0.23);
    wetPrint(g);
    g.restore();
  }
}
