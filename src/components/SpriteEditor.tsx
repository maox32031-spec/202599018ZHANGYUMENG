/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { TileDefinition, PixelSprite } from "../types";
import { Paintbrush, Eraser, RotateCcw, Play, Pause, RefreshCw, Layers } from "lucide-react";

interface SpriteEditorProps {
  selectedTile: TileDefinition | null;
  selectedMonster: PixelSprite | null;
  onSaveTilePixels: (tileId: string, updatedFrames: string[][]) => void;
  onSaveMonsterPixels: (monsterType: string, updatedFrames: string[][]) => void;
  onResetAsset: (id: string, isMonster: boolean) => void;
}

export default function SpriteEditor({
  selectedTile,
  selectedMonster,
  onSaveTilePixels,
  onSaveMonsterPixels,
  onResetAsset
}: SpriteEditorProps) {
  // Determine if editing a tile or a monster
  const isMonster = selectedMonster !== null;
  const activeAssetId = isMonster ? selectedMonster.type : selectedTile?.id || "";
  const activeName = isMonster ? selectedMonster.name : selectedTile?.name || "Eraser";

  // Frames & Palette parameters
  const defaultFrames = isMonster ? selectedMonster.frames : selectedTile?.frames || [[]];
  const activePalette = isMonster ? selectedMonster.palette : selectedTile?.palette || {};

  // Current frame index to edit (monsters walk so they have multiple frames)
  const [activeFrameIdx, setActiveFrameIdx] = useState(0);
  const [grid, setGrid] = useState<string[][]>([]);
  const [selectedColorChar, setSelectedColorChar] = useState("k"); // Default to black
  const [isDrawing, setIsDrawing] = useState(false);
  const [tool, setTool] = useState<"brush" | "eraser" | "fill">("brush");
  const [isAnimating, setIsAnimating] = useState(true);
  const [animFrame, setAnimFrame] = useState(0);

  // Initialize and synchronise editor grid when active asset modifications arrive
  useEffect(() => {
    if (defaultFrames[activeFrameIdx]) {
      // Map rows from string into character arrays
      const gridRows = defaultFrames[activeFrameIdx].map((row) => row.split(""));
      setGrid(gridRows);
    } else if (defaultFrames[0]) {
      setActiveFrameIdx(0);
      const gridRows = defaultFrames[0].map((row) => row.split(""));
      setGrid(gridRows);
    }
  }, [activeAssetId, activeFrameIdx, selectedTile, selectedMonster]);

  // Handle Walking Anim Speed Preview
  useEffect(() => {
    if (!isAnimating || !isMonster || defaultFrames.length <= 1) return;
    const interval = setInterval(() => {
      setAnimFrame((prev) => (prev === 0 ? 1 : 0));
    }, 280);
    return () => clearInterval(interval);
  }, [isAnimating, isMonster, defaultFrames]);

  // Apply Changes back to App State
  const saveChanges = (updatedGrid: string[][]) => {
    const stringifiedFrame = updatedGrid.map((row) => row.join(""));
    const newFrames = [...defaultFrames];
    newFrames[activeFrameIdx] = stringifiedFrame;

    if (isMonster) {
      onSaveMonsterPixels(selectedMonster.type, newFrames);
    } else if (selectedTile) {
      onSaveTilePixels(selectedTile.id, newFrames);
    }
  };

  // Click & Drag pixel paint handlers
  const handlePixelPaint = (rowIdx: number, colIdx: number) => {
    if (grid.length === 0) return;
    const updated = grid.map((r) => [...r]);

    if (tool === "brush") {
      updated[rowIdx][colIdx] = selectedColorChar;
    } else if (tool === "eraser") {
      updated[rowIdx][colIdx] = ".";
    } else if (tool === "fill") {
      // Classic flood fill algorithm
      const targetChar = grid[rowIdx][colIdx];
      const replacementChar = selectedColorChar;
      if (targetChar !== replacementChar) {
        const floodFill = (r: number, c: number) => {
          if (r < 0 || r >= 16 || c < 0 || c >= 16) return;
          if (updated[r][c] !== targetChar) return;
          updated[r][c] = replacementChar;
          floodFill(r + 1, c);
          floodFill(r - 1, c);
          floodFill(r, c + 1);
          floodFill(r, c - 1);
        };
        floodFill(rowIdx, colIdx);
      }
    }

    setGrid(updated);
    saveChanges(updated);
  };

  const handleMouseDown = (rowIdx: number, colIdx: number) => {
    setIsDrawing(true);
    handlePixelPaint(rowIdx, colIdx);
  };

  const handleMouseEnter = (rowIdx: number, colIdx: number) => {
    if (isDrawing && tool !== "fill") {
      handlePixelPaint(rowIdx, colIdx);
    }
  };

  useEffect(() => {
    const handleMouseUp = () => setIsDrawing(false);
    window.addEventListener("mouseup", handleMouseUp);
    return () => window.removeEventListener("mouseup", handleMouseUp);
  }, []);

  // Quick Utility triggers
  const handleClear = () => {
    const emptyGrid = Array(16).fill(null).map(() => Array(16).fill("."));
    setGrid(emptyGrid);
    saveChanges(emptyGrid);
  };

  const handleFillAll = () => {
    const filledGrid = Array(16).fill(null).map(() => Array(16).fill(selectedColorChar));
    setGrid(filledGrid);
    saveChanges(filledGrid);
  };

  // Color Swatch palette mapping
  const paletteKeys = Object.keys(activePalette).filter((k) => k !== ".");

  return (
    <div className="retro-board p-4 flex flex-col gap-4">
      {/* Header Info */}
      <div className="flex justify-between items-center bg-[#FFF]/65 p-2 rounded-xl border-2 border-[#3E2723] shadow-[1.5px_1.5px_0px_#3E2723]">
        <div className="flex items-center gap-2">
          <Layers className="text-[#3E2723] w-4 h-4" />
          <h3 className="font-mono text-xs tracking-wider font-extrabold text-[#3E2723]">
            16-BIT PATTERN DESIGNER
          </h3>
        </div>
        <span className="font-mono text-[9px] font-black text-white bg-[#E53935] px-2.5 py-0.5 rounded-lg border-2 border-[#3E2723] uppercase shadow-[1px_1px_0px_#3E2723]">
          {activeName}
        </span>
      </div>

      {/* Editor Main Canvas Body */}
      <div className="flex flex-col gap-4 items-stretch">
        
        {/* The 16x16 Interactive Canvas Editor Grid */}
        <div className="flex flex-col justify-center items-center">
          <div
            className="grid grid-cols-16 border-4 border-[#3E2723] bg-black aspect-square cursor-crosshair select-none relative rounded-xl overflow-hidden shadow-inner"
            style={{ width: "min(280px, 80vw)" }}
            id="pixel-grid-container"
          >
            {/* Grid Overlay lines */}
            {grid.map((row, rIdx) =>
              row.map((char, cIdx) => {
                const color = activePalette[char] || "transparent";
                return (
                  <div
                    key={`${rIdx}-${cIdx}`}
                    onMouseDown={() => handleMouseDown(rIdx, cIdx)}
                    onMouseEnter={() => handleMouseEnter(rIdx, cIdx)}
                    className="relative border-[1px] border-white/5 aspect-square hover:brightness-125 transition-all"
                    style={{
                      backgroundColor: color,
                    }}
                  >
                    {/* Transparent grid indicator dots for empty chars */}
                    {char === "." && (
                      <div className="absolute inset-0 m-auto w-1 h-1 bg-[#FFF]/15 rounded-full" />
                    )}
                  </div>
                );
              })
            )}
          </div>
          <div className="text-center text-[10px] font-mono text-slate-500 font-bold mt-2 uppercase">
            👉 Click &amp; Drag inside grid to draw
          </div>
        </div>

        {/* Action controls & Previews side column */}
        <div className="w-full flex flex-col gap-4">
          
          {/* Palette Color Pickers */}
          <div className="bg-[#FFF] p-2.5 rounded-xl border-3 border-[#3E2723] shadow-inner">
            <h4 className="text-[10px] uppercase font-mono tracking-wider text-slate-500 font-bold mb-2">
              SNES Color Swatches
            </h4>
            <div className="grid grid-cols-4 gap-2">
              {paletteKeys.map((key) => {
                const hexColor = activePalette[key];
                return (
                  <button
                    key={key}
                    onClick={() => {
                      setSelectedColorChar(key);
                      if (tool === "eraser") setTool("brush");
                    }}
                    id={`palette-color-${key}`}
                    className={`h-8 w-full rounded-lg border-2 transition-all hover:scale-105 active:scale-95 flex items-center justify-center relative cursor-pointer ${
                      selectedColorChar === key && tool === "brush"
                        ? "border-[#E53935] scale-102 shadow-[1.5px_1.5px_0px_#3E2723]"
                        : "border-[#3E2723]"
                    }`}
                    style={{ backgroundColor: hexColor }}
                    title={`Color lookup: ${key}`}
                  >
                    {/* Character overlay for design visibility */}
                    <span className="text-[8px] bg-black/60 text-white font-mono leading-none font-bold px-1 py-0.5 rounded shadow">
                      {key}
                    </span>
                  </button>
                );
              })}
              {/* Eraser button inside palette */}
              <button
                onClick={() => setTool("eraser")}
                id="tool-eraser-btn"
                className={`h-8 w-full rounded-lg border-2 transition-all hover:scale-105 active:scale-95 flex items-center justify-center bg-[#FFF] ${
                  tool === "eraser"
                    ? "border-[#E53935] bg-[#FFCDD2] text-[#D32F2F]"
                    : "border-[#3E2723] text-slate-600 hover:bg-[#FFF9EE]"
                }`}
                title="Eraser Tool"
              >
                <Eraser className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Quick Painting Tools Selection */}
          <div className="flex gap-2 justify-between bg-[#FFF] p-1 rounded-xl border-2 border-[#3E2723]">
            <button
              onClick={() => setTool("brush")}
              id="tool-brush-btn"
              className={`flex-1 py-1 px-2 rounded-lg font-mono text-xs font-bold flex gap-1.5 items-center justify-center cursor-pointer transition-all ${
                tool === "brush"
                  ? "bg-[#FFC107] text-[#3E2723] border-2 border-[#3E2723] shadow-sm font-black"
                  : "hover:bg-slate-50 text-slate-500"
              }`}
            >
              <Paintbrush className="w-3.5 h-3.5" /> Paint
            </button>
            <button
              onClick={() => setTool("fill")}
              id="tool-fill-btn"
              className={`flex-1 py-1 px-2 rounded-lg font-mono text-xs font-bold flex gap-1.5 items-center justify-center cursor-pointer transition-all ${
                tool === "fill"
                  ? "bg-[#FFC107] text-[#3E2723] border-2 border-[#3E2723] shadow-sm font-black"
                  : "hover:bg-slate-50 text-slate-500"
              }`}
              title="Flood Fill area containing matching color"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Fill
            </button>
          </div>

          {/* Multi-frame Walk Cycle Selection & Animated Previews */}
          <div className="bg-[#FFF] p-2.5 rounded-xl border-3 border-[#3E2723] shadow-inner text-[#3E2723]">
            <div className="flex justify-between items-center mb-1.5">
              <span className="text-[10px] uppercase font-mono tracking-wider text-slate-500 font-bold">
                Frames &amp; Walk Cycle
              </span>
              {isMonster && defaultFrames.length > 1 && (
                <button
                  onClick={() => setIsAnimating(!isAnimating)}
                  className="p-1 rounded-lg hover:bg-slate-100 text-[#3E2723] cursor-pointer"
                >
                  {isAnimating ? <Pause className="w-3.5 h-3.5 text-[#E53935]" /> : <Play className="w-3.5 h-3.5 text-[#4CAF50] fill-current" />}
                </button>
              )}
            </div>

            {/* Frame Swapper */}
            <div className="flex gap-2 mb-3">
              {defaultFrames.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveFrameIdx(idx)}
                  className={`flex-1 py-1 px-1.5 rounded-xl font-mono text-[10px] border-2 transition-all cursor-pointer ${
                    activeFrameIdx === idx
                      ? "bg-[#FF9800] text-white border-[#3E2723] font-black shadow-[1.5px_1.5px_0px_#3E2723]"
                      : "bg-[#FFF9EE] text-[#5D4037] border-[#3E2723] hover:bg-[#F5EBE0]"
                  }`}
                >
                  Fr {idx + 1}
                </button>
              ))}
            </div>

            {/* Live 16-bit Render Preview Box */}
            <div className="flex gap-3 items-center justify-center p-2 bg-[#FFF9EE] border-2 border-dashed border-[#8B5A2B]/40 rounded-xl select-none">
              <span className="text-[9.5px] font-mono text-[#5D4037] font-bold">LIVE:</span>
              <div
                className="grid grid-cols-16 rounded-xl border-2 border-[#3E2723] shadow-sm bg-black/85 overflow-hidden p-[1px]"
                style={{ width: "40px", height: "40px" }}
              >
                {/* Dynamically draw whichever pixel frame should be shown */}
                {(() => {
                  const showFrameIdx =
                    isMonster && isAnimating && defaultFrames.length > 1
                      ? animFrame
                      : activeFrameIdx;
                  const displayFrame = defaultFrames[showFrameIdx] || defaultFrames[0];
                  return displayFrame.map((r, rowI) =>
                    r.split("").map((char, colI) => {
                      const color = activePalette[char] || "transparent";
                      return (
                        <div
                          key={`${rowI}-${colI}`}
                          className="aspect-square"
                          style={{ backgroundColor: color }}
                        />
                      );
                    })
                  );
                })()}
              </div>
            </div>
          </div>

          {/* Asset Resets and Canvas Modifiers */}
          <div className="grid grid-cols-2 gap-2 mt-1">
            <button
              onClick={handleClear}
              className="py-1 px-1.5 rounded-xl bg-[#FFF9EE] hover:bg-[#F5EBE0] text-[9px] font-mono font-black text-[#3E2723] border-2 border-[#3E2723] shadow-[1 px_1 px_0px_#3E2723] uppercase flex gap-1 items-center justify-center cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" /> Clear Map
            </button>
            <button
              onClick={() => onResetAsset(activeAssetId, isMonster)}
              className="py-1 px-1.5 rounded-xl bg-[#FFEBEE] hover:bg-[#FFCDD2] text-[9px] text-[#D32F2F] font-mono font-black border-2 border-[#E53935] uppercase cursor-pointer flex gap-1 items-center justify-center"
              title="Reset asset back to original design template"
            >
              Reset Draft
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
