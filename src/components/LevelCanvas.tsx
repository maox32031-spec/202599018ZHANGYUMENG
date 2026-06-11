/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from "react";
import { TileDefinition, PixelSprite, PlaybackMode, LevelBackground, SpriteInstance, PlayerState } from "../types";
import { MAP_ROWS, MAP_COLS, TILE_SIZE, DEFAULT_MONSTERS, RETRO_PALETTE, PLAYER_SPRITE, SHELL_SPRITE } from "../data";
import { synths } from "../utils/audio";
import { Play, Pause, RotateCcw, Volume2, VolumeX, Eye, Info, Sparkles, Monitor, Map } from "lucide-react";
import { CAMPAIGN_LEVELS } from "../campaign";

const HILLS_BACKGROUND_URL = "/src/assets/images/hills_castle_bg_1780403462828.png";
const CIRCUS_BACKGROUND_URL = "/src/assets/images/circus_amusement_bg_1780403751651.png";
const CITY_BACKGROUND_URL = "/src/assets/images/city_skyline_bg_1780403956645.png";
const TREEHOUSE_BACKGROUND_URL = "/src/assets/images/treehouse_bg_1780404142400.png";

const NESTED_RETRO_PALETTE: Record<string, string> = {
  ".": "transparent",
  "k": "#141013", // Black outline
  "w": "#FFFFFF", // Highlight white
  "g": "#48BC00", // Retro green
  "y": "#FCBC00", // Gold coin yellow
  "Y": "#AC7C00", // Gold shade
  "r": "#F83800", // Vibrant red
  "R": "#980000", // Red shade
  "G": "#106000", // Green shade
};

const CELEB_HEART_PIXELS = [
  "......kk..kk....",
  "....kkrrkkrrkk..",
  "...krrrrrrrrrrkk",
  "..krrrrrrrrrrrGk",
  "..krrrrrrrrrrrGk",
  "..krrrrrrrrrrrGk",
  "...krrrrrrrrrGk.",
  "....krrrrrrrGk..",
  ".....krrrrrGk...",
  "......krrrGk....",
  ".......krGk.....",
  "........kG......",
  "................",
  "................",
  "................",
  "................"
];

const CELEB_COIN_PIXELS = [
  "......kkkk......",
  "....kkyyyykk....",
  "...kyywwyyyyy...",
  "..kyywyyyyyyy...",
  "..kyywyykkkyy...",
  ".kyywyykkkyyyy..",
  ".kyywyykkkyyyy..",
  ".kyywyykkkyyyy..",
  ".kyywyykkkyyyy..",
  ".kyywyykkkyyyy..",
  "..kyywyykkkyy...",
  "..kyywyyyyyyy...",
  "...kyywwyyyyy...",
  "....kkyyyykk....",
  "......kkkk......",
  "................"
];

const CELEB_STAR_PIXELS = [
  "......kkkk......",
  ".....kyyyykk....",
  ".....kyywwykk...",
  "....kkyywwykk...",
  "....kyyywwyykk..",
  "kkkkyyyyyyyykkkk",
  "kyyyyyyyyyyyyyyk",
  ".kyyyyyyyyyyyyk.",
  "..kyyyyyyyyyyk..",
  "...kyyyyyyyyk...",
  "..kkyyyyyyyykk..",
  "..kyykkkkyykk...",
  " kykk....kkykk..",
  "kkk......kkkk...",
  "................",
  "................"
];

function PixelArt({
  pixels,
  palette = NESTED_RETRO_PALETTE,
  size = 32,
  className = ""
}: {
  pixels: string[];
  palette?: Record<string, string>;
  size?: number;
  className?: string;
}) {
  if (!pixels || pixels.length === 0) return null;
  const rows = pixels.length;
  const cols = pixels[0].length;
  
  return (
    <div
      className={`grid select-none ${className}`}
      style={{
        gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
        width: `${size}px`,
        height: `${size}px`,
        imageRendering: "pixelated"
      }}
    >
      {pixels.map((row, rI) =>
        row.split("").map((c, cI) => {
          const color = c === "." ? "transparent" : palette[c] || "#FFFFFF";
          return (
            <div
              key={`${rI}-${cI}`}
              style={{ backgroundColor: color }}
              className="aspect-square"
            />
          );
        })
      )}
    </div>
  );
}

const CELEBRATORY_ELEMENTS = [
  { type: "coin", top: "12%", left: "12%", bottom: "auto", right: "auto", delay: "0s" },
  { type: "coin", top: "18%", right: "14%", bottom: "auto", left: "auto", delay: "0.3s" },
  { type: "coin", bottom: "16%", left: "20%", top: "auto", right: "auto", delay: "0.6s" },
  { type: "coin", bottom: "14%", right: "18%", top: "auto", left: "auto", delay: "0.15s" },
  { type: "star", top: "25%", left: "30%", bottom: "auto", right: "auto", delay: "0.45s" },
  { type: "star", top: "10%", right: "32%", bottom: "auto", left: "auto", delay: "0.2s" },
  { type: "star", bottom: "28%", right: "26%", top: "auto", left: "auto", delay: "0.75s" },
  { type: "heart", top: "45%", left: "10%", bottom: "auto", right: "auto", delay: "0.9s" },
  { type: "heart", top: "50%", right: "10%", bottom: "auto", left: "auto", delay: "0.55s" },
];

interface LevelCanvasProps {
  playbackMode: PlaybackMode;
  background: LevelBackground;
  grid: string[][];
  onChangeGrid: (r: number, c: number, tileId: string) => void;
  onClearGrid: () => void;
  activePaintId: string;
  tileDefs: TileDefinition[];
  monsterDefs: PixelSprite[];
  soundMuted: boolean;
  onToggleSound: () => void;

  // Selected asset refs for Sprite Editor sync
  onSelectTile: (tile: TileDefinition | null) => void;
  onSelectMonster: (monster: PixelSprite | null) => void;

  // Campaign mode properties
  campaignMode: boolean;
  activeCampaignLevel: number;
  unlockedLevel: number;
  onUnlockNextLevel: () => void;
  onSelectCampaignLevel: (levelNum: number) => void;

  // Customize configuration overrides
  playerThemeColor?: "green" | "red" | "blue" | "yellow";
  initialLivesSetting?: number;
  onTogglePlayback?: () => void;
  onReturnToMap?: () => void;
  playerName?: string;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  alpha: number;
  size: number;
  life: number;
}

