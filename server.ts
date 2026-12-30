import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Parse JSON payloads
app.use(express.json({ limit: "5mb" }));

// Initialize Gemini Client
let ai: GoogleGenAI | null = null;
try {
  if (process.env.GEMINI_API_KEY) {
    ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    console.log("Gemini API Client initialized successfully.");
  } else {
    console.warn("GEMINI_API_KEY environment variable is not defined. Falling back to simulated smart algorithms.");
  }
} catch (error) {
  console.error("Error initializing Gemini client:", error);
}

// Healthy route
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", apiConfigured: !!ai });
});

// API endpoint to generate low-poly 3D meshes based on prompt
app.post("/api/generate-3d", async (req, res) => {
  const { prompt } = req.body;
  if (!prompt || typeof prompt !== "string") {
    return res.status(400).json({ error: "Invalid prompt provided" });
  }

  // fallback templates for safety (guarantees awesome experience is always available)
  const getFallbackMesh = (p: string) => {
    const term = p.toLowerCase();
    
    if (term.includes("pyramid") || term.includes("triangle")) {
      return {
        name: "pyramid",
        vertices: [
          [0, 0.8, 0],       // 0: top
          [-0.6, -0.6, 0.6],  // 1: bottom front left
          [0.6, -0.6, 0.6],   // 2: bottom front right
          [0.6, -0.6, -0.6],  // 3: bottom back right
          [-0.6, -0.6, -0.6], // 4: bottom back left
        ],
        faces: [
          { indices: [0, 1, 2], color: "#ef4444" },
          { indices: [0, 2, 3], color: "#f59e0b" },
          { indices: [0, 3, 4], color: "#10b981" },
          { indices: [0, 4, 1], color: "#3b82f6" },
          { indices: [4, 3, 2, 1], color: "#8b5cf6" },
        ],
        message: "A sleek, sharp 3D pyramid vector model."
      };
    }
    
    if (term.includes("sword") || term.includes("weapon") || term.includes("dagger")) {
      return {
        name: "sword",
        vertices: [
          [0, 1.4, 0],      // 0: tip
          [-0.1, 0.2, 0.05], // 1: blade top left
          [0.1, 0.2, 0.05],  // 2: blade top right
          [-0.1, 0.2, -0.05],// 3: blade top back left
          [0.1, 0.2, -0.05], // 4: blade top back right
          
          [-0.15, -0.3, 0.05], // 5: blade base left
          [0.15, -0.3, 0.05],  // 6: blade base right
          [-0.15, -0.3, -0.05],// 7: blade base back left
          [0.15, -0.3, -0.05], // 8: blade base back right
          
          [-0.4, -0.35, 0.1],   // 9: crossguard far left
          [0.4, -0.35, 0.1],    // 10: crossguard far right
          [-0.4, -0.35, -0.1],  // 11: crossguard back left
          [0.4, -0.35, -0.1],   // 12: crossguard back right
          
          [-0.07, -0.8, 0.05],  // 13: hilt handle left
          [0.07, -0.8, 0.05],   // 14: hilt handle right
          [0.07, -0.8, -0.05],  // 15: hilt handle back right
          [-0.07, -0.8, -0.05], // 16: hilt handle back left
          
          [0, -0.95, 0],       // 17: pommel bottom
        ],
        faces: [
          // Blade Front
          { indices: [0, 1, 2], color: "#e2e8f0" },
          { indices: [1, 5, 6, 2], color: "#cbd5e1" },
          // Blade Back
          { indices: [0, 4, 3], color: "#cbd5e1" },
          { indices: [3, 7, 8, 4], color: "#94a3b8" },
          // Blade Sides
          { indices: [0, 3, 1], color: "#94a3b8" },
          { indices: [0, 2, 4], color: "#cbd5e1" },
          { indices: [1, 3, 7, 5], color: "#64748b" },
          { indices: [2, 6, 8, 4], color: "#94a3b8" },
          // Crossguard
          { indices: [5, 9, 10, 6], color: "#f59e0b" },
          { indices: [7, 8, 12, 11], color: "#d97706" },
          { indices: [9, 11, 12, 10], color: "#b45309" },
          // Hilt handle
          { indices: [5, 6, 14, 13], color: "#78350f" },
          { indices: [7, 16, 15, 8], color: "#451a03" },
          // Pommel
          { indices: [13, 14, 17], color: "#fbbf24" },
          { indices: [15, 16, 17], color: "#f59e0b" },
        ],
        message: "A majestic golden-hilted high-steel low-poly fantasy broadsword model."
      };
    }

    if (term.includes("rocket") || term.includes("space") || term.includes("ship") || term.includes("ufo")) {
      return {
        name: "rocket",
        vertices: [
          [0, 1.2, 0],      // 0: tip
          [-0.25, 0.6, 0.25], // 1: nose ring front left
          [0.25, 0.6, 0.25],  // 2: nose ring front right
          [0.25, 0.6, -0.25], // 3: nose ring back right
          [-0.25, 0.6, -0.25],// 4: nose ring back left
          
          [-0.35, -0.4, 0.35], // 5: body ring lower FL
          [0.35, -0.4, 0.35],  // 6: body ring lower FR
          [0.35, -0.4, -0.35], // 7: body ring lower BR
          [-0.35, -0.4, -0.35],// 8: body ring lower BL
          
          [-0.15, -0.7, 0.15], // 9: engine nozzle FL
          [0.15, -0.7, 0.15],  // 10: engine nozzle FR
          [0.15, -0.7, -0.15], // 11: engine nozzle BR
          [-0.15, -0.7, -0.15],// 12: engine nozzle BL
          
          [-0.6, -0.6, 0.6],   // 13: Left Fin Tip
          [0.6, -0.6, 0.6],    // 14: Right Fin Tip
          [0.6, -0.6, -0.6],   // 15: Back Right Fin Tip
          [-0.6, -0.6, -0.6],  // 16: Back Left Fin Tip
        ],
        faces: [
          // Nose Cone (Red)
          { indices: [0, 1, 2], color: "#ef4444" },
          { indices: [0, 2, 3], color: "#f87171" },
          { indices: [0, 3, 4], color: "#ef4444" },
          { indices: [0, 4, 1], color: "#dc2626" },
          // Body cylinder (White)
          { indices: [1, 5, 6, 2], color: "#f8fafc" },
          { indices: [2, 6, 7, 3], color: "#e2e8f0" },
          { indices: [3, 7, 8, 4], color: "#cbd5e1" },
          { indices: [4, 8, 5, 1], color: "#f1f5f9" },
          // Engine nozzle (Gray)
          { indices: [5, 9, 10, 6], color: "#475569" },
          { indices: [6, 10, 11, 7], color: "#334155" },
          { indices: [7, 11, 12, 8], color: "#1e293b" },
          { indices: [8, 12, 9, 5], color: "#334155" },
          // Fins (Red Accents)
          { indices: [5, 13, 8], color: "#dc2626" },
          { indices: [6, 14, 7], color: "#dc2626" },
          { indices: [7, 15, 8], color: "#ef4444" },
          { indices: [8, 16, 5], color: "#b91c1c" },
        ],
        message: "A vintage retro spaceship model with crimson fins and nose cone."
      };
    }

    if (term.includes("tree") || term.includes("plant") || term.includes("forest") || term.includes("grass")) {
      return {
        name: "pine_tree",
        vertices: [
          [0, 1.3, 0],         // 0: peak
          [-0.4, 0.7, 0.4],    // 1: top tier FL
          [0.4, 0.7, 0.4],     // 2: top tier FR
          [0.4, 0.7, -0.4],    // 3: top tier BR
          [-0.4, 0.7, -0.4],   // 4: top tier BL
          
          [-0.6, 0.1, 0.6],    // 5: mid tier FL
          [0.6, 0.1, 0.6],     // 6: mid tier FR
          [0.6, 0.1, -0.6],    // 7: mid tier BR
          [-0.6, 0.1, -0.6],   // 8: mid tier BL
          
          [-0.15, 0.1, 0.15],   // 9: trunk top FL
          [0.15, 0.1, 0.15],    // 10: trunk top FR
          [0.15, 0.1, -0.15],   // 11: trunk top BR
          [-0.15, 0.1, -0.15],  // 12: trunk top BL
          
          [-0.15, -0.7, 0.15],  // 13: trunk base FL
          [0.15, -0.7, 0.15],   // 14: trunk base FR
          [0.15, -0.7, -0.15],  // 15: trunk base BR
          [-0.15, -0.7, -0.15], // 16: trunk base BL
        ],
        faces: [
          // Top Foliage Tier (Forest Green)
          { indices: [0, 1, 2], color: "#15803d" },
          { indices: [0, 2, 3], color: "#166534" },
          { indices: [0, 3, 4], color: "#14532d" },
          { indices: [0, 4, 1], color: "#22c55e" },
          // Mid Foliage Tier
          { indices: [1, 5, 6, 2], color: "#166534" },
          { indices: [2, 6, 7, 3], color: "#14532d" },
          { indices: [3, 7, 8, 4], color: "#0f2d1e" },
          { indices: [4, 8, 5, 1], color: "#15803d" },
          // Trunk Wood
          { indices: [9, 13, 14, 10], color: "#78350f" },
          { indices: [10, 14, 15, 11], color: "#451a03" },
          { indices: [11, 15, 16, 12], color: "#78350f" },
          { indices: [12, 16, 13, 9], color: "#451a03" },
        ],
        message: "A lovely poly-styled green alpine pine tree for game design."
      };
    }

    // Default cute Rubik's / Magic Cube
    return {
      name: "cube",
      vertices: [
        [-0.5, -0.5, 0.5],   // 0
        [0.5, -0.5, 0.5],    // 1
        [0.5, 0.5, 0.5],     // 2
        [-0.5, 0.5, 0.5],    // 3
        [-0.5, -0.5, -0.5],  // 4
        [0.5, -0.5, -0.5],   // 5
        [0.5, 0.5, -0.5],    // 6
        [-0.5, 0.5, -0.5],   // 7
      ],
      faces: [
        { indices: [0, 1, 2, 3], color: "#3b82f6" }, // Front (Blue)
        { indices: [5, 4, 7, 6], color: "#10b981" }, // Back (Green)
        { indices: [4, 0, 3, 7], color: "#f59e0b" }, // Left (Orange)
        { indices: [1, 5, 6, 2], color: "#ef4444" }, // Right (Red)
        { indices: [3, 2, 6, 7], color: "#f8fafc" }, // Top (White)
        { indices: [4, 5, 1, 0], color: "#eab308" }, // Bottom (Yellow)
      ],
      message: `A clean 3D interactive geometric model for standard cube designs.`
    };
  };

  if (!ai) {
    // Return smart fallback directly
    return res.json(getFallbackMesh(prompt));
  }

  try {
    const systemInstruction = `You are a professional low-poly 3D modeling designer. 
    Your job is to generate low-poly 3D models of objects defined by the user.
    Produce gorgeous, symmetrical, and representative 3D point coordinators (vertices) and polygons connecting them (faces).
    
    STRICT COMPLIANCE RULES:
    1. Output MUST be plain JSON conforming exactly to the requested Schema. Do not include markdown codeblocks or wrap in normal text.
    2. Limit the number of vertices between 12 and 40 for optimal rendering speeds and clean geometric visual presentation.
    3. Ensure vertices are floats normalized between -1.5 and 1.5. Center the model at [0, 0, 0].
    4. Faces must contain ordered vertex index pointers (0-indexed) linking the vertices list. Each face can contain 3 (triangle) or 4 (quad) elements in 'indices'.
    5. Each face needs an appropriate modern hexadecimal 'color' (e.g. #ef4444, #3b82f6, #cbd5e1) that textures the model beautifully.
    6. Double check that face indices are within the safe bounds of your vertices list.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Create a low-poly stylized 3D representation of: "${prompt}" in clean JSON format.`,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          required: ["name", "vertices", "faces", "message"],
          properties: {
            name: { type: Type.STRING, description: "Literal name of the object" },
            vertices: { 
              type: Type.ARRAY, 
              description: "List of 3D array nodes [x, y, z] normalized from -1.5 to 1.5",
              items: {
                type: Type.ARRAY,
                items: { type: Type.NUMBER }
              }
            },
            faces: {
              type: Type.ARRAY,
              description: "List of polygons connecting the vertices",
              items: {
                type: Type.OBJECT,
                required: ["indices", "color"],
                properties: {
                  indices: {
                    type: Type.ARRAY,
                    description: "Vertex list pointers (0-indexed, CCW or relative order, size 3 or 4)",
                    items: { type: Type.INTEGER }
                  },
                  color: { type: Type.STRING, description: "Hex color e.g. '#2563eb' that suits this object face" }
                }
              }
            },
            message: { type: Type.STRING, description: "Short designer commentary explaining what they generated" }
          }
        }
      }
    });

    const resultText = response.text || "";
    const parsed = JSON.parse(resultText.trim());
    return res.json(parsed);
  } catch (error) {
    console.error("Failed to generate mesh with Gemini, utilizing smart fallbacks.", error);
    // Fall back to offline geometry engine
    return res.json(getFallbackMesh(prompt));
  }
});

