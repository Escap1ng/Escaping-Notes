export function sampleDots(pixels, width, height, step) {
  const dots = []
  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      let alpha = 0, count = 0
      for (let dy = 0; dy < step && y + dy < height; dy++) {
        for (let dx = 0; dx < step && x + dx < width; dx++) {
          alpha += pixels[((y + dy) * width + x + dx) * 4 + 3]
          count++
        }
      }
      const coverage = alpha / (count * 255)
      if (coverage >= 0.16) dots.push({ x: x + step / 2, y: y + step / 2, coverage })
    }
  }
  return dots
}