export default function LevelCanvas({
  playbackMode,
  background,
  grid,
  onChangeGrid,
  onClearGrid,
  activePaintId,
  tileDefs,
  monsterDefs,
  soundMuted,
  onToggleSound,
  onSelectTile,
  onSelectMonster,
  campaignMode,
  activeCampaignLevel,
  unlockedLevel,
  onUnlockNextLevel,
  onSelectCampaignLevel,
  playerThemeColor = "green",
  initialLivesSetting = 5,
  onTogglePlayback,
  onReturnToMap,
  playerName = "Retro Ranger"
}: LevelCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  const [hillsBgImg, setHillsBgImg] = useState<HTMLImageElement | null>(null);
  const [circusBgImg, setCircusBgImg] = useState<HTMLImageElement | null>(null);
  const [cityBgImg, setCityBgImg] = useState<HTMLImageElement | null>(null);
  const [treehouseBgImg, setTreehouseBgImg] = useState<HTMLImageElement | null>(null);

  useEffect(() => {
    const img = new Image();
    img.src = HILLS_BACKGROUND_URL;
    img.onload = () => {
      setHillsBgImg(img);
    };

    const cImg = new Image();
    cImg.src = CIRCUS_BACKGROUND_URL;
    cImg.onload = () => {
      setCircusBgImg(cImg);
    };

    const cyImg = new Image();
    cyImg.src = CITY_BACKGROUND_URL;
    cyImg.onload = () => {
      setCityBgImg(cyImg);
    };

    const tImg = new Image();
    tImg.src = TREEHOUSE_BACKGROUND_URL;
    tImg.onload = () => {
      setTreehouseBgImg(tImg);
    };
  }, []);

  // Sound Sync
  synths.isMuted = soundMuted;

  // Sync initial lives choice dynamically when config values update
  useEffect(() => {
    setPlayer((p) => ({ ...p, lives: initialLivesSetting || 5 }));
  }, [initialLivesSetting]);

  // Simulation Game State
  const [player, setPlayer] = useState<PlayerState>({
    x: 64,
    y: 100,
    vx: 0,
    vy: 0,
    width: 28,
    height: 36,
    isGrounded: false,
    isClimbing: false,
    facingLeft: false,
    score: 0,
    coins: 0,
    lives: initialLivesSetting || 5,
    isStruggling: false,
    invulnerableTime: 0,
    animState: "idle",
    animFrame: 0
  });

  const [monsters, setMonsters] = useState<SpriteInstance[]>([]);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [gameWon, setGameWon] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [gameActive, setGameActive] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const [elapsedTime, setElapsedTime] = useState(0);

  const gameWonRef = useRef(gameWon);
  useEffect(() => {
    gameWonRef.current = gameWon;
  }, [gameWon]);

  const liveGridRef = useRef<string[][]>(grid.map((row) => [...row]));
  useEffect(() => {
    liveGridRef.current = grid.map((row) => [...row]);
  }, [grid]);

  const handleProceedRef = useRef<() => void>(undefined);
  useEffect(() => {
    handleProceedRef.current = () => {
      if (campaignMode) {
        if (activeCampaignLevel < CAMPAIGN_LEVELS.length) {
          onUnlockNextLevel();
        } else {
          spawnStarterMonsters();
          setGameWon(false);
        }
      } else {
        spawnStarterMonsters();
        setGameWon(false);
      }
    };
  }, [campaignMode, activeCampaignLevel, onUnlockNextLevel]);

  // Record elapsed time for stage completion
  useEffect(() => {
    if (!gameActive || gameWon || gameOver || isPaused) return;
    const interval = setInterval(() => {
      setElapsedTime((t) => t + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [gameActive, gameWon, gameOver, isPaused]);

  // Painting Mouse drag state
  const [isPainting, setIsPainting] = useState(false);

  // Computer-friendly game screen scale scaling state scaling dynamically to fill viewport height
  const [zoom, setZoom] = useState<number>(() => {
    if (playbackMode === "playing" && typeof window !== "undefined") {
      return window.innerHeight / (MAP_ROWS * TILE_SIZE);
    }
    const saved = localStorage.getItem("sub_retro_viewport_zoom");
    return saved ? parseFloat(saved) : 1.1875;
  });

  useEffect(() => {
    if (playbackMode !== "playing") return;
    const handleResize = () => {
      setZoom(window.innerHeight / (MAP_ROWS * TILE_SIZE));
    };
    window.addEventListener("resize", handleResize);
    handleResize();
    return () => window.removeEventListener("resize", handleResize);
  }, [playbackMode]);

  // Key tracking
  const keysRef = useRef<Record<string, boolean>>({});
  const [virtualKeyState, setVirtualKeyState] = useState<Record<string, boolean>>({});

  // Cycle Animation frame logic
  const [globalAnimFrame, setGlobalAnimFrame] = useState(0);

  useEffect(() => {
    const handleAnimInterval = setInterval(() => {
      setGlobalAnimFrame((f) => (f + 1) % 2);
    }, 280);
    return () => clearInterval(handleAnimInterval);
  }, []);

  // Sync canvas background and drawings on grid/preset updates
  useEffect(() => {
    drawCanvas();
  }, [grid, background, monsters, player, playbackMode, globalAnimFrame, particles, gameWon, gameOver, zoom]);

  // Handle active playback trigger
  useEffect(() => {
    if (playbackMode === "playing") {
      setGameActive(true);
      setGameOver(false);
      setGameWon(false);
      // Spawn fresh monsters placed in default map, or spawn a few nice ones!
      spawnStarterMonsters();
      // Centering scroll
      if (wrapperRef.current) {
        wrapperRef.current.scrollLeft = 0;
      }
    } else {
      setGameActive(false);
    }
  }, [playbackMode]);

  const spawnStarterMonsters = () => {
    setElapsedTime(0);
    onClearGrid();
    // Tailor monster spawn coordinates dynamically based on the preset theme (background)
    // To properly block the success rate of the main character's clearance, more monsters are placed in highly strategic positions!
    let spawned: SpriteInstance[] = [];

    if (campaignMode) {
      const levelDef = CAMPAIGN_LEVELS[activeCampaignLevel - 1];
      if (levelDef) {
        spawned = levelDef.monsters.map((mon, index) => {
          let w = 26;
          let h = 26;
          let baseVx = -1.2;

          if (mon.type === "shellie") {
            w = 26;
            h = 30;
            baseVx = -1.5;
          } else if (mon.type === "beetly") {
            w = 28;
            h = 22;
            baseVx = -1.7;
          } else if (mon.type === "sooky") {
            w = 26;
            h = 26;
            baseVx = -0.8;
          }

          return {
            id: `c_m_${index}`,
            type: mon.type,
            x: mon.x,
            y: mon.y,
            vx: baseVx * mon.speedScale,
            vy: 0,
            width: w,
            height: h,
            direction: -1,
            isSquished: false,
            squishTimeLeft: 0,
            isShellState: false,
            shellKickedSpeed: 0,
            facingLeft: true,
            animFrame: 0,
            animTimer: 0,
            hp: 1
          };
        });

        setMonsters(spawned);
        // Reset player position safely on high ground
        const initialPlayer = {
          ...player,
          x: 64,
          y: 100,
          vx: 0,
          vy: 0,
          lives: initialLivesSetting || 5,
          isGrounded: false,
          isClimbing: false,
          animState: "idle" as const,
          isStruggling: false,
          invulnerableTime: 0
        };
        setPlayer(initialPlayer);
        return;
      }
    }

    if (background === "cave") {
      spawned = [
        {
          id: "m_cave_1",
          type: "mushy",
          x: 220,
          y: 300,
          vx: -1.2,
          vy: 0,
          width: 26,
          height: 26,
          direction: -1,
          isSquished: false,
          squishTimeLeft: 0,
          isShellState: false,
          shellKickedSpeed: 0,
          facingLeft: true,
          animFrame: 0,
          animTimer: 0,
          hp: 1
        },
        {
          id: "m_cave_2",
          type: "beetly",
          x: 380,
          y: 300,
          vx: -1.8,
          vy: 0,
          width: 28,
          height: 22,
          direction: -1,
          isSquished: false,
          squishTimeLeft: 0,
          isShellState: false,
          shellKickedSpeed: 0,
          facingLeft: true,
          animFrame: 0,
          animTimer: 0,
          hp: 1
        },
        {
          id: "m_cave_3",
          type: "sooky",
          x: 480,
          y: 180,
          vx: -0.8,
          vy: 0,
          width: 26,
          height: 26,
          direction: -1,
          isSquished: false,
          squishTimeLeft: 0,
          isShellState: false,
          shellKickedSpeed: 0,
          facingLeft: true,
          animFrame: 0,
          animTimer: 0,
          hp: 1
        },
        {
          id: "m_cave_4",
          type: "shellie",
          x: 580,
          y: 300,
          vx: -1.5,
          vy: 0,
          width: 26,
          height: 30,
          direction: -1,
          isSquished: false,
          squishTimeLeft: 0,
          isShellState: false,
          shellKickedSpeed: 0,
          facingLeft: true,
          animFrame: 0,
          animTimer: 0,
          hp: 1
        },
        {
          id: "m_cave_5",
          type: "mushy",
          x: 685,
          y: 220,
          vx: -1.2,
          vy: 0,
          width: 26,
          height: 26,
          direction: -1,
          isSquished: false,
          squishTimeLeft: 0,
          isShellState: false,
          shellKickedSpeed: 0,
          facingLeft: true,
          animFrame: 0,
          animTimer: 0,
          hp: 1
        },
        {
          id: "m_cave_6",
          type: "beetly",
          x: 800,
          y: 300,
          vx: -1.8,
          vy: 0,
          width: 28,
          height: 22,
          direction: -1,
          isSquished: false,
          squishTimeLeft: 0,
          isShellState: false,
          shellKickedSpeed: 0,
          facingLeft: true,
          animFrame: 0,
          animTimer: 0,
          hp: 1
        },
        {
          id: "m_cave_7",
          type: "sooky",
          x: 940,
          y: 120,
          vx: -0.8,
          vy: 0,
          width: 26,
          height: 26,
          direction: -1,
          isSquished: false,
          squishTimeLeft: 0,
          isShellState: false,
          shellKickedSpeed: 0,
          facingLeft: true,
          animFrame: 0,
          animTimer: 0,
          hp: 1
        },
        {
          id: "m_cave_8",
          type: "shellie",
          x: 1040,
          y: 300,
          vx: -1.5,
          vy: 0,
          width: 26,
          height: 30,
          direction: -1,
          isSquished: false,
          squishTimeLeft: 0,
          isShellState: false,
          shellKickedSpeed: 0,
          facingLeft: true,
          animFrame: 0,
          animTimer: 0,
          hp: 1
        },
        {
          id: "m_cave_9",
          type: "beetly",
          x: 1180,
          y: 180,
          vx: -1.8,
          vy: 0,
          width: 28,
          height: 22,
          direction: -1,
          isSquished: false,
          squishTimeLeft: 0,
          isShellState: false,
          shellKickedSpeed: 0,
          facingLeft: true,
          animFrame: 0,
          animTimer: 0,
          hp: 1
        },
        {
          id: "m_cave_10",
          type: "mushy",
          x: 1280,
          y: 300,
          vx: -1.2,
          vy: 0,
          width: 26,
          height: 26,
          direction: -1,
          isSquished: false,
          squishTimeLeft: 0,
          isShellState: false,
          shellKickedSpeed: 0,
          facingLeft: true,
          animFrame: 0,
          animTimer: 0,
          hp: 1
        }
      ];
    } else if (background === "night") {
      // Sky Castle high difficulty setup
      spawned = [
        {
          id: "m_castle_1",
          type: "mushy",
          x: 140,
          y: 350,
          vx: -1.2,
          vy: 0,
          width: 26,
          height: 26,
          direction: -1,
          isSquished: false,
          squishTimeLeft: 0,
          isShellState: false,
          shellKickedSpeed: 0,
          facingLeft: true,
          animFrame: 0,
          animTimer: 0,
          hp: 1
        },
        {
          id: "m_castle_2",
          type: "beetly",
          x: 260,
          y: 300,
          vx: -1.8,
          vy: 0,
          width: 28,
          height: 22,
          direction: -1,
          isSquished: false,
          squishTimeLeft: 0,
          isShellState: false,
          shellKickedSpeed: 0,
          facingLeft: true,
          animFrame: 0,
          animTimer: 0,
          hp: 1
        },
        {
          id: "m_castle_3",
          type: "sooky",
          x: 380,
          y: 150,
          vx: -0.8,
          vy: 0,
          width: 26,
          height: 26,
          direction: -1,
          isSquished: false,
          squishTimeLeft: 0,
          isShellState: false,
          shellKickedSpeed: 0,
          facingLeft: true,
          animFrame: 0,
          animTimer: 0,
          hp: 1
        },
        {
          id: "m_castle_4",
          type: "shellie",
          x: 480,
          y: 300,
          vx: -1.5,
          vy: 0,
          width: 26,
          height: 30,
          direction: -1,
          isSquished: false,
          squishTimeLeft: 0,
          isShellState: false,
          shellKickedSpeed: 0,
          facingLeft: true,
          animFrame: 0,
          animTimer: 0,
          hp: 1
        },
        {
          id: "m_castle_5",
          type: "beetly",
          x: 620,
          y: 250,
          vx: -1.8,
          vy: 0,
          width: 28,
          height: 22,
          direction: -1,
          isSquished: false,
          squishTimeLeft: 0,
          isShellState: false,
          shellKickedSpeed: 0,
          facingLeft: true,
          animFrame: 0,
          animTimer: 0,
          hp: 1
        },
        {
          id: "m_castle_6",
          type: "sooky",
          x: 740,
          y: 120,
          vx: -0.8,
          vy: 0,
          width: 26,
          height: 26,
          direction: -1,
          isSquished: false,
          squishTimeLeft: 0,
          isShellState: false,
          shellKickedSpeed: 0,
          facingLeft: true,
          animFrame: 0,
          animTimer: 0,
          hp: 1
        },
        {
          id: "m_castle_7",
          type: "shellie",
          x: 920,
          y: 300,
          vx: -1.5,
          vy: 0,
          width: 26,
          height: 30,
          direction: -1,
          isSquished: false,
          squishTimeLeft: 0,
          isShellState: false,
          shellKickedSpeed: 0,
          facingLeft: true,
          animFrame: 0,
          animTimer: 0,
          hp: 1
        },
        {
          id: "m_castle_8",
          type: "beetly",
          x: 1080,
          y: 250,
          vx: -1.8,
          vy: 0,
          width: 28,
          height: 22,
          direction: -1,
          isSquished: false,
          squishTimeLeft: 0,
          isShellState: false,
          shellKickedSpeed: 0,
          facingLeft: true,
          animFrame: 0,
          animTimer: 0,
          hp: 1
        },
        {
          id: "m_castle_9",
          type: "mushy",
          x: 1140,
          y: 250,
          vx: -1.2,
          vy: 0,
          width: 26,
          height: 26,
          direction: -1,
          isSquished: false,
          squishTimeLeft: 0,
          isShellState: false,
          shellKickedSpeed: 0,
          facingLeft: true,
          animFrame: 0,
          animTimer: 0,
          hp: 1
        },
        {
          id: "m_castle_10",
          type: "sooky",
          x: 1260,
          y: 100,
          vx: -0.8,
          vy: 0,
          width: 26,
          height: 26,
          direction: -1,
          isSquished: false,
          squishTimeLeft: 0,
          isShellState: false,
          shellKickedSpeed: 0,
          facingLeft: true,
          animFrame: 0,
          animTimer: 0,
          hp: 1
        }
      ];
    } else {
      // Classic Overworld high challenge setup
      spawned = [
        {
          id: "m_overworld_1",
          type: "mushy",
          x: 250,
          y: 300,
          vx: -1.2,
          vy: 0,
          width: 26,
          height: 26,
          direction: -1,
          isSquished: false,
          squishTimeLeft: 0,
          isShellState: false,
          shellKickedSpeed: 0,
          facingLeft: true,
          animFrame: 0,
          animTimer: 0,
          hp: 1
        },
        {
          id: "m_overworld_2",
          type: "shellie",
          x: 380,
          y: 300,
          vx: -1.5,
          vy: 0,
          width: 26,
          height: 30,
          direction: -1,
          isSquished: false,
          squishTimeLeft: 0,
          isShellState: false,
          shellKickedSpeed: 0,
          facingLeft: true,
          animFrame: 0,
          animTimer: 0,
          hp: 1
        },
        {
          id: "m_overworld_3",
          type: "beetly",
          x: 570,
          y: 300,
          vx: -1.8,
          vy: 0,
          width: 28,
          height: 22,
          direction: -1,
          isSquished: false,
          squishTimeLeft: 0,
          isShellState: false,
          shellKickedSpeed: 0,
          facingLeft: true,
          animFrame: 0,
          animTimer: 0,
          hp: 1
        },
        {
          id: "m_overworld_4",
          type: "sooky",
          x: 740,
          y: 150,
          vx: -0.8,
          vy: 0,
          width: 26,
          height: 26,
          direction: -1,
          isSquished: false,
          squishTimeLeft: 0,
          isShellState: false,
          shellKickedSpeed: 0,
          facingLeft: true,
          animFrame: 0,
          animTimer: 0,
          hp: 1
        },
        {
          id: "m_overworld_5",
          type: "mushy",
          x: 860,
          y: 300,
          vx: -1.2,
          vy: 0,
          width: 26,
          height: 26,
          direction: -1,
          isSquished: false,
          squishTimeLeft: 0,
          isShellState: false,
          shellKickedSpeed: 0,
          facingLeft: true,
          animFrame: 0,
          animTimer: 0,
          hp: 1
        },
        {
          id: "m_overworld_6",
          type: "beetly",
          x: 980,
          y: 100,
          vx: -1.8,
          vy: 0,
          width: 28,
          height: 22,
          direction: -1,
          isSquished: false,
          squishTimeLeft: 0,
          isShellState: false,
          shellKickedSpeed: 0,
          facingLeft: true,
          animFrame: 0,
          animTimer: 0,
          hp: 1
        },
        {
          id: "m_overworld_7",
          type: "sooky",
          x: 1120,
          y: 120,
          vx: -0.8,
          vy: 0,
          width: 26,
          height: 26,
          direction: -1,
          isSquished: false,
          squishTimeLeft: 0,
          isShellState: false,
          shellKickedSpeed: 0,
          facingLeft: true,
          animFrame: 0,
          animTimer: 0,
          hp: 1
        },
        {
          id: "m_overworld_8",
          type: "shellie",
          x: 1220,
          y: 300,
          vx: -1.5,
          vy: 0,
          width: 26,
          height: 30,
          direction: -1,
          isSquished: false,
          squishTimeLeft: 0,
          isShellState: false,
          shellKickedSpeed: 0,
          facingLeft: true,
          animFrame: 0,
          animTimer: 0,
          hp: 1
        },
        {
          id: "m_overworld_9",
          type: "beetly",
          x: 1320,
          y: 160,
          vx: -1.8,
          vy: 0,
          width: 28,
          height: 22,
          direction: -1,
          isSquished: false,
          squishTimeLeft: 0,
          isShellState: false,
          shellKickedSpeed: 0,
          facingLeft: true,
          animFrame: 0,
          animTimer: 0,
          hp: 1
        }
      ];
    }

    setMonsters(spawned);
    // Reset player position safely on high ground
    const initialPlayer = {
      ...player,
      x: 64,
      y: 100,
      vx: 0,
      vy: 0,
      lives: initialLivesSetting || 5,
      isGrounded: false,
      isClimbing: false,
      isStruggling: false,
      invulnerableTime: 0,
      animState: "idle" as const
    };
    setPlayer(initialPlayer);
  };

  // Keyboard Event tracking
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (playbackMode !== "playing") return;

      if (gameWonRef.current) {
        handleProceedRef.current?.();
        e.preventDefault();
        return;
      }

      const keyLower = e.key.toLowerCase();
      const codeLower = e.code.toLowerCase();

      if (keyLower === "p" || keyLower === "escape") {
        setIsPaused((paused) => !paused);
        synths.playCoin();
        e.preventDefault();
        return;
      }

      if (isPaused) return;

      keysRef.current[keyLower] = true;
      keysRef.current[codeLower] = true;
      setVirtualKeyState((prev) => ({ ...prev, [keyLower]: true, [codeLower]: true }));

      // Prevent window scrolls
      if (["space", "arrowup", "arrowdown", "arrowleft", "arrowright"].includes(keyLower)) {
        e.preventDefault();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (playbackMode !== "playing") return;
      const keyLower = e.key.toLowerCase();
      const codeLower = e.code.toLowerCase();
      keysRef.current[keyLower] = false;
      keysRef.current[codeLower] = false;
      setVirtualKeyState((prev) => ({ ...prev, [keyLower]: false, [codeLower]: false }));
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [playbackMode]);

  // Reset keys on play/pause or end states
  useEffect(() => {
    keysRef.current = {};
    setVirtualKeyState({});
    setIsPaused(false);
  }, [playbackMode, gameWon, gameOver]);

  // Main simulation tick loop
  useEffect(() => {
    if (!gameActive || gameWon || gameOver || isPaused) return;

    let animId: number;

    const gameLoop = () => {
      updatePhysicsAndAI();
      animId = requestAnimationFrame(gameLoop);
    };

    animId = requestAnimationFrame(gameLoop);
    return () => cancelAnimationFrame(animId);
  }, [gameActive, player, monsters, grid, gameWon, gameOver, particles, isPaused]);

  // Add Particle burst
  const spawnSparkleParticles = (x: number, y: number, color: string, count: number = 8) => {
    const fresh: Particle[] = [];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.5 + Math.random() * 3.5;
      fresh.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5, // slightly upwards explosion
        color,
        alpha: 1.0,
        size: 2 + Math.random() * 4,
        life: 25 + Math.random() * 20
      });
    }
    setParticles((prev) => [...prev, ...fresh]);
  };

  // Tile helper checker
  const getTileAtPixel = (px: number, py: number): string => {
    const col = Math.floor(px / TILE_SIZE);
    const row = Math.floor(py / TILE_SIZE);
    if (col < 0 || col >= MAP_COLS || row < 0 || row >= MAP_ROWS) return "empty";
    return liveGridRef.current[row]?.[col] || "empty";
  };

  const isSolidTile = (tileId: string): boolean => {
    const def = tileDefs.find((t) => t.id === tileId);
    return def ? def.isSolid : false;
  };

  const isClimbableTile = (tileId: string): boolean => {
    const def = tileDefs.find((t) => t.id === tileId);
    return def ? def.isClimbable : false;
  };

  const isCollectibleTile = (tileId: string): boolean => {
    const def = tileDefs.find((t) => t.id === tileId);
    return def ? def.isCollectible : false;
  };

  // Helper check bounding boxes
  const checkTileOverlap = (
    rectX: number,
    rectY: number,
    w: number,
    h: number,
    checkFn: (id: string) => boolean
  ): { row: number; col: number; tileId: string } | null => {
    const startCol = Math.floor(rectX / TILE_SIZE);
    const endCol = Math.floor((rectX + w - 1) / TILE_SIZE);
    const startRow = Math.floor(rectY / TILE_SIZE);
    const endRow = Math.floor((rectY + h - 1) / TILE_SIZE);

    for (let r = startRow; r <= endRow; r++) {
      for (let c = startCol; c <= endCol; c++) {
        if (r >= 0 && r < MAP_ROWS && c >= 0 && c < MAP_COLS) {
          const tileId = liveGridRef.current[r]?.[c] || "empty";
          if (checkFn(tileId)) {
            return { row: r, col: c, tileId };
          }
        }
      }
    }
    return null;
  };

  // AI & PHYSICS PROCESSOR
  const updatePhysicsAndAI = () => {
    // 1. UPDATE PARTICLES
    setParticles((prev) =>
      prev
        .map((p) => ({
          ...p,
          x: p.x + p.vx,
          y: p.y + p.vy,
          vy: p.vy + 0.1, // microgravity
          alpha: (p.life - 1) / 35,
          life: p.life - 1
        }))
        .filter((p) => p.life > 0)
    );

    // 2. PLAYER INPUT & CONTROLS
    let l_player = { ...player };

    // Move logic
    const movesLeft = keysRef.current["arrowleft"] || keysRef.current["a"];
    const movesRight = keysRef.current["arrowright"] || keysRef.current["d"];
    const jumpPressed = keysRef.current[" "] || keysRef.current["arrowup"] || keysRef.current["w"];
    const climbUpPressed = keysRef.current["arrowup"] || keysRef.current["w"];
    const climbDownPressed = keysRef.current["arrowdown"] || keysRef.current["s"];

    // Check climb overlaps
    const climbingOverlap = checkTileOverlap(l_player.x, l_player.y, l_player.width, l_player.height, isClimbableTile);
    const canClimb = climbingOverlap !== null;

    if (canClimb) {
      if (climbUpPressed || climbDownPressed) {
        l_player.isClimbing = true;
        l_player.vy = 0;
      }
    } else {
      l_player.isClimbing = false;
    }

    if (l_player.isClimbing) {
      l_player.isGrounded = true;
      l_player.vx = 0;
      if (climbUpPressed) l_player.vy = -1.5;
      else if (climbDownPressed) l_player.vy = 1.5;
      else l_player.vy = 0;
    } else {
      // Normal walk run speed values (rebalanced to classic casual pacing: smooth ease and relaxed speed)
      if (movesLeft) {
        l_player.vx -= 0.16; // gentle acceleration buffer
        if (l_player.vx < -2.4) l_player.vx = -2.4; // standard comfy movement max velocity
        l_player.facingLeft = true;
        l_player.animState = "walk";
      } else if (movesRight) {
        l_player.vx += 0.16; // gentle acceleration buffer
        if (l_player.vx > 2.4) l_player.vx = 2.4; // standard comfy movement max velocity
        l_player.facingLeft = false;
        l_player.animState = "walk";
      } else {
        l_player.vx *= 0.88; // slowdown friction with comfortable slide stop
        l_player.animState = "idle";
      }

      // Gravity apply - reduced gravity damping (0.22 vs 0.42) for comfortable, smooth jump arc
      l_player.vy += 0.22;
      if (l_player.vy > 6.0) l_player.vy = 6.0; // relaxed terminal velocity

      // Jump Trigger - decreased jump power (-5.8 vs -8.8) to make jumps smooth and manageable
      if (jumpPressed && l_player.isGrounded) {
        l_player.vy = -5.8;
        l_player.isGrounded = false;
        synths.playJump();
      }
    }

    if (!l_player.isGrounded && !l_player.isClimbing) {
      l_player.animState = "jump";
    }

    // Invulnerability flashing reduce
    if (l_player.invulnerableTime > 0) {
      l_player.invulnerableTime -= 1;
    }

    // 3. APPLY LAYER & COLLISIONS (AXIS SEPARATED SOLVER)
    // Movement X
    l_player.x += l_player.vx;

    // Check bounds & solid tile hits X
    if (l_player.x < 0) {
      l_player.x = 0;
      l_player.vx = 0;
    } else if (l_player.x + l_player.width > MAP_COLS * TILE_SIZE) {
      l_player.x = MAP_COLS * TILE_SIZE - l_player.width;
      l_player.vx = 0;
    }

    let collX = checkTileOverlap(l_player.x, l_player.y, l_player.width, l_player.height, isSolidTile);
    if (collX) {
      if (l_player.vx > 0) {
        // moving right, snapped left edge
        l_player.x = collX.col * TILE_SIZE - l_player.width;
      } else if (l_player.vx < 0) {
        // moving left, snapped right edge
        l_player.x = (collX.col + 1) * TILE_SIZE;
      }
      l_player.vx = 0;
    }

    // Movement Y
    l_player.y += l_player.vy;

    let collY = checkTileOverlap(l_player.x, l_player.y, l_player.width, l_player.height, isSolidTile);
    if (collY) {
      if (l_player.vy > 0) {
        // falling down
        l_player.y = collY.row * TILE_SIZE - l_player.height;
        l_player.isGrounded = true;
        l_player.vy = 0;
      } else if (l_player.vy < 0) {
        // jumping up & hitting blocks!
        l_player.y = (collY.row + 1) * TILE_SIZE;
        l_player.vy = 1; // start falling down

        // QUESTION / BRICK HIT trigger
        const hitTileId = liveGridRef.current[collY.row]?.[collY.col] || "empty";
        if (hitTileId === "question_block") {
          // Change question block to empty metal block
          liveGridRef.current[collY.row][collY.col] = "empty_block";
          onChangeGrid(collY.row, collY.col, "empty_block");
          synths.playCoin();
          l_player.coins += 1;
          l_player.score += 200;
          // Spawn nice floating coin effect particle
          spawnSparkleParticles(collY.col * TILE_SIZE + 16, collY.row * TILE_SIZE - 8, "#FCBC00", 12);
        } else if (hitTileId === "brick") {
          // Smash brick!
          liveGridRef.current[collY.row][collY.col] = "empty";
          onChangeGrid(collY.row, collY.col, "empty");
          synths.playBreak();
          l_player.score += 50;
          // Spawn brown brick shattering particles!
          spawnSparkleParticles(collY.col * TILE_SIZE + 16, collY.row * TILE_SIZE + 16, "#A52A2A", 14);
        }
      }
    } else {
      l_player.isGrounded = false;
    }

    // 4. CHECK COLLECTIBLES & PROGRESS COINS
    const collCollectible = checkTileOverlap(l_player.x, l_player.y, l_player.width, l_player.height, isCollectibleTile);
    if (collCollectible) {
      // Remove coin
      liveGridRef.current[collCollectible.row][collCollectible.col] = "empty";
      onChangeGrid(collCollectible.row, collCollectible.col, "empty");
      synths.playCoin();
      l_player.coins += 1;
      l_player.score += 100;
      spawnSparkleParticles(collCollectible.col * TILE_SIZE + 16, collCollectible.row * TILE_SIZE + 16, "#FCBC00", 6);
    }

    // Fall to Death check
    if (l_player.y > MAP_ROWS * TILE_SIZE + 100) {
      // Pitfall death!
      l_player.lives -= 1;
      synths.playHurt();
      if (l_player.lives <= 0) {
        setGameOver(true);
      } else {
        // Respawn
        l_player.x = 64;
        l_player.y = 100;
        l_player.vx = 0;
        l_player.vy = 0;
        l_player.invulnerableTime = 60;
      }
    }

    // Flagpole Goal pole check
    const goalOverlap = checkTileOverlap(l_player.x, l_player.y, l_player.width, l_player.height, (id) => id === "flagpole");
    if (goalOverlap && !gameWon) {
      setGameWon(true);
      synths.playWin();
      spawnSparkleParticles(l_player.x, l_player.y, "#90e018", 30);
    }

    // 5. PROCESS MONSTERS & BEHAVIORS
    const updatedMonsters = monsters
      .map((mon) => {
        let m = { ...mon };

        if (m.isSquished) {
          m.squishTimeLeft -= 1;
          return m;
        }

        // Behavior mapping
        const def = monsterDefs.find((d) => d.type === m.type);
        if (!def) return m;

        // Custom Sooky ghost character tracking checks if looking
        const monsterSpeedMultiplier = 0.55; // Leisurely and predictable pace
        const monsterGravity = 0.22; // Reduced fall gravity matching general relaxed rhythm

        if (m.type === "sooky") {
          // If player's back is turned, ghost moves towards player
          // looking right while ghost is on the left -> facing it!
          // looking left while ghost is on the right -> facing it!
          const facingGhost =
            (l_player.x > m.x && !l_player.facingLeft) || (l_player.x < m.x && l_player.facingLeft);

          if (!facingGhost) {
            // Player turned away: ghost flies & stalks towards player!
            const angle = Math.atan2(l_player.y - m.y, l_player.x - m.x);
            m.vx = Math.cos(angle) * def.behavior.speed * monsterSpeedMultiplier;
            m.vy = Math.sin(angle) * def.behavior.speed * monsterSpeedMultiplier;
            m.facingLeft = l_player.x < m.x;
            m.animFrame = 0; // open wailing mouth
          } else {
            // Player looks at ghost: ghost gets super shy! stops!
            m.vx = 0;
            m.vy = 0;
            m.animFrame = 1; // shy eyes covered
          }
        } else if (m.isShellState && m.shellKickedSpeed !== 0) {
          // Moving slide shell
          m.vx = m.shellKickedSpeed * 0.55; // Slowed-down casual shell sliding speed
          m.vy += monsterGravity; // gravity
        } else {
          // Regular waddler AI
          m.vy += monsterGravity; // fall gravity
          m.vx = m.direction * def.behavior.speed * monsterSpeedMultiplier;
        }

        // Apply velocities X
        m.x += m.vx;

        // Wall collision reverse
        let mCollX = checkTileOverlap(m.x, m.y, m.width, m.height, isSolidTile);
        if (mCollX) {
          if (m.vx > 0) {
            m.x = mCollX.col * TILE_SIZE - m.width;
            m.direction = -1;
            if (m.isShellState) m.shellKickedSpeed = -Math.abs(m.shellKickedSpeed);
          } else {
            m.x = (mCollX.col + 1) * TILE_SIZE;
            m.direction = 1;
            if (m.isShellState) m.shellKickedSpeed = Math.abs(m.shellKickedSpeed);
          }
          m.facingLeft = m.direction === -1;
          if (m.isShellState) synths.playKick(); // bang off walls
        }

        // Apply velocities Y
        m.y += m.vy;
        let mCollY = checkTileOverlap(m.x, m.y, m.width, m.height, isSolidTile);
        if (mCollY) {
          if (m.vy > 0) {
            m.y = mCollY.row * TILE_SIZE - m.height;
            m.vy = 0;
          } else {
            m.y = (mCollY.row + 1) * TILE_SIZE;
            m.vy = 1;
          }
        }

        // Animation cycle walk cycle frame toggler
        m.animTimer += 1;
        if (m.animTimer > 15) {
          m.animFrame = (m.animFrame + 1) % 2;
          m.animTimer = 0;
        }

        // 6. DETECT MONSTER VS PLAYER INTERACTIONS OR SHELL SLIDING MELEE COLS
        if (m.isShellState && Math.abs(m.shellKickedSpeed) > 0) {
          // Active shell crushes ANY overlapping other normal monsters!
          monsters.forEach((victim) => {
            if (victim.id !== m.id && !victim.isSquished) {
              const dx = Math.abs((victim.x + victim.width / 2) - (m.x + m.width / 2));
              const dy = Math.abs((victim.y + victim.height / 2) - (m.y + m.height / 2));
              if (dx < 24 && dy < 24) {
                // Instantly crush Goomba / Other waddlers!
                victim.isSquished = true;
                victim.squishTimeLeft = 30;
                synths.playStomp();
                l_player.score += 500;
                spawnSparkleParticles(victim.x + 12, victim.y + 12, "#FF3323", 15);
              }
            }
          });
        }

        // Check monster vs Player intersection
        const xOverlap = Math.max(0, Math.min(l_player.x + l_player.width, m.x + m.width) - Math.max(l_player.x, m.x));
        const yOverlap = Math.max(0, Math.min(l_player.y + l_player.height, m.y + m.height) - Math.max(l_player.y, m.y));

        if (xOverlap > 4 && yOverlap > 4) {
          // Overlap hit!
          // Is the player landing on top to stomp it?
          // To land on top, player must be moving downwards (vy > 0) and player bottom should be above the middle y point of monster
          const playerBottom = l_player.y + l_player.height;
          const mobTopMiddle = m.y + m.height / 3;

          if (l_player.vy > 0 && playerBottom - l_player.vy <= mobTopMiddle + 4) {
            // SUCCESSFUL STOMP HIT!
            if (m.type === "beetly") {
              // Beetle spiky shell cannot be stomped! Hurt player!
              if (l_player.invulnerableTime === 0) {
                l_player.lives -= 1;
                l_player.invulnerableTime = 60;
                synths.playHurt();
                l_player.vy = -3.0; // relaxed bounce back (was -4.5)
                if (l_player.lives <= 0) setGameOver(true);
              }
            } else if (m.type === "mushy") {
              // Squish Goomba-mushy!
              m.isSquished = true;
              m.squishTimeLeft = 30; // display squish pattern
              l_player.vy = -5.0; // relaxed high-bounce (was -7.5)
              synths.playStomp();
              l_player.score += 200;
              spawnSparkleParticles(m.x + 16, m.y + 16, "#A0522D", 10);
            } else if (m.type === "shellie") {
              if (!m.isShellState) {
                // Retract into shell state
                m.isShellState = true;
                m.height = 20; // shorter shell bounds
                m.vx = 0;
                l_player.vy = -4.5; // relaxed rebound bounce (was -7.0)
                synths.playStomp();
                l_player.score += 100;
                spawnSparkleParticles(m.x + 16, m.y + 16, "#FFA500", 12);
              } else {
                // If already a shell, jumping on top stops or kicks it!
                if (Math.abs(m.shellKickedSpeed) > 0) {
                  m.shellKickedSpeed = 0;
                  m.vx = 0;
                  l_player.vy = -3.5; // relaxed jump stop (was -5.0)
                } else {
                  // Kick shell!
                  m.shellKickedSpeed = l_player.x < m.x ? 4.5 : -4.5; // leisurely shell speed (was 8)
                  l_player.vy = -3.5; // relaxed jump stop (was -5.0)
                  synths.playKick();
                }
              }
            } else if (m.type === "sooky") {
              // Ghost cannot be stomped! Hurt player!
              if (l_player.invulnerableTime === 0) {
                l_player.lives -= 1;
                l_player.invulnerableTime = 60;
                synths.playHurt();
                if (l_player.lives <= 0) setGameOver(true);
              }
            }
          } else {
            // SIDE COLLISION - PLAYER HURT OR KICK SHELL
            if (m.isShellState && m.shellKickedSpeed === 0) {
              // Idle shell is kicked safely by walking into it!
              m.shellKickedSpeed = l_player.x < m.x ? 4.5 : -4.5; // leisurely shell speed (was 8)
              synths.playKick();
              spawnSparkleParticles(m.x + 16, m.y + 16, "#FFA500", 8);
              // Small invulnerability padding to prevent overlapping double hits
              l_player.invulnerableTime = 12;
            } else {
              // Normal monster active touch damages player!
              if (l_player.invulnerableTime === 0) {
                l_player.lives -= 1;
                l_player.invulnerableTime = 60;
                synths.playHurt();
                // bounce back slightly with calm physical knockback velocity
                l_player.vx = l_player.x < m.x ? -2.0 : 2.0; // gentle flow (was -4 / 4)
                if (l_player.lives <= 0) setGameOver(true);
              }
            }
          }
        }

        return m;
      })
      .filter((m) => !m.isSquished || m.squishTimeLeft > 0);

    setMonsters(updatedMonsters);
    setPlayer(l_player);

    // 7. CAMERA SCROLL TRACKING LOCK ON PLAYER IN horizontal viewport outer (pans gently instead of whipping fast)
    if (wrapperRef.current) {
      const wrapperWidth = wrapperRef.current.clientWidth;
      const targetScrollLeft = (l_player.x * zoom) - wrapperWidth * 0.45;
      const diff = targetScrollLeft - wrapperRef.current.scrollLeft;
      // Smoothly transition camera tracking for a calm, comfortable view scrolling speed (0.06 factor)
      wrapperRef.current.scrollLeft += diff * 0.06;
    }
  };

  // MAIN GRAPHICS RENDER ENGINE
  const drawCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Clear Screen
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // A. DRAW BACKGROUND
    drawBackgroundGradient(ctx, canvas);

    // B. DRAW GRID OVERLAYS (Editor painting guide mode only)
    if (playbackMode === "editing") {
      ctx.strokeStyle = "rgba(255, 255, 255, 0.08)";
      ctx.lineWidth = 1;
      for (let r = 0; r <= MAP_ROWS; r++) {
        ctx.beginPath();
        ctx.moveTo(0, r * TILE_SIZE);
        ctx.lineTo(canvas.width, r * TILE_SIZE);
        ctx.stroke();
      }
      for (let c = 0; c <= MAP_COLS; c++) {
        ctx.beginPath();
        ctx.moveTo(c * TILE_SIZE, 0);
        ctx.lineTo(c * TILE_SIZE, canvas.height);
        ctx.stroke();
      }
    }

    // C. DRAW REPETITIVE TILES
    const activeGrid = playbackMode === "playing" ? (liveGridRef.current.length ? liveGridRef.current : grid) : grid;
    for (let r = 0; r < MAP_ROWS; r++) {
      for (let c = 0; c < MAP_COLS; c++) {
        const tileId = activeGrid[r]?.[c] || "empty";
        if (tileId !== "empty") {
          const x = c * TILE_SIZE;
          const y = r * TILE_SIZE;
          const def = tileDefs.find((t) => t.id === tileId);
          if (def) {
            // Coin animations shimmer!
            const frameIdx = def.frames.length > 1 ? globalAnimFrame : 0;
            const pixels = def.frames[frameIdx] || def.frames[0];
            drawPixelGrid(ctx, pixels, x, y, TILE_SIZE, TILE_SIZE, def.palette);
          }
        }
      }
    }

    // D. DRAW ACTIVE PARTICLES
    particles.forEach((p) => {
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      // Draw a charming pixel star/sparkle rect or block
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      ctx.restore();
    });

    // E. DRAW ENEMY SPRITES
    if (playbackMode === "playing") {
      monsters.forEach((m) => {
        const def = monsterDefs.find((d) => d.type === m.type);
        if (!def) return;

        if (m.isSquished) {
          // Draw standard squished pancake profile Goomba style!
          ctx.save();
          ctx.translate(m.x + m.width / 2, m.y + m.height - 4);
          ctx.scale(1.2, 0.2); // flat pancake!
          const pixels = def.frames[0];
          drawPixelGrid(ctx, pixels, -m.width / 2, -m.height, m.width, m.height, def.palette);
          ctx.restore();
        } else if (m.isShellState) {
          // Draw spinning shellie Koopa shell!
          ctx.save();
          // flip horizontally depending on slider direction
          if (m.vx > 0 && Math.abs(m.shellKickedSpeed) > 0 && globalAnimFrame === 0) {
            ctx.translate(m.x + m.width, m.y);
            ctx.scale(-1, 1);
            drawPixelGrid(ctx, SHELL_SPRITE, 0, 0, m.width, m.height, RETRO_PALETTE);
          } else {
            drawPixelGrid(ctx, SHELL_SPRITE, m.x, m.y, m.width, m.height, RETRO_PALETTE);
          }
          ctx.restore();
        } else {
          // Draw walking monster
          ctx.save();
          // Draw facing direction flip
          if (!m.facingLeft) {
            ctx.translate(m.x + m.width, m.y);
            ctx.scale(-1, 1);
            drawPixelGrid(ctx, def.frames[m.animFrame], 0, 0, m.width, m.height, def.palette);
          } else {
            drawPixelGrid(ctx, def.frames[m.animFrame], m.x, m.y, m.width, m.height, def.palette);
          }
          ctx.restore();
        }
      });
    }

    // F. DRAW CONTROL PLAYER CHARACTER HERO
    if (playbackMode === "playing") {
      const isBlinking = player.invulnerableTime > 0 && Math.floor(player.invulnerableTime / 4) % 2 === 0;

      if (!isBlinking) {
        ctx.save();
        // Determine correct player waddle animation frame
        let playerPixels = PLAYER_SPRITE.idle[0];
        if (player.isClimbing) {
          playerPixels = PLAYER_SPRITE.climb[0];
        } else if (!player.isGrounded) {
          playerPixels = PLAYER_SPRITE.jump[0];
        } else if (Math.abs(player.vx) > 0.3) {
          playerPixels = globalAnimFrame === 0 ? PLAYER_SPRITE.walk0[0] : PLAYER_SPRITE.walk1[0];
        }

        // Remap character color theme codes
        const customPlayerPalette = { ...RETRO_PALETTE };
        if (playerThemeColor === "green") {
          customPlayerPalette["P"] = "#105d10"; // dark green
          customPlayerPalette["p"] = "#4cb04c"; // light green
        } else if (playerThemeColor === "red") {
          customPlayerPalette["P"] = "#9c1a1a"; // deep crimson
          customPlayerPalette["p"] = "#f44b4b"; // vibrant light red
        } else if (playerThemeColor === "blue") {
          customPlayerPalette["P"] = "#18208a"; // royal deep blue
          customPlayerPalette["p"] = "#4fa1f4"; // crystal sky blue
        } else if (playerThemeColor === "yellow") {
          customPlayerPalette["P"] = "#9e7710"; // dark gold
          customPlayerPalette["p"] = "#fcbf1c"; // shining gold accent
        }

        // Horizontal mirror flipping
        if (player.facingLeft) {
          ctx.translate(player.x + player.width, player.y);
          ctx.scale(-1, 1);
          drawPixelGrid(ctx, playerPixels, 0, 0, player.width, player.height, customPlayerPalette);
        } else {
          drawPixelGrid(ctx, playerPixels, player.x, player.y, player.width, player.height, customPlayerPalette);
        }
        ctx.restore();
      }
    }

    // Draw Paused Screen Overlay
    if (playbackMode === "playing" && isPaused) {
      ctx.fillStyle = "rgba(0, 0, 0, 0.6)";
      ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

      const cx = ctx.canvas.width / 2;
      const cy = ctx.canvas.height / 2;
      
      // Outer shadow-box
      ctx.fillStyle = "#3E2723";
      ctx.fillRect(cx - 105, cy - 23, 210, 46);
      
      // Inner cream warning frame
      ctx.fillStyle = "#FFF1D6";
      ctx.fillRect(cx - 101, cy - 19, 202, 38);

      // Sizzling bold red text
      ctx.fillStyle = "#E53935";
      ctx.font = "900 15px 'Courier New', Courier, monospace";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("⏸️ GAME PAUSED", cx, cy + 1);
    }
  };

  // Dynamically compile Backgrounds
  const drawBackgroundGradient = (ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement) => {
    const w = canvas.width;
    const h = canvas.height;

    if (background === "hills") {
      if (hillsBgImg) {
        const imgWidth = h * (hillsBgImg.width / hillsBgImg.height);
        const numRepeats = Math.ceil(w / imgWidth);
        for (let i = 0; i < numRepeats; i++) {
          ctx.drawImage(hillsBgImg, i * imgWidth, 0, imgWidth, h);
        }
      } else {
        // Light blue SNES Overworld Sky
        const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
        skyGrad.addColorStop(0, "#5C94FC");
        skyGrad.addColorStop(0.65, "#B8E8FC");
        skyGrad.addColorStop(1, "#E8F8FC");
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, w, h);

        // Draw beautiful green parallax hills rolling backdrop
        ctx.fillStyle = "#186000"; // Deep hill shadow layer
        drawHillsLayer(ctx, w, h, 140, 20, 0.15);

        ctx.fillStyle = "#309800"; // Mid layer hills
        drawHillsLayer(ctx, w, h, 100, 16, 0.28);

        ctx.fillStyle = "#70D820"; // Vibrant front hills
        drawHillsLayer(ctx, w, h, 60, 12, 0.45);

        // Nice pixel cloud outlines in background
        ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
        drawBackgroundClouds(ctx, w, h);
      }
    } else if (background === "circus") {
      if (circusBgImg) {
        const imgWidth = h * (circusBgImg.width / circusBgImg.height);
        const numRepeats = Math.ceil(w / imgWidth);
        for (let i = 0; i < numRepeats; i++) {
          ctx.drawImage(circusBgImg, i * imgWidth, 0, imgWidth, h);
        }
      } else {
        // Fallback gorgeous magenta circus sunset sky with stars
        const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
        skyGrad.addColorStop(0, "#4a1256");
        skyGrad.addColorStop(0.5, "#9c27b0");
        skyGrad.addColorStop(1, "#e040fb");
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, w, h);
        
        ctx.fillStyle = "#ffeb3b";
        for (let i = 0; i < 15; i++) {
          ctx.fillRect((i * 157) % w, (i * 97) % (h - 120), 4, 4);
        }
      }
    } else if (background === "city") {
      if (cityBgImg) {
        const imgWidth = h * (cityBgImg.width / cityBgImg.height);
        const numRepeats = Math.ceil(w / imgWidth);
        for (let i = 0; i < numRepeats; i++) {
          ctx.drawImage(cityBgImg, i * imgWidth, 0, imgWidth, h);
        }
      } else {
        // Fallback gorgeous blue city skyline sky
        const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
        skyGrad.addColorStop(0, "#0d47a1");
        skyGrad.addColorStop(0.5, "#1976d2");
        skyGrad.addColorStop(1, "#64b5f6");
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, w, h);
        
        ctx.fillStyle = "#37474f";
        for (let i = 0; i < 6; i++) {
          ctx.fillRect((i * 120) % w, h - 180 + (i % 3) * 20, 60, 180);
        }
      }
    } else if (background === "treehouse") {
      if (treehouseBgImg) {
        const imgWidth = h * (treehouseBgImg.width / treehouseBgImg.height);
        const numRepeats = Math.ceil(w / imgWidth);
        for (let i = 0; i < numRepeats; i++) {
          ctx.drawImage(treehouseBgImg, i * imgWidth, 0, imgWidth, h);
        }
      } else {
        // Fallback soft cloudy blue/green sky and green tree columns
        const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
        skyGrad.addColorStop(0, "#b3e5fc");
        skyGrad.addColorStop(0.5, "#e0f2f1");
        skyGrad.addColorStop(1, "#c8e6c9");
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, w, h);
        
        ctx.fillStyle = "rgba(255, 255, 255, 0.5)";
        drawBackgroundClouds(ctx, w, h);
        
        // Green oak tree trunks
        for (let i = 0; i < 8; i++) {
          const x = (i * 180) % w;
          ctx.fillStyle = "#5d4037"; // brown trunk
          ctx.fillRect(x + 20, h - 150, 15, 150);
          ctx.fillStyle = "#2e7d32"; // leaf ball
          ctx.beginPath();
          ctx.arc(x + 27, h - 160, 35, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (background === "sunset") {
      // Golden Warm valley sunset
      const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
      skyGrad.addColorStop(0, "#300840"); // dark purple
      skyGrad.addColorStop(0.35, "#802040"); // magenta
      skyGrad.addColorStop(0.7, "#FC6400"); // orange
      skyGrad.addColorStop(1, "#FCC040"); // yellow
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      // Silhouetted purple mountains parallax
      ctx.fillStyle = "#200828";
      drawHillsLayer(ctx, w, h, 150, 40, 0.12);

      ctx.fillStyle = "#4a1c40";
      drawHillsLayer(ctx, w, h, 100, 25, 0.3);

      // Big sun sinking
      ctx.fillStyle = "#FFF080";
      ctx.beginPath();
      ctx.arc(800, 220, 55, 0, Math.PI * 2);
      ctx.fill();
    } else if (background === "cave") {
      // Dark blue stalactite subterranean cave
      ctx.fillStyle = "#0c1020";
      ctx.fillRect(0, 0, w, h);

      // Parallax mineral rock layering
      ctx.fillStyle = "#161c30";
      drawHillsLayer(ctx, w, h, 80, 10, 0.2, true); // draws upside down as spikes stalactites!
      drawHillsLayer(ctx, w, h, 80, 8, 0.2, false);

      ctx.fillStyle = "#1c223c";
      drawHillsLayer(ctx, w, h, 140, 16, 0.4, true);
      drawHillsLayer(ctx, w, h, 140, 12, 0.4, false);

      // Golden mining crystals
      ctx.fillStyle = "#FCBC00";
      for (let i = 0; i < 20; i++) {
        const cx = (i * 123) % w;
        const cy = (i * 91) % (h - 100);
        ctx.fillRect(cx, cy, 6, 6);
        ctx.fillRect(cx + 10, cy + 4, 3, 3);
      }
    } else if (background === "night") {
      // Starlit deep midnight cosmos
      ctx.fillStyle = "#040410";
      ctx.fillRect(0, 0, w, h);

      // Draw Twinkling pixel stars
      ctx.fillStyle = "#FFFFFF";
      for (let i = 0; i < 35; i++) {
        const starX = (i * 73) % w;
        const starY = (i * 47) % (h - 80);
        const starSize = ((i + globalAnimFrame) % 3 === 0) ? 3 : 1.5;
        ctx.fillRect(starX, starY, starSize, starSize);
      }

      // Large yellow pixel cres moon
      ctx.fillStyle = "#FFFFCC";
      ctx.beginPath();
      ctx.arc(150, 80, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#040410";
      ctx.beginPath();
      ctx.arc(162, 72, 28, 0, Math.PI * 2);
      ctx.fill();

      // Silhouetted black forest treetops
      ctx.fillStyle = "#080c18";
      drawHillsLayer(ctx, w, h, 50, 8, 0.35);
    }
  };

  const drawHillsLayer = (
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    baseHeight: number,
    amplitude: number,
    freq: number,
    reverse: boolean = false
  ) => {
    ctx.beginPath();
    if (reverse) {
      ctx.moveTo(0, 0);
      for (let x = 0; x <= w; x += 10) {
        const y = baseHeight + Math.sin(x * 0.005 * freq) * amplitude;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, 0);
    } else {
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 10) {
        const y = h - baseHeight - Math.sin(x * 0.005 * freq) * amplitude;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h);
    }
    ctx.closePath();
    ctx.fill();
  };

  const drawBackgroundClouds = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    // Elegant background puffy pixel clouds
    const clouds = [
      { x: 100, y: 70 },
      { x: 420, y: 110 },
      { x: 800, y: 60 },
      { x: 1150, y: 90 },
      { x: 1450, y: 65 }
    ];
    clouds.forEach((cl) => {
      ctx.fillRect(cl.x, cl.y, 70, 24);
      ctx.fillRect(cl.x + 15, cl.y - 12, 40, 12);
      ctx.fillRect(cl.x + 25, cl.y - 18, 20, 6);
    });
  };

  // Core High-Performance 16-bit Pixel Block Drawer
  const drawPixelGrid = (
    ctx: CanvasRenderingContext2D,
    pixels: string[],
    x: number,
    y: number,
    w: number,
    h: number,
    palette: Record<string, string>
  ) => {
    if (!pixels || pixels.length === 0) return;
    const pxRows = pixels.length;
    const pxCols = pixels[0].length;
    const blockWidth = w / pxCols;
    const blockHeight = h / pxRows;

    for (let r = 0; r < pxRows; r++) {
      const line = pixels[r];
      for (let c = 0; c < pxCols; c++) {
        const char = line[c];
        if (char && char !== ".") {
          ctx.fillStyle = palette[char] || "transparent";
          ctx.fillRect(
            Math.floor(x + c * blockWidth),
            Math.floor(y + r * blockHeight),
            Math.ceil(blockWidth),
            Math.ceil(blockHeight)
          );
        }
      }
    }
  };

  // GRID PAINTING CLICK / DRAG EVENT HANDLERS
  const handleCanvasMouseAction = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (playbackMode !== "editing") return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const clickX = (e.clientX - rect.left) * (canvas.width / rect.width);
    const clickY = (e.clientY - rect.top) * (canvas.height / rect.height);

    const col = Math.floor(clickX / TILE_SIZE);
    const row = Math.floor(clickY / TILE_SIZE);

    if (row >= 0 && row < MAP_ROWS && col >= 0 && col < MAP_COLS) {
      onChangeGrid(row, col, activePaintId);

      // Auto select for editing
      const selectedTileDef = tileDefs.find((t) => t.id === activePaintId);
      if (selectedTileDef) {
        onSelectTile(selectedTileDef);
        onSelectMonster(null);
      }
    }
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    setIsPainting(true);
    handleCanvasMouseAction(e);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (isPainting) {
      handleCanvasMouseAction(e);
    }
  };

  useEffect(() => {
    const handleMouseUp = () => setIsPainting(false);
    window.addEventListener("mouseup", handleMouseUp);
    return () => window.removeEventListener("mouseup", handleMouseUp);
  }, []);

  // Virtual Controller simulation actions
  const handleVirtualKeysDown = (keys: string[], soundEffect?: () => void) => {
    if (playbackMode !== "playing" || gameWon || gameOver) return;
    keys.forEach((k) => {
      keysRef.current[k.toLowerCase()] = true;
    });
    setVirtualKeyState((prev) => {
      const next = { ...prev };
      keys.forEach((k) => {
        next[k.toLowerCase()] = true;
      });
      return next;
    });
    if (soundEffect) {
      soundEffect();
    }
  };

  const handleVirtualKeysUp = (keys: string[]) => {
    keys.forEach((k) => {
      keysRef.current[k.toLowerCase()] = false;
    });
    setVirtualKeyState((prev) => {
      const next = { ...prev };
      keys.forEach((k) => {
        next[k.toLowerCase()] = false;
      });
      return next;
    });
  };

  return (
    <div className="w-full relative overflow-hidden h-screen bg-[#141013] flex items-center justify-start select-none">
      {/* Dynamic Game Player Status HUD Board as fixed HUD overlay */}
      {playbackMode === "playing" && (
        <div className="absolute top-0 inset-x-0 z-15 pointer-events-none p-4 md:p-6 font-mono flex justify-between items-start text-white select-none">
          {/* Top Left Corner: Plucky Hero (Score and Name) */}
          <div className="flex flex-col gap-0.5 items-start leading-none uppercase drop-shadow-[2px_2px_0px_#141013]">
            <span className="text-[10px] md:text-[11px] font-black tracking-widest text-[#FFEB3B]">
              {playerName ? playerName.toUpperCase() : "RETRO RANGER"}
            </span>
            <span className="text-lg md:text-2xl font-black tracking-widest text-white">
              {String(player.score).padStart(6, "0")}
            </span>
          </div>

          {/* Top Center: Stage Name */}
          <div className="flex flex-col items-center leading-none drop-shadow-[2px_2px_0px_#141013]">
            <span className="text-[9px] md:text-[10px] font-black tracking-widest text-slate-300">
              STAGE
            </span>
            <span className="text-sm md:text-lg font-black tracking-widest text-emerald-400 mt-1">
              {campaignMode ? `WORLD 1-${activeCampaignLevel}` : "ARCADE"}
            </span>
          </div>

          {/* Top Right Corner: Coins & Lives */}
          <div className="flex flex-col gap-1 md:gap-1.5 items-end leading-none drop-shadow-[2px_2px_0px_#141013]">
            {/* Coin count */}
            <div className="flex items-center gap-1.5 animate-pulse">
              <span className="text-yellow-400 text-sm md:text-base">🪙</span>
              <span className="text-sm md:text-base font-black text-yellow-300 tracking-widest">
                x{String(player.coins).padStart(2, "0")}
              </span>
            </div>

            {/* Lives count */}
            <div className="flex items-center gap-1.5">
              <span className="text-red-500 text-xs md:text-sm">❤️</span>
              <span className="text-xs md:text-sm font-black text-red-200 tracking-widest">
                x{String(player.lives).padStart(1, "0")}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Floating Retro Map back-button overlay */}
      {playbackMode === "playing" && (
        <button
          onClick={onReturnToMap}
          className="absolute bottom-4 left-4 z-20 bg-[#2D1A12]/90 border-3 border-[#3E2723] rounded-xl px-3 py-1.5 shadow-[2px_2px_0px_#3E2723] text-[9px] font-mono leading-none font-black text-[#FFD54F] hover:bg-[#3E2723] active:translate-y-[1px] active:shadow-[1px_1px_0px_#3E2723] cursor-pointer select-none"
        >
          🗺️ WORLD MAP
        </button>
      )}

      {/* Floating retro Sound toggle control */}
      {playbackMode === "playing" && (
        <button
          type="button"
          onClick={onToggleSound}
          className="absolute bottom-4 right-4 z-20 bg-[#2D1A12]/90 border-3 border-[#3E2723] rounded-xl px-3 py-1.5 shadow-[2px_2px_0px_#3E2723] text-[9px] font-mono leading-none font-black text-white hover:bg-[#3E2723] active:translate-y-[1px] active:shadow-[1px_1px_0px_#3E2723] cursor-pointer select-none"
        >
          {soundMuted ? "🔇 MUTED" : "🔊 SOUND"}
        </button>
      )}

      {/* Actual Viewport wrapper holding the pixelated canvas with automatic scroll */}
      <div className="relative w-full h-full">
        <div
          ref={wrapperRef}
          className="w-full h-full overflow-x-hidden overflow-y-hidden relative flex items-center justify-start bg-slate-950"
          style={{
            maxWidth: "100%",
            width: "100%",
            height: "100vh"
          }}
        >
          {playbackMode === "editing" && (
            <div className="absolute top-3 left-3 z-10 bg-black/75 px-3 py-1.5 rounded-lg text-[10px] font-mono text-emerald-400 border border-emerald-400/30 flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5 animate-pulse" /> GRID PAINT MODE - PAINT TILES WITH MOUSE CLICK
            </div>
          )}

          {/* Canvas Component */}
          <canvas
            ref={canvasRef}
            width={MAP_COLS * TILE_SIZE}
            height={MAP_ROWS * TILE_SIZE}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            style={{
              width: `${MAP_COLS * TILE_SIZE * zoom}px`,
              height: `${MAP_ROWS * TILE_SIZE * zoom}px`,
              imageRendering: "pixelated",
            }}
            className={`block ${
              playbackMode === "editing" ? "cursor-cell border-emerald-800" : "border-slate-800"
            }`}
          />

          {/* WIN BANNER STAGE OVERLAY */}
          {gameWon && (
            <div 
              onClick={() => {
                if (handleProceedRef.current) {
                  handleProceedRef.current();
                }
              }}
              className="absolute inset-0 bg-white/20 backdrop-brightness-125 flex flex-col justify-center items-center gap-4 text-center p-6 z-20 select-none animate-fade-in duration-300 overflow-hidden cursor-pointer"
            >
              {/* Loop and render celebrations */}
              {CELEBRATORY_ELEMENTS.map((el, idx) => {
                let pxl = CELEB_COIN_PIXELS;
                let animClass = "animate-retro-bounce";
                if (el.type === "star") {
                  pxl = CELEB_STAR_PIXELS;
                  animClass = "animate-retro-spin";
                } else if (el.type === "heart") {
                  pxl = CELEB_HEART_PIXELS;
                  animClass = "animate-retro-heartbeat";
                }

                return (
                  <div
                    key={idx}
                    className="absolute pointer-events-none hidden sm:block"
                    style={{
                      top: el.top !== "auto" ? el.top : undefined,
                      bottom: el.bottom !== "auto" ? el.bottom : undefined,
                      left: el.left !== "auto" ? el.left : undefined,
                      right: el.right !== "auto" ? el.right : undefined,
                      animationDelay: el.delay,
                    }}
                  >
                    <PixelArt pixels={pxl} size={28} className={animClass} />
                  </div>
                );
              })}

              {/* Large, bold golden pixel text "LEVEL CLEAR!" */}
              <div className="flex flex-col items-center gap-1.5 animate-pulse-gentle">
                <div className="flex justify-center items-center gap-1 sm:gap-2 select-none mb-1">
                  {"LEVEL CLEAR!".split("").map((char, index) => {
                    if (char === " ") return <div key={index} className="w-3 sm:w-5" />;
                    return (
                      <div
                        key={index}
                        className="w-8 h-10 sm:w-10 sm:h-12 flex items-center justify-center bg-[#FFC107] text-[#3E2723] border-4 border-[#3E2723] font-mono text-xl sm:text-2xl font-black rounded-xl shadow-[3.5px_3.5px_0px_0px_#E65100,0_0_0_2px_#FFF] uppercase pointer-events-none"
                      >
                        {char}
                      </div>
                    );
                  })}
                </div>

                <p className="text-[10px] font-mono text-[#3E2723] font-extrabold tracking-widest bg-white/80 border-2 border-[#3E2723] px-3 py-1 rounded-lg shadow-[2px_2px_0px_#3E2723] uppercase pointer-events-none">
                  {campaignMode ? `⭐ STAGE ${activeCampaignLevel} COMPLETE ⭐` : "⭐ COURSE CLEARED! ⭐"}
                </p>
              </div>

              {/* Stats display panel */}
              <div className="bg-[#2D1A12] border-4 border-[#3E2723] rounded-2xl shadow-[5px_5px_0px_0px_#3E2723] p-5 w-full max-w-sm flex flex-col gap-3 font-mono text-xs text-[#FFF8EB] relative z-10 select-none cursor-default" onClick={(e) => e.stopPropagation()}>
                <div className="flex justify-between items-center border-b border-[#3E2723]/35 pb-2">
                  <span className="text-[#FFC107] font-black tracking-wider flex items-center gap-1.5">🎯 FINAL SCORE</span>
                  <span className="text-white font-extrabold text-base">{String(player.score).padStart(6, "0")}</span>
                </div>
                <div className="flex justify-between items-center border-b border-[#3E2723]/35 pb-2">
                  <span className="text-[#FFD54F] font-black tracking-wider flex items-center gap-1.5">⭐ COINS</span>
                  <span className="text-[#FFD54F] font-extrabold text-base">x{String(player.coins).padStart(2, "0")}</span>
                </div>
                <div className="flex justify-between items-center border-b border-[#3E2723]/35 pb-2">
                  <span className="text-[#EF5350] font-black tracking-wider flex items-center gap-1.5">❤️ LIVES LEFT</span>
                  <span className="text-red-300 font-extrabold text-sm flex gap-0.5">
                    {Array(Math.max(0, player.lives)).fill("❤️").join(" ")}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-[#66BB6A] font-black tracking-wider flex items-center gap-1.5">⏱️ CLEAR TIME</span>
                  <span className="text-emerald-300 font-extrabold text-base">
                    {Math.floor(elapsedTime / 60)}:{String(elapsedTime % 60).padStart(2, "0")}
                  </span>
                </div>
              </div>

              {/* Interaction prompt */}
              <div className="flex flex-col items-center gap-3 w-full max-w-sm mt-3 relative z-10 select-none" onClick={(e) => e.stopPropagation()}>
                {/* Continue button or campaign navigation instructions */}
                {campaignMode ? (
                  <div className="flex flex-col gap-3 w-full justify-center">
                    <div className="flex flex-col sm:flex-row gap-3 w-full justify-center">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          spawnStarterMonsters();
                        }}
                        className="flex-1 bg-[#ECE2D0] hover:bg-[#F5EBE0] text-[#5D4037] border-3 border-[#3E2723] font-bold px-4 py-2.5 rounded-xl text-xs font-mono uppercase shadow-[2.5px_2.5px_0px_#3E2723] active:translate-y-[1px] active:shadow-[1px_1px_0px_#3E2723] cursor-pointer"
                      >
                        🔄 Replay Level
                      </button>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (onReturnToMap) {
                            onReturnToMap();
                          } else {
                            const element = document.getElementById("level-selection-section");
                            if (element) element.scrollIntoView({ behavior: "smooth" });
                          }
                        }}
                        className="flex-1 bg-[#FFB300] hover:bg-[#FF9F00] text-[#3E2723] border-3 border-[#3E2723] font-bold px-4 py-2.5 rounded-xl text-xs font-mono uppercase shadow-[2.5px_2.5px_0px_#3E2723] active:translate-y-[1px] active:shadow-[1px_1px_0px_#3E2723] cursor-pointer"
                      >
                        🗺️ World Map
                      </button>
                    </div>

                    {activeCampaignLevel < CAMPAIGN_LEVELS.length ? (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onUnlockNextLevel();
                        }}
                        className="w-full bg-emerald-500 hover:bg-emerald-400 text-white font-black px-5 py-3 rounded-xl text-xs font-mono border-3 border-[#3E2723] shadow-[3.5px_3.5px_0px_#3E2723] hover:translate-y-[-1px] active:translate-y-[2px] active:shadow-none cursor-pointer uppercase tracking-wider"
                      >
                        Next level 👉
                      </button>
                    ) : (
                      <div className="bg-[#FFF8EB] border-3 border-[#3E2723] p-2.5 rounded-xl text-[#E53935] font-black font-mono text-[10px] uppercase shadow-[2.5px_2.5px_0px_#3E2723] text-center">
                        👑 CAMPAIGN COMPLETE! YOU ARE THE TOP HERO!
                      </div>
                    )}
                  </div>
                ) : (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      spawnStarterMonsters();
                      setGameWon(false);
                    }}
                    className="bg-emerald-500 hover:bg-emerald-400 text-[#3E2723] border-3 border-[#3E2723] font-black px-6 py-2.5 rounded-xl text-xs font-mono shadow-[3px_3px_0px_#3E2723] cursor-pointer uppercase tracking-wider"
                  >
                    🔄 Restart Course
                  </button>
                )}

                {/* Pulsing notification warning label */}
                <div 
                  onClick={() => {
                    if (handleProceedRef.current) {
                      handleProceedRef.current();
                    }
                  }}
                  className="text-[10px] font-mono font-bold text-[#3E2723] animate-pulse select-none bg-yellow-300/90 border-2 border-[#3E2723] px-3.5 py-1.5 rounded-full shadow-[2px_2px_0px_#3E2723] uppercase cursor-pointer hover:bg-yellow-250 active:translate-y-[1px]"
                >
                  Press any key or click to continue
                </div>
              </div>

            </div>
          )}

          {/* GAME OVER OVERLAY */}
          {gameOver && (
            <div className="absolute inset-0 bg-black/95 flex flex-col justify-center items-center gap-5 text-center p-6 z-20 backdrop-blur-md animate-fade-in">
              <div className="text-red-500 text-6xl animate-bounce">☠</div>
              <h2 className="text-4xl md:text-5xl font-black text-red-500 font-mono tracking-wider drop-shadow-[0_4px_0_rgba(156,39,176,0.5)]">
                GAME OVER
              </h2>
              <p className="text-xs md:text-sm font-mono text-red-300 max-w-md uppercase tracking-wide">
                No lives remaining! The 16-bit cute pixel monsters overwhelmed your dinosaur. Ready for another challenge?
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 mt-2 w-full max-w-md justify-center select-none">
                {/* RETRY LEVEL BUTTON WITH ICON */}
                <button
                  onClick={() => {
                    synths.playCoin();
                    spawnStarterMonsters();
                    setGameOver(false);
                    setGameWon(false);
                  }}
                  className="flex items-center justify-center gap-2 bg-[#E53935] hover:bg-[#D32F2F] text-white font-black px-6 py-3 rounded-xl text-xs font-mono shadow-[4px_4px_0px_#9C27B0] hover:shadow-[2px_2px_0px_#9C27B0] transition-all hover:translate-x-[2px] hover:translate-y-[2px] active:translate-y-[4px] active:shadow-none cursor-pointer border-3 border-[#3E2723] uppercase tracking-widest"
                >
                  <RotateCcw className="w-4 h-4 animate-spin-slow" />
                  RETRY LEVEL
                </button>

                {/* RETURN TO LEVEL SELECTION BUTTON WITH ICON */}
                <button
                  onClick={() => {
                    synths.playCoin();
                    setGameOver(false);
                    setGameWon(false);
                    if (onReturnToMap) {
                      onReturnToMap();
                    } else {
                      // Scroll smoothly to level selection section (fallback)
                      setTimeout(() => {
                        const element = document.getElementById("level-selection-section");
                        if (element) {
                          element.scrollIntoView({ behavior: "smooth", block: "center" });
                        } else {
                          window.scrollTo({ top: 0, behavior: "smooth" });
                        }
                      }, 50);
                    }
                  }}
                  className="flex items-center justify-center gap-2 bg-[#FFB300] hover:bg-[#FF9F00] text-[#3E2723] font-black px-6 py-3 rounded-xl text-xs font-mono shadow-[4px_4px_0px_#3E2723] hover:shadow-[2px_2px_0px_#3E2723] transition-all hover:translate-x-[2px] hover:translate-y-[2px] active:translate-y-[4px] active:shadow-none cursor-pointer border-3 border-[#3E2723] uppercase tracking-widest"
                >
                  <Map className="w-4 h-4" />
                  WORLD MAP
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
