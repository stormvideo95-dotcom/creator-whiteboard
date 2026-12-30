/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from "react";
import { PhoneScreenData, BoardElement } from "../types";
import { 
  Sparkles, Wifi, Battery, ChevronRight, Search, Home, ShoppingBag, 
  User, MessageSquare, Coffee, Compass, Settings, Loader2 
} from "lucide-react";

interface PhoneMockupProps {
  element: BoardElement;
  onUpdateElement: (id: string, updates: Partial<BoardElement>) => void;
}

// Map Lucide name strings securely to components
function MiniIcon({ name, color }: { name?: string; color?: string }) {
  const iconStyle = { color: color || "currentColor" };
  const lowercase = name?.toLowerCase() || "";
  
  if (lowercase.includes("table") || lowercase.includes("armchair") || lowercase.includes("furniture")) {
    return <Coffee className="w-4 h-4" style={iconStyle} />;
  }
  if (lowercase.includes("leaf") || lowercase.includes("green") || lowercase.includes("plant")) {
    return <Sparkles className="w-4 h-4" style={iconStyle} />;
  }
  if (lowercase.includes("light") || lowercase.includes("lamp") || lowercase.includes("idea")) {
    return <Sparkles className="w-4 h-4" style={iconStyle} />;
  }
  if (lowercase.includes("message") || lowercase.includes("chat") || lowercase.includes("mail")) {
    return <MessageSquare className="w-4 h-4" style={iconStyle} />;
  }
  if (lowercase.includes("compass") || lowercase.includes("map") || lowercase.includes("travel")) {
    return <Compass className="w-4 h-4" style={iconStyle} />;
  }
  if (lowercase.includes("cog") || lowercase.includes("settings") || lowercase.includes("pref")) {
    return <Settings className="w-4 h-4" style={iconStyle} />;
  }
  
  // default glowing dot or star
  return <Sparkles className="w-3.5 h-3.5" style={iconStyle} />;
}

