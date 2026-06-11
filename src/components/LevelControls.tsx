/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { TileDefinition, PlaybackMode, LevelBackground } from "../types";
import { Play, PenTool, LayoutTemplate, Volume2, VolumeX, RefreshCw, Trash2, Sunset, TreePine, Moon, Flame, Tent, Building2 } from "lucide-react";

interface LevelControlsProps {
  playbackMode: PlaybackMode;
  onTogglePlayback: () => void;
  background: LevelBackground;
  onChangeBackground: (bg: LevelBackground) => void;
  activePaintId: string;
  onSelectPaintTile: (tileId: string) => void;
  tileDefs: TileDefinition[];
  onClearGrid: () => void;
  onApplyPreset: (presetType: "empty" | "overworld" | "cave" | "castle") => void;
  soundMuted: boolean;
  onToggleSound: () => void;
  campaignMode: boolean;
}

export default function LevelControls({
  playbackMode,
  onTogglePlayback,
  background,
  onChangeBackground,
  activePaintId,
  onSelectPaintTile,
  tileDefs,
  onClearGrid,
  onApplyPreset,
  soundMuted,
  onToggleSound,
  campaignMode
}: LevelControlsProps) {

  // Paint Palette renderer (omits eraser as it's selected individually or represents empty)
  const paintableTiles = tileDefs.filter((t) => t.id !== "empty");

  return (
    <div className="retro-board p-5 flex flex-col gap-5">
      {/* 1. Core State Toggle Playback */}
      <div className="flex gap-3">
        <button
          onClick={onTogglePlayback}
          id="toggle-playback-btn"
          className={`flex-1 py-3 px-4 font-black uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-all border-3 text-xs ${
            playbackMode === "playing"
              ? "retro-btn-red"
              : "retro-btn-green"
          }`}
          title={playbackMode === "playing" ? "Pause game simulation and enter Level Painting mode" : "Boot physics engine and play customized level course!"}
        >
          {playbackMode === "playing" ? (
            <>
              <PenTool className="w-4.5 h-4.5 animate-bounce" /> STOP: PAINT LEVEL
            </>
          ) : (
            <>
              <Play className="w-5 h-5 fill-current animate-pulse" /> PLAY LEVEL COURSE
            </>
          )}
        </button>
 
        {/* Mute button */}
        <button
          onClick={onToggleSound}
          id="sound-mute-btn"
          className={`px-4 rounded-xl border-3 transition-all flex items-center justify-center cursor-pointer ${
            soundMuted
              ? "bg-[#FFCDD2] border-[#3E2723] text-[#D32F2F] shadow-[1.5px_1.5px_0px_#3E2723]"
              : "bg-[#FFF] border-[#3E2723] text-[#3E2723] shadow-[1.5px_1.5px_0px_#3E2723] hover:bg-[#F5F5F5]"
          }`}
          title={soundMuted ? "Unmute Retro sound effects" : "Mute Sound effects"}
        >
          {soundMuted ? <VolumeX className="w-4.5 h-4.5" /> : <Volume2 className="w-4.5 h-4.5 text-yellow-500 animate-bounce" />}
        </button>
      </div>
 
      {/* Dynamic lock overlay wrapper */}
      <div className="relative flex flex-col gap-5">
        {campaignMode && (
          <div className="absolute inset-0 bg-[#FFF5E6]/95 z-10 rounded-xl border-3 border-[#3E2723] flex flex-col justify-center items-center p-5 text-center shadow-lg">
            <span className="text-[28px] mb-2 animate-bounce">🎮</span>
            <h4 className="text-[11px] uppercase font-mono font-black tracking-widest text-[#E53935]">
              Campaign Layout Protected
            </h4>
            <p className="text-[10px] font-mono text-[#5D4037] leading-relaxed max-w-[220px] mt-1.5 font-bold">
              The level layout, gaps, and enemy positions are custom designed for this level-breaking segment!
            </p>
            <p className="retro-btn-green text-[10px] text-white mt-4 font-black px-4 py-1.5 rounded-xl animate-pulse">
              Press ➔ PLAY COURSE!
            </p>
            <span className="text-[8px] font-mono text-slate-500 mt-4 border-2 border-[#3E2723] px-2.5 py-0.5 rounded bg-[#FFF9EE] font-bold">
              Select 'Creative Workshop' at the top to draw blocks!
            </span>
          </div>
        )}
 
        {/* 2. Paintbrush Tile Tray selection block */}
        <div className="bg-[#FFF] p-3.5 rounded-xl border-3 border-[#3E2723] shadow-inner">
          <div className="flex justify-between items-center mb-2.5">
            <span className="text-[10px] uppercase font-mono tracking-widest text-slate-500 font-extrabold">
              TILES &amp; BLOCKS PALETTE
            </span>
            <span className="text-[9px] font-mono font-black text-white bg-[#4CAF50] px-2 py-0.5 rounded-lg border-2 border-[#3E2723] uppercase">
              Active Paint
            </span>
          </div>
 
          {/* Selected Tile Info panel */}
          <div className="grid grid-cols-5 gap-2">
            {/* Eraser / Empty Tile selector first */}
            <button
              onClick={() => onSelectPaintTile("empty")}
              className={`flex flex-col items-center justify-center p-1.5 rounded-xl border-3 transition-all cursor-pointer hover:border-slate-400 ${
                activePaintId === "empty"
                  ? "border-[#E53935] bg-[#FFCDD2]/20 shadow-[2px_2px_0px_#E53935] -translate-y-0.5"
                  : "border-[#3E2723] bg-[#FFF] shadow-[1.5px_1.5px_0px_#3E2723]"
              }`}
            >
              <div className="h-6 w-6 rounded border-2 border-[#3E2723] flex items-center justify-center font-bold text-slate-500 text-[10px] bg-[#FFF9EE] uppercase select-none">
                🚫
              </div>
              <span className="text-[8px] font-mono mt-1 text-[#3E2723] font-bold truncate w-full text-center">Eraser</span>
            </button>
 
            {/* Render each block paint button with dynamic live 16-bit miniature layout! */}
            {paintableTiles.map((tile) => {
              const pixels = tile.frames[0];
              const isSelected = activePaintId === tile.id;
 
              return (
                <button
                  key={tile.id}
                  id={`paint-tile-${tile.id}`}
                  onClick={() => onSelectPaintTile(tile.id)}
                  className={`flex flex-col items-center p-1 rounded-xl border-3 transition-all cursor-pointer hover:scale-102 ${
                    isSelected
                      ? "border-[#E53935] bg-[#FFCDD2]/20 shadow-[2px_2px_0px_#E53935] -translate-y-0.5"
                      : "border-[#3E2723] bg-[#FFF] shadow-[1.5px_1.5px_0px_#3E2723] hover:bg-[#FFF9EE]"
                  }`}
                  title={tile.name}
                >
                  {/* 16-bit miniature block renderer */}
                  <div className="grid grid-cols-16 w-6 h-6 rounded border-2 border-[#3E2723] overflow-hidden bg-black/40 p-[1px] select-none">
                    {pixels.map((row, rI) =>
                      row.split("").map((c, cI) => {
                        const color = tile.palette[c] || "transparent";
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
                  <span className="text-[8px] font-mono mt-1 text-[#3E2723] font-black tracking-tighter truncate w-full text-center">
                    {tile.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
 
        {/* 3. Level Environmental Background controls */}
        <div className="bg-[#FFF] p-3 rounded-xl border-3 border-[#3E2723] shadow-inner">
          <h4 className="text-[10px] uppercase font-mono tracking-widest text-[#8D6E63] mb-2 font-black">
            PARALLAX BACKDROPS
          </h4>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={() => onChangeBackground("hills")}
              className={`py-1 px-1.5 rounded-lg border-2 text-[10px] font-mono flex items-center justify-center gap-1 cursor-pointer transition-all ${
                background === "hills"
                  ? "bg-[#4CAF50] text-white border-[#3E2723] font-bold shadow-[2px_2px_0px_#3E2723]"
                  : "border-[#3E2723] bg-[#FFF] text-[#5D4037] hover:bg-slate-50"
              }`}
            >
              <TreePine className="w-3 h-3 text-[#388E3C]" /> Hills Sky
            </button>
            <button
              onClick={() => onChangeBackground("sunset")}
              className={`py-1 px-1.5 rounded-lg border-2 text-[10px] font-mono flex items-center justify-center gap-1 cursor-pointer transition-all ${
                background === "sunset"
                  ? "bg-[#FF9800] text-white border-[#3E2723] font-bold shadow-[2px_2px_0px_#3E2723]"
                  : "border-[#3E2723] bg-[#FFF] text-[#5D4037] hover:bg-slate-50"
              }`}
            >
              <Sunset className="w-3 h-3 text-[#E65100]" /> Sunset Valley
            </button>
            <button
              onClick={() => onChangeBackground("night")}
              className={`py-1 px-1.5 rounded-lg border-2 text-[10px] font-mono flex items-center justify-center gap-1 cursor-pointer transition-all ${
                background === "night"
                  ? "bg-[#673AB7] text-white border-[#3E2723] font-bold shadow-[2px_2px_0px_#3E2723]"
                  : "border-[#3E2723] bg-[#FFF] text-[#5D4037] hover:bg-slate-50"
              }`}
            >
              <Moon className="w-3 h-3 text-yellow-300 animate-pulse" /> Cosmos Night
            </button>
            <button
              onClick={() => onChangeBackground("cave")}
              className={`py-1 px-1.5 rounded-lg border-2 text-[10px] font-mono flex items-center justify-center gap-1 cursor-pointer transition-all ${
                background === "cave"
                  ? "bg-[#795548] text-white border-[#3E2723] font-bold shadow-[2px_2px_0px_#3E2723]"
                  : "border-[#3E2723] bg-[#FFF] text-[#5D4037] hover:bg-slate-50"
              }`}
            >
              <Flame className="w-3 h-3 text-yellow-500" /> Sub-Cave
            </button>
            <button
              onClick={() => onChangeBackground("circus")}
              className={`py-1 px-1.5 rounded-lg border-2 text-[10px] font-mono flex items-center justify-center gap-1 cursor-pointer transition-all ${
                background === "circus"
                  ? "bg-[#9c27b0] text-white border-[#3E2723] font-bold shadow-[2px_2px_0px_#3E2723]"
                  : "border-[#3E2723] bg-[#FFF] text-[#5D4037] hover:bg-slate-50"
              }`}
            >
              <Tent className="w-3 h-3 text-fuchsia-500 animate-bounce" /> Variety Park
            </button>
            <button
              onClick={() => onChangeBackground("city")}
              className={`py-1 px-1.5 rounded-lg border-2 text-[10px] font-mono flex items-center justify-center gap-1 cursor-pointer transition-all ${
                background === "city"
                  ? "bg-[#0288d1] text-white border-[#3E2723] font-bold shadow-[2px_2px_0px_#3E2723]"
                  : "border-[#3E2723] bg-[#FFF] text-[#5D4037] hover:bg-slate-50"
              }`}
            >
              <Building2 className="w-3 h-3 text-blue-500 animate-pulse" /> Drama Tower
            </button>
            <button
              onClick={() => onChangeBackground("treehouse")}
              className={`py-1 px-1.5 rounded-lg border-2 text-[10px] font-mono flex items-center justify-center gap-1 cursor-pointer transition-all ${
                background === "treehouse"
                  ? "bg-[#2e7d32] text-white border-[#3E2723] font-bold shadow-[2px_2px_0px_#3E2723]"
                  : "border-[#3E2723] bg-[#FFF] text-[#5D4037] hover:bg-slate-50"
              }`}
            >
              <TreePine className="w-3 h-3 text-green-500 animate-bounce" /> Forest Treehouse
            </button>
          </div>
        </div>
 
        {/* 4. Prebuilt Presets and Board modifiers */}
        <div className="bg-[#FFF] p-3 rounded-xl border-3 border-[#3E2723] shadow-inner text-[#3E2723]">
          <h4 className="text-[10px] uppercase font-mono tracking-widest text-[#8D6E63] mb-2 font-black flex items-center gap-1">
            <LayoutTemplate className="w-3.5 h-3.5" /> GRID LEVEL PRESETS
          </h4>
          <div className="grid grid-cols-2 gap-2 mb-3">
            <button
              onClick={() => onApplyPreset("overworld")}
              className="py-1 px-1.5 rounded-xl bg-[#FFF9EE] hover:bg-[#F5EBE0] border-2 border-[#3E2723] text-[9px] font-mono font-bold text-[#3E2723] shadow-[1.5px_1.5px_0px_#3E2723] uppercase transition-all cursor-pointer active:translate-y-0.5 active:shadow-0"
              title="Load standard overworld map with gap jumps"
            >
              Preset: Overworld
            </button>
            <button
              onClick={() => onApplyPreset("cave")}
              className="py-1 px-1.5 rounded-xl bg-[#FFF9EE] hover:bg-[#F5EBE0] border-2 border-[#3E2723] text-[9px] font-mono font-bold text-[#3E2723] shadow-[1.5px_1.5px_0px_#3E2723] uppercase transition-all cursor-pointer active:translate-y-0.5 active:shadow-0"
              title="Load dark dungeon with cave layout"
            >
              Preset: Cave Block
            </button>
            <button
              onClick={() => onApplyPreset("castle")}
              className="py-1 px-1.5 rounded-xl bg-[#FFF9EE] hover:bg-[#F5EBE0] border-2 border-[#3E2723] text-[9px] font-mono font-bold text-[#3E2723] shadow-[1.5px_1.5px_0px_#3E2723] uppercase transition-all cursor-pointer active:translate-y-0.5 active:shadow-0"
              title="Load stone suspension castle high planks bridge"
            >
              Preset: High Castle
            </button>
            <button
              onClick={() => onApplyPreset("empty")}
              className="py-1 px-1.5 rounded-xl bg-[#FFF9EE] hover:bg-[#F5EBE0] border-2 border-[#3E2723] text-[9px] font-mono font-bold text-[#3E2723] shadow-[1.5px_1.5px_0px_#3E2723] uppercase transition-all cursor-pointer active:translate-y-0.5 active:shadow-0"
              title="Load flat floor block slate canvas"
            >
              Preset: Flat Plain
            </button>
          </div>
 
          {/* Clear block canvas completely */}
          <button
            onClick={onClearGrid}
            id="clear-canvas-btn"
            className="w-full py-1.5 rounded-xl bg-[#FFEBEE] border-2 border-[#E53935] hover:bg-[#FFCDD2] text-[9px] font-mono font-black text-[#D32F2F] uppercase transition-all flex items-center justify-center gap-1 cursor-pointer"
            title="Clear every grid tile on the block map"
          >
            <Trash2 className="w-3.5 h-3.5" /> Wipe Canvas Level
          </button>
        </div>
      </div>
    </div>
  );
}
