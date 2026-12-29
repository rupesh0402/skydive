// The hangar and the battlefield share one drawing at different scales.
function drawJet(c, plane, x, y, angle, scale) {
  c.save();
  c.translate(x, y);
  c.rotate(angle);
  c.scale(scale, scale);
  function panel(points, fill, stroke = "#102538") {
    c.beginPath();
    c.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
    c.closePath();
    c.fillStyle = fill;
    c.fill();
    c.strokeStyle = stroke;
    c.lineWidth = 0.75;
    c.stroke();
  }
  const paint = c.createLinearGradient(0, -7, 0, 7);
  paint.addColorStop(0, "#f7ffff");
  paint.addColorStop(0.38, plane.color);
  paint.addColorStop(1, "#213247");
  panel([-27, -3, -39, 0, -27, 3], "#62dafa", "#afffff");
  panel(plane.outline, paint);
  panel([-27, -3, -17, -2, -17, 3, -27, 3], "#324558");
  panel([-26, -2, -24, -2, -24, 2, -26, 2], "#a9ffff");
  panel([-4, -4, 2, -9, 10, -8, 18, -3, 9, -2], "#102938");
  panel([1, -5, 4, -8, 9, -7, 14, -4], "#8deafa");
  panel([-13, 0, 24, 0, 18, 2, -13, 3], "#253c52");
  panel(plane.wing, plane.color);
  const [ax, ay, bx, by, cx, cy] = plane.wing;
  panel([bx, by, cx, cy, (ax + cx * 3) / 4, (ay + cy * 3) / 4], "#ebffff");
  panel([-17, -2, -12, -2, -9, 0, -17, 0], "#f4f8fb");
  panel([-22, -2, -20, -2, -20, 2, -22, 2], "#627789");
  panel([2, -6, 5, -8, 8, -7, 5, -6], "#ecfeff");
  c.fillStyle = "#ff6146";
  c.fillRect(bx, by - 1, 2, 2);
  if (plane.laser) {
    panel([8, 0, 26, -3, 36, 0, 26, 3], "#471892", "#81fff4");
    c.fillStyle = "#e3ffff";
    c.fillRect(18, -0.8, 18, 1.6);
  }
  c.restore();
}
