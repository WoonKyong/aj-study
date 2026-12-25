import confetti from 'canvas-confetti';

const PASTEL_COLORS = ['#F4729E', '#7C6CF6', '#29B68E', '#FBBF24', '#FF9EC7', '#A5B4FC'];

export function fireSmallCelebration(): void {
  try {
    confetti({
      particleCount: 32,
      spread: 60,
      origin: { y: 0.72 },
      colors: PASTEL_COLORS,
      ticks: 120,
      scalar: 0.9,
    });
  } catch {
    // Ignore in environments without canvas support
  }
}

export function fireBigCelebration(): void {
  try {
    confetti({
      particleCount: 75,
      spread: 85,
      origin: { y: 0.6 },
      colors: PASTEL_COLORS,
      ticks: 180,
    });
    window.setTimeout(() => {
      confetti({
        particleCount: 50,
        angle: 60,
        spread: 60,
        origin: { x: 0.15, y: 0.65 },
        colors: PASTEL_COLORS,
      });
      confetti({
        particleCount: 50,
        angle: 120,
        spread: 60,
        origin: { x: 0.85, y: 0.65 },
        colors: PASTEL_COLORS,
      });
    }, 220);
  } catch {
    // Ignore in environments without canvas support
  }
}
