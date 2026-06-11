/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { LevelBackground } from "./types";
import { MAP_ROWS, MAP_COLS } from "./data";

export interface CampaignMonster {
  type: "mushy" | "shellie" | "beetly" | "sooky";
  x: number; // world x pixel coord
  y: number; // world y pixel coord
  speedScale: number; // multiplier on base speed to ramp up difficulty!
}

export interface CampaignLevelDef {
  levelNum: number;
  name: string;
  background: LevelBackground;
  description: string;
  difficultyText: "Easy" | "Medium" | "Hard" | "Expert" | "Master";
  badgeColor: string; // Tailwind color class for difficulty badge
  monsters: CampaignMonster[];
  grid: string[][];
}

// Generates beautiful custom campaign layouts procedurally for high complexity and nostalgic gameplay!
export function getCampaignLevelGrid(levelNum: number): string[][] {
  const grid: string[][] = [];
  for (let r = 0; r < MAP_ROWS; r++) {
    const row: string[] = [];
    for (let c = 0; c < MAP_COLS; c++) {
      row.push("empty");
    }
    grid.push(row);
  }

  // Common Bottom Ground helper
  const setGround = (startCol: number, endCol: number, coreTile: string, topTile: string) => {
    for (let c = startCol; c <= endCol; c++) {
      if (c >= 0 && c < MAP_COLS) {
        grid[MAP_ROWS - 1][c] = coreTile;
        grid[MAP_ROWS - 2][c] = topTile;
      }
    }
  };

  if (levelNum === 1) {
    // --- Level 1: Heights Tiered Cake Ascent (formerly Level 2/4) ---
    // Start and Goal platforms, air fills the entire center (Cols 10 to 39 has no floor!)
    setGround(0, 9, "dirt", "grass_top");
    setGround(40, 49, "dirt", "grass_top");

    // Left pre-cake stairs
    grid[MAP_ROWS - 3][7] = "stone";
    grid[MAP_ROWS - 4][8] = "stone";
    grid[MAP_ROWS - 5][9] = "stone";

    // --- THE COLOSSAL 3-TIER FLOATING BIRTHDAY CAKE! ---
    // TIER 1 (Base cake): Row 9, Cols 13 to 35
    for (let c = 13; c <= 35; c++) {
      grid[MAP_ROWS - 4][c] = "brick";
      if (c % 3 === 0) {
        grid[MAP_ROWS - 5][c] = "question_block"; // delicious strawberry fillings!
      }
    }

    // TIER 2 (Middle cake): Row 7, Cols 17 to 31
    for (let c = 17; c <= 31; c++) {
      grid[MAP_ROWS - 6][c] = "stone";
      if (c % 2 === 0) {
        grid[MAP_ROWS - 7][c] = "cloud"; // delicious whipped cream!
      }
    }

    // TIER 3 (Top cake tier): Row 5, Cols 22 to 26
    for (let c = 22; c <= 26; c++) {
      grid[MAP_ROWS - 8][c] = "cloud";
    }

    // GIANT CANDLES rising high from Tier 3 frosting!
    // Candle 1 at Col 23:
    grid[MAP_ROWS - 9][23] = "stone";
    grid[MAP_ROWS - 10][23] = "climb_vine";
    grid[MAP_ROWS - 11][23] = "coin"; // top flame!

    // Candle 2 at Col 25:
    grid[MAP_ROWS - 9][25] = "stone";
    grid[MAP_ROWS - 10][25] = "climb_vine";
    grid[MAP_ROWS - 11][25] = "coin"; // top flame!

    // Birthday balloon floating clouds to hop back to solid safety
    grid[MAP_ROWS - 6][36] = "cloud";
    grid[MAP_ROWS - 5][38] = "cloud";

    // Right descent flagpole
    grid[MAP_ROWS - 6][45] = "flagpole";
    grid[MAP_ROWS - 5][45] = "flagpole";
    grid[MAP_ROWS - 4][45] = "flagpole";
    grid[MAP_ROWS - 3][45] = "flagpole";

  } else if (levelNum === 2) {
    // --- Level 2: Party Banner Skies (formerly Level 3/5) ---
    // Extreme skies chasm with only floating decorative structures
    setGround(0, 6, "dirt", "dirt");
    setGround(44, 49, "dirt", "dirt");

    // --- FLOATING BALLOON STRUCTURES (3x3 cloud rings with glowing cores) ---
    // Balloon 1 (Col 10-12):
    grid[MAP_ROWS - 5][11] = "cloud";
    grid[MAP_ROWS - 6][10] = "cloud";
    grid[MAP_ROWS - 6][12] = "cloud";
    grid[MAP_ROWS - 7][11] = "cloud";
    grid[MAP_ROWS - 6][11] = "question_block"; // gift core!

    // Balloon 2 (Col 20-22):
    grid[MAP_ROWS - 7][21] = "cloud";
    grid[MAP_ROWS - 8][20] = "cloud";
    grid[MAP_ROWS - 8][22] = "cloud";
    grid[MAP_ROWS - 9][21] = "cloud";
    grid[MAP_ROWS - 8][21] = "coin"; // sparkling core!

    // Balloon 3 (Col 30-32):
    grid[MAP_ROWS - 5][31] = "cloud";
    grid[MAP_ROWS - 6][30] = "cloud";
    grid[MAP_ROWS - 6][32] = "cloud";
    grid[MAP_ROWS - 7][31] = "cloud";
    grid[MAP_ROWS - 6][31] = "question_block"; // gift core!

    // Balloon 4 (Col 38-40):
    grid[MAP_ROWS - 7][39] = "cloud";
    grid[MAP_ROWS - 8][38] = "cloud";
    grid[MAP_ROWS - 8][40] = "cloud";
    grid[MAP_ROWS - 9][39] = "cloud";
    grid[MAP_ROWS - 8][39] = "coin";

    // Connecting horizontal suspension streamers (wood bridges)
    for (let c = 14; c <= 17; c++) {
      grid[MAP_ROWS - 4][c] = "wood_bridge";
      grid[MAP_ROWS - 5][c] = "coin";
    }
    for (let c = 24; c <= 27; c++) {
      grid[MAP_ROWS - 5][c] = "wood_bridge";
      grid[MAP_ROWS - 6][c] = "coin";
    }
    for (let c = 34; c <= 36; c++) {
      grid[MAP_ROWS - 4][c] = "wood_bridge";
    }

    // Guarding Pipe at start of final zone
    grid[MAP_ROWS - 4][43] = "pipe_tl";
    grid[MAP_ROWS - 4][44] = "pipe_tr";
    grid[MAP_ROWS - 3][43] = "pipe_bl";
    grid[MAP_ROWS - 3][44] = "pipe_br";

    grid[MAP_ROWS - 6][47] = "flagpole";
    grid[MAP_ROWS - 5][47] = "flagpole";
    grid[MAP_ROWS - 4][47] = "flagpole";
    grid[MAP_ROWS - 3][47] = "flagpole";

  } else if (levelNum === 3) {
    // --- Level 3: The Neon Sparkler Lake (formerly Level 4/6) ---
    // Deep magma caverns. Small block segments.
    setGround(0, 7, "stone", "stone");
    setGround(12, 18, "stone", "stone");
    setGround(24, 31, "stone", "stone");
    setGround(37, 49, "stone", "stone");

    // Cave ceilings
    for (let c = 0; c < MAP_COLS; c++) {
      if (c % 3 === 1) grid[1][c] = "stone";
      if (c % 5 === 2) grid[0][c] = "stone";
    }

    // --- SPARKLER STRUCTURES (Candle fuses & Spark bursts of coins!) ---
    // Left Sparkler (Col 10):
    grid[MAP_ROWS - 3][10] = "stone";
    grid[MAP_ROWS - 4][10] = "climb_vine";
    grid[MAP_ROWS - 5][10] = "climb_vine";
    // Spark bursts:
    grid[MAP_ROWS - 6][9] = "coin";
    grid[MAP_ROWS - 6][11] = "coin";
    grid[MAP_ROWS - 7][10] = "coin";

    // Middle Tunnel barricade
    grid[MAP_ROWS - 5][15] = "brick";
    grid[MAP_ROWS - 5][16] = "question_block";
    grid[MAP_ROWS - 5][17] = "brick";

    // Center Sparkler (Col 21) hanging over the chasm:
    grid[MAP_ROWS - 5][21] = "stone";
    grid[MAP_ROWS - 6][21] = "climb_vine";
    // Spark bursts:
    grid[MAP_ROWS - 7][20] = "coin";
    grid[MAP_ROWS - 7][22] = "coin";
    grid[MAP_ROWS - 8][21] = "coin";

    // Hard corridor pipe squeezes
    grid[MAP_ROWS - 5][27] = "pipe_tl";
    grid[MAP_ROWS - 5][28] = "pipe_tr";
    grid[MAP_ROWS - 4][27] = "pipe_bl";
    grid[MAP_ROWS - 4][28] = "pipe_br";
    grid[MAP_ROWS - 3][27] = "pipe_bl";
    grid[MAP_ROWS - 3][28] = "pipe_br";

    // Sky clouds for escaping the tight bottomless zone
    grid[MAP_ROWS - 4][33] = "cloud";
    grid[MAP_ROWS - 5][34] = "cloud";
    grid[MAP_ROWS - 4][35] = "cloud";

    // Stone fort entrance elements
    grid[MAP_ROWS - 3][40] = "stone";
    grid[MAP_ROWS - 3][41] = "stone";
    grid[MAP_ROWS - 4][41] = "stone";

    grid[MAP_ROWS - 6][45] = "flagpole";
    grid[MAP_ROWS - 5][45] = "flagpole";
    grid[MAP_ROWS - 4][45] = "flagpole";
    grid[MAP_ROWS - 3][45] = "flagpole";

  } else if (levelNum === 4) {
    // --- Level 4: Golden Balloon Carnival (formerly Level 5/7) ---
    // Extreme high-tier vertical climbing with no bottom floor between Cols 6 to 43!
    setGround(0, 5, "dirt", "grass_top");
    setGround(44, 49, "dirt", "grass_top");

    // Starting springboard block
    grid[MAP_ROWS - 3][4] = "stone";

    // --- EXPANSIVE FLOATING CELEBRATORY STRUCTURES ---
    // 1st Giant Cake platform floating at Left-Center (Cols 8-14)
    for (let c = 8; c <= 14; c++) {
      grid[MAP_ROWS - 4][c] = "brick";
      if (c === 11) {
        grid[MAP_ROWS - 5][c] = "stone"; // Middle Candle Stick!
        grid[MAP_ROWS - 6][c] = "coin";  // Fire!
      }
    }

    // High vertical climb balloon cloud sequence (Cols 16 to 23)
    grid[MAP_ROWS - 6][16] = "cloud";
    grid[MAP_ROWS - 7][17] = "cloud";
    // Suspended cake streamer
    for (let c = 19; c <= 23; c++) {
      grid[MAP_ROWS - 8][c] = "wood_bridge";
      grid[MAP_ROWS - 9][c] = "coin";
    }

    // 2nd Giant Cake Platform at Right-Center (Cols 25-31)
    for (let c = 25; c <= 31; c++) {
      grid[MAP_ROWS - 5][c] = "brick";
      if (c % 2 === 0) {
        grid[MAP_ROWS - 6][c] = "climb_vine";
      }
    }
    // High sky coin line
    for (let c = 26; c <= 30; c++) {
      grid[MAP_ROWS - 10][c] = "coin";
    }

    // Multi-pipe gate obstacle at Col 34
    grid[MAP_ROWS - 5][34] = "pipe_tl";
    grid[MAP_ROWS - 5][35] = "pipe_tr";
    grid[MAP_ROWS - 4][34] = "pipe_bl";
    grid[MAP_ROWS - 4][35] = "pipe_br";
    grid[MAP_ROWS - 3][34] = "pipe_bl";
    grid[MAP_ROWS - 3][35] = "pipe_br";

    // Floating sunset steps
    grid[MAP_ROWS - 4][38] = "cloud";
    grid[MAP_ROWS - 5][40] = "cloud";
    grid[MAP_ROWS - 3][42] = "stone";

    grid[MAP_ROWS - 7][46] = "flagpole";
    grid[MAP_ROWS - 6][46] = "flagpole";
    grid[MAP_ROWS - 5][46] = "flagpole";
    grid[MAP_ROWS - 4][46] = "flagpole";
    grid[MAP_ROWS - 3][46] = "flagpole";

  } else if (levelNum === 5) {
    // --- Level 5: Bowser's Dread Party Fort (formerly Level 6/8) ---
    // Climax of the game! Starry universe setting. Highly technical platforming with severe gaps.
    setGround(0, 5, "stone", "stone");
    setGround(44, 49, "stone", "stone");

    // Giant introductory stone fortress drawbridge
    grid[MAP_ROWS - 3][4] = "stone";
    grid[MAP_ROWS - 4][4] = "stone";
    grid[MAP_ROWS - 5][4] = "brick";

    // --- BOWSER'S FIVE-CANDLE FIRE ALTAR ---
    // Massive vertical pillars of stone representing giant lit candles of doom!
    // Candle 1 at Col 9 (Height 3):
    grid[MAP_ROWS - 3][9] = "stone";
    grid[MAP_ROWS - 4][9] = "stone";
    grid[MAP_ROWS - 5][9] = "stone";
    grid[MAP_ROWS - 6][9] = "brick"; // candle wick
    grid[MAP_ROWS - 7][9] = "coin";  // roaring fire!

    // Candle 2 at Col 14 (Height 5):
    for (let r = MAP_ROWS - 7; r <= MAP_ROWS - 3; r++) {
      grid[r][14] = "stone";
    }
    grid[MAP_ROWS - 8][14] = "brick";
    grid[MAP_ROWS - 9][14] = "coin";

    // Connecting high wooden plank
    grid[MAP_ROWS - 6][11] = "wood_bridge";
    grid[MAP_ROWS - 6][12] = "wood_bridge";

    // Candle 3 at Col 20 (Height 4):
    for (let r = MAP_ROWS - 6; r <= MAP_ROWS - 3; r++) {
      grid[r][20] = "stone";
    }
    grid[MAP_ROWS - 7][20] = "brick";
    grid[MAP_ROWS - 8][20] = "coin";

    // Hanging streamer vines from high altitudes
    for (let r = 1; r <= 6; r++) {
      grid[r][23] = "climb_vine";
      grid[r][24] = "climb_vine";
    }
    grid[MAP_ROWS - 9][23] = "cloud";
    grid[MAP_ROWS - 9][24] = "cloud";

    // Candle 4 at Col 28 (Height 5):
    for (let r = MAP_ROWS - 7; r <= MAP_ROWS - 3; r++) {
      grid[r][28] = "stone";
    }
    grid[MAP_ROWS - 8][28] = "brick";
    grid[MAP_ROWS - 9][28] = "coin";

    // Floating double pipe tower over abyss at Col 32-33
    grid[MAP_ROWS - 6][32] = "pipe_tl";
    grid[MAP_ROWS - 6][33] = "pipe_tr";
    grid[MAP_ROWS - 5][32] = "pipe_bl";
    grid[MAP_ROWS - 5][33] = "pipe_br";
    grid[MAP_ROWS - 4][32] = "pipe_bl";
    grid[MAP_ROWS - 4][33] = "pipe_br";

    // Candle 5 at Col 37 (Height 3):
    grid[MAP_ROWS - 3][37] = "stone";
    grid[MAP_ROWS - 4][37] = "stone";
    grid[MAP_ROWS - 5][37] = "stone";
    grid[MAP_ROWS - 6][37] = "brick";
    grid[MAP_ROWS - 7][37] = "coin";

    // Giant high Castle Tower at the very finish (Cols 45-49)
    for (let r = MAP_ROWS - 10; r <= MAP_ROWS - 3; r++) {
      for (let c = 46; c <= 49; c++) {
        // Beautiful castle brick patterns mixed with stone block layers!
        if (r % 3 === 0 || c === 48) {
          grid[r][c] = "stone";
        } else {
          grid[r][c] = "brick";
        }
      }
    }
    // High decorative towers at top of fortress
    grid[MAP_ROWS - 11][46] = "stone";
    grid[MAP_ROWS - 11][49] = "stone";

    // Goal flagpole placed in front of the colossal tower
    grid[MAP_ROWS - 7][44] = "flagpole";
    grid[MAP_ROWS - 6][44] = "flagpole";
    grid[MAP_ROWS - 5][44] = "flagpole";
    grid[MAP_ROWS - 4][44] = "flagpole";
    grid[MAP_ROWS - 3][44] = "flagpole";
  }

  return grid;
}

