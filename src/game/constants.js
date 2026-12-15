/**
 * Pocket Football League - Constants & Configuration
 */

export const PITCH = {
  // World coordinates (centered at 0, 0)
  WIDTH: 1300,      // X: -650 to +650 (Pitch length)
  HEIGHT: 780,      // Y: -390 to +390 (Pitch width)
  MARGIN_X: 130,    // Runoff area outside touchlines
  MARGIN_Y: 100,
  
  // Goal dimensions
  GOAL_WIDTH: 190,  // Opening along Y: -95 to +95
  GOAL_DEPTH: 60,   // Depth behind goal line
  GOAL_HEIGHT: 70,  // Height along Z (crossbar)
  POST_RADIUS: 4,
  
  // Markings
  LINE_WIDTH: 3,
  CENTER_CIRCLE_RADIUS: 110,
  CENTER_SPOT_RADIUS: 4,
  PENALTY_AREA_WIDTH: 360,
  PENALTY_AREA_DEPTH: 170,
  GOAL_AREA_WIDTH: 220,
  GOAL_AREA_DEPTH: 70,
  PENALTY_SPOT_DIST: 120,
  CORNER_ARC_RADIUS: 24,
  STRIPE_COUNT: 12, // Mown grass stripes
};

export const PHYSICS = {
  TILT_Y: 0.72,       // 2.5D Isometric vertical compression factor
  GRAVITY: 780,       // Z-axis gravity (units / s^2)
  BALL_FRICTION_GROUND: 0.984, // Rolling friction per frame (at 60fps)
  BALL_DRAG_AIR: 0.993,
  BALL_RESTITUTION_GROUND: 0.58, // Bounciness
  BALL_RESTITUTION_POST: 0.75,
  BALL_RADIUS: 9,
  BALL_MAX_Z: 82,     // Hard ceiling: ball never flies to the moon (crossbar is 70)
  
  PLAYER_RADIUS: 16,
  PLAYER_HEIGHT: 38,
  PLAYER_MAX_SPEED: 290,
  PLAYER_ACCEL: 2000,
  PLAYER_FRICTION: 14,
  PLAYER_SPRINT_MULT: 1.25,
  
  // Shooting, Passing & Tackling
  SHOT_POWER: 540,
  SHOT_HEIGHT: 155,   // Driven shot arc (~15 units peak Z, well under 70 crossbar)
  PASS_POWER: 410,    // Crisp ground pass
  PASS_HEIGHT: 0,     // Strictly ground roll
  DRIBBLE_DIST: 24,   // Distance from player center to ball while dribbling
  DRIBBLE_LERP: 0.32, // Sticky control response
  TACKLE_RANGE: 44,   // Distance to dispossess opponent
  TACKLE_COOLDOWN: 0.35,
};

/**
 * 8 Selectable Original Clubs with Distinct Colors, High-Contrast UI Accents, Rosters and Kits
 */
export const TEAMS = {
  waves: {
    id: 'waves',
    name: 'Harbor FC',
    shortName: 'HRB',
    badge: '⛵',
    rating: 93,
    shirtColor: '#6CABDD',
    accentColor: '#38BDF8',
    shirtTrim: '#FFFFFF',
    shortsColor: '#FFFFFF',
    socksColor: '#6CABDD',
    numberColor: '#1C2C5B',
    gkColor: '#FDE047',
    gkShorts: '#0F172A',
    roster: {
      gk: { name: 'L. Corvus', number: 31 },
      df: { name: 'M. Vermeer', number: 4 },
      fw: { name: 'T. Halvard', number: 9 }
    }
  },
  strikers: {
    id: 'strikers',
    name: 'Ironclad FC',
    shortName: 'IRN',
    badge: '🔱',
    rating: 91,
    shirtColor: '#DA291C',
    accentColor: '#FBBF24',
    shirtTrim: '#111827',
    shortsColor: '#FFFFFF',
    socksColor: '#111827',
    numberColor: '#FFFFFF',
    gkColor: '#10B981',
    gkShorts: '#111827',
    roster: {
      gk: { name: 'D. Vega', number: 1 },
      df: { name: 'B. Sterling', number: 5 },
      fw: { name: 'R. Tavares', number: 7 }
    }
  },
  blancos: {
    id: 'blancos',
    name: 'Royal Crest',
    shortName: 'ROY',
    badge: '👑',
    rating: 94,
    shirtColor: '#F8FAFC',
    accentColor: '#FACC15',
    shirtTrim: '#F59E0B',
    shortsColor: '#FFFFFF',
    socksColor: '#F8FAFC',
    numberColor: '#1E293B',
    gkColor: '#0284C7',
    gkShorts: '#0F172A',
    roster: {
      gk: { name: 'T. Laurent', number: 1 },
      df: { name: 'C. Navarro', number: 4 },
      fw: { name: 'K. Moreau', number: 7 }
    }
  },
  blau: {
    id: 'blau',
    name: 'Solara CF',
    shortName: 'SOL',
    badge: '🟣',
    rating: 93,
    shirtColor: '#800020',
    accentColor: '#FBBF24',
    shirtTrim: '#1D4ED8',
    shortsColor: '#1D4ED8',
    socksColor: '#800020',
    numberColor: '#FACC15',
    gkColor: '#10B981',
    gkShorts: '#064E3B',
    roster: {
      gk: { name: 'J. Lindholm', number: 1 },
      df: { name: 'G. Ferran', number: 5 },
      fw: { name: 'E. Solis', number: 10 }
    }
  },
  devils: {
    id: 'devils',
    name: 'Crimson Forge',
    shortName: 'CRM',
    badge: '😈',
    rating: 89,
    shirtColor: '#DC2626',
    accentColor: '#EF4444',
    shirtTrim: '#18181B',
    shortsColor: '#18181B',
    socksColor: '#DC2626',
    numberColor: '#FFFFFF',
    gkColor: '#EAB308',
    gkShorts: '#18181B',
    roster: {
      gk: { name: 'F. Bellini', number: 1 },
      df: { name: 'A. Conti', number: 6 },
      fw: { name: 'L. Valente', number: 22 }
    }
  },
  titans: {
    id: 'titans',
    name: 'Bavaria Apex',
    shortName: 'APX',
    badge: '🛡️',
    rating: 93,
    shirtColor: '#B91C1C',
    accentColor: '#F87171',
    shirtTrim: '#FFFFFF',
    shortsColor: '#1E3A8A',
    socksColor: '#B91C1C',
    numberColor: '#FFFFFF',
    gkColor: '#6366F1',
    gkShorts: '#1E1B4B',
    roster: {
      gk: { name: 'H. Richter', number: 1 },
      df: { name: 'P. Brandt', number: 21 },
      fw: { name: 'F. Weber', number: 25 }
    }
  },
  gunners: {
    id: 'gunners',
    name: 'Northbridge FC',
    shortName: 'NBR',
    badge: '🎯',
    rating: 88,
    shirtColor: '#EF4444',
    accentColor: '#F87171',
    shirtTrim: '#FFFFFF',
    shortsColor: '#FFFFFF',
    socksColor: '#EF4444',
    numberColor: '#FFFFFF',
    gkColor: '#14B8A6',
    gkShorts: '#134E4A',
    roster: {
      gk: { name: 'O. Bennett', number: 1 },
      df: { name: 'T. Holloway', number: 6 },
      fw: { name: 'D. Beaumont', number: 14 }
    }
  },
  stars: {
    id: 'stars',
    name: 'Etoile Metro',
    shortName: 'ETR',
    badge: '⭐',
    rating: 90,
    shirtColor: '#1E293B',
    accentColor: '#FB7185',
    shirtTrim: '#F43F5E',
    shortsColor: '#1E293B',
    socksColor: '#1E293B',
    numberColor: '#FB7185',
    gkColor: '#F59E0B',
    gkShorts: '#0F172A',
    roster: {
      gk: { name: 'M. Rossi', number: 99 },
      df: { name: 'L. Ribeiro', number: 5 },
      fw: { name: 'R. Duarte', number: 11 }
    }
  }
};

