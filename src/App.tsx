/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { PlaybackMode, LevelBackground, TileDefinition, PixelSprite } from "./types";
import { DEFAULT_TILES, DEFAULT_MONSTERS, MAP_ROWS, MAP_COLS, PLAYER_SPRITE, RETRO_PALETTE, SHELL_SPRITE } from "./data";
import { CAMPAIGN_LEVELS, getCampaignLevelGrid } from "./campaign";
import LevelCanvas from "./components/LevelCanvas";
import { Gamepad2, Sparkles, Trophy, Shuffle, User, Volume2, Music, Shield, Map, Lock, Play } from "lucide-react";
import { synths } from "./utils/audio";
import { motion, AnimatePresence } from "motion/react";

const marioWorldMapImage = "/src/assets/images/user_provided_clean_map_1780998028740.png";

// Declare classic Mario Overworld Region descriptions matching user specifications
const WORLD_REGIONS = [
  {
    id: 1,
    name: "World 1: Movie Universe",
    landmark: "🏰 Medieval Red Castle",
    levels: [1],
    badgeColor: "border-red-400 bg-red-100/80 text-red-800",
    description: "Navigate the dramatic scenic stages of World 1 including Tiered Cake Ascent at the Medieval Red Castle. Face initial speed waddlers!"
  },
  {
    id: 2,
    name: "World 2: Variety Park",
    landmark: "🎪 Purple Circus Tent",
    levels: [2],
    badgeColor: "border-purple-400 bg-purple-100/80 text-purple-800",
    description: "Enter the playful high-action variety circus tent level of Party Banner Skies high atop rolling cloud balloons over dangerous bottomless chasms."
  },
  {
    id: 3,
    name: "World 3: Drama Tower",
    landmark: "🏙️ Modern Blue Skyscraper",
    levels: [3],
    badgeColor: "border-blue-400 bg-blue-100/80 text-blue-800",
    description: "Climb through the extreme concrete-jungle caverns of Neon Sparkler Lake under stalactite falls and diagonal coin-shower fire traps."
  },
  {
    id: 4,
    name: "World 4: Cartoon Forest",
    landmark: "🌳 Huge Leafy Oak Treehouse",
    levels: [4, 5],
    badgeColor: "border-emerald-400 bg-emerald-100/80 text-emerald-800",
    description: "Face the ultimate expert challenges in Golden Balloon Carnival and Bowser's absolute climax Altar inside the giant oak treehouse heights!"
  }
];

// Beautiful custom yellow block letters block creator matching the reference images
function BlockTitle({ text }: { text: string }) {
  return (
    <div className="flex flex-wrap gap-1 justify-center items-center select-none py-1">
      {text.toUpperCase().split("").map((char, index) => {
        if (char === " ") {
          return <div key={index} className="w-4" />;
        }
        return (
          <div
            key={index}
            className="w-7 h-7 sm:w-8 sm:h-8 flex items-center justify-center bg-[#FBC02D] text-[#3E2723] border-3 border-[#3E2723] font-mono text-sm sm:text-base font-black rounded-lg shadow-[2px_2px_0px_#3E2723] uppercase"
          >
            {char}
          </div>
        );
      })}
    </div>
  );
}

