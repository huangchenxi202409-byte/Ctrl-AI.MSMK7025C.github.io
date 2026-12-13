export const config = {
 lives: 5,
 points: 10,
 hitsPerLevel: 5,
 cooldown: 350,
 feedbackDuration: 650,
 minimumTargetDistance: .18,
 minimumZone: .065,
 minimumTravel: 600,
 zoneStep: .007,
 travelStep: 50,
 levels: [
  { width: .22, travel: 1800 },
  { width: .19, travel: 1450 },
  { width: .16, travel: 1200 },
  { width: .13, travel: 1000 },
  { width: .10, travel: 850 }
 ],
 titles: [
  [200, '傳奇芥末大師'], [150, '芥末大師'], [80, '壽司達人'],
  [40, '芥末進階生'], [0, '芥末練習生']
 ]
};

export function difficulty(level) {
 const preset = config.levels[level - 1];
 if (preset) return preset;
 const last = config.levels.at(-1);
 const extra = level - config.levels.length;
 return {
  width: Math.max(config.minimumZone, last.width - extra * config.zoneStep),
  travel: Math.max(config.minimumTravel, last.travel - extra * config.travelStep)
 };
}

function nextZone(width, previous, random) {
 const min = width / 2;
 const max = 1 - min;
 if (previous === null) return min + random() * (max - min);
 const left = Math.max(0, previous - config.minimumTargetDistance - min);
 const rightStart = Math.min(max, previous + config.minimumTargetDistance);
 const right = max - rightStart;
 const offset = random() * (left + right);
 return offset < left ? min + offset : rightStart + offset - left;
}

export function newRound(random = Math.random) {
 return {
  lives: config.lives, score: 0, hits: 0, combo: 0, level: 1,
  phase: 0, center: nextZone(difficulty(1).width, null, random), nextInput: 0
 };
}

export function advance(round, milliseconds) {
 round.phase = (round.phase + milliseconds / difficulty(round.level).travel) % 2;
}

export function position(round) {
 return 1 - Math.abs(round.phase - 1);
}

export function squeeze(round, now, random = Math.random) {
 if (!round.lives || now < round.nextInput) return null;
 const hit = Math.abs(position(round) - round.center) <= difficulty(round.level).width / 2;
 round.nextInput = now + config.cooldown;
 if (hit) {
  round.score += config.points;
  round.hits++;
  round.combo++;
  round.level = 1 + Math.floor(round.hits / config.hitsPerLevel);
 } else {
  round.lives--;
  round.combo = 0;
 }
 round.center = nextZone(difficulty(round.level).width, round.center, random);
 return hit;
}

export function titleFor(score) {
 return config.titles.find(([threshold]) => score >= threshold)[1];
}
