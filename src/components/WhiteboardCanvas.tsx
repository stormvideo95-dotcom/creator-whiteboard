/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useRef, useEffect, MouseEvent } from "react";
import { 
  BoardElement, CanvasBackgroundMode, CropState, BackgroundRemovalState, 
  ThreeDModel, PhoneScreenData 
} from "../types";
import ThreeDCanvas from "./ThreeDCanvas";
import PhoneMockup from "./PhoneMockup";
import { 
  Trash2, RotateCw, Layers, Move, Scissors, Image, ShieldAlert, 
  Check, Maximize, Loader2, Sparkles, Sliders, Eraser, BringToFront, 
  SendToBack, ZoomIn, ZoomOut, Compass, Smartphone, StickyNote
} from "lucide-react";

interface WhiteboardCanvasProps {
  elements: BoardElement[];
  selectedId: string | null;
  bgMode: CanvasBackgroundMode;
  onSelectElement: (id: string | null) => void;
  onUpdateElement: (id: string, updates: Partial<BoardElement>) => void;
  onDeleteElement: (id: string) => void;
  onUpdateBgMode: (mode: CanvasBackgroundMode) => void;
}

export default function WhiteboardCanvas({
  elements,
  selectedId,
  bgMode,
  onSelectElement,
  onUpdateElement,
  onDeleteElement,
  onUpdateBgMode,
}: WhiteboardCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const activeElement = elements.find((el) => el.id === selectedId);

  const elementsRef = useRef(elements);
  elementsRef.current = elements;

  const [phoneAlert, setPhoneAlert] = useState(false);

  // Drag states for whiteboard elements
  const [dragState, setDragState] = useState<{
    id: string;
    startX: number;
    startY: number;
    elemX: number;
    elemY: number;
  } | null>(null);

  // Resize and Rotate states
  const [resizeState, setResizeState] = useState<{
    id: string;
    startW: number;
    startH: number;
    startX: number;
    startY: number;
  } | null>(null);

  const [rotateState, setRotateState] = useState<{
    id: string;
    startAngle: number;
    centerX: number;
    centerY: number;
    startX: number;
    startY: number;
  } | null>(null);

  // Local inspector panels
  const [activeTool, setActiveTool] = useState<"none" | "crop" | "bgRemover">("none");

  // Multi-step background removal state variables
  const [chromaHex, setChromaHex] = useState<string>("#ffffff");
  const [tolerance, setTolerance] = useState<number>(40);
  const [scanning, setScanning] = useState<boolean>(false);

  // Drag element initiator handler
  const handleElemMouseDown = (e: MouseEvent, el: BoardElement) => {
    // Stop if clicking buttons, resizing anchors, or inputting text
    const targetTag = (e.target as HTMLElement).tagName.toLowerCase();
    if (targetTag === "button" || targetTag === "input" || targetTag === "textarea" || (e.target as HTMLElement).closest(".anchor-point")) {
      return;
    }
    
    e.preventDefault();
    onSelectElement(el.id);
    setActiveTool("none"); // Reset tools on selection path change
    
    setDragState({
      id: el.id,
      startX: e.clientX,
      startY: e.clientY,
      elemX: el.x,
      elemY: el.y,
    });
  };

  // Resize anchor event initiator
  const handleResizeMouseDown = (e: MouseEvent, el: BoardElement) => {
    e.stopPropagation();
    e.preventDefault();
    
    setResizeState({
      id: el.id,
      startW: el.width,
      startH: el.height,
      startX: e.clientX,
      startY: e.clientY,
    });
  };

  // Rotation anchor event initiator
  const handleRotateMouseDown = (e: MouseEvent, el: BoardElement) => {
    e.stopPropagation();
    e.preventDefault();
    
    // Calculate bounding box center to compute angle offsets
    const rect = (e.currentTarget.parentElement as HTMLElement).getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    setRotateState({
      id: el.id,
      startAngle: el.rotation,
      centerX,
      centerY,
      startX: e.clientX,
      startY: e.clientY,
    });
  };

  // Global mouse move and up listeners for fluid dragging
  useEffect(() => {
    const handleGlobalMouseMove = (e: globalThis.MouseEvent) => {
      // 1. Process element translation dragging
      if (dragState) {
        const dx = e.clientX - dragState.startX;
        const dy = e.clientY - dragState.startY;
        
        // Snapping can be implemented here if required
        onUpdateElement(dragState.id, {
          x: Math.max(10, dragState.elemX + dx),
          y: Math.max(10, dragState.elemY + dy),
        });
      }

      // 2. Process responsive card dimensions resize dragging
      if (resizeState) {
        const dx = e.clientX - resizeState.startX;
        const dy = e.clientY - resizeState.startY;
        
        onUpdateElement(resizeState.id, {
          width: Math.max(60, resizeState.startW + dx),
          height: Math.max(60, resizeState.startH + dy),
        });
      }

      // 3. Process degree rotation transformation dragging
      if (rotateState) {
        const dx = e.clientX - rotateState.centerX;
        const dy = e.clientY - rotateState.centerY;
        
        // Convert mouse coordinates relative to center to radians
        let rad = Math.atan2(dy, dx);
        let deg = (rad * 180) / Math.PI + 90; // Add offset to align rotating grip
        if (deg < 0) deg += 360;
        
        onUpdateElement(rotateState.id, {
          rotation: Math.round(deg),
        });
      }
    };

    const handleGlobalMouseUp = () => {
      if (dragState) {
        // If we were dragging an image, check if we dropped it inside a phone mockup
        const draggedElement = elementsRef.current.find((el) => el.id === dragState.id);
        if (draggedElement && draggedElement.type === "image") {
          const centerX = draggedElement.x + draggedElement.width / 2;
          const centerY = draggedElement.y + draggedElement.height / 2;

          const targetPhone = elementsRef.current.find((el) => {
            if (el.type !== "phone") return false;
            return (
              centerX >= el.x &&
              centerX <= el.x + el.width &&
              centerY >= el.y &&
              centerY <= el.y + el.height
            );
          });

          if (targetPhone) {
            onUpdateElement(targetPhone.id, { phoneScreenImage: draggedElement.imageUrl });
          }
        }
      }

      setDragState(null);
      setResizeState(null);
      setRotateState(null);
    };

    window.addEventListener("mousemove", handleGlobalMouseMove);
    window.addEventListener("mouseup", handleGlobalMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleGlobalMouseMove);
      window.removeEventListener("mouseup", handleGlobalMouseUp);
    };
  }, [dragState, resizeState, rotateState]);

  // Actual Color-Dropper transparency remover computation using HTML5 Canvas
  const processChromaKeyBackgroundRemoval = () => {
    if (!activeElement || activeElement.type !== "image" || !activeElement.imageUrl) {
      return;
    }
    
    setScanning(true);
    
    // Set 1s simulated laser sweep scanner animation
    setTimeout(() => {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          setScanning(false);
          return;
        }

        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        ctx.drawImage(img, 0, 0);

        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imgData.data;

        // Convert key color from hex to RGB
        const hex = chromaHex.replace("#", "");
        const rKey = parseInt(hex.substring(0, 2), 16);
        const gKey = parseInt(hex.substring(2, 4), 16);
        const bKey = parseInt(hex.substring(4, 6), 16);

        // Filter and key out matching pixels
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];

          // Compute distance (Euclidean in color sector)
          const distance = Math.sqrt((r - rKey) ** 2 + (g - gKey) ** 2 + (b - bKey) ** 2);

          if (distance <= tolerance) {
            data[i + 3] = 0; // Set transparency to 0 (remove background!)
          }
        }

        ctx.putImageData(imgData, 0, 0);
        const transparentURI = canvas.toDataURL("image/png");
        
        onUpdateElement(activeElement.id, {
          imageUrl: transparentURI,
          bgRemoval: {
            isRemoved: true,
            chromaColor: chromaHex,
            chromaTolerance: tolerance,
            smartTransparentScan: false,
          }
        });
        setScanning(false);
        setActiveTool("none");
      };
      
      img.src = activeElement.originalImageUrl || activeElement.imageUrl || "";
    }, 1100);
  };

  // Safe reset background removal returning back to native state
  const handleResetBgRemoval = () => {
    if (!activeElement || !activeElement.originalImageUrl) return;
    onUpdateElement(activeElement.id, {
      imageUrl: activeElement.originalImageUrl,
      bgRemoval: {
        isRemoved: false,
        chromaColor: null,
        chromaTolerance: 40,
        smartTransparentScan: false,
      }
    });
  };

  // Crop controls handler
  const handleCropStateChange = (updates: Partial<CropState>) => {
    if (!activeElement) return;
    const currentCrop = activeElement.crop || { enabled: true, x: 0, y: 0, width: 1.0, height: 1.0 };
    
    onUpdateElement(activeElement.id, {
      crop: {
        ...currentCrop,
        ...updates,
      }
    });
  };

  // Reset crop bounds back to entire element scale
  const handleResetCrop = () => {
    if (!activeElement) return;
    onUpdateElement(activeElement.id, {
      crop: {
        enabled: false,
        x: 0,
        y: 0,
        width: 1.0,
        height: 1.0,
      }
    });
  };

  // Increments zIndex score to bring elements on top
  const handleZIndexStep = (direction: "front" | "back") => {
    if (!activeElement) return;
    const maxZ = Math.max(...elements.map((e) => e.zIndex), 1);
    const minZ = Math.min(...elements.map((e) => e.zIndex), 1);
    
    onUpdateElement(activeElement.id, {
      zIndex: direction === "front" ? maxZ + 1 : Math.max(0, minZ - 1),
    });
  };

  // Returns nice backgrounds styles based on setting
  const getCanvasBgClass = () => {
    switch (bgMode) {
      case "grid":
        return "bg-stone-50 bg-[linear-gradient(to_right,#e5e7eb_1px,transparent_1px),linear-gradient(to_bottom,#e5e7eb_1px,transparent_1px)] bg-[size:24px_24px] transition-all";
      case "dots":
        return "bg-zinc-50 bg-[radial-gradient(#d1d5db_1.5px,transparent_1.5px)] bg-[size:16px_16px] transition-all";
      case "isometric":
        return "bg-stone-50 bg-[linear-gradient(30deg,#f3f4f6_1px,transparent_1px),linear-gradient(150deg,#f3f4f6_1px,transparent_1px)] bg-[size:40px_24px] transition-all";
      case "dark":
        return "bg-stone-900 bg-[linear-gradient(to_right,#2d2925_1px,transparent_1px),linear-gradient(to_bottom,#2d2925_1px,transparent_1px)] bg-[size:30px_30px] border-stone-800 transition-all";
      case "cream":
        return "bg-radial from-stone-50 to-stone-100 transition-all";
      case "checker":
        return "bg-neutral-100 bg-[linear-gradient(45deg,#cccccc_25%,transparent_25%),linear-gradient(-45deg,#cccccc_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#cccccc_75%),linear-gradient(-45deg,transparent_75%,#cccccc_75%)] bg-[size:20px_20px] bg-[position:0_0,0_10px,10px_-10px,-10px_0px] transition-all";
      default:
        return "bg-transparent transition-all";
    }
  };

  return (
    <div 
      className="flex-1 h-full flex flex-col relative overflow-hidden select-none"
      id="main-whiteboard-canvas-layer"
    >
      {/* Top Controls Workspace Toolbar */}
      <div className="absolute top-4 inset-x-4 h-12 flex justify-between items-center bg-white/95 dark:bg-stone-950/95 border border-stone-200/80 dark:border-stone-800 rounded-2xl shadow-lg shadow-stone-200/50 dark:shadow-none px-4 z-40 backdrop-blur-md">
        <div className="flex items-center gap-1.5 text-left">
          <Layers className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
          <div>
            <span className="text-[10px] font-bold tracking-tight text-stone-900 dark:text-stone-100 block">
              Workspace Core
            </span>
            <span className="text-[8px] font-mono text-stone-400 dark:text-stone-500 block leading-none">
              Canvas elements: {elements.length} placed
            </span>
          </div>
        </div>

        {/* Change Canvas Wallpaper Patterns */}
        <div className="flex items-center gap-1.5">
          <span className="text-[9px] font-mono font-bold text-stone-400 dark:text-stone-400 mr-1 uppercase">
            Grid View:
          </span>
          {[
            { tag: "dots", label: "Polar Dot" },
            { tag: "grid", label: "Fin Grid" },
            { tag: "isometric", label: "Iso Lines" },
            { tag: "cream", label: "Warm Cream" },
            { tag: "dark", label: "Twilight" },
            { tag: "checker", label: "Chkboard" },
          ].map((mode) => (
            <button
              key={mode.tag}
              onClick={() => onUpdateBgMode(mode.tag as CanvasBackgroundMode)}
              className={`text-[9.5px] font-bold px-2 py-1 rounded cursor-pointer transition border border-transparent shadow-xs ${
                bgMode === mode.tag 
                  ? "bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-950" 
                  : "bg-stone-100 text-stone-600 hover:bg-stone-200 dark:bg-stone-900 dark:text-stone-400 dark:hover:bg-stone-800"
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>
      </div>

      {/* Primary Whiteboard Infinite Canvas Window */}
      <div 
        ref={containerRef}
        onClick={() => {
          onSelectElement(null);
          setActiveTool("none");
        }}
        className={`flex-1 w-full h-full relative cursor-crosshair overflow-hidden ${getCanvasBgClass()}`}
        id="whiteboard-grid-window"
      >
        {elements.map((el) => {
          const isSelected = el.id === selectedId;
          
          // Compute CSS layout parameters for crop state
          const hasCrop = el.type === "image" && el.crop?.enabled;
          const wrapperStyle = {
            width: el.width,
            height: el.height,
            overflow: "hidden",
            position: "relative" as const,
          };
          const innerImageStyle = {
            position: "absolute" as const,
            left: `-${(el.crop?.x || 0) * 100}%`,
            top: `-${(el.crop?.y || 0) * 100}%`,
            width: `${(1 / (el.crop?.width || 1)) * 100}%`,
            height: `${(1 / (el.crop?.height || 1)) * 100}%`,
            objectFit: "cover" as const,
          };

          return (
            <div
              key={el.id}
              onMouseDown={(e) => handleElemMouseDown(e, el)}
              onClick={(e) => e.stopPropagation()}
              style={{
                left: el.x,
                top: el.y,
                width: el.width,
                height: el.height,
                transform: `rotate(${el.rotation}deg)`,
                zIndex: el.zIndex,
              }}
              className={`absolute rounded-xl transition-shadow ${
                isSelected 
                  ? "ring-[2px] ring-indigo-500 shadow-xl shadow-indigo-500/10" 
                  : "hover:ring-1 hover:ring-stone-300 dark:hover:ring-stone-600 shadow-sm"
              }`}
              id={`board-element-${el.id}`}
            >
              {/* Selective Drag Handle border box */}
              {isSelected && (
                <div className="absolute inset-0 border border-indigo-500 rounded-xl pointer-events-none z-30">
                  {/* Delete element red anchor */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteElement(el.id);
                    }}
                    className="absolute -top-3.5 -right-3.5 w-6 h-6 rounded-full bg-red-600 hover:bg-red-500 text-white flex items-center justify-center shadow-lg border border-red-700 pointer-events-auto cursor-pointer transition active:scale-95"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>

                  {/* Bring to foreground / layer step anchors */}
                  <div className="absolute -bottom-3.5 left-1/2 -translate-x-1/2 bg-white/95 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 rounded-lg py-0.5 px-1.5 shadow flex gap-2 pointer-events-auto">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleZIndexStep("front");
                      }}
                      title="Bring to Front"
                      className="text-[9.5px] font-bold flex items-center gap-0.5 text-stone-700 dark:text-stone-300 hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer"
                    >
                      <BringToFront className="w-3 h-3" />
                      Front
                    </button>
                    <span className="text-stone-300 dark:text-stone-700 text-[9px]">|</span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleZIndexStep("back");
                      }}
                      title="Send to Back"
                      className="text-[9.5px] font-bold flex items-center gap-0.5 text-stone-700 dark:text-stone-300 hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer"
                    >
                      <SendToBack className="w-3 h-3" />
                      Back
                    </button>
                  </div>

                  {/* Top rotation handle grip */}
                  <div 
                    onMouseDown={(e) => handleRotateMouseDown(e, el)}
                    className="anchor-point absolute -top-8 left-1/2 -translate-x-1/2 w-5 h-5 bg-white border border-stone-200 dark:bg-stone-900 dark:border-stone-800 rounded-full flex items-center justify-center cursor-alias hover:border-indigo-500 hover:scale-105 transition pointer-events-auto"
                  >
                    <RotateCw className="w-2.5 h-2.5 text-stone-600 dark:text-stone-300" />
                  </div>

                  {/* Right bottom corner sizing handle */}
                  <div 
                    onMouseDown={(e) => handleResizeMouseDown(e, el)}
                    className="anchor-point absolute -bottom-1.5 -right-1.5 w-4 h-4 bg-white border-2 border-indigo-600 rounded-full cursor-se-resize hover:scale-110 pointer-events-auto active:bg-indigo-600"
                  ></div>
                </div>
              )}

              {/* Specific Whiteboard Element rendering branch */}
              <div className="w-full h-full rounded-xl overflow-hidden bg-white/50 backdrop-blur-3xs relative select-none">
                {el.type === "image" && el.imageUrl && (
                  <div style={wrapperStyle} className="w-full h-full select-none" id={`img-render-${el.id}`}>
                    <img
                      src={el.imageUrl}
                      alt="whiteboard asset"
                      referrerPolicy="no-referrer"
                      style={hasCrop ? innerImageStyle : { width: "100%", height: "100%", objectFit: "cover" }}
                      className="pointer-events-none select-none"
                    />
                    
                    {/* Background removals loading neon sweep animation */}
                    {scanning && isSelected && (
                      <div className="absolute inset-0 bg-indigo-500/10 pointer-events-none overflow-hidden select-none">
                        <div className="w-full h-1 bg-indigo-400 shadow-lg shadow-indigo-500/50 absolute top-0 animate-[bounce_2s_infinite]"></div>
                      </div>
                    )}
                  </div>
                )}

                {el.type === "phone" && (
                  <PhoneMockup element={el} onUpdateElement={onUpdateElement} />
                )}

                {el.type === "3d" && el.model3D && (
                  <ThreeDCanvas 
                    model={el.model3D} 
                    animationMode={el.animationMode || "spin"} 
                    width={el.width}
                    height={el.height}
                  />
                )}

                {el.type === "text" && (
                  <div 
                    className="w-full h-full text-white p-3 border border-stone-700/60 shadow-lg flex flex-col justify-between"
                    style={{ 
                      backgroundColor: el.textColor || "#1e293b",
                      fontSize: el.textFontSize || 14
                    }}
                  >
                    <textarea
                      value={el.textContent}
                      onChange={(e) => onUpdateElement(el.id, { textContent: e.target.value })}
                      className="w-full flex-1 bg-transparent resize-none border-none focus:outline-none font-sans font-medium text-left leading-normal text-stone-100 placeholder-stone-400 overflow-hidden"
                    />
                    <div className="flex items-center justify-between mt-1 text-[8px] font-mono text-stone-300 font-extrabold select-none opacity-50">
                      <span>STICKY NOTE</span>
                      <Scissors className="w-2.5 h-2.5" />
                    </div>
                  </div>
                )}

                {el.type === "sticker" && el.stickerEmoji && (
                  <div className="w-full h-full flex items-center justify-center text-4xl select-none">
                    {el.stickerEmoji}
                  </div>
                )}

                {/* Generative mesh loading state fallback */}
                {el.type === "3d" && el.isGenerating && (
                  <div className="absolute inset-0 bg-stone-900/40 backdrop-blur-xs flex flex-col items-center justify-center text-stone-300 p-4 gap-2 text-center pointer-events-none select-none">
                    <Loader2 className="w-7 h-7 animate-spin text-indigo-400" />
                    <span className="text-[10px] font-bold font-mono text-white flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
                      GEMINI IS MODELING 3D...
                    </span>
                    <p className="text-[8px] text-stone-400 mt-1 italic leading-normal px-2">
                      &ldquo;{el.modelPrompt}&rdquo; is being converted to low-poly vertices
                    </p>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* Empty area watermarks */}
        {elements.length === 0 && (
          <div className="absolute inset-x-4 top-1/2 -translate-y-1/2 text-center pointer-events-none space-y-3 z-10 select-none">
            <div className="w-14 h-14 bg-white dark:bg-stone-950 border border-stone-200 dark:border-stone-800 rounded-2xl flex items-center justify-center mx-auto shadow-md">
              <Compass className="w-6 h-6 text-indigo-500 animate-spin" style={{ animationDuration: "12s" }} />
            </div>
            <div className="space-y-1">
              <h2 className="text-xs font-extrabold font-mono uppercase tracking-wider text-stone-800 dark:text-stone-200">
                Studio Creative Sandbox
              </h2>
              <p className="text-[9.5px] text-stone-400 dark:text-stone-500 max-w-xs mx-auto leading-normal">
                Click elements in the sidebar drawer to spawn assets, crop photos, strip backgrounds, place smart interactive phone frames, or project 3D wireframes!
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Selector-Specific Contextual Inspector Menus */}
      {activeElement && (
        <div className="absolute bottom-4 inset-x-4 flex flex-col md:flex-row items-stretch md:items-center justify-between bg-white/95 dark:bg-stone-950/95 border border-stone-200/80 dark:border-stone-800 rounded-2xl shadow-lg shadow-stone-200/50 dark:shadow-none p-3.5 gap-3.5 z-40 backdrop-blur-md">
          
          {/* Label name */}
          <div className="flex items-center gap-2">
            <div className={`p-2 rounded-lg bg-stone-50 dark:bg-stone-900 border border-stone-100 dark:border-stone-800`}>
              {activeElement.type === "image" && <Image className="w-4 h-4 text-emerald-500" />}
              {activeElement.type === "phone" && <Smartphone className="w-4 h-4 text-blue-500" />}
              {activeElement.type === "3d" && <Maximize className="w-4 h-4 text-purple-500 animate-pulse" />}
              {activeElement.type === "text" && <StickyNote className="w-4 h-4 text-amber-500" />}
              {activeElement.type === "sticker" && <span className="text-sm leading-none block">{activeElement.stickerEmoji}</span>}
            </div>
            
            <div className="text-left font-sans">
              <span className="text-[8px] font-bold font-mono text-stone-400 dark:text-stone-500 uppercase block tracking-wider">
                Active Selection
              </span>
              <h4 className="text-[11px] font-extrabold text-stone-900 dark:text-stone-100">
                {activeElement.type === "image" && "Photo Board Shape"}
                {activeElement.type === "phone" && `${activeElement.phoneModel} Screen Design`}
                {activeElement.type === "3d" && `${activeElement.model3D?.name || "AI Shape"} viewport`}
                {activeElement.type === "text" && "Note Text block"}
                {activeElement.type === "sticker" && `Sticker Emo`}
              </h4>
            </div>
          </div>

          {/* Conditional Controls Panels */}
          <div className="flex-1 flex flex-wrap items-center justify-end gap-2.5 select-none text-left">
            {activeElement.type === "image" && (
              <div className="flex items-center gap-2">
                {activeTool === "none" && (
                  <>
                    <button
                      onClick={() => setActiveTool("crop")}
                      className="text-[10px] font-bold px-2.5 py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-lg cursor-pointer transition border border-stone-200/50 flex items-center gap-1"
                    >
                      <Scissors className="w-3.5 h-3.5" />
                      Knip / Crop
                    </button>
                    
                    <button
                      onClick={() => setActiveTool("bgRemover")}
                      className="text-[10px] font-bold px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg cursor-pointer transition flex items-center gap-1 shadow"
                    >
                      <Eraser className="w-3.5 h-3.5" />
                      Verwijder Achtergrond
                    </button>

                    {activeElement.bgRemoval?.isRemoved && (
                      <button
                        onClick={handleResetBgRemoval}
                        className="text-[10px] font-bold px-2 py-1.5 bg-red-50 text-red-600 rounded cursor-pointer transition hover:bg-red-100 font-mono text-[9px]"
                      >
                        Reset BG
                      </button>
                    )}

                    <span className="text-stone-200 dark:text-stone-800 font-mono">|</span>

                    <div className="flex items-center gap-1.5 bg-stone-100 dark:bg-stone-900 px-2.5 py-1 hover:border-indigo-400 border border-stone-200 dark:border-stone-800 rounded-xl transition">
                      <span className="text-[10px] font-bold text-stone-600 dark:text-stone-300">
                        Schermvullend in telefoon?
                      </span>
                      <button
                        onClick={() => {
                          const phone = elements.find(el => el.type === "phone");
                          if (phone) {
                            onUpdateElement(phone.id, { phoneScreenImage: activeElement.imageUrl });
                          } else {
                            setPhoneAlert(true);
                            setTimeout(() => setPhoneAlert(false), 3050);
                          }
                        }}
                        className={`text-[9.5px] font-bold px-2.5 py-1 rounded transition cursor-pointer shrink-0 ${
                          elements.some(el => el.type === "phone" && el.phoneScreenImage === activeElement.imageUrl)
                            ? "bg-indigo-600 text-white shadow-sm"
                            : "bg-white hover:bg-stone-200 text-stone-700 border border-stone-200 dark:bg-stone-800 dark:text-stone-300 dark:border-stone-700"
                        }`}
                      >
                        Ja
                      </button>
                      <button
                        onClick={() => {
                          elements.forEach(el => {
                            if (el.type === "phone" && el.phoneScreenImage === activeElement.imageUrl) {
                              onUpdateElement(el.id, { phoneScreenImage: undefined });
                            }
                          });
                        }}
                        className={`text-[9.5px] font-bold px-2.5 py-1 rounded transition cursor-pointer shrink-0 ${
                          !elements.some(el => el.type === "phone" && el.phoneScreenImage === activeElement.imageUrl)
                            ? "bg-indigo-600 text-white shadow-sm"
                            : "bg-white hover:bg-stone-200 text-stone-700 border border-stone-200 dark:bg-stone-800 dark:text-stone-300 dark:border-stone-700"
                        }`}
                      >
                        Nee
                      </button>
                    </div>

                    {phoneAlert && (
                      <span className="text-[9.5px] font-bold text-rose-600 dark:text-rose-450 animate-pulse font-mono shrink-0">
                        ⚠️ Sleep/zet eerst een telefoon op het bord!
                      </span>
                    )}
                  </>
                )}

                {/* Cropping boundaries sliders ("knip") */}
                {activeTool === "crop" && (
                  <div className="flex flex-wrap items-center bg-stone-50 dark:bg-stone-900 border border-stone-200/60 dark:border-stone-800 rounded-xl px-3 py-1.5 gap-3">
                    <span className="text-[9.5px] font-bold text-stone-500 flex items-center gap-1">
                      <Scissors className="w-3 h-3 text-indigo-500" />
                      Crop bounds:
                    </span>
                    
                    <div className="flex items-center gap-1">
                      <span className="text-[8px] font-mono text-stone-400">Left:</span>
                      <input 
                        type="range" min="0" max="0.8" step="0.05"
                        value={activeElement.crop?.x || 0}
                        onChange={(e) => handleCropStateChange({ enabled: true, x: parseFloat(e.target.value) })}
                        className="w-14 h-1 accent-indigo-500 hover:accent-indigo-400"
                      />
                    </div>

                    <div className="flex items-center gap-1">
                      <span className="text-[8px] font-mono text-stone-400">Top:</span>
                      <input 
                        type="range" min="0" max="0.8" step="0.05"
                        value={activeElement.crop?.y || 0}
                        onChange={(e) => handleCropStateChange({ enabled: true, y: parseFloat(e.target.value) })}
                        className="w-14 h-1 accent-indigo-500 hover:accent-indigo-400"
                      />
                    </div>

                    <div className="flex items-center gap-1">
                      <span className="text-[8px] font-mono text-stone-400">Scale X:</span>
                      <input 
                        type="range" min="0.1" max="1.0" step="0.05"
                        value={activeElement.crop?.width || 1.0}
                        onChange={(e) => handleCropStateChange({ enabled: true, width: parseFloat(e.target.value) })}
                        className="w-14 h-1 accent-indigo-500 hover:accent-indigo-400"
                      />
                    </div>

                    <div className="flex items-center gap-1">
                      <span className="text-[8px] font-mono text-stone-400">Scale Y:</span>
                      <input 
                        type="range" min="0.1" max="1.0" step="0.05"
                        value={activeElement.crop?.height || 1.0}
                        onChange={(e) => handleCropStateChange({ enabled: true, height: parseFloat(e.target.value) })}
                        className="w-14 h-1 accent-indigo-500 hover:accent-indigo-400"
                      />
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button 
                        onClick={handleResetCrop} 
                        className="text-[9px] font-semibold text-stone-500 hover:text-red-500 bg-white dark:bg-stone-800 px-1.5 py-0.5 rounded transition"
                      >
                        Reset Crop
                      </button>
                      <button 
                        onClick={() => setActiveTool("none")} 
                        className="text-[9px] font-bold text-white bg-indigo-600 hover:bg-indigo-500 px-1.5 py-0.5 rounded shadow transition"
                      >
                        Close
                      </button>
                    </div>
                  </div>
                )}

                {/* Pixel transparent dropper removal tool controls ("verwijder achtergrond") */}
                {activeTool === "bgRemover" && (
                  <div className="flex flex-wrap items-center bg-stone-50 dark:bg-stone-900 border border-stone-200/60 dark:border-stone-800 rounded-xl px-3 py-1.5 gap-3.5">
                    <span className="text-[9.5px] font-bold text-stone-500 flex items-center gap-1">
                      <Eraser className="w-3 h-3 text-indigo-500" />
                      Color transparente:
                    </span>
                    
                    {/* Dropper Picker elements */}
                    <div className="flex items-center gap-2">
                      <input 
                        type="color" 
                        value={chromaHex}
                        onChange={(e) => setChromaHex(e.target.value)}
                        className="w-5 h-5 cursor-pointer rounded border-0"
                      />
                      <span className="text-[9px] font-mono text-stone-600 dark:text-stone-300">
                        {chromaHex.toUpperCase()}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 pr-1">
                      <span className="text-[8px] font-mono text-stone-400">Match tolerance:</span>
                      <input 
                        type="range" min="10" max="180" step="5"
                        value={tolerance}
                        onChange={(e) => setTolerance(parseInt(e.target.value))}
                        className="w-20 h-1 accent-indigo-500"
                      />
                      <span className="text-[9px] font-mono tracking-tighter text-stone-400">{tolerance}</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        disabled={scanning}
                        onClick={processChromaKeyBackgroundRemoval}
                        className="text-[9px] font-bold text-white bg-indigo-600 hover:bg-indigo-500 disabled:bg-stone-400 px-2.5 py-1 rounded shadow-sm flex items-center gap-1 cursor-pointer transition active:scale-95"
                      >
                        {scanning ? <Loader2 className="w-2.5 h-2.5 animate-spin" /> : <Check className="w-2.5 h-2.5" />}
                        Apply Remove
                      </button>
                      
                      <button 
                        onClick={() => setActiveTool("none")} 
                        className="text-[9px] font-semibold text-stone-500 hover:text-stone-800 dark:hover:text-stone-200 cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Custom 3D animations selector */}
            {activeElement.type === "3d" && (
              <div className="flex items-center gap-1 bg-stone-50 dark:bg-stone-900 p-1.5 rounded-lg border border-stone-100 dark:border-stone-800">
                <span className="text-[9.5px] font-bold text-stone-500 uppercase font-mono px-1.5">
                  Animations loop:
                </span>
                {[
                  { tag: "spin", label: "Grave Spin" },
                  { tag: "float", label: "Floating Loop" },
                  { tag: "pulse", label: "Pulse Wave" },
                  { tag: "wobble", label: "Wobbling" },
                ].map((mode) => (
                  <button
                    key={mode.tag}
                    onClick={() => onUpdateElement(activeElement.id, { animationMode: mode.tag as any })}
                    className={`text-[9.5px] font-bold px-2 py-0.5 rounded cursor-pointer transition ${
                      activeElement.animationMode === mode.tag 
                        ? "bg-indigo-600 text-white" 
                        : "bg-transparent text-stone-500 hover:text-stone-800 dark:hover:text-stone-200"
                    }`}
                  >
                    {mode.label}
                  </button>
                ))}
              </div>
            )}

            {/* Sticky notes color adjuster panel */}
            {activeElement.type === "text" && (
              <div className="flex items-center gap-2">
                <span className="text-[9.5px] font-mono text-stone-400">Adjust Note Scale:</span>
                <input 
                  type="range" min="11" max="28" step="1"
                  value={activeElement.textFontSize || 14}
                  onChange={(e) => onUpdateElement(activeElement.id, { textFontSize: parseInt(e.target.value) })}
                  className="w-16 h-1 accent-indigo-500"
                />
                
                <span className="text-[9.5px] font-mono text-stone-400">Card Color:</span>
                <div className="flex items-center gap-1">
                  {["#1e293b", "#be185d", "#0f766e", "#b45309", "#111827"].map((bgCol) => (
                    <button
                      key={bgCol}
                      onClick={() => onUpdateElement(activeElement.id, { textColor: bgCol })}
                      className={`w-4 h-4 rounded-full border border-stone-200 ${
                        activeElement.textColor === bgCol ? "ring-2 ring-indigo-500 scale-105" : ""
                      }`}
                      style={{ backgroundColor: bgCol }}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Info and helper alerts */}
            {activeElement.type === "phone" && (
              <div className="text-[9px] font-mono text-stone-400 px-3 py-1 bg-stone-100 dark:bg-stone-900 border border-stone-200/50 dark:border-stone-800 rounded">
                🚀 Double-click to drag or configure screens with the Drawer AI system
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
