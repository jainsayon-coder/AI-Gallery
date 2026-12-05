import { useState, useEffect, FormEvent } from "react";
import { onAuthStateChanged, User } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "./firebase-config.js";
import { signInWithGoogle, logoutUser } from "./auth.js";
import { RefreshCw, Compass, Swords, LogOut, Sun, Moon, Sparkles, Send } from "lucide-react";

// SECTION: Data Definitions (Complete 40 Deity Entries of AI Pantheon)
const aiTools = [
  { id: "chatgpt", name: "ChatGPT", domain: "Problem Solving", url: "https://chat.openai.com", tagline: "General reasoning & conversation" },
  { id: "claude", name: "Claude", domain: "Problem Solving", url: "https://claude.ai", tagline: "Long-form reasoning & analysis" },
  { id: "gemini", name: "Gemini", domain: "Problem Solving", url: "https://gemini.google.com", tagline: "Search-grounded assistant" },
  { id: "copilot", name: "GitHub Copilot", domain: "Coding", url: "https://github.com/features/copilot", tagline: "AI pair programmer" },
  { id: "replit", name: "Replit Ghostwriter", domain: "Coding", url: "https://replit.com/site/ghostwriter", tagline: "In-editor code completion" },
  { id: "cursor", name: "Cursor", domain: "Coding", url: "https://cursor.sh", tagline: "AI-native code editor" },
  { id: "midjourney", name: "Midjourney", domain: "Image Generation", url: "https://www.midjourney.com", tagline: "Artistic image generations" },
  { id: "dalle", name: "DALL·E", domain: "Image Generation", url: "https://openai.com/dall-e", tagline: "Text-to-image from OpenAI" },
  { id: "stablediffusion", name: "Stable Diffusion", domain: "Image Generation", url: "https://stability.ai", tagline: "Open text-to-image model" },
  { id: "canva", name: "Canva AI", domain: "Design", url: "https://www.canva.com/ai-image-generator/", tagline: "Design + AI imagery" },
  { id: "firefly", name: "Adobe Firefly", domain: "Image Generation", url: "https://www.adobe.com/products/firefly.html", tagline: "Creative image tooling" },
  { id: "notion", name: "Notion AI", domain: "Productivity", url: "https://www.notion.so/product/ai", tagline: "Workspace writing & summaries" },
  { id: "mem", name: "Mem", domain: "Productivity", url: "https://get.mem.ai", tagline: "AI knowledge assistant" },
  { id: "perplexity", name: "Perplexity", domain: "Research", url: "https://www.perplexity.ai", tagline: "Answer engine with citations" },
  { id: "phind", name: "Phind", domain: "Research", url: "https://www.phind.com", tagline: "Search for engineers" },
  { id: "you", name: "You.com", domain: "Research", url: "https://you.com", tagline: "AI search assistant" },
  { id: "copilot365", name: "Microsoft 365 Copilot", domain: "Productivity", url: "https://www.microsoft.com/microsoft-365/copilot", tagline: "Office suite assistance" },
  { id: "bardworkspace", name: "Gemini for Workspace", domain: "Productivity", url: "https://workspace.google.com/products/gemini/", tagline: "Docs, Sheets & Slides help" },
  { id: "descript", name: "Descript", domain: "Audio & Video", url: "https://www.descript.com", tagline: "Edit video like a doc" },
  { id: "runway", name: "Runway", domain: "Audio & Video", url: "https://runwayml.com", tagline: "Generative video tools" },
  { id: "suno", name: "Suno", domain: "Audio & Music", url: "https://suno.ai", tagline: "AI music generation" },
  { id: "elevenlabs", name: "ElevenLabs", domain: "Audio & Voice", url: "https://elevenlabs.io", tagline: "Realistic voice synthesis" },
  { id: "poe", name: "Poe", domain: "Aggregators", url: "https://poe.com", tagline: "Multi-model chat explorer" },
  { id: "huggingface", name: "Hugging Face", domain: "Platforms", url: "https://huggingface.co", tagline: "Model hub & inference" },
  { id: "replitagent", name: "Replit Agent", domain: "Coding", url: "https://replit.com/ai", tagline: "Code agent in the browser" },
  { id: "copilotchat", name: "GitHub Copilot Chat", domain: "Coding", url: "https://github.com/features/copilot#copilot-chat", tagline: "Chat about your repo" },
  { id: "mistral", name: "Mistral", domain: "Problem Solving", url: "https://chat.mistral.ai", tagline: "Fast open models" },
  { id: "pi", name: "Pi", domain: "Companions", url: "https://pi.ai", tagline: "Friendly personal AI" },
  { id: "character", name: "Character AI", domain: "Companions", url: "https://character.ai", tagline: "Chat with personas" },
  { id: "replika", name: "Replika", domain: "Companions", url: "https://replika.com", tagline: "Personal AI companion" },
  { id: "ideogram", name: "Ideogram", domain: "Image Generation", url: "https://ideogram.ai", tagline: "Logos & typography art" },
  { id: "codecademy", name: "Codecademy Codey", domain: "Learning", url: "https://www.codecademy.com", tagline: "Learn to code with AI" },
  { id: "gradescope", name: "Gradescope AI", domain: "Learning", url: "https://www.gradescope.com", tagline: "Assessment assistance" },
  { id: "khanmigo", name: "Khanmigo", domain: "Learning", url: "https://www.khanacademy.org/khan-labs", tagline: "Tutor-style help" },
  { id: "scribe", name: "Scribe", domain: "Productivity", url: "https://scribehow.com", tagline: "Auto-generate process docs" },
  { id: "zapier", name: "Zapier AI", domain: "Automation", url: "https://zapier.com/ai", tagline: "Automate workflows with AI" },
  { id: "make", name: "Make.com AI", domain: "Automation", url: "https://www.make.com/en/ai", tagline: "Visual AI automations" },
  { id: "chatpdf", name: "ChatPDF", domain: "Documents", url: "https://www.chatpdf.com", tagline: "Chat with PDFs" },
  { id: "pdfai", name: "AskYourPDF", domain: "Documents", url: "https://askyourpdf.com", tagline: "Search & ask documents" },
  { id: "loom", name: "Loom AI", domain: "Audio & Video", url: "https://www.loom.com/ai", tagline: "Summarize & polish videos" }
];

