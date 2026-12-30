/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState, MouseEvent } from "react";
import { ThreeDModel } from "../types";
import { Maximize2, RotateCw, Play, Pause, Compass, ZoomIn } from "lucide-react";

interface ThreeDCanvasProps {
  model: ThreeDModel;
  animationMode: "spin" | "float" | "pulse" | "wobble" | "none";
  width: number;
  height: number;
}

export default function ThreeDCanvas({
  model,
  animationMode = "spin",
  width,
  height,
}: ThreeDCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  
  // State variables for interactive 3D camera
  const [yaw, setYaw] = useState<number>(0.5); // Rotation around Y axis
  const [pitch, setPitch] = useState<number>(-0.3); // Rotation around X axis
  const [zoom, setZoom] = useState<number>(1.0); // Viewport Zoom factor
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [autoRotate, setAutoRotate] = useState<boolean>(true);
  
  const dragStartRef = useRef<{ x: number; y: number; yaw: number; pitch: number }>({
    x: 0,
    y: 0,
    yaw: 0,
    pitch: 0,
  });

  // Track animation frames
  const frameRef = useRef<number | null>(null);
  const angleRef = useRef<number>(0);

  // Mouse drag handlers to rotate 3D viewport
  const handleMouseDown = (e: MouseEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    setIsDragging(true);
    setAutoRotate(false);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      yaw,
      pitch,
    };
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    
    // Convert drag difference to radians
    setYaw(dragStartRef.current.yaw + dx * 0.015);
    setPitch(Math.max(-Math.PI / 2 + 0.05, Math.min(Math.PI / 2 - 0.05, dragStartRef.current.pitch + dy * 0.015)));
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  // Add global mouse up listener for safety
  useEffect(() => {
    const handleGlobalMouseUp = () => setIsDragging(false);
    const handleGlobalMouseMove = (e: globalThis.MouseEvent) => {
      // Direct update
      if (isDragging) {
        const dx = e.clientX - dragStartRef.current.x;
        const dy = e.clientY - dragStartRef.current.y;
        setYaw(dragStartRef.current.yaw + dx * 0.01);
        setPitch(Math.max(-Math.PI / 2 + 0.1, Math.min(Math.PI / 2 - 0.1, dragStartRef.current.pitch + dy * 0.01)));
      }
    };

    window.addEventListener("mouseup", handleGlobalMouseUp);
    window.addEventListener("mousemove", handleGlobalMouseMove);
    return () => {
      window.removeEventListener("mouseup", handleGlobalMouseUp);
      window.removeEventListener("mousemove", handleGlobalMouseMove);
    };
  }, [isDragging]);

  // Main 3D render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Standard high-DPI scaling
    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    const render = () => {
      // Clear with soft gradient background for nice 3D lighting context
      ctx.clearRect(0, 0, width, height);

      // Animation parameters
      if (autoRotate) {
        angleRef.current += 0.012;
      }
      
      let finalYaw = yaw;
      let finalPitch = pitch;
      let translateY = 0;
      let pulseScale = 1.0;

      // Apply 3D animation modes
      if (animationMode === "spin") {
        finalYaw += angleRef.current;
      } else if (animationMode === "float") {
        translateY = Math.sin(angleRef.current * 1.5) * 15;
        finalYaw += 0.003;
      } else if (animationMode === "pulse") {
        pulseScale = 1.0 + Math.sin(angleRef.current * 2) * 0.08;
      } else if (animationMode === "wobble") {
        finalYaw += Math.sin(angleRef.current) * 0.3;
        finalPitch += Math.cos(angleRef.current * 0.8) * 0.15;
      }

      const centerX = width / 2;
      const centerY = height / 2 + translateY;

      // Trigonometric variables for rotation matrixes
      const cosY = Math.cos(finalYaw);
      const sinY = Math.sin(finalYaw);
      const cosP = Math.cos(finalPitch);
      const sinP = Math.sin(finalPitch);

      // 1. Rotate vertices
      const rotatedVertices = model.vertices.map((vert) => {
        // Fallback for malformed values
        const x = (vert[0] ?? 0) * pulseScale * zoom;
        const y = (vert[1] ?? 0) * pulseScale * zoom;
        const z = (vert[2] ?? 0) * pulseScale * zoom;

        // Rotate Y (Yaw)
        let x1 = x * cosY - z * sinY;
        let z1 = x * sinY + z * cosY;

        // Rotate X (Pitch)
        let y2 = y * cosP - z1 * sinP;
        let z2 = y * sinP + z1 * cosP;

        return { rx: x1, ry: y2, rz: z2 };
      });

      // Camera settings
      const cameraDistance = 3.5;
      const viewportScale = Math.min(width, height) * 0.32;

      // 2. Project vertices to 2D Screen Space
      const projected = rotatedVertices.map((v) => {
        const perspectiveFactor = viewportScale / (v.rz + cameraDistance);
        return {
          sx: v.rx * perspectiveFactor + centerX,
          sy: v.ry * perspectiveFactor + centerY,
          rz: v.rz, // Keep depth for z-sorting
        };
      });

      // 3. For each face, calculate average rotated depth (z)
      const facesWithDepth = model.faces.map((face, index) => {
        const indices = face.indices;
        let avgZ = 0;
        let validCount = 0;
        
        indices.forEach((vIdx) => {
          if (rotatedVertices[vIdx]) {
            avgZ += rotatedVertices[vIdx].rz;
            validCount++;
          }
        });

        return {
          face,
          avgZ: validCount > 0 ? avgZ / validCount : 0,
        };
      });

      // 4. Painter's Algorithm: Sort faces furthest to nearest (descending rotated depth)
      // Since camera looks towards positive Z, larger rotated Z elements are further away.
      facesWithDepth.sort((a, b) => b.avgZ - a.avgZ);

      // Light normal vector in Screen space (shining from top-right-front onto canvas)
      // normalized vector
      const lx = 0.45;
      const ly = -0.55;
      const lz = -0.7; // shines slightly outward toward camera

      // 5. Draw faces with flat shading
      facesWithDepth.forEach(({ face }) => {
        const indices = face.indices;
        if (indices.length < 3) return;

        // Draw path
        ctx.beginPath();
        let validPoints = 0;
        indices.forEach((pointIdx, i) => {
          const pt = projected[pointIdx];
          if (pt) {
            if (i === 0) ctx.moveTo(pt.sx, pt.sy);
            else ctx.lineTo(pt.sx, pt.sy);
            validPoints++;
          }
        });
        ctx.closePath();
        if (validPoints < 3) return;

        // Flat shading calculation: normal vector of face in rotated 3D space
        const p0 = rotatedVertices[indices[0]];
        const p1 = rotatedVertices[indices[1]];
        const p2 = rotatedVertices[indices[2]];

        let shadingFactor = 1.0;
        if (p0 && p1 && p2) {
          // Vector A = p1 - p0
          const ax = p1.rx - p0.rx;
          const ay = p1.ry - p0.ry;
          const az = p1.rz - p0.rz;

          // Vector B = p2 - p0
          const bx = p2.rx - p0.rx;
          const by = p2.ry - p0.ry;
          const bz = p2.rz - p0.rz;

          // Cross product Normal N = A x B
          let nx = ay * bz - az * by;
          let ny = az * bx - ax * bz;
          let nz = ax * by - ay * bx;

          // Normalize normal
          const len = Math.sqrt(nx * nx + ny * ny + nz * nz);
          if (len > 0) {
            nx /= len;
            ny /= len;
            nz /= len;

            // Dot product with screen-space Light
            const dot = nx * lx + ny * ly + nz * lz;
            
            // Map dot (-1 to 1) to shading modifier (0.45 to 1.1)
            shadingFactor = 0.5 + Math.max(0, dot) * 0.6;
          }
        }

        // Clip/Boundary guards
        ctx.shadowColor = "rgba(0,0,0,0.02)";
        ctx.shadowBlur = 4;

        // Draw the polygon face fill
        ctx.fillStyle = face.color;
        ctx.fill();

        // Shading overlay (draw dark transparent layer based on lighting)
        if (shadingFactor < 1.0) {
          ctx.beginPath();
          indices.forEach((idx, i) => {
            const pt = projected[idx];
            if (pt) {
              if (i === 0) ctx.moveTo(pt.sx, pt.sy);
              else ctx.lineTo(pt.sx, pt.sy);
            }
          });
          ctx.closePath();
          ctx.fillStyle = `rgba(0, 0, 0, ${Math.max(0, Math.min(0.65, 0.7 - shadingFactor * 0.7))})`;
          ctx.fill();
        } else {
          // Highlights for very lit areas
          ctx.beginPath();
          indices.forEach((idx, i) => {
            const pt = projected[idx];
            if (pt) {
              if (i === 0) ctx.moveTo(pt.sx, pt.sy);
              else ctx.lineTo(pt.sx, pt.sy);
            }
          });
          ctx.closePath();
          ctx.fillStyle = `rgba(255, 255, 255, ${Math.max(0, Math.min(0.25, (shadingFactor - 1.0) * 0.5))})`;
          ctx.fill();
        }

        // Fine elegant white / semi-transparent border to emphasize wireframe vertices
        ctx.strokeStyle = "rgba(255, 255, 255, 0.16)";
        ctx.lineWidth = 0.85;
        ctx.stroke();
      });

      // Schedule next animate frame
      frameRef.current = requestAnimationFrame(render);
    };

    render();

    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [model, yaw, pitch, zoom, autoRotate, animationMode, width, height]);

  return (
    <div 
      ref={containerRef} 
      className="relative flex flex-col items-center justify-center w-full h-full group"
      id={`container-3d-${model.name}`}
    >
      <canvas
        ref={canvasRef}
        onMouseDown={handleMouseDown}
        id={`canvas-3d-${model.name}`}
        className="w-full h-full cursor-grab active:cursor-grabbing bg-transparent"
        style={{ width, height }}
      />
      
      {/* Dynamic Overlay HUD Controls */}
      <div className="absolute inset-x-3 bottom-3 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none md:px-1 z-10">
        <span className="text-[10px] font-mono select-none px-2 py-1 bg-stone-900/95 text-stone-300 rounded-md backdrop-blur-sm border border-stone-800">
          Faces: {model.faces.length} | Verts: {model.vertices.length}
        </span>
        
        <div className="flex items-center gap-1.5 pointer-events-auto">
          <button
            onClick={() => setAutoRotate(!autoRotate)}
            title={autoRotate ? "Pause Auto-Rotation" : "Play Auto-Rotation"}
            className="p-1 px-1.5 bg-stone-950/90 text-stone-200 hover:text-indigo-400 rounded border border-stone-800 backdrop-blur-sm shadow hover:bg-stone-900 transition text-[10px] flex items-center gap-1"
          >
            {autoRotate ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            {autoRotate ? "Pause" : "Spin"}
          </button>
          
          <button
            onClick={() => {
              setYaw(0.5);
              setPitch(-0.3);
              setZoom(1.0);
            }}
            title="Reset View Orientation"
            className="p-1 px-1.5 bg-stone-950/90 text-stone-200 hover:text-indigo-400 rounded border border-stone-800 backdrop-blur-sm shadow hover:bg-stone-900 transition text-[10px] flex items-center gap-1"
          >
            <Compass className="w-3 h-3" />
            Reset
          </button>

          <div className="flex items-center bg-stone-950/90 border border-stone-800 rounded px-1.5 py-[3px] shadow backdrop-blur-sm gap-1">
            <ZoomIn className="w-3 h-3 text-stone-300" />
            <input 
              type="range"
              min="0.5"
              max="2.0"
              step="0.05"
              value={zoom}
              onChange={(e) => setZoom(parseFloat(e.target.value))}
              className="w-12 h-1 accent-indigo-500 rounded bg-stone-800 cursor-pointer"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