// Array of all 8 teams for easy iteration in UI
export const TEAMS_LIST = Object.values(TEAMS);

// Match Duration Presets in seconds
export const MATCH_DURATIONS = [
  { label: '1 Min', value: 60, desc: 'Blitz' },
  { label: '2 Min', value: 120, desc: 'Arcade' },
  { label: '3 Min', value: 180, desc: 'Standard' },
  { label: '5 Min', value: 300, desc: 'Pro' }
];

// AI Difficulty Profiles (applied to opponent team)
export const DIFFICULTIES = {
  easy: {
    id: 'easy',
    label: 'Easy',
    aiSpeedMult: 0.80,
    aiAccelMult: 0.74,
    aiPassDelay: 0.62,
    aiShootRange: 215,
    aiShotSpeedMult: 0.85,
    aiTackleRangeMult: 0.88,
    aiTackleReaction: 0.28,
    aiTackleCooldownMin: 2.4,
    aiTackleCooldownMax: 3.4,
    aiPressRange: 230,
    aiGkTrackMult: 0.38,
    aiGkBoxThreatRange: 95,
    aiGkDiveSpeed: 130,
    aiGkDiveDelay: 0.17,
    aiGkDiveCooldown: 1.75,
    aiPredictShots: false,
    aiPredictAccuracy: 0.28,
  },
  normal: {
    id: 'normal',
    label: 'Normal',
    aiSpeedMult: 1.0,
    aiAccelMult: 1.0,
    aiPassDelay: 0.34,
    aiShootRange: 270,
    aiShotSpeedMult: 1.0,
    aiTackleRangeMult: 1.0,
    aiTackleReaction: 0.16,
    aiTackleCooldownMin: 1.7,
    aiTackleCooldownMax: 2.5,
    aiPressRange: 320,
    aiGkTrackMult: 0.58,
    aiGkBoxThreatRange: 130,
    aiGkDiveSpeed: 200,
    aiGkDiveDelay: 0.11,
    aiGkDiveCooldown: 1.35,
    aiPredictShots: true,
    aiPredictAccuracy: 0.62,
  },
  hard: {
    id: 'hard',
    label: 'Hard',
    aiSpeedMult: 1.08,
    aiAccelMult: 1.15,
    aiPassDelay: 0.22,
    aiShootRange: 335,
    aiShotSpeedMult: 1.12,
    aiTackleRangeMult: 1.04,
    aiTackleReaction: 0.10,
    aiTackleCooldownMin: 1.15,
    aiTackleCooldownMax: 1.75,
    aiPressRange: 420,
    aiGkTrackMult: 0.74,
    aiGkBoxThreatRange: 155,
    aiGkDiveSpeed: 248,
    aiGkDiveDelay: 0.07,
    aiGkDiveCooldown: 1.10,
    aiPredictShots: true,
    aiPredictAccuracy: 0.80,
  },
};

// Fallback legacy team references for backward compatibility
TEAMS.BLUE = TEAMS.waves;
TEAMS.RED = TEAMS.strikers;