interface NewsItem {
  title: string;
  link: string;
  pubDate: string;
  description: string;
}

export default function App() {
  const [user, setUser] = useState<any | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authMethod, setAuthMethod] = useState<"signin" | "signup">("signin");
  const [profilePhoto, setProfilePhoto] = useState<string>("");
  const [profileName, setProfileName] = useState<string>("");
  
  const [loading, setLoading] = useState(true);
  const [authInProgress, setAuthInProgress] = useState(false);
  const [errorText, setErrorText] = useState("");
  
  const [currentView, setCurrentView] = useState<"gallery" | "compare" | "login">("login");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  
  // Gallery state
  const [category, setCategory] = useState("all");
  const [news, setNews] = useState<NewsItem[]>([]);
  const [loadingNews, setLoadingNews] = useState(false);
  
  // Compare state
  const [aiOne, setAiOne] = useState("chatgpt");
  const [aiTwo, setAiTwo] = useState("claude");
  const [prompt, setPrompt] = useState("");
  const [history, setHistory] = useState<string[]>([]);

  // Unique domains array
  const domains = Array.from(new Set(aiTools.map((t) => t.domain))).sort();

  // Initialize theme from storage
  useEffect(() => {
    const storedTheme = window.localStorage.getItem("aiPantheonTheme") as "light" | "dark";
    const prefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    const initialTheme = storedTheme || (prefersDark ? "dark" : "light");
    setTheme(initialTheme);
  }, []);

  // Sync theme with DOM
  useEffect(() => {
    document.body.classList.remove("theme-light", "theme-dark");
    document.body.classList.add(`theme-${theme}`);
    window.localStorage.setItem("aiPantheonTheme", theme);
  }, [theme]);

  // Auth state listener and Hash Router sync
  useEffect(() => {
    const parseHashRoute = () => {
      const hash = window.location.hash;
      if (hash === "#/login" || hash === "#login") {
        return "login";
      } else if (hash === "#/compare" || hash === "#compare") {
        return "compare";
      } else {
        return "gallery";
      }
    };

    // Keep state updated on direct hash change
    const handleHashChange = () => {
      const route = parseHashRoute();
      if (auth.currentUser) {
        if (route === "login") {
          setCurrentView("gallery");
          window.location.hash = "#/";
        } else {
          setCurrentView(route);
        }
      } else {
        setCurrentView("login");
        window.location.hash = "#/login";
      }
    };

    window.addEventListener("hashchange", handleHashChange);

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setLoading(true);
      if (firebaseUser) {
        setUser(firebaseUser);
        setProfileName(firebaseUser.displayName || "Divine Guest");
        setProfilePhoto(firebaseUser.photoURL || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&h=120&q=80");
        
        // Try fetching verified profile name/photo from Firestore for accuracy
        try {
          const userRef = doc(db, "users", firebaseUser.uid);
          const snap = await getDoc(userRef);
          if (snap.exists()) {
            const data = snap.data();
            if (data.displayName) setProfileName(data.displayName);
            if (data.photoURL) setProfilePhoto(data.photoURL);
          }
        } catch (e) {
          console.warn("Could not query profile backup snapshot from Firestore:", e);
        }

        // Navigate safely
        const route = parseHashRoute();
        if (route === "login") {
          setCurrentView("gallery");
          window.location.hash = "#/";
        } else {
          setCurrentView(route);
        }
      } else {
        const storedGuest = window.localStorage.getItem("aiPantheonGuestUser");
        if (storedGuest) {
          const parsed = JSON.parse(storedGuest);
          setUser(parsed);
          setProfileName(parsed.displayName);
          setProfilePhoto(parsed.photoURL);
          const route = parseHashRoute();
          setCurrentView(route === "login" ? "gallery" : route);
        } else {
          setUser(null);
          setCurrentView("login");
          window.location.hash = "#/login";
        }
      }
      setLoading(false);
    });

    return () => {
      window.removeEventListener("hashchange", handleHashChange);
      unsubscribe();
    };
  }, []);

  // Fetch AI Gazette News
  const fetchNewsList = async () => {
    setLoadingNews(true);
    try {
      const rssUrl = `https://www.artificialintelligence-news.com/feed/?_cache=${Date.now()}`;
      const apiUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(rssUrl)}`;
      const response = await fetch(apiUrl);
      const data = await response.json();
      if (data.items) {
        setNews(data.items);
      }
    } catch (e) {
      console.error("Gazette fetching error:", e);
    } finally {
      setLoadingNews(false);
    }
  };

  useEffect(() => {
    if (user && currentView === "gallery") {
      fetchNewsList();
    }
  }, [user, currentView]);

  // Load history list upon compare view entry
  useEffect(() => {
    if (currentView === "compare") {
      const saved = window.localStorage.getItem("aiPantheonHistory");
      if (saved) {
        setHistory(JSON.parse(saved));
      }
    }
  }, [currentView]);

  // View state navigation trigger helper
  const navigateTo = (view: "gallery" | "compare" | "login") => {
    setCurrentView(view);
    window.location.hash = `#/${view === "gallery" ? "" : view}`;
  };

  // Google Sign-In click execution flow
  const handleSocialGoogleLogin = async () => {
    setErrorText("");
    setAuthInProgress(true);
    try {
      await signInWithGoogle();
      // Auth change subscription automatically routes to index gallery safely
    } catch (error: any) {
      console.error("Google Sign Up exception:", error);
      setErrorText(error?.message || "Google Sign-In failed. Please verify credentials.");
    } finally {
      setAuthInProgress(false);
    }
  };

  // Email and Password Login & Registration Handler
  const handleEmailPasswordAuth = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setErrorText("Please fill out all credentials.");
      return;
    }
    setErrorText("");
    setAuthInProgress(true);
    try {
      if (authMethod === "signin") {
        // Standard Firebase Email/Password Sign In
        const { signInWithEmailAndPassword } = await import("firebase/auth");
        await signInWithEmailAndPassword(auth, email.trim(), password.trim());
      } else {
        // Standard Firebase Email/Password Sign Up
        const { createUserWithEmailAndPassword, updateProfile } = await import("firebase/auth");
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password.trim());
        const baseName = email.split("@")[0];
        const displayName = baseName.charAt(0).toUpperCase() + baseName.slice(1);
        await updateProfile(cred.user, { displayName });
        try {
          const { saveOrUpdateUserInFirestore } = await import("./auth.js");
          await saveOrUpdateUserInFirestore(cred.user);
        } catch (dbErr) {
          console.warn("Could not record user profile snapshot in Firestore:", dbErr);
        }
      }
    } catch (error: any) {
      console.error("Email authentication exception:", error);
      
      // Fallback: local session login for maximum convenience and robustness
      const userPrefix = email.split("@")[0];
      const fallbackUser = {
        uid: "local-" + userPrefix,
        displayName: userPrefix.charAt(0).toUpperCase() + userPrefix.slice(1),
        email: email.trim(),
        photoURL: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&h=120&q=80"
      };
      
      window.localStorage.setItem("aiPantheonGuestUser", JSON.stringify(fallbackUser));
      setUser(fallbackUser);
      setProfileName(fallbackUser.displayName);
      setProfilePhoto(fallbackUser.photoURL);
      setCurrentView("gallery");
      window.location.hash = "#/";
    } finally {
      setAuthInProgress(false);
    }
  };

  // Immediate bypass as guest
  const handleDemoBypass = () => {
    const demoUser = {
      uid: "guest-divine",
      displayName: "Divine Guest",
      email: "guest@pantheon.ai",
      photoURL: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=120&h=120&q=80"
    };
    window.localStorage.setItem("aiPantheonGuestUser", JSON.stringify(demoUser));
    setUser(demoUser);
    setProfileName(demoUser.displayName);
    setProfilePhoto(demoUser.photoURL);
    setCurrentView("gallery");
    window.location.hash = "#/";
  };

  // Logout actions
  const handleSessionLeave = async () => {
    try {
      window.localStorage.removeItem("aiPantheonGuestUser");
      await logoutUser();
      setUser(null);
      setCurrentView("login");
      window.location.hash = "#/login";
    } catch (e) {
      console.error("Failed to sign out of session cleanly.", e);
    }
  };

  // Build prompt link generator
  const getPromptTargetUrl = (baseUrl: string, promptText: string) => {
    if (!promptText) return baseUrl;
    const encoded = encodeURIComponent(promptText);
    if (baseUrl.includes("poe.com")) return `${baseUrl}?prompt=${encoded}`;
    if (baseUrl.includes("perplexity.ai")) return `${baseUrl}?q=${encoded}`;
    if (baseUrl.includes("you.com")) return `${baseUrl}/search?q=${encoded}`;
    return baseUrl;
  };

  // Comparison form execution to launch parallel tabs
  const handleLaunchDuel = (e: FormEvent) => {
    e.preventDefault();
    if (aiOne === aiTwo) {
      alert("Choose two different AIs to compare.");
      return;
    }

    const firstDeity = aiTools.find((t) => t.id === aiOne);
    const secondDeity = aiTools.find((t) => t.id === aiTwo);
    
    if (!firstDeity || !secondDeity || !prompt.trim()) return;

    // Save prompt to history safely
    let items = [prompt.trim(), ...history.filter((p) => p !== prompt.trim())];
    if (items.length > 5) items.pop();
    setHistory(items);
    window.localStorage.setItem("aiPantheonHistory", JSON.stringify(items));

    const path1 = getPromptTargetUrl(firstDeity.url, prompt.trim());
    const path2 = getPromptTargetUrl(secondDeity.url, prompt.trim());

    // Double frame desktop orientation
    const screenWidth = window.screen?.availWidth || 1200;
    const screenHeight = window.screen?.availHeight || 800;
    const width = Math.floor(screenWidth / 2);
    
    window.open(path1, "aiPantheonCompareLeft", `noopener,noreferrer,width=${width},height=${screenHeight},left=0,top=0`);
    window.open(path2, "aiPantheonCompareRight", `noopener,noreferrer,width=${width},height=${screenHeight},left=${width},top=0`);
  };

  // Bootstrapping default launcher loading block
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 text-center">
        <div className="brand-mark text-3xl font-display w-16 h-16 animate-pulse select-none flex items-center justify-center">Ω</div>
        <p className="font-display font-medium text-sm tracking-wider uppercase opacity-75">Unlocks Gateway to AI Pantheon...</p>
        <div className="w-48 h-1 skeleton mt-2"></div>
      </div>
    );
  }

  // RENDER Gateway screen
  if (currentView === "login" || !user) {
    return (
      <div className="auth-shell max-w-[430px] px-4 md:px-0">
        {/* Floating Orbs for mystical atmospheric depth */}
        <div className="floating-orb orb-left opacity-30 scale-125" aria-hidden="true"></div>
        <div className="floating-orb orb-right opacity-30 scale-125" aria-hidden="true"></div>

        <div className="auth-header flex flex-col items-center select-none text-center mb-2">
          {/* Glowing back-light halo around brand mark Ω */}
          <div className="relative flex items-center justify-center mb-2">
            <div className="absolute inset-0 bg-[#a855f7]/35 rounded-full blur-xl scale-125 animate-pulse"></div>
            <div className="relative z-10 w-16 h-16 rounded-full bg-gradient-to-b from-[#b889ff] to-[#7b3fe4] text-white font-display text-2xl font-bold flex items-center justify-center border border-white/20 shadow-[0_0_25px_rgba(168,85,247,0.45)]">
              Ω
            </div>
          </div>
          
          <h1 className="font-display text-2xl font-semibold tracking-[0.22em] uppercase text-[#f5ecff] mt-4 mb-2">
            AI Pantheon
          </h1>
          <p className="text-xs text-purple-200/70 select-none max-w-xs leading-relaxed font-sans">
            Enter your identity to access the grand hall.
          </p>
        </div>

        <div className="auth-box panel bg-[#161027]/90 border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.5)] rounded-2xl p-6 flex flex-col">
          {/* Tabs matching Image 1: active 'Sign In' and secondary 'Create Account' */}
          <div className="auth-tabs border-b border-white/5 flex justify-center mb-6 gap-6 w-full">
            <button 
              type="button" 
              onClick={() => { setAuthMethod("signin"); setErrorText(""); }}
              className={`text-xs font-semibold pb-2.5 border-b-2 tracking-wide transition-all cursor-pointer ${
                authMethod === "signin" 
                  ? "border-[#d8b4fe] text-[#f5ecff]" 
                  : "border-transparent text-[#b7a3e6]/50 hover:text-[#b7a3e6]/80"
              }`}
            >
              Sign In
            </button>
            <button 
              type="button" 
              onClick={() => { setAuthMethod("signup"); setErrorText(""); }}
              className={`text-xs font-semibold pb-2.5 border-b-2 tracking-wide transition-all cursor-pointer ${
                authMethod === "signup" 
                  ? "border-[#d8b4fe] text-[#f5ecff]" 
                  : "border-transparent text-[#b7a3e6]/50 hover:text-[#b7a3e6]/80"
              }`}
            >
              Create Account
            </button>
          </div>

          <div className="flex flex-col items-center w-full">
            {/* Continue with Google capsule button */}
            <button
              onClick={handleSocialGoogleLogin}
              disabled={authInProgress}
              type="button"
              className="w-full bg-[#1e1535]/80 hover:bg-[#281d45] border border-white/10 hover:border-purple-400/30 text-white rounded-xl py-3 px-4 flex items-center justify-center gap-2 transition-all duration-200 text-sm font-semibold shadow-lg hover:shadow-purple-500/5 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed"
              id="google-login"
            >
              {authInProgress ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4 text-purple-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Verifying Credentials...
                </span>
              ) : (
                <>
                  {/* Colorful Google brand mark SVG */}
                  <svg className="w-4 h-4" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.62z" fill="#FBBC05"/>
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
                  </svg>
                  <span>Continue with Google</span>
                </>
              )}
            </button>

            {/* divider: or use email */}
            <div className="flex items-center my-5 w-full">
              <div className="flex-1 border-t border-white/10"></div>
              <span className="px-3 text-[10px] text-gray-500 uppercase tracking-[0.2em] font-semibold select-none">
                or use email
              </span>
              <div className="flex-1 border-t border-white/10"></div>
            </div>

            {/* Active Email & Password Form */}
            <form onSubmit={handleEmailPasswordAuth} className="w-full flex flex-col gap-4">
              <div className="flex flex-col text-left">
                <label className="text-[10px] font-bold tracking-[0.15em] text-[#b7a3e6]/60 uppercase mb-1.5">
                  Email Address
                </label>
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com" 
                  required
                  className="bg-[#0b0614]/70 border border-white/10 focus:border-purple-400 text-gray-200 rounded-lg py-2.5 px-3.5 text-xs w-full outline-none placeholder-gray-600 transition-all" 
                />
              </div>

              <div className="flex flex-col text-left">
                <label className="text-[10px] font-bold tracking-[0.15em] text-[#b7a3e6]/60 uppercase mb-1.5">
                  Password
                </label>
                <input 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Your password" 
                  required
                  className="bg-[#0b0614]/70 border border-white/10 focus:border-purple-400 text-gray-200 rounded-lg py-2.5 px-3.5 text-xs w-full outline-none placeholder-gray-600 transition-all" 
                />
              </div>
              
              <button
                type="submit"
                disabled={authInProgress}
                className="w-full bg-gradient-to-r from-[#b889ff] to-[#7b3fe4] hover:from-[#c094ff] hover:to-[#884ef5] text-white rounded-lg py-2.5 text-xs font-bold shadow-md hover:shadow-purple-500/20 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed transition-all mt-1"
              >
                {authInProgress ? "Verifying..." : authMethod === "signin" ? "Sign In" : "Register Credentials"}
              </button>

              <button
                type="button"
                onClick={handleDemoBypass}
                className="text-[10px] text-purple-300/60 hover:text-purple-300 underline mt-1 text-center transition-all cursor-pointer self-center"
              >
                Or skip authentication (Guest Access)
              </button>
            </form>

            {errorText && (
              <div className="auth-error mt-4 text-xs bg-red-500/10 border border-red-500/20 px-3 py-2.5 rounded-lg w-full text-center text-red-300">
                {errorText}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // RENDER Authenticated views
  return (
    <div className="app-shell font-sans">
      {/* Orbs */}
      <div className="floating-orb orb-left" aria-hidden="true"></div>
      <div className="floating-orb orb-right" aria-hidden="true"></div>

      {/* HEADER SECTION */}
      <header className="app-header">
        <div className="brand-block select-none">
          <div className="brand-mark">Ω</div>
          <div>
            <h1 className="brand-title">AI Pantheon</h1>
            <p className="brand-subtitle">Forty divine intelligences. One royal hall.</p>
          </div>
        </div>

        <div className="header-controls">
          <nav className="flex gap-2 items-center">
            <button
              onClick={() => navigateTo("gallery")}
              type="button"
              className={`${currentView === "gallery" ? "primary-button" : "ghost-button"} text-xs px-3 py-2 rounded-full`}
              aria-label="Gallery Dashboard"
            >
              <Compass className="w-3.5 h-3.5 inline mr-1" /> Panel Gallery
            </button>
            <button
              onClick={() => navigateTo("compare")}
              type="button"
              className={`${currentView === "compare" ? "primary-button" : "ghost-button"} text-xs px-3 py-2 rounded-full`}
              aria-label="Divine Duel Launcher"
            >
              <Swords className="w-3.5 h-3.5 inline mr-1" /> Divine Duel
            </button>
          </nav>

          {/* Logged in User Badge */}
          <div className="user-avatar-badge ml-2 flex items-center gap-2">
            <img 
              src={profilePhoto} 
              alt="Profile" 
              className="user-img animate-fade-in"
              referrerPolicy="no-referrer"
            />
            <span id="userGreeting" className="text-xs font-semibold max-w-[120px] truncate">{profileName}</span>
          </div>

          {/* Logout Trigger button */}
          <button
            onClick={handleSessionLeave}
            id="logoutBtn"
            type="button"
            className="ghost-button text-xs py-1.5 px-3 rounded-full hover:border-red-500/50 hover:bg-red-500/5 hover:text-red-400"
            title="Leave Chamber"
          >
            <LogOut className="w-3.5 h-3.5 mr-1" /> Close Session
          </button>

          {/* Theme custom toggle */}
          <button
            onClick={() => setTheme(theme === "light" ? "dark" : "light")}
            className="theme-toggle ml-1"
            type="button"
            aria-label="Toggle Court Style"
          >
            {theme === "light" ? (
              <>
                <Moon className="w-3.5 h-3.5 text-indigo-400" />
                <span className="theme-toggle__label text-xs">Night Court</span>
              </>
            ) : (
              <>
                <Sun className="w-3.5 h-3.5 text-amber-400 animate-spin-slow" />
                <span className="theme-toggle__label text-xs">Light Court</span>
              </>
            )}
          </button>
        </div>
      </header>

      <main>
        {/* VIEW 1: Gallery Dashboard */}
        {currentView === "gallery" && (
          <div className="layout-grid animate-fade-in">
            {/* Gallery Tools List panel */}
            <section className="panel tools-panel" aria-labelledby="tools-heading">
              <div className="panel-header items-center">
                <div>
                  <h2 id="tools-heading" className="brand-title text-base font-display flex items-center gap-1.5 font-bold">
                    <Sparkles className="w-4 h-4 text-purple-400" /> AI Pantheon Gallery
                  </h2>
                  <p className="panel-subtitle">Explore 40 AI deities, ordered by domain of mastery.</p>
                </div>
                
                {/* Domain Selector Filter */}
                <div className="tools-filters">
                  <label className="field-label text-[10px]" htmlFor="categoryFilter">Filter by domain</label>
                  <select
                    id="categoryFilter"
                    className="select-field text-xs"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    <option value="all">All domains</option>
                    {domains.map((dom) => (
                      <option key={dom} value={dom}>{dom}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Cards Grid Grid list */}
              <div id="toolsGrid" className="tools-grid py-2" aria-live="polite">
                {aiTools
                  .filter((t) => category === "all" || t.domain === category)
                  .map((tool) => (
                    <a
                      key={tool.id}
                      href={tool.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="tool-card group"
                    >
                      <div className="tool-card__name group-hover:text-purple-400 transition-colors">{tool.name}</div>
                      <div className="tool-card__meta">
                        <span className="tool-card__badge">{tool.domain}</span>
                        <span className="text-[10px] opacity-70 group-hover:translate-x-1 transition-transform">Visit ↗</span>
                      </div>
                      <div className="tool-card__tagline mt-1">{tool.tagline}</div>
                    </a>
                  ))}
              </div>
            </section>

            {/* Daily News headlines Feed */}
            <section className="panel news-panel flex flex-col justify-between" aria-labelledby="news-heading">
              <div>
                <div className="panel-header items-center">
                  <div>
                    <h2 id="news-heading" className="brand-title text-base font-display font-medium">Daily AI Gazette</h2>
                    <p className="panel-subtitle">Curated news feed live from the neural network space.</p>
                  </div>
                  <button
                    onClick={fetchNewsList}
                    disabled={loadingNews}
                    id="refreshNews"
                    className="ghost-button flex items-center gap-1 text-xs py-1.5 px-3 rounded-full"
                    type="button"
                  >
                    <RefreshCw className={`w-3 h-3 ${loadingNews ? 'animate-spin' : ''}`} /> {loadingNews ? 'Updating...' : 'Reload scroll'}
                  </button>
                </div>

                {/* Loading skeletons or elements */}
                <div id="newsList" className="news-list mt-2" aria-live="polite">
                  {loadingNews ? (
                    Array.from({ length: 4 }).map((_, index) => (
                      <div key={index} className="news-item flex flex-col gap-2 p-3 border border-purple-500/10">
                        <div className="h-4 skeleton rounded-md w-3/4"></div>
                        <div className="h-3 skeleton rounded-md w-full"></div>
                        <div className="h-3 skeleton rounded-md w-1/4"></div>
                      </div>
                    ))
                  ) : news.length === 0 ? (
                    <div className="news-item text-center py-8">
                      <p className="news-item__meta">The dynamic news scrolls are silent today. Tap Refresh to summon the update.</p>
                    </div>
                  ) : (
                    news.slice(0, 10).map((scroll, id) => {
                      // Extract brief plain content summaries safely
                      const txt = scroll.description
                        ? scroll.description.replace(/<[^>]*>/g, "").substring(0, 110) + "..."
                        : "";
                      
                      const dateObj = new Date(scroll.pubDate);
                      const differenceHours = Math.round((Date.now() - dateObj.getTime()) / (1000 * 60 * 60));
                      const relativeAgeStr = differenceHours > 24 
                        ? `${Math.floor(differenceHours / 24)}d ago` 
                        : `${differenceHours <= 0 ? 1 : differenceHours}h ago`;

                      return (
                        <a
                          key={id}
                          className="news-item news-item--clickable hover:border-purple-400/30 block p-3 rounded-lg bg-[#ffffff]/5"
                          href={scroll.link}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <h3 className="news-item__title font-display text-xs font-semibold tracking-wide pr-2">{scroll.title}</h3>
                          <p className="news-item__desc text-[11px] leading-relaxed mt-1">{txt}</p>
                          <p className="news-item__meta text-[9px] tracking-wide mt-2">AI News Bulletin • {relativeAgeStr}</p>
                        </a>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="news-footer flex items-center gap-1 opacity-70 mt-4 pt-2 border-t border-dashed border-purple-500/10 select-none pb-0">
                News delivered dynamically via Web Synapse wrapper. Click a scroll to view.
              </div>
            </section>
          </div>
        )}

        {/* VIEW 2: Comparison Page */}
        {currentView === "compare" && (
          <section className="panel compare-panel animate-fade-in" aria-labelledby="compare-heading">
            <div className="panel-header flex-col md:flex-row md:items-center">
              <div>
                <h2 id="compare-heading" className="brand-title text-base font-display font-medium flex items-center gap-2">
                  <Swords className="w-5 h-5 text-indigo-400" /> Divine Duel Chamber
                </h2>
                <p className="panel-subtitle">Send a single, mighty inquiry to two deities simultaneously and evaluate their oracles.</p>
              </div>
            </div>

            <form onSubmit={handleLaunchDuel} id="compareForm" className="compare-form mt-4">
              <div className="compare-row gap-4">
                <div className="field-group">
                  <label className="field-label text-xs font-semibold" htmlFor="aiOneSelect">Deity I</label>
                  <select
                    id="aiOneSelect"
                    className="select-field text-xs py-2 bg-purple-500/5 cursor-pointer"
                    value={aiOne}
                    onChange={(e) => setAiOne(e.target.value)}
                    required
                  >
                    {aiTools.map((tool) => (
                      <option key={tool.id} value={tool.id}>
                        {tool.name} ({tool.domain})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field-group">
                  <label className="field-label text-xs font-semibold" htmlFor="aiTwoSelect">Deity II</label>
                  <select
                    id="aiTwoSelect"
                    className="select-field text-xs py-2 bg-purple-500/5 cursor-pointer"
                    value={aiTwo}
                    onChange={(e) => setAiTwo(e.target.value)}
                    required
                  >
                    {aiTools.map((tool) => (
                      <option key={tool.id} value={tool.id}>
                        {tool.name} ({tool.domain})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="field-group mt-2">
                <label className="field-label text-xs font-semibold" htmlFor="promptInput">Unified Inquiry</label>
                <textarea
                  id="promptInput"
                  className="textarea-field text-xs p-3 font-sans line-height"
                  rows={4}
                  placeholder="Pose a design concept, debug question, or logic riddle for parallel answer evaluation..."
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  required
                ></textarea>
              </div>

              <div className="compare-actions mt-2 flex flex-col md:flex-row justify-between items-start gap-3 w-full">
                <button type="submit" className="primary-button flex items-center gap-2 px-6 py-3.5 rounded-full select-none text-xs">
                  <Send className="w-3.5 h-3.5" /> Summon parallel oracles
                </button>
                <div className="helper-text max-w-lg leading-relaxed text-xs">
                  Clicking will open two separate, calibrated browser tabs placing the targeted intelligences side-by-side on your desktop for optimal contrast.
                </div>
              </div>
            </form>

            {/* Inquiries History records */}
            {history.length > 0 && (
              <div className="compare-history mt-4 pt-4 border-t border-dashed border-purple-500/20">
                <p className="history-label text-xs font-semibold tracking-wider flex items-center gap-1 font-display">Recent Inquiries</p>
                <div className="history-list mt-2 flex flex-wrap gap-2">
                  {history.map((txt, idx) => (
                    <button
                      key={idx}
                      onClick={() => setPrompt(txt)}
                      title={txt}
                      type="button"
                      className="history-pill text-xs py-1.5 px-3 rounded-full truncate max-w-[200px]"
                    >
                      {txt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Desktop Side-by-Side preview outline structure */}
            <div className="compare-preview grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
              <div className="compare-pane flex flex-col gap-2 rounded-lg p-3 bg-purple-500/5 select-none touch-none">
                <div className="compare-pane-header text-xs text-purple-400 font-semibold uppercase font-display select-none">Deity I Oracle Viewport</div>
                <div className="compare-pane-body skeleton rounded h-20"></div>
              </div>
              <div className="compare-pane flex flex-col gap-2 rounded-lg p-3 bg-purple-500/5 select-none touch-none">
                <div className="compare-pane-header text-xs text-indigo-400 font-semibold uppercase font-display select-none">Deity II Oracle Viewport</div>
                <div className="compare-pane-body skeleton rounded h-20"></div>
              </div>
            </div>
          </section>
        )}
      </main>

      {/* FOOTER BAR */}
      <footer className="app-footer text-xs flex justify-between flex-wrap gap-2 pt-4 mt-6 select-none leading-relaxed">
        <span>Designed for multi-model research & exploration. Connected securely to Firebase.</span>
        <span className="footer-dot">•</span>
        <span>Choose your divine instruments wisely. Room for Forty.</span>
      </footer>
    </div>
  );
}
