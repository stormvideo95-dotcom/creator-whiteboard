/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, ChangeEvent } from "react";
import { 
  Plus, Upload, Sparkles, Smartphone, Box, StickyNote, Smile, Search, 
  Trash2, HelpCircle, Palette, Zap
} from "lucide-react";
import { BoardElementType, ThreeDModel } from "../types";

interface LibrarySidebarProps {
  onAddElement: (type: BoardElementType, extra?: any) => void;
  onClearCanvas: () => void;
  elementCount: number;
}

export default function LibrarySidebar({ 
  onAddElement, 
  onClearCanvas,
  elementCount
}: LibrarySidebarProps) {
  const [activeTab, setActiveTab] = useState<"assets" | "3d" | "phone" | "stickers">("assets");
  const [tickerMsg, setTickerMsg] = useState<string>("Click or Drag elements to add them to your whiteboard!");
  const [custom3DPrompt, setCustom3DPrompt] = useState<string>("");
  const [customStickerEmoji, setCustomStickerEmoji] = useState<string>("🎨");
  const [customText, setCustomText] = useState<string>("Slogan Idea");
  const [textCol, setTextCol] = useState<string>("#1e293b");

  // Local File Upload handler (converts to data URI)
  const handleLocalImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        onAddElement("image", { imageUrl: reader.result, originalImageUrl: reader.result });
        setTickerMsg("Image uploaded & placed on canvas successfully!");
      }
    };
    reader.readAsDataURL(file);
  };

  // Triggering predefined 3D structures instantly
  const handleAddPreset3D = (name: string) => {
    onAddElement("3d", { presetPrompt: name });
    setTickerMsg(`Spawning animated 3D ${name} model on canvas...`);
  };

  // Triggers generating a custom mesh
  const handleGenerateCustom3D = () => {
    if (!custom3DPrompt.trim()) return;
    onAddElement("3d", { modelPrompt: custom3DPrompt });
    setCustom3DPrompt("");
    setTickerMsg("AI 3D Model request dispatched to Gemini!");
  };

  // Add customized sticky notes
  const handleAddStickyNote = () => {
    onAddElement("text", {
      textContent: customText,
      textColor: textCol,
      textFontSize: 16
    });
    setTickerMsg("Added editable sticker note to your board.");
  };

  // Standard preset assets
  const libraryImages = [
    { name: "Neon Sun", url: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&auto=format&fit=crop&q=80" },
    { name: "Mesh Pattern", url: "https://images.unsplash.com/photo-1618005198143-e528346435a3?w=400&auto=format&fit=crop&q=80" },
    { name: "Teal Gradient", url: "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=400&auto=format&fit=crop&q=80" },
    { name: "Pastel Wave", url: "https://images.unsplash.com/photo-1557683316-973673baf926?w=400&auto=format&fit=crop&q=80" },
  ];

  return (
    <div 
      className="w-full md:w-80 bg-stone-950 text-stone-200 border-r border-stone-800 flex flex-col h-full shrink-0"
      style={{ fontFamily: "Inter, sans-serif" }}
    >
      {/* Brand Header */}
      <div className="p-4 border-b border-stone-800 flex flex-col gap-1.5 bg-stone-900/60">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-indigo-600 rounded-lg flex items-center justify-center font-bold text-white shadow shadow-indigo-500/30">
              C
            </div>
            <div>
              <h2 className="text-xs font-bold tracking-tight text-white uppercase">
                Creator Whiteboard
              </h2>
              <p className="text-[9px] font-mono text-stone-400">
                Interactive Mockups & 3D Studio
              </p>
            </div>
          </div>
          <span className="text-[9px] font-mono px-1.5 py-0.5 bg-stone-800 text-stone-300 rounded font-semibold">
            {elementCount} elements
          </span>
        </div>
      </div>

      {/* Tabs list navigation */}
      <div className="flex border-b border-stone-800 bg-stone-900/30 text-[10px] uppercase font-bold tracking-wider">
        <button
          onClick={() => setActiveTab("assets")}
          className={`flex-1 py-3 text-center transition border-b-2 hover:text-white flex flex-col items-center gap-1 ${
            activeTab === "assets" ? "border-indigo-500 text-white bg-indigo-500/5" : "border-transparent text-stone-400"
          }`}
        >
          <Upload className="w-3.5 h-3.5" />
          Assets & Upload
        </button>
        <button
          onClick={() => setActiveTab("phone")}
          className={`flex-1 py-3 text-center transition border-b-2 hover:text-white flex flex-col items-center gap-1 ${
            activeTab === "phone" ? "border-indigo-500 text-white bg-indigo-500/5" : "border-transparent text-stone-400"
          }`}
        >
          <Smartphone className="w-3.5 h-3.5" />
          Mock Devices
        </button>
        <button
          onClick={() => setActiveTab("3d")}
          className={`flex-1 py-3 text-center transition border-b-2 hover:text-white flex flex-col items-center gap-1 ${
            activeTab === "3d" ? "border-indigo-500 text-white bg-indigo-500/5" : "border-transparent text-stone-400"
          }`}
        >
          <Box className="w-3.5 h-3.5" />
          AI 3D Objects
        </button>
        <button
          onClick={() => setActiveTab("stickers")}
          className={`flex-1 py-3 text-center transition border-b-2 hover:text-white flex flex-col items-center gap-1 ${
            activeTab === "stickers" ? "border-indigo-500 text-white bg-indigo-500/5" : "border-transparent text-stone-400"
          }`}
        >
          <StickyNote className="w-3.5 h-3.5" />
          Stickers
        </button>
      </div>

      {/* Main Drawer view container */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
        {activeTab === "assets" && (
          <div className="flex flex-col gap-3.5">
            {/* File Drag Zone */}
            <div className="relative group rounded-xl border-2 border-dashed border-stone-800 hover:border-indigo-500/60 bg-stone-900/10 hover:bg-stone-900/20 p-4 transition text-center flex flex-col items-center justify-center">
              <input
                type="file"
                accept="image/*"
                onChange={handleLocalImageUpload}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              />
              <div className="w-9 h-9 bg-stone-900 rounded-full flex items-center justify-center text-stone-400 group-hover:text-indigo-400 transition mb-2">
                <Upload className="w-4.5 h-4.5" />
              </div>
              <p className="text-[11px] font-bold text-stone-300">
                Verwijder Background Sandbox
              </p>
              <p className="text-[9px] text-stone-500 mt-0.5 leading-normal max-w-[180px]">
                Drag photos here or tap to upload. Instant color-drop removal & crop tools included.
              </p>
            </div>

            {/* Library presets */}
            <div>
              <h3 className="text-xs font-bold text-stone-400 mb-2 font-mono uppercase tracking-wider">
                Preset Assets ({libraryImages.length})
              </h3>
              <div className="grid grid-cols-2 gap-2 text-left">
                {libraryImages.map((img, idx) => (
                  <div 
                    key={idx}
                    onClick={() => onAddElement("image", { imageUrl: img.url, originalImageUrl: img.url })}
                    className="group relative h-20 rounded-lg overflow-hidden border border-stone-800 hover:border-indigo-500 cursor-pointer transition shadow hover:shadow-indigo-500/10"
                  >
                    <img 
                      src={img.url} 
                      alt={img.name} 
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-stone-950/70 p-1 text-center backdrop-blur-xs">
                      <span className="text-[8px] font-bold text-stone-300 font-sans truncate block leading-none">
                        {img.name}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "phone" && (
          <div className="flex flex-col gap-4 text-left">
            <div>
              <h3 className="text-xs font-bold text-stone-400 mb-2 font-mono uppercase tracking-wider">
                Choose Physical Model Frame
              </h3>
              
              <div className="flex flex-col gap-2">
                {[
                  { name: "iPhone 15", desc: "Sleek round curves, Dynamic Island notch", col: "#0f172a" },
                  { name: "Pixel 8", desc: "Contemporary aesthetic metal look", col: "#4b5563" },
                  { name: "Cyberpunk", desc: "Vibrant custom glowing borders", col: "#be185d" },
                  { name: "Retro GameBoy", desc: "Retro nostalgia pocket casing console", col: "#854d0e" },
                ].map((phone, i) => (
                  <button
                    key={i}
                    onClick={() => onAddElement("phone", { phoneModel: phone.name, phoneFrameColor: phone.col })}
                    className="w-full bg-stone-900 hover:bg-stone-800 border border-stone-800 p-2.5 rounded-xl flex items-center justify-between transition group hover:shadow hover:shadow-indigo-500/5 cursor-pointer"
                  >
                    <div className="flex-1 text-left">
                      <h4 className="text-[11px] font-bold text-white group-hover:text-indigo-400 transition flex items-center gap-1.5">
                        <Smartphone className="w-3.5 h-3.5" />
                        {phone.name}
                      </h4>
                      <p className="text-[9px] text-stone-400 mt-0.5">{phone.desc}</p>
                    </div>
                    <Plus className="w-3.5 h-3.5 text-stone-500 group-hover:text-indigo-400" />
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3 bg-stone-900/40 rounded-lg border border-stone-800.5 flex items-start gap-2 text-stone-400">
              <HelpCircle className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
              <p className="text-[9px] leading-relaxed">
                Adding mockups generates fully interactive screens using Gemini logic. Drag shapes to organize visual assets.
              </p>
            </div>
          </div>
        )}

        {activeTab === "3d" && (
          <div className="flex flex-col gap-4 text-left">
            {/* Real Generative prompt widget */}
            <div className="bg-stone-900 border border-stone-800 p-3 rounded-xl flex flex-col gap-2.5">
              <h3 className="text-[11px] font-extrabold text-white flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                Gemini AI 3D Mesh Generator
              </h3>
              
              <textarea
                value={custom3DPrompt}
                onChange={(e) => setCustom3DPrompt(e.target.value)}
                placeholder="e.g. Red low-poly wizard wizard hat, metallic space satellite, golden skull"
                className="w-full h-14 bg-stone-950 border border-stone-800 p-2 text-[10px] rounded focus:outline-none focus:ring-1 focus:ring-indigo-400 text-stone-300"
              />

              <button
                disabled={!custom3DPrompt.trim()}
                onClick={handleGenerateCustom3D}
                className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-stone-800 disabled:text-stone-500 text-white font-bold text-[10px] py-1.5 px-3 rounded flex items-center justify-center gap-1 shadow cursor-pointer transition"
              >
                <Sparkles className="w-3 h-3" />
                Generate 3D Model
              </button>
            </div>

            {/* Geometry templates */}
            <div>
              <h3 className="text-xs font-bold text-stone-400 mb-2 font-mono uppercase tracking-wider flex items-center gap-1">
                <Palette className="w-3.5 h-3.5 text-indigo-500" />
                Geometry presets
              </h3>

              <div className="grid grid-cols-2 gap-2">
                {[
                  { name: "Sword", alias: "sword", color: "from-slate-700 to-slate-900" },
                  { name: "Spaceship", alias: "rocket", color: "from-zinc-700 to-zinc-900" },
                  { name: "Forest Pine", alias: "tree", color: "from-emerald-950 to-stone-900" },
                  { name: "Geometry Cube", alias: "cube", color: "from-blue-950 to-stone-900" },
                  { name: "Sharp Pyramid", alias: "pyramid", color: "from-red-950 to-stone-900" },
                ].map((obj, i) => (
                  <button
                    key={i}
                    onClick={() => handleAddPreset3D(obj.alias)}
                    className={`h-11 rounded-lg bg-gradient-to-br ${obj.color} border border-stone-800 hover:border-indigo-500 text-[10px] font-bold text-stone-200 hover:text-white transition flex flex-col items-center justify-center cursor-pointer shadow-sm`}
                  >
                    <span className="tracking-wide">{obj.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === "stickers" && (
          <div className="flex flex-col gap-4 text-left">
            {/* Custom note adder */}
            <div className="bg-stone-900 border border-stone-800 p-3 rounded-xl flex flex-col gap-3">
              <h3 className="text-[11px] font-extrabold text-white flex items-center gap-1.5">
                <StickyNote className="w-3.5 h-3.5 text-indigo-400" />
                Sticky Board Notes
              </h3>

              <input
                type="text"
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                placeholder="Type note content..."
                className="w-full bg-stone-950 border border-stone-800 px-2 py-1.5 text-[10px] rounded focus:outline-none focus:ring-1 focus:ring-indigo-400 text-stone-300 font-sans"
              />

              <div className="flex items-center gap-2">
                <span className="text-[9px] font-mono text-stone-400">Color:</span>
                <div className="flex items-center gap-1">
                  {[
                    "#1e293b", // Deep charcoal
                    "#be185d", // Deep pink
                    "#0f766e", // Teal
                    "#b45309", // Orange Amber
                    "#1d4ed8", // Blue
                  ].map((hex) => (
                    <button
                      key={hex}
                      onClick={() => setTextCol(hex)}
                      className={`w-4.5 h-4.5 rounded-full border cursor-pointer border-transparent transition hover:scale-110 ${
                        textCol === hex ? "scale-110 border-white ring-1 ring-indigo-500" : ""
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>

              <button
                onClick={handleAddStickyNote}
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-[10px] py-1.5 px-3 rounded flex items-center justify-center gap-1 shadow cursor-pointer transition"
              >
                <Plus className="w-3 h-3" />
                Insert Board Note
              </button>
            </div>

            {/* Quick custom emoji stickers */}
            <div>
              <h3 className="text-xs font-bold text-stone-400 mb-2 font-mono uppercase tracking-wider flex items-center gap-1">
                <Smile className="w-3.5 h-3.5 text-indigo-400" />
                Quick Stickers
              </h3>

              <div className="grid grid-cols-5 gap-2">
                {["⚡", "🔥", "🚀", "📱", "🎯", "💎", "👾", "💡", "🌈", "✅"].map((em) => (
                  <button
                    key={em}
                    onClick={() => onAddElement("sticker", { stickerEmoji: em })}
                    className="h-10 text-xl border border-stone-800 bg-stone-900 rounded-lg hover:bg-stone-800 hover:border-indigo-400 transition flex items-center justify-center cursor-pointer shadow-xs active:scale-95"
                  >
                    {em}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Helpful Info Status Footer */}
      <div className="p-3 border-t border-stone-800 bg-stone-950">
        <div className="flex items-start gap-1.5">
          <Zap className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5 animate-pulse" />
          <p className="text-[9px] font-medium leading-relaxed text-stone-400 text-left">
            {tickerMsg}
          </p>
        </div>
        
        <button
          onClick={onClearCanvas}
          className="w-full mt-3 font-semibold text-[9px] text-stone-400 hover:text-red-400 border border-stone-800 hover:border-red-950 py-1 px-3 rounded text-center cursor-pointer transition bg-stone-900/30 font-mono tracking-tight"
        >
          Reset Whiteboard Area
        </button>
      </div>
    </div>
  );
}
