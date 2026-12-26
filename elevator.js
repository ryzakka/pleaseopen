// The doors and shaft are cached separately. Only the world behind the glass
// moves vertically, and each window moves with its own sliding panel.
function makeElevator(metal) {
  const panelWidth = 250;
  const storey = 720;
  function surface(w, h) {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    return canvas.getContext("2d");
  }
  function grad(g, x, y, dx, dy, colors) {
    const fill = g.createLinearGradient(x, y, x + dx, y + dy);
    colors.forEach((color, i) =>
      fill.addColorStop(i / (colors.length - 1), color),
    );
    return fill;
  }
  function bolt(g, x, y) {
    g.fillStyle = "#090909";
    g.beginPath();
    g.arc(x, y, 3.6, 0, 2 * Math.PI);
    g.fill();
    g.fillStyle = grad(g, x, y - 3, 0, 6, ["#b4aa8d", "#4e4c42", "#161512"]);
    g.beginPath();
    g.arc(x, y, 2.8, 0, 2 * Math.PI);
    g.fill();
    g.fillStyle = "#100f0d";
    g.fillRect(x - 2, y, 4, 1);
  }
  function panel(side) {
    const g = surface(panelWidth, 540);
    g.drawImage(metal, 400 + side * 436, 0, 436, 941, 0, 0, panelWidth, 540);
    // Offset towards the seam to leave the corridor's vanishing point visible.
    g.translate(side ? 33 : 71, 80);
    const rim = (inset, radius, fill) => {
      g.fillStyle = fill;
      g.beginPath();
      g.roundRect(inset, inset, 146 - inset * 2, 258 - inset * 2, radius);
      g.fill();
    };
    g.shadowColor = "#000d";
    g.shadowBlur = 7;
    g.shadowOffsetY = 5;
    rim(-2, 12, "#0d0e0c");
    g.shadowColor = "transparent";
    rim(
      0,
      11,
      grad(g, 0, 0, 0, 258, ["#b5b19e", "#565344", "#37342e", "#938775"]),
    );
    rim(
      2,
      10,
      grad(g, 0, 0, 146, 12, [
        "#282723",
        "#686353",
        "#353430",
        "#545147",
        "#211f1c",
      ]),
    );
    g.globalCompositeOperation = "overlay";
    g.drawImage(metal, 490, 150, 275, 510, 0, 0, 146, 258);
    g.globalCompositeOperation = "source-over";
    rim(10, 7, "#100f0c");
    rim(13, 6, grad(g, 0, 0, 0, 258, ["#060504", "#26261f", "#968e79"]));
    for (const x of [6, 140]) for (const y of [7, 102, 188, 251]) bolt(g, x, y);
    g.beginPath();
    g.roundRect(15, 15, 116, 228, 4);
    g.clip();
    g.clearRect(0, 0, 146, 258);
    // Smoke glass, inner shadow, fine wire mesh and reflected cabin light.
    g.fillStyle = grad(g, 15, 0, 116, 0, [
      "#020603ba",
      "#04141914",
      "#0a191912",
      "#000a",
    ]);
    g.fillRect(0, 0, 146, 258);
    g.fillStyle = grad(g, 0, 15, 0, 228, [
      "#01030577",
      "#95baad18",
      "#1521250d",
      "#0007",
    ]);
    g.fillRect(0, 0, 146, 258);
    g.lineWidth = 0.75;
    g.strokeStyle = "#05080abc";
    g.beginPath();
    for (let i = -144; i < 405; i += 22) {
      g.moveTo(0, i);
      g.lineTo(146, i + 146);
      g.moveTo(0, i);
      g.lineTo(146, i - 146);
    }
    g.stroke();
    g.globalAlpha = 0.075;
    g.drawImage(metal, 430, 0, 380, 900, 0, 0, 146, 258);
    g.globalAlpha = 1;
    g.fillStyle = grad(g, 0, 171, 0, 10, [
      "#999584",
      "#303129",
      "#070806",
      "#191914",
    ]);
    g.fillRect(15, 171, 116, 10);
    return g.canvas;
  }
  function shaft() {
    const g = surface(500, storey);
    g.fillStyle = "#080b0b";
    g.fillRect(0, 0, 500, storey);
    g.globalAlpha = 0.46;
    g.drawImage(metal, 0, 330, 310, 600, 0, 0, 500, storey);
    g.globalAlpha = 1;
    for (const x of [60, 95, 186, 204, 293, 310, 384, 406]) {
      const w = x % 3 === 0 ? 7 : 13;
      g.fillStyle = grad(g, x, 0, w, 0, [
        "#050705",
        "#5c594b",
        "#202523",
        "#040505",
      ]);
      g.fillRect(x, 0, w, storey);
    }
    for (const y of [0, 330, 509, 671]) {
      g.fillStyle = grad(g, 0, y, 0, 43, [
        "#69614c",
        "#10100d",
        "#282922",
        "#0a0b0a",
        "#020301",
      ]);
      g.fillRect(0, y, 500, 43);
      for (let x = 64; x < 440; x += 26) bolt(g, x, y + 14);
    }
    g.fillStyle = "#070907";
    for (let y = 390; y < 499; y += 9) g.fillRect(98, y, 87, 6);
    const glow = g.createRadialGradient(353, 202, 4, 353, 202, 176);
    glow.addColorStop(0, "#ff682c");
    glow.addColorStop(0.24, "#b4230eab");
    glow.addColorStop(1, "#480b0000");
    g.fillStyle = glow;
    g.fillRect(0, 0, 500, storey);
    g.shadowColor = "#ff3914";
    g.shadowBlur = 18;
    g.fillStyle = "#ffd398";
    g.fillRect(345, 164, 16, 76);
    g.shadowColor = "transparent";
    g.fillStyle = "#281410";
    for (let y = 162; y <= 242; y += 16) g.fillRect(337, y, 32, 3);
    g.globalCompositeOperation = "overlay";
    g.drawImage(metal, 435, 0, 390, 940, 0, 0, 500, storey);
    return g.canvas;
  }
  const panels = [panel(0), panel(1)],
    wall = shaft();
  return {
    doors(g, gap) {
      if (gap >= panelWidth) return;
      g.save();
      // Cast shadows only at the leading edges, never across the windows.
      for (const side of [-1, 1]) {
        const edge = 480 + side * gap;
        g.fillStyle = grad(g, edge, 0, -side * 16, 0, ["#000a", "#0000"]);
        g.fillRect(edge, 0, -side * 16, 540);
      }
      g.drawImage(panels[0], 230 - gap, 0);
      g.drawImage(panels[1], 480 + gap, 0);
      g.restore();
    },
    descend(g, position, from, to, landing, reduced) {
      // Keep the floor markers but suppress scrolling for reduced motion.
      if (reduced) position = Math.round(position);
      // At most two levels intersect the viewport at once.
      for (
        let floor = Math.ceil(position);
        floor >= Math.floor(position);
        floor--
      ) {
        const y = Math.round((position - floor) * storey);
        if (y >= 540 || y <= -storey) continue;
        g.save();
        g.translate(0, y);
        g.drawImage(wall, 230, 0);
        if (floor === from || floor === to) {
          landing(floor);
        } else {
          g.font = "62px Anton, sans-serif";
          g.fillStyle = "#b6ab88";
          g.textAlign = "center";
          g.fillText(String(floor).padStart(2, "0"), 373, 230);
        }
        g.restore();
      }
    },
  };
}