// Complete 5 Campaign Levels definition with precise monster positions and themed storyline descriptors
export const CAMPAIGN_LEVELS: Omit<CampaignLevelDef, "grid">[] = [
  {
    levelNum: 1,
    name: "Heights Tiered Cake Ascent",
    background: "hills",
    description: "No floor under your feet! Perform spectacular vertical leaps to scale the colossal 3-Tier Birthday Cake, floating high in the sky with cream frosting and candle poles.",
    difficultyText: "Medium",
    badgeColor: "bg-yellow-600 text-slate-900 font-bold",
    monsters: [
      { type: "mushy", x: 160, y: 300, speedScale: 1.2 },
      { type: "sooky", x: 320, y: 120, speedScale: 1.1 },
      { type: "beetly", x: 680, y: 180, speedScale: 1.3 },
      { type: "sooky", x: 910, y: 100, speedScale: 1.2 },
      { type: "shellie", x: 1090, y: 300, speedScale: 1.2 }
    ]
  },
  {
    levelNum: 2,
    name: "Party Banner Skies",
    background: "circus",
    description: "Vibrant starry night banner arches. Cross the suspension bridge lines and hop on custom-shaped cloud balloons float-by to complete this cosmic quest!",
    difficultyText: "Hard",
    badgeColor: "bg-orange-600 text-orange-200",
    monsters: [
      { type: "beetly", x: 210, y: 300, speedScale: 1.5 },
      { type: "sooky", x: 440, y: 110, speedScale: 1.3 },
      { type: "shellie", x: 720, y: 220, speedScale: 1.4 },
      { type: "sooky", x: 970, y: 100, speedScale: 1.4 },
      { type: "beetly", x: 1170, y: 300, speedScale: 1.5 }
    ]
  },
  {
    levelNum: 3,
    name: "The Neon Sparkler Lake",
    background: "city",
    description: "Extreme, dense subterranean challenges. Precise jump timing is needed to leap through diagonal sparkler coin streams and narrow pipe corridor entries!",
    difficultyText: "Hard",
    badgeColor: "bg-orange-700 text-orange-100",
    monsters: [
      { type: "mushy", x: 190, y: 300, speedScale: 1.4 },
      { type: "beetly", x: 410, y: 300, speedScale: 1.6 },
      { type: "sooky", x: 580, y: 120, speedScale: 1.5 },
      { type: "shellie", x: 800, y: 300, speedScale: 1.5 },
      { type: "sooky", x: 1010, y: 100, speedScale: 1.4 },
      { type: "beetly", x: 1160, y: 300, speedScale: 1.6 }
    ]
  },
  {
    levelNum: 4,
    name: "Golden Balloon Carnival",
    background: "treehouse",
    description: "An expert layout designed for master waddlers. Scale colossal oak tree branches and treehouse vines. Watch out for double stalker ghosts!",
    difficultyText: "Expert",
    badgeColor: "bg-red-600 text-red-100",
    monsters: [
      { type: "mushy", x: 180, y: 300, speedScale: 1.8 },
      { type: "shellie", x: 380, y: 300, speedScale: 1.7 },
      { type: "sooky", x: 530, y: 140, speedScale: 1.8 },
      { type: "beetly", x: 740, y: 200, speedScale: 1.9 },
      { type: "sooky", x: 880, y: 100, speedScale: 1.8 },
      { type: "shellie", x: 1030, y: 300, speedScale: 1.8 },
      { type: "beetly", x: 1210, y: 200, speedScale: 1.9 }
    ]
  },
  {
    levelNum: 5,
    name: "Bowser's Dread Party Fort",
    background: "night",
    description: "The ultimate climax. Overcome giant looming lit stone candles of doom, climb heavy hanging streamers, and claim victory at the massive 3-story castle fort!",
    difficultyText: "Master",
    badgeColor: "bg-purple-700 text-purple-100 border border-purple-400 animate-pulse",
    monsters: [
      { type: "mushy", x: 140, y: 300, speedScale: 2.1 },
      { type: "beetly", x: 300, y: 300, speedScale: 2.2 },
      { type: "sooky", x: 450, y: 100, speedScale: 2.1 },
      { type: "shellie", x: 600, y: 220, speedScale: 2.1 },
      { type: "beetly", x: 720, y: 200, speedScale: 2.2 },
      { type: "sooky", x: 860, y: 120, speedScale: 2.1 },
      { type: "mushy", x: 980, y: 300, speedScale: 2.1 },
      { type: "sooky", x: 1120, y: 100, speedScale: 2.2 },
      { type: "beetly", x: 1230, y: 200, speedScale: 2.3 }
    ]
  }
];
