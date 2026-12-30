/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from "react";
import { BoardElement, CanvasBackgroundMode, ThreeDModel, PhoneScreenData } from "./types";
import LibrarySidebar from "./components/LibrarySidebar";
import WhiteboardCanvas from "./components/WhiteboardCanvas";
import { Sparkles, Undo2, Redo2, Layers, Compass, Image as ImageIcon, Smartphone, HelpCircle } from "lucide-react";

// Standard Geometry presets for immediate loading
const LOCAL_3D_PRESETS: Record<string, ThreeDModel> = {
  cube: {
    name: "Geometric Cube",
    vertices: [
      [-0.5,-0.5,0.5], [0.5,-0.5,0.5], [0.5,0.5,0.5], [-0.5,0.5,0.5],
      [-0.5,-0.5,-0.5], [0.5,-0.5,-0.5], [0.5,0.5,-0.5], [-0.5,0.5,-0.5]
    ],
    faces: [
      { indices: [0, 1, 2, 3], color: "#4f46e5" }, // Front
      { indices: [5, 4, 7, 6], color: "#10b981" }, // Back
      { indices: [4, 0, 3, 7], color: "#f59e0b" }, // Left
      { indices: [1, 5, 6, 2], color: "#ef4444" }, // Right
      { indices: [3, 2, 6, 7], color: "#fafaf9" }, // Top
      { indices: [4, 5, 1, 0], color: "#06b6d4" }, // Bottom
    ]
  },
  pyramid: {
    name: "Gemstone Pyramid",
    vertices: [
      [0, 0.7, 0],
      [-0.5, -0.5, 0.5],
      [0.5, -0.5, 0.5],
      [0.5, -0.5, -0.5],
      [-0.5, -0.5, -0.5]
    ],
    faces: [
      { indices: [0, 1, 2], color: "#db2777" },
      { indices: [0, 2, 3], color: "#9333ea" },
      { indices: [0, 3, 4], color: "#2563eb" },
      { indices: [0, 4, 1], color: "#059669" },
      { indices: [4, 3, 2, 1], color: "#1e1b4b" }
    ]
  },
  tree: {
    name: "Alpine Pine",
    vertices: [
      [0, 1.2, 0], [-0.3, 0.6, 0.3], [0.3, 0.6, 0.3], [0.3, 0.6, -0.3], [-0.3, 0.6, -0.3],
      [-0.5, 0.0, 0.5], [0.5, 0.0, 0.5], [0.5, 0.0, -0.5], [-0.5, 0.0, -0.5],
      [-0.1, 0.0, 0.1], [0.1, 0.0, 0.1], [0.1, 0.0, -0.1], [-0.1, 0.0, -0.1],
      [-0.1, -0.6, 0.1], [0.1, -0.6, 0.1], [0.1, -0.6, -0.1], [-0.1, -0.6, -0.1]
    ],
    faces: [
      { indices: [0, 1, 2], color: "#166534" },
      { indices: [0, 2, 3], color: "#14532d" },
      { indices: [0, 3, 4], color: "#15803d" },
      { indices: [0, 4, 1], color: "#0f2d1e" },
      { indices: [1, 5, 6, 2], color: "#14532d" },
      { indices: [2, 6, 7, 3], color: "#0f2d1e" },
      { indices: [3, 7, 8, 4], color: "#166534" },
      { indices: [4, 8, 5, 1], color: "#15803d" },
      { indices: [9, 13, 14, 10], color: "#78350f" },
      { indices: [10, 14, 15, 11], color: "#451a03" },
      { indices: [11, 15, 16, 12], color: "#78350f" },
      { indices: [12, 16, 13, 9], color: "#451a03" }
    ]
  },
  rocket: {
    name: "Retro Spaceship",
    vertices: [
      [0, 1.1, 0], [-0.2, 0.5, 0.2], [0.2, 0.5, 0.2], [0.2, 0.5, -0.2], [-0.2, 0.5, -0.2],
      [-0.3, -0.4, 0.3], [0.3, -0.4, 0.3], [0.3, -0.4, -0.3], [-0.3, -0.4, -0.3],
      [-0.1, -0.6, 0.1], [0.1, -0.6, 0.1], [0.1, -0.6, -0.1], [-0.1, -0.6, -0.1],
      [-0.5, -0.5, 0.5], [0.5, -0.5, 0.5], [0.5, -0.5, -0.5], [-0.5, -0.5, -0.5]
    ],
    faces: [
      { indices: [0, 1, 2], color: "#dc2626" },
      { indices: [0, 2, 3], color: "#ef4444" },
      { indices: [0, 3, 4], color: "#b91c1c" },
      { indices: [0, 4, 1], color: "#991b1b" },
      { indices: [1, 5, 6, 2], color: "#f8fafc" },
      { indices: [2, 6, 7, 3], color: "#e2e8f0" },
      { indices: [3, 7, 8, 4], color: "#cbd5e1" },
      { indices: [4, 8, 5, 1], color: "#f1f5f9" },
      { indices: [5, 9, 10, 6], color: "#475569" },
      { indices: [6, 10, 11, 7], color: "#334155" },
      { indices: [7, 11, 12, 8], color: "#1e293b" },
      { indices: [8, 12, 9, 5], color: "#334155" },
      { indices: [5, 13, 8], color: "#b91c1c" },
      { indices: [6, 14, 7], color: "#dc2626" },
      { indices: [7, 15, 8], color: "#ef4444" },
      { indices: [8, 16, 5], color: "#dc2626" }
    ]
  },
  sword: {
    name: "broadsword",
    vertices: [
      [0,1.3,0], [-0.08,0.2,0.04], [0.08,0.2,0.04], [-0.08,0.2,-0.04], [0.08,0.2,-0.04],
      [-0.1,-0.2,0.04], [0.1,-0.2,0.04], [-0.1,-0.2,-0.04], [0.1,-0.2,-0.04],
      [-0.3,-0.25,0.08], [0.3,-0.25,0.08], [-0.3,-0.25,-0.08], [0.3,-0.25,-0.08],
      [-0.05,-0.7,0.03], [0.05,-0.7,0.03], [0.05,-0.7,-0.03], [-0.05,-0.7,-0.03], [0,-0.85,0]
    ],
    faces: [
      { indices: [0, 1, 2], color: "#e2e8f0" },
      { indices: [1, 5, 6, 2], color: "#cbd5e1" },
      { indices: [0, 4, 3], color: "#cbd5e1" },
      { indices: [3, 7, 8, 4], color: "#94a3b8" },
      { indices: [5, 9, 10, 6], color: "#d97706" },
      { indices: [7, 8, 12, 11], color: "#b45309" },
      { indices: [9, 11, 12, 10], color: "#f59e0b" },
      { indices: [5, 6, 14, 13], color: "#78350f" },
      { indices: [7, 16, 15, 8], color: "#451a03" },
      { indices: [13, 14, 17], color: "#f59e0b" },
      { indices: [15, 16, 17], color: "#d97706" }
    ]
  }
};