// Mini Pixel Character Preview Component
function PixelAvatar({ playerThemeColor }: { playerThemeColor: "green" | "red" | "blue" | "yellow" }) {
  const charColorMap = {
    "green": { primary: "#105d10", secondary: "#4cb04c" },
    "red": { primary: "#9c1a1a", secondary: "#f44b4b" },
    "blue": { primary: "#18208a", secondary: "#4fa1f4" },
    "yellow": { primary: "#9e7710", secondary: "#fcbf1c" }
  };
  const activeColors = charColorMap[playerThemeColor] || charColorMap.green;

  return (
    <div className="grid grid-cols-16 w-8 h-10 bg-slate-900/10 rounded-lg p-0.5 select-none shadow-sm flex-shrink-0 border border-[#3E2723]/10">
      {PLAYER_SPRITE.idle[0].map((row, rI) =>
        row.split("").map((c, cI) => {
          let color = "transparent";
          if (c === "P") color = activeColors.primary;
          else if (c === "p") color = activeColors.secondary;
          else if (c !== ".") color = RETRO_PALETTE[c] || "#1C1C1C";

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

// 16-Bit Retro Art Assets for Title Screen decoration
const COIN_PIXELS = [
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
  "......kkkk......"
];

const MUSHROOM_PIXELS = [
  ".....kkkkkk.....",
  "...kkrrrrrrkk...",
  "..krrwwrrwwrrk..",
  ".krrrrrrrrrrrrk.",
  ".krrwwrrwwrrwwk.",
  "krrrrrrrrrrrrrrk",
  "kkkkkksssskkkkkk",
  "....kssssssk....",
  "....kssssssk....",
  "....kssssssk....",
  ".....kkkkkk....."
];

const STAR_PIXELS = [
  ".......kk.......",
  "......kyyk......",
  ".....kyyyyk.....",
  "kkkkkyyyyyykkkkk",
  ".kyyyyyyyyyyyyk.",
  "..kyykkkkyyyyk..",
  "...kyyyyyyyyk...",
  "..kyykkkkyyyyk..",
  ".kyyk......kyyk.",
  "kkk..........kkk"
];

// Universal Pixel Art Grid Renderer
function PixelArt({
  pixels,
  palette = RETRO_PALETTE,
  scale = 1.5,
  className = ""
}: {
  pixels: string[];
  palette?: Record<string, string>;
  scale?: number;
  className?: string;
}) {
  const cols = pixels[0]?.length || 16;
  return (
    <div
      className={`grid gap-0 select-none ${className}`}
      style={{
        gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
        width: `${cols * scale}px`,
        height: `${pixels.length * scale}px`
      }}
    >
      {pixels.map((row, rI) =>
        row.split("").map((c, cI) => {
          const color = c === "." ? "transparent" : (palette[c] || "#1C1C1C");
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

// 16-Bit Styled Retro Cloud
function PixelCloud({ className = "", speedClass = "cloud-float-l" }: { className?: string; speedClass?: string }) {
  return (
    <div className={`absolute pointer-events-none select-none ${speedClass} ${className}`}>
      <div className="relative">
        <div className="w-20 h-10 bg-white border-4 border-[#3E2723] rounded-2xl shadow-[4px_4px_0px_rgba(0,0,0,0.15)] relative">
          {/* Cute nested clouds caps */}
          <div className="absolute -top-6 left-5 w-10 h-10 bg-white border-t-4 border-l-4 border-r-4 border-[#3E2723] rounded-full" />
          <div className="absolute -top-3 right-2 w-8 h-8 bg-white border-t-4 border-r-4 border-[#3E2723] rounded-full" />
        </div>
      </div>
    </div>
  );
}

// Bouncing/waving red power-up Mushroom
function BouncingMushroom({ className = "" }: { className?: string }) {
  return (
    <div className={`absolute z-20 animate-retro-bounce flex flex-col items-center select-none ${className}`} style={{ animationDelay: "400ms" }}>
      <PixelArt pixels={MUSHROOM_PIXELS} scale={2} className="filter drop-shadow-[2.5px_2.5px_0px_#3E2723]" />
      <span className="text-[8px] font-mono font-black text-white bg-red-500 border-2 border-[#3E2723] px-2 py-0.5 rounded-full shadow-[1.5px_1.5px_0px_#3E2723] mt-2 uppercase leading-none tracking-widest scale-90">
        GROW
      </span>
    </div>
  );
}

// Bouncing/spinning green Koopa Shell
function BouncingShell({ className = "" }: { className?: string }) {
  return (
    <div className={`absolute z-20 animate-retro-bounce flex flex-col items-center select-none ${className}`} style={{ animationDelay: "600ms" }}>
      <PixelArt pixels={SHELL_SPRITE} scale={1.8} className="filter drop-shadow-[2.5px_2.5px_0px_#3E2723]" />
      <span className="text-[8px] font-mono font-black text-white bg-green-600 border-2 border-[#3E2723] px-2 py-0.5 rounded-full shadow-[1.5px_1.5px_0px_#3E2723] mt-2 uppercase leading-none tracking-widest scale-90">
        SHELL
      </span>
    </div>
  );
}

// Ultra high-fidelity, clean 16-bit pixel-art styled medieval castle in SVG
// Detailed grand medieval pixel-art castle in premium vector style with slate and red colors
function PixelCastle({ className = "" }: { className?: string }) {
  return (
    <svg
      className={`absolute select-none pointer-events-none drop-shadow-[5px_5px_0_rgba(0,0,0,0.3)] ${className}`}
      width="280"
      height="220"
      viewBox="0 0 240 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Background magical circle castle glow */}
      <circle cx="120" cy="110" r="70" fill="#E040FB" opacity="0.1" className="animate-pulse" />

      {/* Main Base Wall - slate color with brick lining texture */}
      <rect x="50" y="110" width="140" height="70" fill="#455A64" stroke="#1C1917" strokeWidth="2.5" />
      <rect x="50" y="110" width="140" height="8" fill="#546E7A" stroke="#1C1917" strokeWidth="2" />
      {/* Stone patterns */}
      <line x1="68" y1="124" x2="84" y2="124" stroke="#263238" strokeWidth="1.5" />
      <line x1="108" y1="124" x2="124" y2="124" stroke="#263238" strokeWidth="1.5" />
      <line x1="148" y1="124" x2="172" y2="124" stroke="#263238" strokeWidth="1.5" />
      <line x1="86" y1="138" x2="102" y2="138" stroke="#263238" strokeWidth="1.5" />
      <line x1="124" y1="138" x2="152" y2="138" stroke="#263238" strokeWidth="1.5" />
      <line x1="62" y1="152" x2="78" y2="152" stroke="#263238" strokeWidth="1.5" />
      <line x1="112" y1="152" x2="132" y2="152" stroke="#263238" strokeWidth="1.5" />
      <line x1="162" y1="152" x2="178" y2="152" stroke="#263238" strokeWidth="1.5" />

      {/* Primary Central Keep Tower */}
      <rect x="80" y="60" width="80" height="50" fill="#607D8B" stroke="#1C1917" strokeWidth="2.5" />
      <rect x="80" y="60" width="80" height="6" fill="#78909C" stroke="#1C1917" strokeWidth="2" />
      <line x1="94" y1="74" x2="110" y2="74" stroke="#37474F" strokeWidth="1.5" />
      <line x1="130" y1="74" x2="146" y2="74" stroke="#37474F" strokeWidth="1.5" />
      <line x1="106" y1="88" x2="134" y2="88" stroke="#37474F" strokeWidth="1.5" />

      {/* Main Base Gatehouse and Arched Iron Gate shadow */}
      <rect x="105" y="132" width="30" height="48" fill="#2E1C16" stroke="#1C1917" strokeWidth="2.5" rx="3" />
      <line x1="112" y1="132" x2="112" y2="180" stroke="#B0BEC5" strokeWidth="1.5" />
      <line x1="120" y1="132" x2="120" y2="180" stroke="#B0BEC5" strokeWidth="1.5" />
      <line x1="128" y1="132" x2="128" y2="180" stroke="#B0BEC5" strokeWidth="1.5" />
      <line x1="105" y1="148" x2="135" y2="148" stroke="#1C1917" strokeWidth="2" />
      <line x1="105" y1="162" x2="135" y2="162" stroke="#1C1917" strokeWidth="2" />

      {/* Twin Keep Corner Towers */}
      {/* Left Keep Spire */}
      <rect x="71" y="42" width="16" height="68" fill="#546E7A" stroke="#1C1917" strokeWidth="2.5" />
      <polygon points="66,42 79,16 92,42" fill="#D32F2F" stroke="#1C1917" strokeWidth="2.5" />
      <polygon points="76,28 79,16 83,28" fill="#FF5252" />
      <line x1="79" y1="16" x2="79" y2="4" stroke="#1C1917" strokeWidth="2.5" />
      <polygon points="79,4 91,7 79,10" fill="#FFC107" stroke="#1C1917" strokeWidth="1.5" />

      {/* Right Keep Spire */}
      <rect x="153" y="42" width="16" height="68" fill="#546E7A" stroke="#1C1917" strokeWidth="2.5" />
      <polygon points="148,42 161,16 174,42" fill="#D32F2F" stroke="#1C1917" strokeWidth="2.5" />
      <polygon points="158,28 161,16 165,28" fill="#FF5252" />
      <line x1="161" y1="16" x2="161" y2="4" stroke="#1C1917" strokeWidth="2.5" />
      <polygon points="161,4 173,7 161,10" fill="#FFC107" stroke="#1C1917" strokeWidth="1.5" />

      {/* Outer Defense High Spires */}
      {/* Extreme Left Tower */}
      <rect x="36" y="82" width="14" height="98" fill="#37474F" stroke="#1C1917" strokeWidth="2.5" />
      <polygon points="31,82 43,54 55,82" fill="#B71C1C" stroke="#1C1917" strokeWidth="2.5" />
      <polygon points="41,68 43,54 45,68" fill="#E53935" />
      <line x1="43" y1="54" x2="43" y2="44" stroke="#1C1917" strokeWidth="2" />
      <polygon points="43,44 51,46 43,49" fill="#FFD54F" stroke="#1C1917" strokeWidth="1" />

      {/* Extreme Right Tower */}
      <rect x="190" y="82" width="14" height="98" fill="#37474F" stroke="#1C1917" strokeWidth="2.5" />
      <polygon points="185,82 197,54 209,82" fill="#B71C1C" stroke="#1C1917" strokeWidth="2.5" />
      <polygon points="195,68 197,54 199,68" fill="#E53935" />
      <line x1="197" y1="54" x2="197" y2="44" stroke="#1C1917" strokeWidth="2" />
      <polygon points="197,44 205,46 197,49" fill="#FFD54F" stroke="#1C1917" strokeWidth="1" />

      {/* Central peak miniature watch-tower and star flagpole */}
      <rect x="111" y="32" width="18" height="28" fill="#78909C" stroke="#1C1917" strokeWidth="2.5" />
      <polygon points="106,32 120,8 134,32" fill="#E53935" stroke="#1C1917" strokeWidth="2.5" />
      <polygon points="117,20 120,8 124,20" fill="#FF8A80" />
      <line x1="120" y1="8" x2="120" y2="-2" stroke="#1C1917" strokeWidth="2" />
      <polygon points="120,-2 133,0 120,3" fill="#FFE082" stroke="#1C1917" strokeWidth="1" />

      {/* Cozy glowing castle window slits */}
      <rect x="85" y="83" width="8" height="12" rx="3" fill="#FFEB3B" stroke="#1C1917" strokeWidth="1.5" />
      <rect x="147" y="83" width="8" height="12" rx="3" fill="#FFEB3B" stroke="#1C1917" strokeWidth="1.5" />
      <rect x="74" y="132" width="9" height="14" rx="2" fill="#FFD54F" stroke="#1C1917" strokeWidth="1.5" />
      <rect x="157" y="132" width="9" height="14" rx="2" fill="#FFD54F" stroke="#1C1917" strokeWidth="1.5" />

      {/* Flags on outer walls */}
      <polygon points="21,114 13,119 21,124" fill="#E53935" />
      <polygon points="219,114 227,119 219,124" fill="#E53935" />

      {/* Fine highlight reflex sheen */}
      <rect x="52" y="112" width="5" height="66" fill="#FFFFFF" opacity="0.12" />
    </svg>
  );
}

// Giant, high-fidelity neon-glowing 16-bit text block helper
function LargeNeonBlockTitle({ text, theme = "yellow" }: { text: string; theme?: "yellow" | "pink" }) {
  const isYellow = theme === "yellow";
  const shadow = isYellow 
    ? "-3px -3px 0 #2D0A02, 3px -3px 0 #2D0A02, -3px 3px 0 #2D0A02, 3px 3px 0 #2D0A02, -4px 0px 0 #2D0A02, 4px 0px 0 #2D0A02, 0px -4px 0 #2D0A02, 0px 4px 0 #2D0A02, 3px 5px 0 #D32F2F, 5px 8px 0 #C62828, 7px 11px 0 #2D0A02, 0px 0px 20px rgba(255, 235, 59, 0.75)"
    : "-3px -3px 0 #12091A, 3px -3px 0 #12091A, -3px 3px 0 #12091A, 3px 3px 0 #12091A, -4px 0px 0 #12091A, 4px 0px 0 #12091A, 0px -4px 0 #12091A, 0px 4px 0 #12091A, 3px 5px 0 #9C27B0, 5px 8px 0 #7B1FA2, 7px 11px 0 #12091A, 0px 0px 25px rgba(255, 46, 147, 0.95), 0px 0px 45px rgba(186, 104, 200, 0.7)";

  const textColor = isYellow ? "text-[#FFEB3B]" : "text-[#FF2E93] [text-shadow:0_0_15px_rgba(255,46,147,0.5)]";

  return (
    <div className="flex gap-1.5 sm:gap-2.5 md:gap-3 justify-center items-center select-none py-1.5 md:py-2 flex-wrap">
      {text.toUpperCase().split("").map((char, index) => {
        if (char === " ") {
          return <div key={index} className="w-4 sm:w-6 lg:w-8" />;
        }
        return (
          <span
            key={index}
            className={`font-space-grotesk font-black text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-[84px] tracking-normal inline-block uppercase relative select-none hover:translate-y-[-4px] transition-transform duration-200 cursor-default ${textColor}`}
            style={{ 
              textShadow: shadow,
              animation: "retro-bounce 2.2s ease-in-out infinite",
              animationDelay: `${index * 130}ms`
            }}
          >
            {char}
          </span>
        );
      })}
    </div>
  );
}

// Waddling/bouncing cute Goomba in retro pixel art
function BouncingGoomba({ className = "bottom-28 left-6 md:left-12" }: { className?: string }) {
  const [frame, setFrame] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => {
      setFrame((f) => (f === 0 ? 1 : 0));
    }, 240);
    return () => clearInterval(timer);
  }, []);

  const goombaFrames = DEFAULT_MONSTERS[0].frames;

  return (
    <div className={`absolute z-20 animate-retro-bounce flex flex-col items-center ${className}`}>
      <div className="grid grid-cols-16 w-11 h-11 select-none filter drop-shadow-[2.5px_2.5px_0px_#3E2723]">
        {goombaFrames[frame].map((row, rI) =>
          row.split("").map((c, cI) => {
            let color = "transparent";
            if (c !== ".") color = RETRO_PALETTE[c] || "#1C1C1C";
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
      <span className="text-[8px] font-mono font-black text-white bg-[#E53935] border-2 border-[#3E2723] px-1.5 py-0.5 rounded-full shadow-[1.5px_1.5px_0px_#3E2723] mt-2 uppercase leading-none tracking-widest scale-90">
        MONSTER
      </span>
    </div>
  );
}

// Bouncing/waving Player Hero in retro pixel art
function BouncingHero({ className = "bottom-28 right-6 md:right-12" }: { className?: string }) {
  const [frame, setFrame] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => {
      setFrame((f) => (f + 1) % PLAYER_SPRITE.idle.length);
    }, 200);
    return () => clearInterval(timer);
  }, []);

  const idleFrames = PLAYER_SPRITE.idle;
  const activeColors = { primary: "#105d10", secondary: "#4cb04c" };

  return (
    <div className={`absolute z-20 animate-retro-bounce flex flex-col items-center ${className}`} style={{ animationDelay: "250ms" }}>
      <div className="grid grid-cols-16 w-9 h-11 select-none filter drop-shadow-[2.5px_2.5px_0px_#3E2723]">
        {idleFrames[frame].map((row, rI) =>
          row.split("").map((c, cI) => {
            let color = "transparent";
            if (c === "P") color = activeColors.primary;
            else if (c === "p") color = activeColors.secondary;
            else if (c !== ".") color = RETRO_PALETTE[c] || "#1C1C1C";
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
      <span className="text-[8px] font-mono font-black text-white bg-emerald-600 border-2 border-[#3E2723] px-2 py-0.5 rounded-full shadow-[1.5px_1.5px_0px_#3E2723] mt-2 uppercase leading-none tracking-widest scale-90">
        HERO
      </span>
    </div>
  );
}

// Bouncing/waving classic Toad character in retro pixel art
const TOAD_PIXELS = [
  "......kkkkkk......",
  "....kkrrrrrrkk....",
  "...krrwwwrrrwwrk...",
  "..krrrrrrrrrrrrk..",
  "..krrwwwrrrwwrrk..",
  ".krrrrrrrrrrrrrrk.",
  ".kkkkkksssskkkkkk.",
  "....kssssssssk....",
  "....kskksskkks....",
  "....kssssssssk....",
  ".....kbbbbbbk.....",
  "....krrrrrrrrk....",
  "....kssssssssk...."
];

function BouncingToad({ className = "bottom-28 left-[10%]" }: { className?: string }) {
  return (
    <div className={`absolute z-20 animate-retro-bounce flex flex-col items-center ${className}`} style={{ animationDelay: "150ms" }}>
      <div className="grid grid-cols-18 w-10 h-11 select-none filter drop-shadow-[2.5px_2.5px_0px_#3E2723]">
        {TOAD_PIXELS.map((row, rI) =>
          row.split("").map((c, cI) => {
            let color = "transparent";
            if (c !== ".") color = RETRO_PALETTE[c] || "#1C1C1C";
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
      <span className="text-[8px] font-mono font-black text-white bg-blue-600 border-2 border-[#3E2723] px-2 py-0.5 rounded-full shadow-[1.5px_1.5px_0px_#3E2723] mt-2 uppercase leading-none tracking-widest scale-90">
        TOAD
      </span>
    </div>
  );
}

const HEART_PIXELS = [
  "..kk...kk..",
  ".krrk.krrk.",
  "krrrrrrrrrk",
  "krrrrrrrrrk",
  ".krrrrrrrk.",
  "..krrrrrk..",
  "...krrrk...",
  "....krk....",
  ".....k....."
];

function FluffyCloud({ className = "", isFar = false }: { className?: string; isFar?: boolean }) {
  const colorClass = isFar ? "bg-[#CFD8DC]" : "bg-white";
  const borderClass = isFar ? "border-[#B0BEC5]" : "border-[#B0BEC5]";
  return (
    <div className={`absolute select-none pointer-events-none flex flex-col items-center ${className}`}>
      <div className={`relative ${isFar ? 'scale-75 opacity-60' : 'scale-100'} filter drop-shadow-[3px_3px_0px_rgba(0,0,0,0.15)]`}>
        <div className={`w-20 h-8 ${colorClass} border-4 ${borderClass} rounded-2xl relative`}>
          <div className={`absolute -top-4 left-4 w-10 h-10 ${colorClass} border-t-4 border-l-4 ${borderClass} rounded-full`} />
          <div className={`absolute -top-2.5 right-3 w-8 h-8 ${colorClass} border-t-4 border-r-4 ${borderClass} rounded-full`} />
        </div>
      </div>
    </div>
  );
}

function TwinklingStar({ className = "", delay = "0ms" }: { className?: string; delay?: string }) {
  return (
    <div className={`absolute ${className} select-none pointer-events-none`} style={{ animation: "twinkle 1.8s ease-in-out infinite", animationDelay: delay }}>
      <PixelArt pixels={STAR_PIXELS} scale={1.2} />
    </div>
  );
}

function FloatingHeart({ className = "", delay = "0ms" }: { className?: string; delay?: string }) {
  return (
    <div className={`absolute ${className} select-none pointer-events-none`} style={{ animation: "retro-bounce 2s ease-in-out infinite", animationDelay: delay }}>
      <PixelArt 
        pixels={HEART_PIXELS} 
        scale={1.4} 
        palette={{ "k": "#3E2723", "r": "#FF4081", ".": "transparent" }} 
      />
    </div>
  );
}

function SpinningCoin({ className = "", delay = "0ms", scale = 1.4 }: { className?: string; delay?: string; scale?: number }) {
  return (
    <div className={`absolute ${className} animate-coin-rotate select-none pointer-events-none`} style={{ animationDelay: delay }}>
      <PixelArt pixels={COIN_PIXELS} scale={scale} />
    </div>
  );
}

function PixelFloatingPlatform({ className = "" }: { className?: string }) {
  return (
    <div className={`absolute flex flex-col items-center pointer-events-none select-none ${className}`}>
      <div className="flex select-none">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="w-5 h-5 bg-[#FF80AB] border-3 border-[#3E2723] rounded-sm relative shadow-[1.5px_1.5px_0_0_#C51162]"
          >
            <div className="absolute top-0.5 left-0.5 w-1 h-1 bg-white rounded-full opacity-60" />
            <div className="absolute bottom-0.5 right-0.5 w-1 h-1 bg-[#C51162] rounded-full" />
          </div>
        ))}
      </div>
      <div className="absolute -top-[18px] animate-retro-bounce">
        <PixelArt pixels={MUSHROOM_PIXELS} scale={1.1} />
      </div>
    </div>
  );
}

function ClassicGreenPipe({ className = "", height = 48 }: { className?: string; height?: number }) {
  return (
    <div className={`absolute select-none flex flex-col items-center origin-bottom ${className}`} style={{ height: `${height}px` }}>
      <div className="w-12 h-4 bg-[#238b27] border-3 border-[#3E2723] rounded-t-sm shadow-[inset_2px_2px_0px_#4caf50,inset_-2px_-2px_0px_#0d4d10] relative flex-shrink-0" />
      <div className="w-9 flex-1 bg-[#2e7d32] border-3 border-t-0 border-[#3E2723] shadow-[inset_2.5px_0px_0px_#4caf50,inset_-2.5px_0px_0px_#0d4d10] relative" />
    </div>
  );
}

function BouncingGreenHero({ className = "" }: { className?: string }) {
  const activeColors = { primary: "#1B5D1B", secondary: "#4CAF50" };
  return (
    <div className={`absolute animate-retro-bounce flex flex-col items-center ${className}`}>
      <div className="grid grid-cols-16 w-8 h-10 select-none filter drop-shadow-[2.5px_2.5px_0px_#3E2723]">
        {PLAYER_SPRITE.idle[0].map((row, rI) =>
          row.split("").map((c, cI) => {
            let color = "transparent";
            if (c === "P") color = activeColors.primary;
            else if (c === "p") color = activeColors.secondary;
            else if (c !== ".") color = RETRO_PALETTE[c] || "#1C1C1C";
            return (
              <div key={`${rI}-${cI}`} style={{ backgroundColor: color }} className="aspect-square" />
            );
          })
        )}
      </div>
    </div>
  );
}

function ColorfulMushroom({ className = "", colorTheme = "red" }: { className?: string; colorTheme?: "red" | "blue" | "green" | "yellow" }) {
  const themeMap = {
    red: { cap: "#D32F2F", spots: "#FFF" },
    blue: { cap: "#1976D2", spots: "#FFF" },
    green: { cap: "#388E3C", spots: "#FFF" },
    yellow: { cap: "#FBC02D", spots: "#FFF" }
  };
  const activeTheme = themeMap[colorTheme] || themeMap.red;
  const customPalette = {
    k: "#3E2723",
    r: activeTheme.cap,
    w: activeTheme.spots,
    s: "#FFE082",
    ".": "transparent"
  };
  return (
    <div className={`absolute animate-retro-bounce select-none ${className}`}>
      <PixelArt pixels={MUSHROOM_PIXELS} scale={1.4} palette={customPalette} />
    </div>
  );
}

function ArcadeTitleText({ text, size = "large" }: { text: string; size?: "huge" | "large" | "medium" }) {
  // Thick golden 3D offset shadow with an extremely intense neon pink outer glow and bloom
  const shadow = `
    1px 1px 0px #F57F17,
    2px 2px 0px #F57F17,
    3px 3px 0px #E65100,
    4px 4px 0px #E65100,
    5px 5px 0px #DD2C00,
    6px 6px 0px #D84315,
    7px 7px 0px #BF360C,
    8px 8px 0px #5D4037,
    9px 9px 0px #3E2723,
    10px 10px 0px #210F0A,
    0px 0px 10px #FF007F,
    0px 0px 20px #FF007F,
    0px 0px 38px #E040FB,
    0px 0px 55px #8E24AA
  `;

  const sizeClasses = {
    huge: "text-[38px] sm:text-[56px] md:text-[68px] lg:text-[78px] xl:text-[88px] tracking-[0.02em]",
    large: "text-[22px] sm:text-[32px] md:text-[38px] lg:text-[44px] xl:text-[50px] tracking-[0.04em]",
    medium: "text-[16px] sm:text-[24px] md:text-[28px] lg:text-[32px] xl:text-[36px] tracking-normal"
  };

  const activeSizeClass = sizeClasses[size] || sizeClasses.large;
  
  return (
    <div className="flex justify-center items-center select-none py-2 px-1 whitespace-nowrap overflow-visible flex-row flex-nowrap w-full">
      {text.toUpperCase().split("").map((char, index) => {
        if (char === " ") {
          return <div key={index} className="w-3.5 sm:w-5 md:w-7" />;
        }
        return (
          <span
            key={index}
            className={`font-black uppercase font-mono inline-block relative select-none animate-retro-bounce ${activeSizeClass}`}
            style={{ 
              textShadow: shadow,
              fontFamily: '"Press Start 2P", monospace',
              color: "#FFEB3B",
              animationDelay: `${index * 80}ms`
            }}
          >
            {char}
            {/* Soft lens shine highlight mask */}
            <span className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/20 to-transparent pointer-events-none mix-blend-overlay" />
          </span>
        );
      })}
    </div>
  );
}

export default function App() {
  // Game Setup Stage Stages: "title" | "config" | "game"
  const [gameStage, setGameStage] = useState<"title" | "config" | "game">("title");
  
  // Two sub-views for the active game: "map" (full-screen overworld) or "gameplay" (full-screen game course)
  const [gameSubView, setGameSubView] = useState<"map" | "gameplay">("map");

  // Advanced Level Configuration overrides
  const [selectedTheme, setSelectedTheme] = useState<LevelBackground>("hills");
  const [initialLives, setInitialLives] = useState<number>(5);
  const [playerThemeColor, setPlayerThemeColor] = useState<"green" | "red" | "blue" | "yellow">("green");
  const [playerName, setPlayerName] = useState<string>("Retro Ranger");

  // Global Campaign Mode (Locked to true since we purely focus on the gameplay experience!)
  const [activeCampaignLevel, setActiveCampaignLevel] = useState<number>(() => {
    const saved = localStorage.getItem("sub_retro_active_level");
    const val = saved ? parseInt(saved, 10) : 1;
    return isNaN(val) || val < 1 || val > CAMPAIGN_LEVELS.length ? 1 : val;
  });
  
  const [unlockedLevel, setUnlockedLevel] = useState<number>(() => {
    const saved = localStorage.getItem("sub_retro_unlocked_level");
    const val = saved ? parseInt(saved, 10) : 1;
    return isNaN(val) || val < 1 || val > CAMPAIGN_LEVELS.length ? 1 : val;
  });

  // Global Level Grid State
  const [grid, setGrid] = useState<string[][]>(() => getCampaignLevelGrid(1));
  const [background, setBackground] = useState<LevelBackground>("hills");
  const [soundMuted, setSoundMuted] = useState(false);
  const [musicPlaying, setMusicPlaying] = useState(false);

  // Default sprite models for mapping rendering
  const [tileDefs] = useState<TileDefinition[]>(() => DEFAULT_TILES);
  const [monsterDefs] = useState<PixelSprite[]>(() => DEFAULT_MONSTERS);

  const handleToggleSound = () => {
    setSoundMuted((m) => {
      const next = !m;
      synths.isMuted = next;
      return next;
    });
  };

  const handleToggleMusic = () => {
    setMusicPlaying((prev) => {
      const next = !prev;
      if (next) {
        synths.startBGM();
      } else {
        synths.stopBGM();
      }
      return next;
    });
  };

  // Turn off music on component unmount
  useEffect(() => {
    return () => {
      synths.stopBGM();
    };
  }, []);

  // Synchronize campaign levels
  useEffect(() => {
    const levelDef = CAMPAIGN_LEVELS[activeCampaignLevel - 1];
    if (levelDef) {
      setGrid(getCampaignLevelGrid(activeCampaignLevel));
      setBackground(levelDef.background);
    }
  }, [activeCampaignLevel]);

  const handleUnlockNextLevel = () => {
    const nextLevel = activeCampaignLevel + 1;
    if (nextLevel <= CAMPAIGN_LEVELS.length) {
      if (nextLevel > unlockedLevel) {
        setUnlockedLevel(nextLevel);
        localStorage.setItem("sub_retro_unlocked_level", String(nextLevel));
      }
      setActiveCampaignLevel(nextLevel);
      localStorage.setItem("sub_retro_active_level", String(nextLevel));
      synths.playCoin();
    }
  };

  const handleSelectCampaignLevel = (levelNum: number) => {
    if (levelNum === activeCampaignLevel) return;
    if (levelNum <= unlockedLevel) {
      setActiveCampaignLevel(levelNum);
      localStorage.setItem("sub_retro_active_level", String(levelNum));
      synths.playCoin();
    }
  };

  // Render Start Screen
  if (gameStage === "title") {
    return (
      <div className="min-h-screen text-[#3E2723] flex flex-col justify-between font-sans relative overflow-hidden select-none bg-gradient-to-b from-[#030D2A] via-[#0E387A] via-[#1F5FBF] to-[#93C5FD] transition-all duration-300 w-full">
        
        {/* Soft fullscreen CRT scanline, glass glare and reflection screen sheen overlays directly applied */}
        <div className="absolute inset-0 pointer-events-none z-50 bg-gradient-to-tr from-transparent via-white/[0.03] to-transparent" />
        <div className="absolute inset-0 bg-scanlines opacity-[0.06] pointer-events-none z-40" />

        {/* ==============================================================
            LAYER 3: BACKGROUND (SKY GRADS, CLOUDS, CASTLE, STARS, PINK LIFTS)
            ============================================================== */}
        <div className="absolute inset-0 z-0">
          
          {/* Horizon depth layer: detailed multi-ridge pixelated mountains range silhouetted */}
          <svg className="absolute bottom-[44px] inset-x-0 w-full h-[120px] md:h-[180px] pointer-events-none z-0 opacity-40 select-none" viewBox="0 0 1000 120" preserveAspectRatio="none">
            {/* Furthest mountain ridge */}
            <path d="M0,120 L0,75 L90,25 L180,68 L270,35 L360,85 L440,15 L520,80 L600,45 L690,92 L780,30 L870,70 L960,25 L1000,55 L1000,120 Z" fill="#0A183C" />
            {/* Mid mountain ridge */}
            <path d="M0,120 L0,92 L130,52 L240,102 L330,65 L450,105 L530,40 L650,92 L730,55 L850,102 L930,40 L1000,85 L1000,120 Z" fill="#0D2E5C" opacity="0.8" />
            {/* Nearest ridge */}
            <path d="M0,120 L0,105 L160,72 L290,112 L400,80 L500,112 L600,72 L730,112 L870,68 L1000,105 L1000,120 Z" fill="#0C2550" opacity="0.9" />
          </svg>

          {/* Multi-layered Pixel Clouds (near & far, staggered with parallax speeds) */}
          <FluffyCloud className="top-[5%] left-[3%] scale-100 lg:scale-[1.25] animate-retro-bounce" />
          <FluffyCloud className="top-[25%] left-[24%] scale-[0.8] animate-retro-bounce" />
          <FluffyCloud className="top-[12%] right-[8%] scale-110 lg:scale-[1.2] animate-retro-bounce" />
          <FluffyCloud className="top-[32%] right-[22%] scale-90 animate-retro-bounce" />
          <FluffyCloud className="top-[15%] left-[45%] scale-[0.7] opacity-90 animate-retro-bounce" />
          
          {/* Distant light gray clouds for deep background parallax realism */}
          <FluffyCloud className="top-[2%] left-[38%] scale-[0.6] opacity-70" isFar={true} />
          <FluffyCloud className="top-[18%] right-[38%] scale-[0.6] opacity-65" isFar={true} />
          <FluffyCloud className="top-[28%] left-[12%] scale-[0.55] opacity-70" isFar={true} />
          <FluffyCloud className="top-[8%] right-[2%] scale-[0.6] opacity-65" isFar={true} />
          <FluffyCloud className="top-[24%] right-[16%] scale-[0.5] opacity-60" isFar={true} />

          {/* Drifting Global Particles (Twinkling gold stars, spinning coins, pink hearts scattered everywhere top-to-bottom) */}
          {/* Top Section */}
          <TwinklingStar className="top-[4%] left-[12%]" delay="0ms" />
          <TwinklingStar className="top-[14%] right-[18%]" delay="400ms" />
          <TwinklingStar className="top-[8%] left-[48%]" delay="200ms" />
          <FloatingHeart className="top-[6%] right-[28%]" delay="150ms" />
          <SpinningCoin className="top-[10%] left-[28%] scale-[0.9]" delay="200ms" />
          <SpinningCoin className="top-[7%] right-[42%] scale-[1.0]" delay="800ms" />

          {/* Upper Middle Section */}
          <TwinklingStar className="top-[26%] left-[6%]" delay="800ms" />
          <TwinklingStar className="top-[22%] right-[30%]" delay="700ms" />
          <FloatingHeart className="top-[28%] left-[16%]" delay="600ms" />
          <FloatingHeart className="top-[20%] right-[5%]" delay="1200ms" />
          <SpinningCoin className="top-[24%] left-[36%] scale-[0.8]" delay="400ms" />
          <SpinningCoin className="top-[18%] right-[12%] scale-[1.1]" delay="900ms" />

          {/* Lower Middle Section */}
          <TwinklingStar className="top-[45%] left-[10%]" delay="1200ms" />
          <TwinklingStar className="top-[42%] right-[12%]" delay="1400ms" />
          <TwinklingStar className="top-[38%] left-[32%]" delay="900ms" />
          <FloatingHeart className="top-[48%] left-[44%]" delay="950ms" />
          <FloatingHeart className="top-[52%] right-[22%]" delay="1150ms" />
          <SpinningCoin className="top-[36%] right-[44%] scale-[0.95]" delay="100ms" />
          <SpinningCoin className="top-[54%] left-[22%] scale-[1.0]" delay="1300ms" />

          {/* Lower Screen Quadrants */}
          <TwinklingStar className="top-[72%] left-[14%]" delay="500ms" />
          <TwinklingStar className="top-[68%] right-[26%]" delay="1100ms" />
          <FloatingHeart className="top-[65%] left-[8%]" delay="300ms" />
          <FloatingHeart className="top-[76%] right-[8%]" delay="1400ms" />
          <SpinningCoin className="top-[62%] right-[15%] scale-[0.9]" delay="750ms" />
          <SpinningCoin className="top-[78%] left-[42%] scale-[1.1]" delay="500ms" />

          {/* Red Mushroom floating platforms */}
          <PixelFloatingPlatform className="top-[22%] left-[8%] scale-95" />
          <PixelFloatingPlatform className="top-[35%] right-[12%] scale-[0.85]" />

          {/* Majestic Grand detailed medieval pixel fairy-tale Castle (bottom right) */}
          <PixelCastle className="bottom-[44px] right-[4%] scale-[0.9] md:scale-[1.1] lg:scale-[1.3] xl:scale-[1.5] origin-bottom-right opacity-95" />
        </div>

        {/* ==============================================================
            LAYER 2: CORE SUBJECT (MID-AIR ARCADE FRAME & INTERFACE)
            ============================================================== */}
        <div className="absolute inset-0 flex flex-col items-center justify-center p-4 md:p-6 lg:p-8 z-20">
          
          {/* WHITE CHASSIS ARCADE CABINET FRAME WITH THICK BRIGHT FULL RAINBOW NEON GLOWING BORDER */}
          <div 
            className="relative w-full max-w-[430px] sm:max-w-[490px] md:max-w-[550px] lg:max-w-[630px] p-2.5 sm:p-3 rounded-[36px] md:rounded-[44px] bg-white border-[6px] border-[#3D2018] hover:translate-y-[-1.5px] transition-all duration-300"
            style={{
              transform: "perspective(900px) rotateX(3.5deg) translateZ(8px)",
            }}
          >
            {/* THICK NEON RAINBOW RADIANTS ENCLOSING THE FRAME WITH BLOOM AURA */}
            <div className="absolute -inset-[4px] rounded-[38px] md:rounded-[46px] bg-gradient-to-r from-red-500 via-[#FF007F] via-purple-600 via-blue-500 via-[#00E676] via-yellow-400 via-orange-500 to-red-500 opacity-95 animate-pulse z-[-1] blur-[1px]" />
            <div className="absolute -inset-[12px] rounded-[44px] md:rounded-[52px] bg-gradient-to-r from-[#FF007F] via-purple-500 via-cyan-400 via-green-400 via-yellow-300 via-red-500 to-[#FF007F] opacity-75 blur-[16px] animate-pulse z-[-2]" />
            <div className="absolute -inset-[26px] rounded-[52px] md:rounded-[60px] bg-gradient-to-tr from-rose-500 via-purple-600 via-blue-600 via-emerald-400 to-[#FF007F] opacity-45 blur-[32px] z-[-3]" />

            {/* SEQUENTIAL RAINBOW NEON GLOW LIGHTS (capsules custom positioned inside frame edges) */}
            {/* Left borders: Red & Orange */}
            <div className="absolute top-8 bottom-[52%] left-[6px] w-[5px] sm:w-[8px] rounded-full bg-red-500 shadow-[0_0_12px_#EF5350]" />
            <div className="absolute top-[48%] bottom-8 left-[6px] w-[5px] sm:w-[8px] rounded-full bg-gradient-to-b from-orange-400 to-yellow-400 shadow-[0_0_12px_#FF9100]" />
            {/* Top borders: Yellow & Green */}
            <div className="absolute left-8 right-[52%] top-[6px] h-[5px] sm:h-[8px] rounded-full bg-yellow-400 shadow-[0_0_12px_#FFEA00]" />
            <div className="absolute left-[48%] right-8 top-[6px] h-[5px] sm:h-[8px] rounded-full bg-green-500 shadow-[0_0_12px_#00E676]" />
            {/* Right borders: Blue & Purple */}
            <div className="absolute top-8 bottom-[52%] right-[6px] w-[5px] sm:w-[8px] rounded-full bg-blue-500 shadow-[0_0_12px_#00B0FF]" />
            <div className="absolute top-[48%] bottom-8 right-[6px] w-[5px] sm:w-[8px] rounded-full bg-purple-500 shadow-[0_0_12px_#D500F9]" />

            {/* Cabinet Header Top Red Stripe/Marquee */}
            <div className="w-full bg-[#E53935] h-6 sm:h-9 rounded-t-[28px] md:rounded-t-[34px] border-b-4 border-[#3D2018] flex items-center justify-center overflow-hidden px-4 mb-2 relative">
              <div className="absolute inset-y-0.5 left-2 right-2 border-2 border-dashed border-red-300/40 rounded-sm pointer-events-none" />
              {/* Blurry brand logo text inside decorative stripe */}
              <span className="font-mono text-[7px] sm:text-[9px] tracking-[0.25em] text-[#FFCDD2] select-none uppercase blur-[0.4px] opacity-90 font-black animate-pulse">
                ✦ 16-BIT RETRO CHAMPIONSHIP COOP SYSTEM ✦
              </span>
            </div>

            {/* Inner Cabinet Container holding screen and button */}
            <div className="bg-[#FFFDF9] border-[5px] border-[#3E2723] p-4 sm:p-5 md:p-6 lg:p-7 xl:p-8 pt-4 sm:pt-5 pb-5 sm:pb-6 rounded-[28px] md:rounded-[36px] w-full relative flex flex-col items-center">
              
              {/* Scattered Y-rotating Gold Coins around arcade frame */}
              <SpinningCoin className="-top-4 -left-6 scale-[1.3] filter drop-shadow-[2px_2px_0_rgba(0,0,0,0.4)]" delay="0ms" />
              <SpinningCoin className="top-[35%] -left-8 scale-[1.1] filter drop-shadow-[2px_2px_0_rgba(0,0,0,0.4)]" delay="300ms" />
              <SpinningCoin className="-top-6 -right-5 scale-[1.2] filter drop-shadow-[2px_2px_0_rgba(0,0,0,0.4)]" delay="600ms" />
              <SpinningCoin className="top-[25%] -right-8 scale-[1.3] filter drop-shadow-[1.5px_1.5px_0_rgba(0,0,0,0.4)]" delay="950ms" />

              {/* Red sparkles / Yellow star above cabinet */}
              <span className="absolute -top-10 left-[25%] text-yellow-300 text-3xl animate-twinkle">★</span>
              <span className="absolute -top-11 right-[25%] text-red-500 text-2xl animate-retro-bounce">♥</span>

              {/* Horizontal row of pink heart health counters on the top-right bezel area */}
              <div className="absolute -top-2.5 right-6 flex gap-1 z-10 scale-90 bg-white/95 border-2 border-[#3E2723] p-1 px-1.5 rounded-full shadow-sm">
                {[1, 2, 3, 4, 5].map((hIndex) => (
                  <svg key={hIndex} viewBox="0 0 24 24" className="w-3.5 h-3.5 fill-[#FF4081] stroke-[#3E2723] stroke-[2px] animate-pulse" style={{ animationDelay: `${hIndex * 150}ms` }}>
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                  </svg>
                ))}
              </div>

              {/* CRT INTERIOR BLACK SCREEN DISPLAY - Expanded to render massive stacked titles perfectly */}
              <div className="w-full bg-[#0A0814] border-5 border-[#3E2723] rounded-[20px] sm:rounded-[24px] p-3 sm:p-5 md:p-6 mb-4 shadow-inner relative overflow-visible flex flex-col items-center justify-center min-h-[170px] sm:min-h-[210px] md:min-h-[250px] lg:min-h-[280px]">
                <div className="absolute inset-x-0 h-4 bg-white/[0.04] top-0 pointer-events-none" />
                <div className="absolute inset-0 bg-scanlines opacity-[0.08] pointer-events-none rounded-[16px] sm:rounded-[20px]" />
                
                {/* Two Stacked Massive Golden Neon Titles "RETRO" and "PLATFORMER" to dominate the screen */}
                <div className="filter flex flex-col items-center justify-center select-none w-full scale-100 z-10 text-center overflow-visible gap-1 sm:gap-2">
                  <ArcadeTitleText text="RETRO" size="huge" />
                  <ArcadeTitleText text="PLATFORMER" size="large" />
                </div>

                <div className="absolute inset-x-0 h-2 bg-white/5 top-0 pointer-events-none" />
              </div>

              {/* Championship Deluxe Edition slender supplementary title text with gold star decorators */}
              <div className="font-mono text-[8px] sm:text-[10px] md:text-xs text-[#8D6E63] uppercase font-black tracking-[0.16em] mb-4 md:mb-5 leading-none flex items-center justify-center gap-1">
                <span className="text-[#FFC107]">★</span> CHAMPIONSHIP DELUXE EDITION <span className="text-[#FFC107]">★</span>
              </div>

              {/* Interactive Console Insertion Trigger Zone */}
              <div className="relative w-full sm:w-11/12 mx-auto">
                
                {/* Coin slot indicators drifting upwards over insert key */}
                <div className="absolute inset-x-0 -top-12 h-12 pointer-events-none overflow-visible">
                  <div className="absolute bottom-0 left-[25%] animate-coin-float-up" style={{ animationDelay: "0s" }}>
                    <PixelArt pixels={COIN_PIXELS} scale={0.4} />
                  </div>
                  <div className="absolute bottom-0 left-[75%] animate-coin-float-up" style={{ animationDelay: "600ms" }}>
                    <PixelArt pixels={COIN_PIXELS} scale={0.4} />
                  </div>
                </div>

                {/* RED GLOSSY ARCADE COIN BUTTON WITH 3D PROTRUSION & WHITE TEXT */}
                <button
                  type="button"
                  onClick={() => {
                    synths.playCoin();
                    setGameStage("config");
                  }}
                  className="w-full py-4 px-5 sm:py-5 sm:px-8 rounded-[20px] bg-gradient-to-b from-[#FF5252] via-[#E53935] to-[#B71C1C] text-white font-mono text-base sm:text-lg md:text-xl font-black uppercase tracking-widest border-4 border-[#3D2018] shadow-[0_8px_0px_0px_#3D2018] hover:shadow-[0_2px_0px_0px_#3D2018] hover:translate-y-[6px] active:translate-y-[8px] transition-all cursor-pointer relative overflow-hidden group select-none hover:brightness-105 active:brightness-95 animate-pulse-gentle flex items-center justify-center"
                >
                  {/* Glossy highlight bar on red button */}
                  <div className="absolute top-1.5 inset-x-5 h-[5px] bg-white/35 rounded-full pointer-events-none" />
                  <span className="flex items-center justify-center gap-3 drop-shadow-[2.5px_2.5px_0px_rgba(0,0,0,0.85)]">
                    {/* Gold Coin icon inside button on the Left */}
                    <svg viewBox="0 0 24 24" className="w-5 h-5 fill-[#FFC107] stroke-[#3D2018] stroke-[2px] animate-pulse">
                      <circle cx="12" cy="12" r="10" />
                      <text x="12" y="15" textAnchor="middle" fontSize="11" fontWeight="950" fill="#3D2018">$</text>
                    </svg>
                    INSERT COIN
                  </span>
                </button>
              </div>

            </div>

            {/* Cabinet bottom decorative red buttons stripe */}
            <div className="w-full bg-[#1C1917] h-4 rounded-b-[28px] md:rounded-b-[34px] border-t-4 border-[#3D2018] flex items-center justify-center gap-3">
              <div className="w-2.5 h-2.5 bg-[#4CAF50] rounded-full border border-[#FFF]" />
              <div className="w-2.5 h-2.5 bg-[#FFC107] rounded-full border border-[#FFF]" />
              <div className="w-2.5 h-2.5 bg-[#EF5350] rounded-full border border-[#FFF]" />
            </div>

          </div>

        </div>

        {/* ==============================================================
            LAYER 1: FOREGROUND (CLASSIC TERRAIN + ICONIC CHARACTERS)
            ============================================================== */}
        <div className="mt-auto relative z-30 pointer-events-none">
          
          {/* Enriched Dotted Grounds Elements (Fill bottom strip with lots of classic platformer pixel assets) */}
          {/* Classic Tubes */}
          <ClassicGreenPipe className="bottom-[32px] left-[15%] h-[46px] scale-90 md:scale-100 origin-bottom" stroke-width="2.5" />
          <ClassicGreenPipe className="bottom-[32px] right-[15%] h-[58px] scale-90 md:scale-100 origin-bottom" stroke-width="2.5" />

          {/* Mushrooms of multiple colors */}
          <ColorfulMushroom className="bottom-[32px] left-[4%] scale-[0.85]" colorTheme="red" />
          <ColorfulMushroom className="bottom-[32px] left-[28%] scale-[0.75]" colorTheme="green" />
          <ColorfulMushroom className="bottom-[32px] right-[27%] scale-[0.95]" colorTheme="blue" />
          <ColorfulMushroom className="bottom-[32px] right-[4%] scale-[0.8]" colorTheme="yellow" />

          {/* Active Player and Buddy Sprites */}
          <BouncingToad className="bottom-[32px] left-[21%] scale-[0.75] md:scale-[0.85] origin-bottom" />
          <BouncingGreenHero className="bottom-[32px] right-[21%] scale-[0.85] md:scale-[0.95] origin-bottom" />

          {/* Waddling Monster Sprites (Goomba & green shell) along bottom grassground */}
          <BouncingGoomba className="bottom-[32px] left-[42%] scale-[0.7] md:scale-[0.85] origin-bottom" />
          <BouncingShell className="bottom-[32px] right-[42%] scale-[0.75] md:scale-[0.9] origin-bottom" />

          {/* Scattered drifting gold coins along the grass ground */}
          <SpinningCoin className="bottom-[42px] left-[9%] scale-[0.8]" delay="150ms" />
          <SpinningCoin className="bottom-[36px] left-[36%] scale-[0.75]" delay="500ms" />
          <SpinningCoin className="bottom-[38px] right-[35%] scale-[0.8]" delay="900ms" />
          <SpinningCoin className="bottom-[44px] right-[10%] scale-[0.85]" delay="300ms" />

          {/* Running ground layer full width */}
          <div>
            {/* Grass turf upper level with floral highlights */}
            <div className="h-[12px] bg-[#4CAF50] border-t-4 border-[#3E2723] relative flex items-center justify-around">
              <div className="w-1.5 h-1.5 bg-[#FFF] rounded-full" />
              <div className="w-2 h-1.5 bg-[#FFEB3B] rounded-full" />
              <div className="w-1.5 h-1.5 bg-[#FF4081] rounded-full" />
              <div className="w-2 h-1.5 bg-[#00E676] rounded-full hidden md:block" />
              <div className="w-1.5 h-1.5 bg-[#29B6F6] rounded-full hidden lg:block" />
            </div>
            {/* Brown dirt lower level */}
            <div className="h-[24px] lg:h-[32px] bg-[#795548] border-t-[3px] border-[#3E2723] relative">
              <div className="absolute inset-0 flex flex-wrap gap-3 p-1 overflow-hidden opacity-35">
                {[...Array(30)].map((_, gdIdx) => (
                  <div key={gdIdx} className="w-[12px] h-[4px] bg-[#5D4037] rounded-sm" />
                ))}
              </div>
            </div>
          </div>

          {/* Brand logo mimic at the extreme bottom bar */}
          <div className="bg-[#100B1A] border-t-[3px] border-[#3E2723] py-2 px-4 w-full text-center flex flex-col md:flex-row items-center justify-between gap-1 text-white font-mono z-10 relative overflow-hidden">
            <span className="text-[9px] text-[#A1887F] font-bold uppercase tracking-widest">
              ★ REGISTRATION No. 1989-1996 CASSETTE LOADED ★
            </span>
            <span className="text-[8px] text-yellow-400 font-bold uppercase tracking-[0.2em] hidden md:inline ml-auto mr-4">
              INSERT COIN TO ACTIVATE THE RETRO WORLD [60 FPS CRT CHASSIS]
            </span>
          </div>
        </div>

      </div>
    );
  }

  // Render Config/Setup Screen
  if (gameStage === "config") {
    return (
      <div className="min-h-screen bg-[#7CA8FC] text-[#3E2723] flex flex-col font-sans selection:bg-[#E53935] selection:text-white relative overflow-hidden transition-all duration-300">
        <div className="absolute top-12 left-10 w-24 h-8 bg-white/70 rounded-full blur-[1px] pointer-events-none cloud-float-l select-none hidden md:block" />
        <div className="absolute top-24 right-16 w-32 h-10 bg-white/75 rounded-full blur-[1px] pointer-events-none cloud-float-r select-none hidden md:block" />

        <div className="flex-1 max-w-5xl lg:max-w-6xl mx-auto w-full px-4 sm:px-6 md:px-8 py-5 sm:py-8 md:py-10 flex flex-col justify-center relative z-10">
          <div className="retro-board !rounded-[32px] sm:!rounded-[44px] p-5 sm:p-8 md:p-10 relative overflow-hidden animate-fade-in border-[5px] sm:border-[6px] shadow-[8px_8px_0px_#3E2723]">
            <div className="absolute top-0 right-0 w-48 h-48 bg-[#FFC107]/10 rounded-full blur-3xl pointer-events-none" />
            
            <div className="border-b-[5px] border-dashed border-[#3E2723]/25 pb-4 mb-6 text-center">
              <span className="text-xs sm:text-sm font-mono font-black tracking-[0.2em] text-[#B58A63] uppercase">🚨 CHAMPIONSHIP REGISTER</span>
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-black font-mono tracking-widest text-[#3E2723] uppercase mt-2 mb-1">
                HERO BIO &amp; GEAR SETUP
              </h2>
              <p className="text-xs sm:text-sm font-mono text-slate-500 mt-1 uppercase font-black tracking-wide leading-relaxed">
                Configure your challenger status before launching into the levels
              </p>
            </div>

            <div className="flex flex-col gap-6 sm:gap-8">
              
              {/* Group 1: Bottom/Top two side-by-side modules */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6 md:gap-8">
                
                {/* Left: CHALLENGER IDENTIFIER (NAME) */}
                <div className="flex flex-col gap-2 font-mono">
                  <label className="text-xs sm:text-sm font-mono font-black text-[#6D4C41] uppercase tracking-wide flex items-center gap-2">
                    <User className="w-5 h-5 text-[#E53935]" /> Challenger Identifier (Name):
                  </label>
                  <input
                    type="text"
                    value={playerName}
                    onChange={(e) => setPlayerName(e.target.value.slice(0, 18))}
                    className="w-full bg-[#FFF] border-4 border-[#3E2723] rounded-2xl py-3 px-5 font-mono text-sm sm:text-base text-[#3E2723] font-black shadow-[4px_4px_0px_#3E2723] focus:outline-none focus:ring-4 focus:ring-[#E53935] transition-all"
                    placeholder="Enter Challenger ID Name..."
                  />
                </div>

                {/* Right: CHOOSE COSTUME OUTFIT PAINT */}
                <div className="flex flex-col gap-2 font-mono">
                  <label className="text-xs sm:text-sm font-mono font-black text-[#6D4C41] uppercase tracking-wide flex items-center gap-2">
                    <Gamepad2 className="w-5 h-5 text-orange-500" /> Choose Costume Outfit Paint:
                  </label>
                  <div className="grid grid-cols-2 gap-3 sm:gap-4">
                    {[
                      { id: "green", name: "Emerald Yoshi", color: "bg-[#388E3C]", desc: "Dinosaur Guard" },
                      { id: "red", name: "Crimson Toad", color: "bg-[#D32F2F]", desc: "Mushroom Explorer" },
                      { id: "blue", name: "Retro Blue", color: "bg-[#1976D2]", desc: "Cosmic Mariner" },
                      { id: "yellow", name: "Golden Star", color: "bg-[#FBC02D]", desc: "Galaxy Supercharger" }
                    ].map((o) => (
                      <button
                        key={o.id}
                        type="button"
                        onClick={() => {
                          setPlayerThemeColor(o.id as any);
                          synths.playCoin();
                        }}
                        className={`p-3 sm:p-3.5 rounded-2xl border-4 flex flex-col text-left cursor-pointer transition-all duration-200 shadow-[4px_4px_0px_#3E2723] ${
                          playerThemeColor === o.id
                            ? "bg-[#FFF1D6] border-[#3E2723] scale-[1.03]"
                            : "bg-[#FFF]/40 border-dashed border-[#A1887F] hover:bg-[#FFF]/80 hover:border-[#3E2723] hover:scale-[1.02] active:scale-[0.98]"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <div className={`w-3.5 h-3.5 rounded-full border-2 border-[#3E2723] shrink-0 ${o.color}`} />
                          <span className="text-xs font-black truncate uppercase leading-none">{o.name}</span>
                        </div>
                        <span className="text-[10px] text-slate-500 font-bold tracking-tight uppercase mt-2 leading-none">{o.desc}</span>
                      </button>
                    ))}
                  </div>
                </div>

              </div>

              {/* Group 2 & Right Module: Lives, Environments, Preview */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8 md:gap-10 items-stretch">
                
                {/* Left 2 Cols: Lives and Environment Style */}
                <div className="lg:col-span-2 flex flex-col gap-5 sm:gap-6">
                  
                  {/* SELECT INITIAL LIVES STOCK */}
                  <div className="flex flex-col gap-2 font-mono">
                    <label className="text-xs sm:text-sm font-mono font-black text-[#6D4C41] uppercase tracking-wide flex items-center gap-2">
                      <Shield className="w-5 h-5 text-[#4CAF50]" /> Select Initial Lives Stock:
                    </label>
                    <div className="flex flex-col sm:flex-row justify-between gap-2.5 sm:gap-3 bg-[#FFF2D7] p-2.5 sm:p-3 rounded-2xl border-4 border-[#3E2723] font-mono shadow-[4px_4px_0px_#3E2723]">
                      {[
                        { value: 1, label: "Hardcore (1 ❤️)" },
                        { value: 3, label: "Classic (3 ❤️)" },
                        { value: 5, label: "Normal (5 ❤️)" },
                        { value: 10, label: "Easy (10 ❤️)" }
                      ].map((lv) => (
                        <button
                          key={lv.value}
                          type="button"
                          onClick={() => {
                            setInitialLives(lv.value);
                            synths.playCoin();
                          }}
                          className={`flex-1 py-2 sm:py-2.5 px-2 rounded-xl text-xs font-mono font-black tracking-tight uppercase transition-all cursor-pointer border-3 ${
                            initialLives === lv.value
                              ? "bg-[#E53935] text-white border-[#3E2723] shadow-[2px_2px_0_0_#3E2723] scale-[1.03]"
                              : "bg-[#FFF] text-[#7A5B43] border-[#3E2723]/30 hover:bg-[#FFF]/90 hover:text-[#3E2723] hover:border-[#3E2723]"
                          }`}
                        >
                          {lv.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* SELECT ACTIVE ENVIRONMENT STYLE */}
                  <div className="flex flex-col gap-2 font-mono">
                    <label className="text-xs sm:text-sm font-mono font-black text-[#6D4C41] uppercase tracking-wide flex items-center gap-2">
                      <Shuffle className="w-5 h-5 text-[#FF9800]" /> Select Active Environment Style:
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3.5 font-mono">
                      {[
                        { id: "hills", name: "Hills Sky", desc: "Sunny Grasslands", color: "bg-[#7CA8FC]" },
                        { id: "circus", name: "Variety Park", desc: "Circus Tent Backdrop", color: "bg-[#E040FB]" },
                        { id: "city", name: "Drama Tower", desc: "City High-Rise", color: "bg-[#0288D1]" },
                        { id: "treehouse", name: "Forest", desc: "Lush Treehouse", color: "bg-[#4CAF50]" },
                        { id: "sunset", name: "Sunset Valley", desc: "Golden Afterglow", color: "bg-[#FD8A5F]" },
                        { id: "night", name: "Cosmos Night", desc: "Galaxy Stars", color: "bg-[#1C1F30]" },
                        { id: "cave", name: "Sub-Cave", desc: "Magma Dungeon", color: "bg-[#1E2E41]" }
                      ].map((th) => (
                        <button
                          key={th.id}
                          type="button"
                          onClick={() => {
                            setSelectedTheme(th.id as LevelBackground);
                            setBackground(th.id as LevelBackground);
                            synths.playCoin();
                          }}
                          className={`p-3 sm:p-3.5 rounded-2xl border-4 flex flex-col cursor-pointer transition-all duration-200 shadow-[4px_4px_0px_#3E2723] ${
                            selectedTheme === th.id
                              ? "bg-[#FFF1D6] border-[#3E2723] scale-[1.03]"
                              : "bg-[#FFF]/40 border-dashed border-[#A1887F] hover:bg-[#FFF]/80 hover:border-[#3E2723] hover:scale-[1.02] active:scale-[0.98]"
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <div className={`w-4 h-4 rounded-full border-2 border-[#3E2723] ${th.color}`} />
                            <span className="text-xs font-black truncate uppercase leading-none">{th.name}</span>
                          </div>
                          <span className="text-[10px] text-slate-500 font-bold tracking-tight uppercase mt-2 leading-none">{th.desc}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                </div>

                {/* Right 1 Col: CHARACTER CHIP PREVIEW */}
                <div className="lg:col-span-1 flex">
                  <div className="bg-[#FFF2D7] border-4 rounded-[28px] border-[#3E2723] p-4 sm:p-5 flex flex-col justify-between items-center shadow-[4px_4px_0px_#3E2723] relative overflow-hidden min-h-[220px] sm:min-h-[260px] select-none font-mono flex-1">
                    <div className="absolute top-4 text-xs font-mono font-black text-[#7C5A37] uppercase tracking-widest">
                      👾 CHARACTER CHIP PREVIEW
                    </div>

                    <div className="my-auto transform scale-[1.3] sm:scale-[1.6] md:scale-[1.8] transition-all duration-300 py-6 flex flex-col items-center justify-center">
                      <PixelAvatar playerThemeColor={playerThemeColor} />
                    </div>

                    <span className="text-xs font-mono font-black text-[#5D4037] uppercase tracking-wider bg-white/70 border-3 border-[#3E2723] px-3 py-1.5 rounded-xl shadow-[3px_3px_0_0_#3E2723]">
                      {playerThemeColor} Outfit Locked
                    </span>
                  </div>
                </div>

              </div>

            </div>

            {/* A massive spacing above the two buttons */}
            <div className="w-full h-1.5 bg-[#3E2723]/10 my-6 sm:my-8 rounded" />

            {/* Bottom Button Bar */}
            <div className="flex flex-col sm:flex-row gap-5 items-stretch sm:items-center">
              <button
                type="button"
                onClick={() => {
                  synths.playBreak();
                  setGameStage("title");
                }}
                className="py-3 px-6 font-mono text-xs font-black uppercase text-[#8C6D53] border-3 border-[#3E2723] bg-white rounded-2xl hover:bg-[#F5F5F5] cursor-pointer shadow-[2px_2px_0_0_#3E2723]"
              >
                ◀ BACK TO TITLE
              </button>

              <button
                type="button"
                onClick={() => {
                  setGameStage("game");
                  setGameSubView("map");
                  synths.playCoin();
                  synths.startBGM();
                  setMusicPlaying(true);
                }}
                className="flex-1 py-3.5 px-6 rounded-2xl bg-[#4CAF50] text-[#FFFFFF] font-mono text-xs font-black uppercase tracking-widest border-4 border-[#3E2723] shadow-[0_5px_0px_0px_#3E2723] hover:shadow-[0_1px_0px_0px_#3E2723] hover:translate-y-[4px] active:translate-y-[5px] transition-all cursor-pointer text-center font-bold"
              >
                🎮 CONFIRM PRESETS & START PLAYING!
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // --- Active Gameplay Station Layout ---
  return (
    <div className={`min-h-screen ${gameSubView === "gameplay" ? "bg-slate-950" : "bg-[#7CA8FC]"} text-[#3E2723] flex flex-col font-sans selection:bg-[#E53935] selection:text-white relative overflow-hidden`}>
      
      {/* BEAUTIFUL FLOATING PIXEL CLOUDS FOR RETRO BACKGROUND FEEL */}
      {gameSubView !== "gameplay" && (
        <>
          <div className="absolute top-12 left-10 w-24 h-8 bg-white/70 rounded-full blur-[1px] pointer-events-none cloud-float-l select-none hidden md:block" />
          <div className="absolute top-24 right-16 w-32 h-10 bg-white/75 rounded-full blur-[1px] pointer-events-none cloud-float-r select-none hidden md:block" />
          <div className="absolute top-[320px] left-12 w-20 h-7 bg-white/45 rounded-full blur-[2px] pointer-events-none cloud-float-l select-none hidden lg:block" />
          <div className="absolute top-[500px] right-24 w-28 h-9 bg-white/60 rounded-full blur-[1px] pointer-events-none cloud-float-r select-none hidden lg:block" />
        </>
      )}

      {/* RETHINKED ARCADE HEADER EXCLUSIVELY DESIGNED FOR PLAYERS */}
      {gameSubView !== "gameplay" && (
        <header className="bg-[#FFF8EB] border-b-6 border-[#3E2723] py-4 px-6 md:px-8 shadow-[0_5px_0_0_#3E2723] sticky top-0 z-30">
          <div className="max-w-[1950px] w-[98%] mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
            
            <div className="flex items-center gap-3">
              <div className="flex bg-[#FFD54F]/20 p-2 border-3 border-[#3E2723] rounded-2xl shadow-[2px_2px_0px_#3E2723]">
                <PixelAvatar playerThemeColor={playerThemeColor} />
              </div>
              
              <div className="flex flex-col">
                <div className="flex items-center gap-2">
                  <h1 className="text-xs sm:text-sm font-black font-mono uppercase tracking-widest text-slate-500 leading-none">
                    ACTIVE CHALLENGER:
                  </h1>
                  <span className="text-white text-[10px] sm:text-xs bg-[#E53935] px-2.5 py-0.5 rounded-md border border-[#3E2723] font-mono font-black shadow-[1px_1px_0px_#3E2723]">
                    {playerName.toUpperCase()}
                  </span>
                </div>
                <h2 className="text-lg sm:text-xl md:text-2xl font-black font-sans tracking-wide text-[#3E2723] uppercase mt-1">
                  Super Retro Adventures
                </h2>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              {/* Environment Indicator Stamp */}
              <div className="flex items-center gap-2 bg-[#FFF1D6] px-3.5 py-2 rounded-xl border-3 border-[#3E2723] shadow-[2px_2px_0px_#3E2723] text-xs font-black font-mono">
                <span className="text-sm">🏜️</span>
                <span className="uppercase">THEME: {background.toUpperCase()}</span>
              </div>

              {/* Sound Toggle */}
              <button
                onClick={handleToggleSound}
                className="p-2.5 border-3 border-[#3E2723] bg-white rounded-xl shadow-[2px_2px_0px_#3E2723] hover:bg-[#F5F5F5] transition-all cursor-pointer flex items-center justify-center text-[#3E2723]"
                title={soundMuted ? "Unmute game acoustics" : "Mute game acoustics"}
              >
                <Volume2 className={`w-4 h-4 ${soundMuted ? "opacity-30" : "opacity-100"}`} />
              </button>

              {/* Retro music / BGM Toggle */}
              <button
                onClick={handleToggleMusic}
                className={`p-2.5 border-3 border-[#3E2723] rounded-xl shadow-[2px_2px_0px_#3E2723] transition-all cursor-pointer flex items-center justify-center ${
                  musicPlaying 
                    ? "bg-[#FFEB3B] text-[#3E2723] hover:bg-[#FDD835]" 
                    : "bg-white text-slate-400 hover:bg-[#F5F5F5]"
                }`}
                title={musicPlaying ? "Pause retro chiptune loop music" : "Play retro chiptune loop music"}
              >
                <Music className={`w-4 h-4 ${musicPlaying ? "animate-pulse" : "opacity-60"}`} />
              </button>

              {gameSubView === "gameplay" && (
                <button
                  onClick={() => {
                    setGameSubView("map");
                    synths.playCoin();
                  }}
                  className="flex items-center gap-2 bg-[#FFB300] hover:bg-[#FF9F00] text-[#3E2723] px-4 py-2.5 rounded-xl border-3 border-[#3E2723] shadow-[2px_2px_0px_#3E2723] font-mono font-black text-xs cursor-pointer uppercase transition-all animate-fade-in"
                >
                  🗺️ WORLD MAP
                </button>
              )}

              <div className="hidden sm:block w-[1.5px] h-6 bg-[#3E2723]/20 rounded" />

              <button
                onClick={() => {
                  setGameStage("config");
                  synths.playCoin();
                }}
                className="flex items-center gap-2 bg-[#FFF] px-4.5 py-2.5 rounded-xl border-3 border-[#3E2723] shadow-[2px_2px_0px_#3E2723] hover:bg-[#FFF2D7] text-[#3E2723] font-mono font-black text-xs cursor-pointer uppercase transition-all"
              >
                ◀ CHOOSE CHARACTER
              </button>
            </div>
          </div>
        </header>
      )}

      {/* CORE PLAYLAND INTERFACE */}
      <main className={`flex-1 ${gameSubView === "gameplay" ? "p-0 max-w-none" : "p-4 sm:p-6 md:p-8 max-w-[1950px] w-[98%]"} w-full flex flex-col items-center justify-start z-10`}>
        <AnimatePresence mode="wait">
          {gameSubView === "map" ? (
            <motion.div
              key="map-subview"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.2 }}
              className="w-full"
            >
              {/* LEADING PROGRESSION CONTROLLER & STATS CARD: INTERACTIVE RETRO WORLD MAP OVERWORLD SELECTOR */}
              <section id="level-selection-section" className="retro-board !rounded-[32px] sm:!rounded-[44px] p-6 sm:p-10 md:p-12 relative overflow-hidden w-full border-[5px] sm:border-[6px] shadow-[8px_8px_0px_#3E2723]">
                <div className="absolute top-0 right-0 w-48 h-48 bg-[#FFC107]/10 rounded-full blur-3xl pointer-events-none" />
                
                <div className="border-b-[5px] border-dashed border-[#3E2723]/20 pb-5 mb-8 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <span className="text-xs sm:text-sm uppercase font-mono font-black tracking-widest text-[#E53935] flex items-center gap-2 leading-none">
                      <Map className="w-5 h-5 text-[#E53935] animate-bounce" /> Super World Select Board
                    </span>
                    <h3 className="text-xl sm:text-2xl md:text-3xl font-black font-mono text-[#3E2723] uppercase tracking-wider mt-2">
                      🗺️ Classic Overworld Select Screen (16-Bit Style)
                    </h3>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs sm:text-sm font-mono font-black text-slate-500 uppercase">PROTAGONIST OUTPOST:</span>
                    <span className="text-white text-xs sm:text-sm bg-[#388E3C] px-3.5 py-1.5 rounded-xl border-3 border-[#3E2723] font-mono font-black shadow-[2.5px_2.5px_0px_#3E2723] uppercase">
                      World {WORLD_REGIONS.find((r) => r.levels.includes(activeCampaignLevel))?.id || 1}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-10 lg:gap-12 items-stretch">
                  {/* LEFT COLUMN: THE REALISTIC BEZEL CRT WORLD MAP INTERACTIVE VIEWPORT */}
                  <div className="lg:col-span-7 flex flex-col gap-6">
                    <div className="relative border-[6px] sm:border-[8px] border-[#3E2723] rounded-3xl overflow-hidden shadow-[6px_6px_0px_#3E2723] sm:shadow-[8px_8px_0px_#3E2723] bg-emerald-950 aspect-[16/10] select-none group">
                      <img
                        src={marioWorldMapImage}
                        alt="8-bit SNES Overworld Map"
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      
                      {/* INTERACTIVE HOTSPOT PIN-SITES (Placed on the corresponding World quadrants) */}
                      {WORLD_REGIONS.map((region) => {
                        // Determine if this region is currently being browsed/active
                        const isBrowsed = region.levels.includes(activeCampaignLevel);
                        // Check coordinates on custom 16:10 grid
                        const positions = [
                          { left: "16%", top: "22%" }, // World 1 (Movie Universe: top-left red castle)
                          { left: "75%", top: "22%" }, // World 2 (Variety Park: top-right circus)
                          { left: "16%", top: "68%" }, // World 3 (Drama Tower: bottom-left skyscraper)
                          { left: "75%", top: "68%" }  // World 4 (Cartoon Forest: bottom-right treehouse)
                        ];
                        const pos = positions[region.id - 1];

                        return (
                          <button
                            key={region.id}
                            onClick={() => {
                              synths.playCoin();
                              // Auto-select the first stage of that world and transite to gameplay
                              handleSelectCampaignLevel(region.levels[0]);
                              setGameSubView("gameplay");
                            }}
                            type="button"
                            style={{ left: pos.left, top: pos.top }}
                            className={`absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-20 cursor-pointer p-1 group/pin`}
                          >
                            {/* Flashing Pulse Ring underneath node */}
                            <span className={`absolute inline-flex h-12 w-12 sm:h-14 sm:w-14 rounded-full opacity-60 animate-ping ${isBrowsed ? 'bg-[#FFEB3B]' : 'bg-white/40 group-hover/pin:bg-[#FFD54F]'}`} />
                            
                            {/* Actual Landmark Pin Node */}
                            <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full border-3 border-[#3E2723] flex items-center justify-center text-base sm:text-lg shadow-[2.5px_2.5px_0px_#3E2723] transition-all duration-200 transform group-hover/pin:scale-110 ${
                              isBrowsed 
                                ? "bg-[#FFEB3B] text-[#3E2723] animate-bounce" 
                                : "bg-[#FFF8EB] text-[#8D6E63] hover:bg-[#FFF] hover:text-[#3E2723]"
                            }`}>
                              ⭐
                            </div>

                            {/* Display Label Badge matching the legendary names */}
                            <div className={`mt-2 px-2.5 py-1 rounded-lg border-2 border-[#3E2723] font-mono text-[9px] sm:text-[10px] font-black tracking-widest uppercase whitespace-nowrap shadow-[2px_2px_0px_#3E2723] transition-all ${
                              isBrowsed 
                                ? "bg-[#E53935] text-white" 
                                : "bg-[#3E2723] text-[#FFF8EB] group-hover/pin:bg-[#6D4C41]"
                            }`}>
                              {region.name.split(":")[0]}
                            </div>

                            {/* Protagonist Avatar standing on active node! */}
                            {isBrowsed && (
                              <div className="absolute -top-11 scale-95 sm:scale-[1.1] pointer-events-none drop-shadow-[2.5px_2.5px_0_rgba(0,0,0,0.55)]">
                                <PixelAvatar playerThemeColor={playerThemeColor} />
                              </div>
                            )}
                          </button>
                        );
                      })}

                      {/* Sky overlay clouds drifting */}
                      <div className="absolute top-4 left-6 pointer-events-none animate-pulse w-8 h-3 bg-white/25 rounded-full" />
                      <div className="absolute bottom-6 right-12 pointer-events-none animate-pulse w-10 h-4 bg-white/10 rounded-full" />
                    </div>

                    {/* Informative Map Legend Footer */}
                    <div className="bg-[#FFF2D7] py-4 px-6 rounded-2xl border-4 border-[#3E2723] text-center font-mono text-xs sm:text-sm font-black text-[#8D6E63] tracking-wide uppercase shadow-[4px_4px_0px_#3E2723]">
                      💡 CLICK ON WORLD MAP PINS OR CHOOSE STAGE ROUTES TO LAUNCH SIMULATION!
                    </div>
                  </div>

                  {/* RIGHT COLUMN: STAGE BRIEFING & WORLD COMMAND PANEL */}
                  <div className="lg:col-span-5 flex flex-col justify-between gap-6">
                    {(() => {
                      const activeRegion = WORLD_REGIONS.find(r => r.levels.includes(activeCampaignLevel)) || WORLD_REGIONS[0];
                      const currentLvlDef = CAMPAIGN_LEVELS[activeCampaignLevel - 1];

                      return (
                        <div className="bg-[#FAF4E8] rounded-3xl border-[5px] sm:border-[6px] border-[#3E2723] p-6 sm:p-8 shadow-[6px_6px_0_0_#3E2723] sm:shadow-[8px_8px_0_0_#3E2723] flex-1 flex flex-col justify-between relative overflow-hidden">
                          
                          {/* Retro Map Tag Label */}
                          <div className="mb-5">
                            <div className="flex items-center justify-between gap-3">
                              <span className="text-xs font-mono font-black text-[#B58A63] uppercase bg-white/70 border-2 border-[#3E2723]/15 px-3 py-1 rounded-lg">
                                🌍 CURRENT RETRO SECTOR
                              </span>
                              <span className={`text-[10px] sm:text-xs font-mono px-3 py-1 rounded-lg border-2 border-[#3E2723]/30 font-black uppercase shadow-[1.5px_1.5px_0_0_#3E2723] ${activeRegion.badgeColor}`}>
                                {activeRegion.landmark}
                              </span>
                            </div>
                            <h4 className="text-lg sm:text-xl md:text-2xl font-mono font-black text-[#E53935] uppercase mt-3">
                              {activeRegion.name}
                            </h4>
                            <p className="text-xs sm:text-sm font-mono text-slate-500 font-bold leading-relaxed mt-2 uppercase">
                              {activeRegion.description}
                            </p>
                          </div>

                          {/* Selected Stage Status Board */}
                          <div className="bg-[#FFF8EB] border-4 border-[#3E2723] p-4.5 sm:p-5 rounded-2xl mb-5 relative z-10 shadow-inner">
                            <div className="flex justify-between items-start gap-4 mb-3">
                              <div>
                                <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest block mb-0.5">ACTIVE ROUTE</span>
                                <h5 className="text-sm sm:text-base font-black font-mono text-[#3E2723] uppercase leading-tight">
                                  STAGE {activeCampaignLevel}: {currentLvlDef?.name}
                                </h5>
                              </div>
                              <span className={`text-[10px] sm:text-xs px-3 py-1 rounded-lg shadow-[2px_2px_0_0_#3E2723] border-2 border-[#3E2723] font-mono font-black uppercase text-white ${currentLvlDef?.badgeColor}`}>
                                {currentLvlDef?.difficultyText}
                              </span>
                            </div>
                            <p className="text-xs sm:text-sm font-slate-600 font-mono leading-relaxed font-semibold">
                              {currentLvlDef?.description}
                            </p>
                          </div>

                          {/* List of Stage Routes in this specific World */}
                          <div className="flex flex-col gap-3 mb-6">
                            <span className="text-xs font-mono font-bold text-slate-500 uppercase tracking-widest pl-1">Stage Routes in this Landmark:</span>
                            {activeRegion.levels.map((levelIndex) => {
                              const levelData = CAMPAIGN_LEVELS[levelIndex - 1];
                              const isLevelActive = levelIndex === activeCampaignLevel;
                              const isLevelUnlocked = levelIndex <= unlockedLevel;
                              const isLevelCompleted = levelIndex < unlockedLevel;

                              return (
                                <button
                                  key={levelIndex}
                                  disabled={!isLevelUnlocked}
                                  onClick={() => {
                                    handleSelectCampaignLevel(levelIndex);
                                    setGameSubView("gameplay");
                                  }}
                                  type="button"
                                  className={`w-full p-3.5 sm:p-4 rounded-2xl border-4 flex items-center justify-between text-left cursor-pointer transition-all ${
                                    isLevelActive
                                      ? "bg-[#FFF1D6] border-[#3E2723] shadow-[4px_4px_0px_#3E2723] scale-[1.01]"
                                      : isLevelUnlocked
                                      ? "bg-white border-dashed border-[#A1887F]/60 hover:bg-white hover:border-[#3E2723] hover:scale-[1.01]"
                                      : "bg-slate-200/50 border-dashed border-slate-300 opacity-65 cursor-not-allowed"
                                  }`}
                                >
                                  <div className="flex items-center gap-3">
                                    <div className={`w-8 h-8 rounded-xl border-3 font-mono text-xs font-black flex items-center justify-center shrink-0 ${
                                      isLevelActive
                                        ? "bg-[#E53935] text-white border-[#3E2723]"
                                        : isLevelCompleted
                                        ? "bg-[#81C784] text-[#1B5E20] border-[#3E2723]"
                                        : isLevelUnlocked
                                        ? "bg-amber-100 text-[#3E2723] border-[#3E2723]"
                                        : "bg-slate-300 text-slate-500 border-slate-400"
                                    }`}>
                                      {isLevelCompleted ? "✓" : levelIndex}
                                    </div>
                                    <div className="flex flex-col">
                                      <span className={`text-[11px] sm:text-xs font-black font-mono uppercase ${isLevelActive ? 'text-[#3E2723]' : 'text-slate-700'}`}>
                                        Stage {levelIndex}: {levelData?.name}
                                      </span>
                                      <span className="text-[9px] sm:text-[10px] text-slate-500 font-bold uppercase font-mono leading-none mt-1">
                                        {levelData?.difficultyText} Route
                                      </span>
                                    </div>
                                  </div>

                                  <div className="shrink-0 flex items-center">
                                    {isLevelUnlocked ? (
                                      <span className={`text-xs font-black font-mono transition-all ${isLevelActive ? 'text-[#E53935]' : 'text-slate-400'}`}>
                                        {isLevelActive ? "PLAYING ⚔️" : "READY ▶"}
                                      </span>
                                    ) : (
                                      <Lock className="w-4 h-4 text-slate-400" />
                                    )}
                                  </div>
                                </button>
                              );
                            })}
                          </div>

                          {/* Quick Launch Button directly entering gameplay */}
                          <button
                            onClick={() => {
                              synths.playCoin();
                              setGameSubView("gameplay");
                            }}
                            type="button"
                            className="w-full py-4 px-6 rounded-2xl bg-[#E53935] text-white font-mono text-xs sm:text-sm font-black uppercase tracking-widest border-4 border-[#3E2723] shadow-[0_6px_0px_0px_#3E2723] hover:shadow-[0_1.5px_0px_0px_#3E2723] hover:translate-y-[4.5px] active:translate-y-[6px] transition-all cursor-pointer flex items-center justify-center gap-2"
                          >
                            <Play className="w-4 h-4 fill-current shrink-0" /> LAUNCH SIMULATION MONITOR
                          </button>

                        </div>
                      );
                    })()}
                  </div>
                </div>
              </section>
            </motion.div>
          ) : (
            <motion.div
              key="gameplay-subview"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="w-full h-screen"
            >
              {/* STATE 2: FULL SCREEN GAMEPLAY VIEW */}
              <div id="arcade-monitor-station" className="w-full h-full">
                <LevelCanvas
                  playbackMode="playing" // Locked playing mode
                  background={background}
                  grid={grid}
                  onChangeGrid={(r, c, tileId) => {
                    setGrid((prev) => {
                      const next = prev.map((row) => [...row]);
                      if (r >= 0 && r < next.length && c >= 0 && c < next[r].length) {
                        next[r][c] = tileId;
                      }
                      return next;
                    });
                  }}
                  onClearGrid={() => {
                    setGrid(getCampaignLevelGrid(activeCampaignLevel));
                  }}
                  activePaintId="grass_top"
                  tileDefs={tileDefs}
                  monsterDefs={monsterDefs}
                  soundMuted={soundMuted}
                  onToggleSound={handleToggleSound}
                  onSelectTile={() => {}}
                  onSelectMonster={() => {}}
                  campaignMode={true}
                  activeCampaignLevel={activeCampaignLevel}
                  unlockedLevel={unlockedLevel}
                  onUnlockNextLevel={handleUnlockNextLevel}
                  onSelectCampaignLevel={handleSelectCampaignLevel}
                  playerThemeColor={playerThemeColor}
                  initialLivesSetting={initialLives}
                  onTogglePlayback={() => {}}
                  onReturnToMap={() => setGameSubView("map")}
                  playerName={playerName}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* FOOTER METADATA */}
      {gameSubView !== "gameplay" && (
        <footer className="bg-[#FFF8EB] border-t-4 border-[#3E2723] py-5 px-6 mt-10">
          <div className="max-w-[1950px] w-[98%] mx-auto flex flex-col md:flex-row justify-between items-center gap-3 text-slate-500 text-[10px] font-mono font-bold uppercase">
            <div className="text-[#3E2723]/70 text-xs">
              &copy; {new Date().getFullYear()} Retro Platformer Quest. All simulation modules active.
            </div>
            <div className="flex gap-4">
              <span className="flex items-center gap-1 text-[#E53935] text-xs">
                ⭐ FULL ENGINE SIMULATION CORE
              </span>
              <span className="text-[#3E2723]/60 text-xs">Pure Player Experience</span>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}
