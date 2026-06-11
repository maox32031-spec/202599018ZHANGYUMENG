/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type PlaybackMode = "editing" | "playing";

export type LevelBackground = "hills" | "cave" | "sunset" | "night" | "circus" | "city" | "treehouse";

export interface PixelSprite {
  name: string;
  type: "mushy" | "shellie" | "beetly" | "sooky" | "custom_a" | "custom_b";
  frames: string[][]; // Array of 16x16 grids (Frame 0 and Frame 1 for walking/floating animation)
  palette: Record<string, string>; // Mapping of chars to Hex colors
  behavior: {
    speed: number;
    jumpOnStomp: boolean;
    lethalToTouch: boolean;
    bounceOffWalls: boolean;
    flyMode: boolean;
    scaredOfFacing: boolean; // Boo ghost behavior!
  };
  primaryColor: string;
}

export interface TileDefinition {
  id: string;
  name: string;
  isSolid: boolean;
  isCollectible: boolean;
  isBreakable: boolean;
  isClimbable: boolean;
  frames: string[][]; // 16x16 pixel-grid frames (e.g. animated Question blocks!)
  palette: Record<string, string>;
}

export interface SpriteInstance {
  id: string;
  type: string;
  x: number; // exact World X pixel coord
  y: number; // exact World Y pixel coord
  vx: number;
  vy: number;
  width: number;
  height: number;
  direction: -1 | 1;
  isSquished: boolean;
  squishTimeLeft: number;
  isShellState: boolean;
  shellKickedSpeed: number; // if isShellState and moving
  facingLeft: boolean;
  animFrame: number;
  animTimer: number;
  hp: number;
}

export interface PlayerState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  isGrounded: boolean;
  isClimbing: boolean;
  facingLeft: boolean;
  score: number;
  coins: number;
  lives: number;
  isStruggling: boolean; // simple dynamic hit animation
  invulnerableTime: number;
  animState: "idle" | "walk" | "jump" | "climb";
  animFrame: number;
}

export interface LevelSave {
  name: string;
  grid: string[][]; // tile IDs grid [rows][cols]
  background: LevelBackground;
  sprites: { type: string; gridX: number; gridY: number }[];
}