// API endpoint to generate layout objects for mockup device screens
app.post("/api/generate-phone-screen", async (req, res) => {
  const { concept } = req.body;
  
  const fallbackScreen = {
    title: "EcoShop Hub",
    theme: {
      backgroundColor: "#f0fdf4",
      accentColor: "#15803d",
      textColor: "#166534",
    },
    blocks: [
      {
        type: "card",
        title: "Sustainably Sourced Wood Furniture",
        subtitle: "Up to 35% off on sustainable lounge sets",
        badgeText: "LIMITED DEALS",
        buttonText: "Invest Now",
        emoji: "🌳"
      },
      {
        type: "actions",
        items: [
          { label: "Tables", iconName: "Table" },
          { label: "Chairs", iconName: "Armchair" },
          { label: "Lamps", iconName: "Lightbulb" },
          { label: "Greenery", iconName: "Leaf" }
        ]
      },
      {
        type: "list",
        items: [
          { title: "Bamboo Rocking Seat", subtitle: "Crafted in beautiful tropical forests", value: "$189.00", badgeText: "Bestseller" },
          { title: "Organic Cotton Pillow Base", subtitle: "Zero artificial compounds, raw ivory", value: "$45.00" },
          { title: "Eco-Lounge Stool Set", subtitle: "Built with 100% recycled beach fibers", value: "$320.00", badgeText: "New release" }
        ]
      }
    ],
    tabs: ["home", "search", "shopping-bag", "user"]
  };

  if (!concept || typeof concept !== "string") {
    return res.status(400).json({ error: "Missing concept description" });
  }

  if (!ai) {
    return res.json(fallbackScreen);
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Design a gorgeous mobile application user interface layout for this niche concept: "${concept}". Generate screen titles, custom palettes, content cards, category pills, list entries, and bottom tabs wrapped in structured JSON.`,
      config: {
        responseMimeType: "application/json",
        systemInstruction: "You are an expert mobile UI/UX and product wireframe architect. Your design outputs follow clean visual structures suited for rendering live mock preview blocks.",
        responseSchema: {
          type: Type.OBJECT,
          required: ["title", "theme", "blocks", "tabs"],
          properties: {
            title: { type: Type.STRING, description: "App title displayed at the top bar" },
            theme: {
              type: Type.OBJECT,
              required: ["backgroundColor", "accentColor", "textColor"],
              properties: {
                backgroundColor: { type: Type.STRING, description: "Warm background color hex e.g. '#fafaf9'" },
                accentColor: { type: Type.STRING, description: "Brand primary color hex e.g. '#6366f1'" },
                textColor: { type: Type.STRING, description: "Highly legible text color hex e.g. '#1e293b'" }
              }
            },
            blocks: {
              type: Type.ARRAY,
              description: "Visual layout components running from top to bottom on the viewport screen",
              items: {
                type: Type.OBJECT,
                required: ["type"],
                properties: {
                  type: { type: Type.STRING, description: "Block structure. Can be 'card', 'actions', or 'list'" },
                  title: { type: Type.STRING, description: "Title text for card or banner block" },
                  subtitle: { type: Type.STRING, description: "Secondary text detailing the block" },
                  badgeText: { type: Type.STRING, description: "Optional highlighted tag text e.g. 'HOT'" },
                  buttonText: { type: Type.STRING, description: "Button text inside a card promo banner" },
                  emoji: { type: Type.STRING, description: "Main illustration emoji to display" },
                  items: {
                    type: Type.ARRAY,
                    description: "Array of subitems inside this segment, used for category pills or list items",
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        label: { type: Type.STRING, description: "Quick action text e.g. 'Messages', 'Flights'" },
                        iconName: { type: Type.STRING, description: "Lucide React icon alias string" },
                        title: { type: Type.STRING, description: "Heading for a single cell list item" },
                        subtitle: { type: Type.STRING, description: "Sub-information text line" },
                        value: { type: Type.STRING, description: "Highlight metric or price on the side e.g. '$10.00'" },
                        badgeText: { type: Type.STRING, description: "Side badge tag if relevant" }
                      }
                    }
                  }
                }
              }
            },
            tabs: {
              type: Type.ARRAY,
              description: "Bottom tab bar layout symbols (list of 4 string labels)",
              items: { type: Type.STRING }
            }
          }
        }
      }
    });

    const parsed = JSON.parse(response.text?.trim() || "{}");
    return res.json(parsed);
  } catch (error) {
    console.error("Failed to generate UI layout, serving high-fidelity fallback screen.", error);
    return res.json(fallbackScreen);
  }
});

// Vite middleware setup for Development server setup
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development middleware integrated safely.");
  } else {
    // Serve static files in production
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Production static mode enabled on static path dist/");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express custom server running successfully at http://0.0.0.0:${PORT}`);
  });
}

startServer();
