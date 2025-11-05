/**
 * Calculate the distance between two coordinates using the Haversine formula
 * Returns distance in kilometers
 */
export function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth's radius in kilometers
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;

  return distance;
}

function toRad(degrees: number): number {
  return degrees * (Math.PI / 180);
}

/**
 * Calculate score based on distance and time
 * - Base score: 1000 points
 * - Distance penalty: Lose points based on how far off the guess is
 * - Time bonus: Get bonus points for quick answers
 * - Perfect guess (< 1km): 1000 + time bonus
 */
export function calculateScore(
  distanceKm: number,
  timeSeconds: number,
  maxTimeSeconds: number = 60,
  usedHint: boolean = false
): number {
  let score = 0;

  // Distance-based scoring
  if (distanceKm < 1) {
    score = 1000; // Perfect!
  } else if (distanceKm < 10) {
    score = 900 - distanceKm * 10;
  } else if (distanceKm < 50) {
    score = 800 - distanceKm * 5;
  } else if (distanceKm < 100) {
    score = 600 - distanceKm * 3;
  } else if (distanceKm < 500) {
    score = 400 - distanceKm;
  } else if (distanceKm < 1000) {
    score = 200;
  } else if (distanceKm < 5000) {
    score = 100;
  } else {
    score = 50;
  }

  // Time bonus (up to 200 points)
  const timeRatio = 1 - timeSeconds / maxTimeSeconds;
  const timeBonus = Math.floor(timeRatio * 200);
  score += timeBonus;

  // Hint penalty
  if (usedHint) {
    score = Math.floor(score * 0.5); // 50% penalty for using hint
  }

  return Math.max(0, Math.floor(score));
}

/**
 * Get accuracy rating based on distance
 */
export function getAccuracyRating(distanceKm: number): string {
  if (distanceKm < 1) return "Perfect! 🎯";
  if (distanceKm < 10) return "Excellent! ⭐";
  if (distanceKm < 50) return "Great! 👍";
  if (distanceKm < 100) return "Good! ✓";
  if (distanceKm < 500) return "Not Bad 👌";
  if (distanceKm < 1000) return "Could be better 🤔";
  return "Way off! 😅";
}