export default function App() {
  const [elements, setElements] = useState<BoardElement[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [bgMode, setBgMode] = useState<CanvasBackgroundMode>("dots");

  // History states for dynamic undo/redo action loops
  const [history, setHistory] = useState<BoardElement[][]>([]);
  const [historyPointer, setHistoryPointer] = useState<number>(-1);

  // Auto pre-populate some elegant initial sandbox elements
  useEffect(() => {
    const defaultElements: BoardElement[] = [
      {
        id: "initial-phone",
        type: "phone",
        x: 60,
        y: 110,
        width: 250,
        height: 480,
        rotation: -2,
        zIndex: 5,
        phoneModel: "iPhone 15",
        phoneFrameColor: "#1e293b",
        phoneConceptDesc: "Custom mockup showcase",
        phoneScreenLayout: {
          title: "Furniture Studio",
          theme: {
            backgroundColor: "#fafaf9",
            accentColor: "#4f46e5",
            textColor: "#1e293b"
          },
          blocks: [
            {
              type: "card",
              title: "Mid-Century Lounge",
              subtitle: "Minimal solid walnut wood crafted by hand",
              badgeText: "LIMITED STOCK",
              buttonText: "See Designs",
              emoji: "🛋️"
            },
            {
              type: "actions",
              items: [
                { label: "Sofas", iconName: "Armchair" },
                { label: "Tables", iconName: "Table" },
                { label: "Lamps", iconName: "Lightbulb" }
              ]
            },
            {
              type: "list",
              items: [
                { title: "Sleek Armchair", subtitle: "Scandinavian build", value: "$410", badgeText: "Hot" },
                { title: "Organic Coffee Table", subtitle: "Full natural ash timber", value: "$650" }
              ]
            }
          ],
          tabs: ["home", "search", "shopping-bag", "user"]
        }
      },
      {
        id: "initial-3d",
        type: "3d",
        x: 370,
        y: 160,
        width: 290,
        height: 290,
        rotation: 4,
        zIndex: 10,
        model3D: LOCAL_3D_PRESETS.pyr2 ? LOCAL_3D_PRESETS.pyr2 : LOCAL_3D_PRESETS.pyramid,
        animationMode: "spin",
        modelPrompt: "gemstone pyramid"
      }
    ];

    setElements(defaultElements);
    setHistory([defaultElements]);
    setHistoryPointer(0);
  }, []);

  // Dispatch helper to push onto our undo history array safely
  const recordHistory = (newElems: BoardElement[]) => {
    const updatedHistory = history.slice(0, historyPointer + 1);
    const result = [...updatedHistory, newElems];
    
    // Cap depth at 20 operations to avoid bloating memory buffers
    if (result.length > 20) {
      result.shift();
    }
    
    setHistory(result);
    setHistoryPointer(result.length - 1);
  };

  // Undo / Redo loops
  const handleUndo = () => {
    if (historyPointer > 0) {
      const prevPointer = historyPointer - 1;
      setHistoryPointer(prevPointer);
      setElements(history[prevPointer]);
      setSelectedId(null);
    }
  };

  const handleRedo = () => {
    if (historyPointer < history.length - 1) {
      const nextPointer = historyPointer + 1;
      setHistoryPointer(nextPointer);
      setElements(history[nextPointer]);
      setSelectedId(null);
    }
  };

  // Select board item
  const handleSelectElement = (id: string | null) => {
    setSelectedId(id);
  };

  // Updates single element parameters and snapshots onto tracker
  const handleUpdateElement = (id: string, updates: Partial<BoardElement>) => {
    const updated = elements.map((el) => {
      if (el.id === id) {
        return { ...el, ...updates };
      }
      return el;
    });
    setElements(updated);
    
    // We only state-snapshot larger final translations or static field updates
    // (avoids flooding history stacks 60 times a second during active rotate dragging ticks)
    const isTickUpdate = updates.x !== undefined || updates.y !== undefined || updates.rotation !== undefined || updates.width !== undefined || updates.height !== undefined;
    if (!isTickUpdate) {
      recordHistory(updated);
    }
  };

  // Safe callback hook for finalizing coordinate dragging snapshots onto history stacks
  useEffect(() => {
    // Syncs coordinates on dragging completion mouseups
    const handleMouseUpCapture = () => {
      recordHistory(elements);
    };
    window.addEventListener("mouseup", handleMouseUpCapture);
    return () => window.removeEventListener("mouseup", handleMouseUpCapture);
  }, [elements]);

  // Spawns a newly requested node onto the whiteboard workspace canvas
  const handleAddElement = async (type: "image" | "phone" | "3d" | "text" | "sticker", extra?: any) => {
    const id = `el-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    const topOffset = 180 + (elements.length * 15) % 200;
    const leftOffset = 250 + (elements.length * 20) % 250;
    
    let w = 200;
    let h = 200;

    let newElem: BoardElement = {
      id,
      type,
      x: leftOffset,
      y: topOffset,
      width: w,
      height: h,
      rotation: 0,
      zIndex: elements.length + 1,
    };

    if (type === "image" && extra?.imageUrl) {
      newElem.imageUrl = extra.imageUrl;
      newElem.originalImageUrl = extra.originalImageUrl || extra.imageUrl;
      newElem.crop = { enabled: false, x: 0, y: 0, width: 1.0, height: 1.0 };
      newElem.bgRemoval = { isRemoved: false, chromaColor: null, chromaTolerance: 40, smartTransparentScan: false };
    }

    if (type === "phone") {
      newElem.width = 240;
      newElem.height = 460;
      newElem.phoneModel = extra?.phoneModel || "iPhone 15";
      newElem.phoneFrameColor = extra?.phoneFrameColor || "#1e293b";
    }

    if (type === "text") {
      newElem.width = 160;
      newElem.height = 140;
      newElem.textContent = extra?.textContent || "Slogan Note";
      newElem.textColor = extra?.textColor || "#1e293b";
      newElem.textFontSize = extra?.textFontSize || 14;
    }

    if (type === "sticker") {
      newElem.width = 65;
      newElem.height = 65;
      newElem.stickerEmoji = extra?.stickerEmoji || "🎨";
    }

    if (type === "3d") {
      newElem.width = 260;
      newElem.height = 260;
      newElem.animationMode = "spin";
      
      const pName = extra?.presetPrompt || "cube";
      // If adding a pre-loaded local asset: loaded immediately with 0 delay!
      if (LOCAL_3D_PRESETS[pName]) {
        newElem.model3D = LOCAL_3D_PRESETS[pName];
        newElem.modelPrompt = pName;
      } else if (extra?.modelPrompt) {
        // AI Generative pathway triggers
        newElem.modelPrompt = extra.modelPrompt;
        newElem.isGenerating = true;
        
        // Push initial placeholder element onto whiteboard
        const currentList = [...elements, newElem];
        setElements(currentList);
        setSelectedId(id);
        
        try {
          const response = await fetch("/api/generate-3d", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ prompt: extra.modelPrompt })
          });
          if (!response.ok) throw new Error("Modeling failed");
          const parsedModel: ThreeDModel = await response.json();
          
          setElements(prev => prev.map(el => {
            if (el.id === id) {
              return {
                ...el,
                model3D: parsedModel,
                isGenerating: false
              };
            }
            return el;
          }));
        } catch (err) {
          console.error("AI Generation failed, serving geometry presets block.", err);
          // Graceful fallback to Pyramids so app doesn't break
          setElements(prev => prev.map(el => {
            if (el.id === id) {
              return {
                ...el,
                model3D: LOCAL_3D_PRESETS.pyramid,
                isGenerating: false
              };
            }
            return el;
          }));
        }
        return; // Avoid pushing twice below
      }
    }

    const nextList = [...elements, newElem];
    setElements(nextList);
    setSelectedId(id);
    recordHistory(nextList);
  };

  // Purge element from canvas and records history state
  const handleDeleteElement = (id: string) => {
    const list = elements.filter((el) => el.id !== id);
    setElements(list);
    setSelectedId(null);
    recordHistory(list);
  };

  // Complete wipeout
  const handleClearCanvas = () => {
    setElements([]);
    setSelectedId(null);
    recordHistory([]);
  };

  return (
    <div 
      className="w-full h-screen flex text-stone-950 dark:text-stone-50 overflow-hidden leading-tight bg-stone-100"
      id="root-viewport-dashboard"
    >
      {/* 1. Left drawer library sidebar element panels */}
      <LibrarySidebar 
        onAddElement={handleAddElement} 
        onClearCanvas={handleClearCanvas}
        elementCount={elements.length}
      />

      {/* 2. Main Work Area Container */}
      <div className="flex-1 flex flex-col h-full relative" id="main-canvas-workspace-column">
        {/* Floating Utilities Top Control bar */}
        <div className="absolute top-[18px] right-24 h-9 flex items-center bg-white/95 border border-stone-200 rounded-xl px-2.5 shadow-md z-40 gap-1 backdrop-blur-sm select-none">
          <button
            onClick={handleUndo}
            disabled={historyPointer <= 0}
            title="Undo (Ctrl+Z)"
            className="p-1 px-1.5 hover:bg-stone-100 text-stone-600 disabled:text-stone-300 disabled:hover:bg-transparent rounded flex items-center gap-1 text-[10px] font-bold cursor-pointer transition"
          >
            <Undo2 className="w-3.5 h-3.5" />
            Undo
          </button>
          
          <span className="text-stone-200">|</span>
          
          <button
            onClick={handleRedo}
            disabled={historyPointer >= history.length - 1}
            title="Redo (Ctrl+Y)"
            className="p-1 px-1.5 hover:bg-stone-100 text-stone-600 disabled:text-stone-300 disabled:hover:bg-transparent rounded flex items-center gap-1 text-[10px] font-bold cursor-pointer transition"
          >
            <Redo2 className="w-3.5 h-3.5" />
            Redo
          </button>
        </div>

        {/* The full absolute physical canvas */}
        <WhiteboardCanvas 
          elements={elements}
          selectedId={selectedId}
          bgMode={bgMode}
          onSelectElement={handleSelectElement}
          onUpdateElement={handleUpdateElement}
          onDeleteElement={handleDeleteElement}
          onUpdateBgMode={setBgMode}
        />
      </div>
    </div>
  );
}
