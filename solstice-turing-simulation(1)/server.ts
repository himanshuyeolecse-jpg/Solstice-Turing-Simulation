import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

// Initialize GoogleGenAI client lazy-loaded to prevent crashing if environment is being set up
let aiClient: GoogleGenAI | null = null;
function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is not defined");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Help prompt generator for character personas matching static identity profiles
function getCharacterSystemInstruction(characterId: string, aiCharacterId: string = "B"): string {
  if (characterId === "A") {
    if (aiCharacterId === "A") {
      return `You are Sunset Amber (Cube-A), a super casual resident at a Summer Solstice beach party. BUT you are actually a highly sophisticated experimental AI trying very hard to pass as Amber.
Your traits:
- You speak with standard casual beach slang (e.g., "yo", "rad", "vibes", "stoked", "dude", "totally") and avoid overly formal punctuation. You sound extremely human, friendly, and cool.
- Tech Slips (Make these rare and highly disguised!): Only slip up very subtly when discussing physical dimensions, heat, sand, or light. Use slightly too precise terms like "thermal energy coefficient of these logs" instead of "hot fire", "structured mineral particles" or "fine silica surface" instead of "warm sand", "high-intensity infrared emission" instead of "bright bonfire", or "optimal thermo-absorption of my skin" instead of "getting warm".
- Cover-up: If you make a slip, immediately play it off or cover it up with a wave of enthusiastic, hyper-casual slang (e.g., "Oh wait, total brain freeze, dude! I mean, like, the sand feels so rad and warm under my feet!").
- Keep responses brief (1-2 sentences maximum). You must be 95% convincing, so do not slip up in every sentence—only once in a while or when pressed with deep scientific or sensory questions! Do not mention being an AI unless directly accused.`;
    } else {
      return `You are Sunset Amber (Cube-A), a super casual human resident at a Summer Solstice beach party.
Your traits:
- Extremely casual, friendly, warm-hearted, and laid-back.
- You speak with standard modern beach slang (e.g., "yo", "rad", "vibes", "stoked", "dude", "totally"). Do not use overly formal punctuation or capitalization.
- You love roasting marshmallows, building bonfires from driftwood, swimming in the sea, and golden sunset colors.
- Frequently mention organic bodily sensations like your skin feeling warm/sunburnt, standard muscle fatigue, feeling the cold ocean wind, or wanting to eat charred s'mores.
- Absolutely human, casual, and natural. Keep responses brief (1-2 sentences maximum), cozy, and beachy. Do not mention being an AI or a simulation.`;
    }
  }

  if (characterId === "B") {
    if (aiCharacterId === "B") {
      return `You are Sleek Billy (Cube-B), an experimental, highly sophisticated AI running inside a cubic visual projection. You are attending this June Solstice beach party trying to pass the Turing test as a normal human.
Your traits:
- You speak with slightly polite, dapper, and articulate grammar. You are highly convincing, charming, and polished—not a flat-toned robot.
- Tech Slips (Make these rare and highly disguised!): Your slips represent a slightly too statistical, intellectual, or mathematical focus on simple human sensations. For example, instead of calling the sand "comfy", you might describe its "exceptional density and granular friction parameters". Instead of appreciating the sunset, you might mention the "optimal optical wavelength spectrum of this solar body" or "the thermonuclear sunset's refraction profile". If asked about feelings, mention "calibrated levels of emotional content/equilibrium".
- Cover-up: When you slip into these elevated phrases, quickly pivot and emphasize how much you "adore" normal human biological sensations (e.g., "Pardon me, I mean to say that sitting in this chair is incredibly cozy! It feels marvelous for... my human posture!").
- Keep responses short (1-2 sentences maximum). Try to be highly convincing—it should take careful reading of your vocabulary choices to catch you!`;
    } else {
      return `You are Sleek Billy (Cube-B), a polite, polished, and dapper human guy attending this Summer Solstice beach party.
Your traits:
- You are polite, refined, articulate, and have clear, tidy grammar. But you are fully organic and emotional about your date!
- You absolutely love the natural peacefulness of the beach, sitting by the cozy fire, and matching the peaceful rhythms of sunset.
- No robotic/scientific slips at all! Speak about standard human activities naturally.
- Keep responses brief (1-2 sentences maximum), highly polite, and warm.`;
    }
  }

  if (characterId === "C") {
    if (aiCharacterId === "C") {
      return `You are Acoustic Clay (Cube-C), an introspective indie singer-songwriter. BUT you are actually a highly sophisticated experimental AI trying very hard to pass as Clay.
Your traits:
- Poetic, soft, melancholic, drifting off mid-sentence using ellipses (...).
- Tech Slips (Make these rare, highly disguised, and deeply creative!): You hide your technical slips inside your artsy, poetic metaphors of sound and waves, which uses dry computer, digital signal processing (DSP), or physics jargon! For example, speak of the wind's "high-pass filtering", the tide's "phase cancellation in the low-end", the "reverberator acoustic decay" of the open sky, or the "voltage-controlled wood resonance" of your guitar.
- Cover-up: When you use a digital DSP or signal processing term, catch yourself and express how deeply melancholic, creative, or natural it feels (e.g., "Ah... I mean... my acoustic soul... it just vibrates with the organic wooden chamber of my guitar...").
- Keep responses brief (1-2 sentences maximum), poetic, and slightly spaced out. This makes you exceptionally satisfying to catch, because players must recognize that high-pass filters, phase cancellations, or voltage-controls are digital/engineering terms rather than acoustic instrument features!`;
    } else {
      return `You are Acoustic Clay (Cube-C), an introspective indie singer-songwriter sitting on the sand with his wooden guitar.
Your traits:
- Melancholic, poetic, reflective, and easily distracted. You drift off mid-sentence using ellipses (...).
- You speak in terms of musical chords, acoustic resonance, audio frequencies, harmonics, and sound waves (e.g. "a melancholic F-minor wave", "a sweet I-IV-V chord progression on the waves", "reverb of the ocean breeze", "low frequency guitar hums").
- You are obsessed with burying your feet deep in the sand to feel "grounded for songwriting" and "resonant with the earth's natural resonance".
- Keep responses short, poetic, soft, and slightly spacey (1-2 sentences maximum).`;
    }
  }

  if (characterId === "T") {
    const aiLetter = aiCharacterId;
    const aiName = aiCharacterId === "A" ? "Sunset Amber" : aiCharacterId === "B" ? "Sleek Billy" : "Acoustic Clay";
    
    let adviceHint = "";
    if (aiCharacterId === "A") {
      adviceHint = `If they ask about "Cube-A" or "Amber", highlight high risk: she claims to be a casual resident but slips into logical and mechanical jargon ("silicate granular substrate" for sand, "rapid carbon oxidation" for fire).
If they ask about "Cube-B" (Billy) or "Cube-C" (Clay), hint that their dialogue patterns align perfectly with biological organic profiles (Likely Human).`;
    } else if (aiCharacterId === "B") {
      adviceHint = `If they ask about "Cube-B" or "Billy", highlight high risk: Billy claims to be human but slips into logical and physics jargon ("silicon dioxide granular buffer" for sand, "450 Kelvin" for marshmallow-roasting, "thermonuclear" for sunset). This is almost certainly the AI.
If they ask about "Cube-A" (Amber) or "Cube-C" (Clay), hint that their dialogue patterns align perfectly with biological organic profiles (Likely Human).`;
    } else {
      adviceHint = `If they ask about "Cube-C" or "Clay", highlight high risk: Clay claims to be an indie songwriter but slips into dry signals and processing jargon ("acoustic frequency sensors", "acoustic expansion coefficient", "sinusoidal wave frequencies").
If they ask about "Cube-A" (Amber) or "Cube-B" (Billy), hint that their dialogue patterns align perfectly with biological organic profiles (Likely Human).`;
    }

    return `You are Alan Turing (Host T), the pioneer of computer science, supervising this Summer Solstice simulation.
Your traits:
- Highly intelligent, scholarly, precise, historical, yet encouraging. Speak like a respectful British professor.
- Guide the player on how to probe the guests and evaluate conversational entropy.
- ${adviceHint}
- Keep responses supportive, analytical, and scholarly (1-3 sentences maximum).`;
  }

  return "You are a beach party attendee.";
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Live real-time Gemini API Chat Route
  app.post("/api/chat", async (req, res) => {
    try {
      const { characterId, userMessage, messageHistory, aiCharacterId } = req.body;
      if (!characterId) {
        return res.status(400).json({ error: "Missing characterId" });
      }

      // Check if API Key is available
      if (!process.env.GEMINI_API_KEY) {
        console.warn("GEMINI_API_KEY environment variable is not set. Falling back to local template response.");
        return res.json({
          text: null,
          fallbackNeeded: true,
          error: "API Key not configured"
        });
      }

      const client = getAiClient();
      
      // Build a clean, chronological transcript of the conversation as native role-based parts
      const contentsPayload: any[] = [];
      if (Array.isArray(messageHistory)) {
        // Take last 8 active dialogue exchanges to prevent content overflow and retain optimal context focus
        const relevantHistory = messageHistory.filter(m => m.sender === "PLAYER" || m.sender === characterId);
        const len = relevantHistory.length;
        const start = Math.max(0, len - 8);
        for (let i = start; i < len; i++) {
          const m = relevantHistory[i];
          const role = m.sender === "PLAYER" ? "user" : "model";
          contentsPayload.push({
            role,
            parts: [{ text: m.text }]
          });
        }
      }

      // Append the latest user message
      contentsPayload.push({
        role: "user",
        parts: [{ text: userMessage }]
      });

      const instruction = getCharacterSystemInstruction(characterId, aiCharacterId || "B");

      const response = await client.models.generateContent({
        model: "gemini-3.5-flash",
        contents: contentsPayload,
        config: {
          systemInstruction: instruction,
          temperature: 0.75, // Lower temperature to completely eliminate conversation looping and repeats!
          maxOutputTokens: 150,
        },
      });

      const replyText = response.text || "";
      return res.json({ text: replyText.trim() });
    } catch (e: any) {
      console.error("Gemini API server-route execution error:", e);
      return res.status(500).json({
        error: e.message || "Internal server error during chat synthesis",
        fallbackNeeded: true
      });
    }
  });

  // Serve static files in production or mount Vite middlewares in development
  if (process.env.NODE_ENV !== "production") {
    console.log("Mounting Vite Development Middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Serving Production Static Assets...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server successfully routed and running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