export default function PhoneMockup({ element, onUpdateElement }: PhoneMockupProps) {
  const [prompt, setPrompt] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<number>(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const phoneModel = element.phoneModel || "iPhone 15";
  const frameColor = element.phoneFrameColor || "#1c1917"; // Stone-900 default
  const screenLayout = element.phoneScreenLayout;

  // Triggers the Gemini endpoint on the server to design a custom wireframe layout screen
  const handleAIAppScreenGenerate = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setErrorMessage(null);
    try {
      const response = await fetch("/api/generate-phone-screen", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ concept: prompt }),
      });
      if (!response.ok) {
        throw new Error("Failed to communicate with wireframe layout server.");
      }
      const data: PhoneScreenData = await response.json();
      
      onUpdateElement(element.id, {
        phoneConceptDesc: prompt,
        phoneScreenLayout: data,
      });
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || "An issue occurred while calling Gemini AI.");
    } finally {
      setLoading(false);
    }
  };

  const handleResetScreen = () => {
    onUpdateElement(element.id, {
      phoneScreenLayout: undefined,
      phoneConceptDesc: "",
    });
  };

  // Switch tab icon
  const getTabIcon = (name: string, index: number) => {
    const isAct = index === activeTab;
    const c = isAct ? "text-indigo-600 dark:text-indigo-400" : "text-stone-400 dark:text-stone-500";
    const lowercase = name.toLowerCase();

    if (lowercase.includes("home")) return <Home className={`w-4 h-4 ${c}`} />;
    if (lowercase.includes("search")) return <Search className={`w-4 h-4 ${c}`} />;
    if (lowercase.includes("shopping") || lowercase.includes("bag") || lowercase.includes("cart")) {
      return <ShoppingBag className={`w-4 h-4 ${c}`} />;
    }
    return <User className={`w-4 h-4 ${c}`} />;
  };

  return (
    <div 
      className="relative flex flex-col items-center justify-between w-full h-full select-none"
      style={{ fontFamily: "Inter, sans-serif" }}
      id={`phone-mockup-${element.id}`}
    >
      {/* Device Body Container */}
      <div 
        className="relative w-full h-full flex flex-col bg-stone-900 rounded-[34px] overflow-hidden shadow-2xl border-4 transition-all duration-300"
        style={{ borderColor: frameColor }}
      >
        {/* Physical Camera Island / Notch Notch Layout */}
        <div className="absolute top-2.5 left-1/2 -translate-x-1/2 w-20 h-4.5 bg-black rounded-full flex items-center justify-between px-2.5 z-40">
          <div className="w-2.5 h-2.5 bg-zinc-900 rounded-full border border-zinc-950 flex items-center justify-center">
            <div className="w-1 h-1 bg-blue-900 rounded-full"></div>
          </div>
          <div className="w-8 h-1.5 bg-zinc-950 rounded-full"></div>
        </div>

        {/* Dynamic Island Ear Speaker Grill segment */}
        <div className="absolute top-0.5 left-1/2 -translate-x-1/2 w-14 h-[3px] bg-stone-950 z-40 rounded-full"></div>

        {/* Operating System Status Bar */}
        <div className="flex justify-between items-center w-full px-5 pt-7 pb-1 text-[10px] font-sans text-stone-900 dark:text-stone-100 z-30 select-none">
          <span className="font-semibold font-mono tracking-tighter">09:41</span>
          <div className="flex items-center gap-1">
            <Wifi className="w-3 h-3" />
            <span className="font-mono text-[9px] scale-90">5G</span>
            <Battery className="w-3.5 h-3.5" />
          </div>
        </div>

        {/* Screen Content Window */}
        <div className="flex-1 w-full overflow-y-auto overflow-x-hidden flex flex-col relative bg-stone-100 text-stone-900">
          {element.phoneScreenImage ? (
            /* FULL IMAGE SCREEN MODE */
            <div className="absolute inset-0 w-full h-full relative" id={`phone-image-screen-${element.id}`}>
              <img 
                src={element.phoneScreenImage} 
                alt="Phone Screen content" 
                className="w-full h-full object-cover select-none pointer-events-none"
                referrerPolicy="no-referrer"
              />
              
              {/* Reset image button overlaid on screen bottom inside the phone */}
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  onUpdateElement(element.id, { phoneScreenImage: undefined });
                }}
                className="absolute bottom-3 left-1/2 -translate-x-1/2 text-[9px] font-bold text-white bg-stone-950/90 hover:bg-stone-900 px-3 py-1 rounded-full cursor-pointer transition shadow-md backdrop-blur-xs flex items-center gap-1 z-40 active:scale-95 border border-stone-800"
              >
                Reset Afbeelding
              </button>
            </div>
          ) : screenLayout ? (
            /* ACTIVE GENERATED AI SCREEN OUTCOME */
            <div 
              className="flex-1 flex flex-col p-4 pt-1 pb-16 relative"
              style={{ backgroundColor: screenLayout.theme?.backgroundColor || "#fafaf9" }}
            >
              {/* Generated Heading segment */}
              <div className="flex items-center justify-between mb-3 mt-1.5">
                <div>
                  <span className="text-[9px] uppercase tracking-widest font-bold opacity-60 font-mono">
                    DESIGN CONCEPT
                  </span>
                  <h1 
                    className="text-sm font-extrabold tracking-tight mt-0.5 truncate max-w-[150px]"
                    style={{ color: screenLayout.theme?.textColor || "#1e293b" }}
                  >
                    {screenLayout.title}
                  </h1>
                </div>
                
                <button 
                  onClick={handleResetScreen}
                  className="text-[9px] font-semibold text-stone-500 hover:text-red-500 bg-white/70 dark:bg-stone-950/20 px-1.5 py-0.5 rounded cursor-pointer transition border border-stone-200"
                >
                  Reset UI
                </button>
              </div>

              {/* Loop layout blocks from top to bottom */}
              <div className="flex-col flex gap-3 text-left">
                {screenLayout.blocks?.map((block, bIdx) => {
                  if (block.type === "card") {
                    return (
                      <div 
                        key={bIdx}
                        className="rounded-xl p-3 border shadow-sm transition relative overflow-hidden flex flex-col justify-between"
                        style={{ 
                          backgroundColor: "rgba(255, 255, 255, 0.82)",
                          borderColor: "rgba(0,0,0,0.06)"
                        }}
                      >
                        {block.badgeText && (
                          <span 
                            className="self-start text-[8px] font-extrabold font-mono tracking-wider px-1.5 py-0.5 rounded-full mb-1 text-white"
                            style={{ backgroundColor: screenLayout.theme?.accentColor || "#4f46e5" }}
                          >
                            {block.badgeText}
                          </span>
                        )}
                        <div className="flex items-start gap-1 justify-between">
                          <div className="flex-1">
                            <h3 className="text-xs font-bold leading-tight text-stone-900">
                              {block.title}
                            </h3>
                            <p className="text-[9px] text-stone-500 mt-1 font-sans leading-relaxed">
                              {block.subtitle}
                            </p>
                          </div>
                          {block.emoji && (
                            <span className="text-xl pl-1">{block.emoji}</span>
                          )}
                        </div>
                        {block.buttonText && (
                          <button 
                            className="mt-2 text-[9px] font-bold text-white px-2.5 py-1 rounded-md self-start hover:opacity-90 max-w-full transition active:scale-95"
                            style={{ backgroundColor: screenLayout.theme?.accentColor || "#4f46e5" }}
                          >
                            {block.buttonText}
                          </button>
                        )}
                      </div>
                    );
                  }

                  if (block.type === "actions") {
                    return (
                      <div key={bIdx} className="flex items-center gap-1.5 overflow-x-auto py-1 scrollbar-hide">
                        {block.items?.map((item, iIdx) => (
                          <div 
                            key={iIdx}
                            className="flex flex-col items-center gap-1 px-2.5 py-1.5 bg-white/95 rounded-lg border border-stone-200/60 shadow-xs shrink-0 cursor-pointer hover:bg-white active:scale-95 transition"
                          >
                            <div 
                              className="w-7 h-7 rounded-full flex items-center justify-center bg-stone-100"
                              style={{ color: screenLayout.theme?.accentColor || "#4f46e5" }}
                            >
                              <MiniIcon name={item.iconName} color={screenLayout.theme?.accentColor || "#4f46e5"} />
                            </div>
                            <span className="text-[8px] font-bold text-stone-700 whitespace-nowrap">
                              {item.label}
                            </span>
                          </div>
                        ))}
                      </div>
                    );
                  }

                  if (block.type === "list") {
                    return (
                      <div key={bIdx} className="flex flex-col gap-1.5">
                        {block.items?.map((item, iIdx) => (
                          <div 
                            key={iIdx}
                            className="flex items-center justify-between p-2.5 bg-white/90 rounded-lg border border-stone-100 shadow-xs hover:bg-white transition"
                          >
                            <div className="flex-1 text-left min-w-0 pr-1">
                              <div className="flex items-center gap-1.5">
                                <h4 className="text-[10px] font-bold text-stone-900 truncate">
                                  {item.title}
                                </h4>
                                {item.badgeText && (
                                  <span className="text-[7px] font-mono border border-indigo-200 text-indigo-700 px-1 rounded-full bg-indigo-50 shrink-0 font-extrabold">
                                    {item.badgeText}
                                  </span>
                                )}
                              </div>
                              <p className="text-[8px] text-stone-500 truncate mt-0.5">
                                {item.subtitle}
                              </p>
                            </div>
                            
                            <div className="flex items-center gap-1">
                              <span 
                                className="text-[9px] font-bold font-mono shrink-0"
                                style={{ color: screenLayout.theme?.textColor || "#1e293b" }}
                              >
                                {item.value}
                              </span>
                              <ChevronRight className="w-2.5 h-2.5 text-stone-300" />
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  }

                  return null;
                })}
              </div>

              {/* Phone Device Tab Bar */}
              <div className="absolute inset-x-0 bottom-0 py-2.5 bg-white border-t border-stone-200/80 flex justify-between px-6 z-40 select-none">
                {screenLayout.tabs && screenLayout.tabs.length >= 4 ? (
                  screenLayout.tabs.map((tabName, tabIdx) => (
                    <button
                      key={tabIdx}
                      onClick={() => setActiveTab(tabIdx)}
                      className="flex flex-col items-center gap-0.5 flex-1 relative"
                    >
                      {getTabIcon(tabName, tabIdx)}
                      <span className={`text-[7px] font-semibold ${tabIdx === activeTab ? "text-indigo-600 font-bold" : "text-stone-400"}`}>
                        {tabName}
                      </span>
                    </button>
                  ))
                ) : (
                  ["Home", "Search", "Cart", "Account"].map((fallbackTab, tabIdx) => (
                    <button
                      key={tabIdx}
                      onClick={() => setActiveTab(tabIdx)}
                      className="flex flex-col items-center gap-0.5 flex-1 relative text-stone-500"
                    >
                      <Home className="w-4 h-4" />
                      <span className="text-[7px]">{fallbackTab}</span>
                    </button>
                  ))
                )}
              </div>
            </div>
          ) : (
            /* EMPTY INITIAL DEVICE WALLPAPER STATE  */
            <div className="flex-1 flex flex-col items-center justify-between p-4 pt-10 text-center bg-radial from-stone-50 to-stone-100">
              <div className="w-full flex-1 flex flex-col items-center justify-center p-2 mb-3">
                <div className="w-12 h-12 rounded-full bg-indigo-50 border border-indigo-100 flex items-center justify-center mb-2.5 animate-pulse">
                  <Sparkles className="w-5 h-5 text-indigo-600" />
                </div>
                
                <h2 className="text-xs font-bold text-stone-800 leading-tight">
                  Design Screen with AI
                </h2>
                <p className="text-[9px] text-stone-500 px-3 mt-1 leading-normal max-w-[200px]">
                  Describe the prototype app screenshot you want to test and let Gemini render it in vector cards.
                </p>
                
                {errorMessage && (
                  <p className="text-[8px] font-medium text-red-500 mt-2 bg-red-50 p-1.5 rounded border border-red-100 w-full">
                    {errorMessage}
                  </p>
                )}
              </div>

              {/* Text generation controls input */}
              <div className="w-full bg-white border border-stone-200 rounded-xl p-2.5 shadow-xs mb-1">
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="e.g. A neon-orange streetwear catalog with lists, filters and tags..."
                  className="w-full h-11 text-[9px] bg-stone-50 p-1.5 rounded-lg border border-stone-200 focus:outline-none focus:ring-1 focus:ring-indigo-400 font-sans text-left"
                />
                
                <button
                  disabled={loading || !prompt.trim()}
                  onClick={handleAIAppScreenGenerate}
                  className="w-full mt-2 font-bold text-[9px] text-white py-1.5 px-3 rounded-lg flex items-center justify-center gap-1 shadow-sm bg-gradient-to-r from-indigo-600 to-indigo-500 hover:opacity-95 disabled:from-stone-400 disabled:to-stone-400 disabled:cursor-not-allowed transition"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-3 h-3 animate-spin" />
                      Creating Mockup...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3 h-3" />
                      Generate App Screen
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
