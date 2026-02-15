
import React, { useState, useEffect, useRef } from 'react';
import { 
  ActiveTab, 
  GenerationResult, 
  ImageSize, 
  AspectRatio, 
  VoiceTone 
} from './types';
import { 
  checkApiKeyStatus, 
  openApiKeyDialog, 
  generateImage, 
  editImage, 
  generateVideo, 
  generateSpeech 
} from './services/gemini';
import { playAudio } from './utils/audio';

// --- Logo Component ---
const Logo = ({ size = "md", showText = true }: { size?: "sm" | "md" | "lg", showText?: boolean }) => {
  const dimensions = {
    sm: "w-8 h-8",
    md: "w-12 h-12",
    lg: "w-32 h-32"
  };
  
  return (
    <div className={`flex flex-col items-center ${size === 'lg' ? 'space-y-6' : 'flex-row space-x-3'}`}>
      <div className={`${dimensions[size]} shrink-0 relative group`}>
        <svg viewBox="0 0 100 100" className="w-full h-full filter drop-shadow-[0_0_15px_rgba(59,130,246,0.4)]">
          <defs>
            <linearGradient id="logoGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#00f2ff" />
              <stop offset="100%" stopColor="#8b5cf6" />
            </linearGradient>
          </defs>
          {/* Hexagonal Circuit Brain Background */}
          <path 
            d="M50 5 L89.2 27.5 L89.2 72.5 L50 95 L10.8 72.5 L10.8 27.5 Z" 
            fill="none" 
            stroke="url(#logoGrad)" 
            strokeWidth="2" 
            strokeDasharray="4 2"
          />
          {/* Circuit Lines */}
          <path d="M50 15 V35 M30 30 L45 40 M70 30 L55 40 M30 70 L45 60 M70 70 L55 60 M50 85 V65" stroke="url(#logoGrad)" strokeWidth="1.5" opacity="0.6" />
          <circle cx="30" cy="30" r="2" fill="url(#logoGrad)" />
          <circle cx="70" cy="30" r="2" fill="url(#logoGrad)" />
          <circle cx="30" cy="70" r="2" fill="url(#logoGrad)" />
          <circle cx="70" cy="70" r="2" fill="url(#logoGrad)" />
          {/* Central Letters DA */}
          <text 
            x="50" 
            y="62" 
            textAnchor="middle" 
            className="font-black" 
            style={{ fontSize: '38px', fill: 'url(#logoGrad)', letterSpacing: '-2px' }}
          >
            DA
          </text>
        </svg>
      </div>
      {showText && (
        <span className={`${size === 'lg' ? 'text-4xl font-black' : 'text-xl font-extrabold'} tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-[#00f2ff] to-[#8b5cf6]`}>
          Digital Ai
        </span>
      )}
    </div>
  );
};

// --- Icons ---
const Icons = {
  Image: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"/></svg>,
  Edit: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z"/></svg>,
  Video: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"/></svg>,
  Motion: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"/></svg>,
  Voice: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"/></svg>,
  ArrowDown: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>,
  Trash: () => <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/></svg>,
  Key: () => <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"/></svg>
};

const ToolButton = ({ active, onClick, icon: Icon, label }: any) => (
  <button
    onClick={onClick}
    className={`flex items-center space-x-3 px-5 py-2.5 rounded-xl transition-all duration-300 ${
      active 
        ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' 
        : 'text-slate-400 hover:bg-white/5 hover:text-white'
    }`}
  >
    <Icon />
    <span className="font-bold text-xs tracking-tight whitespace-nowrap">{label}</span>
  </button>
);

const App = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>('image-gen');
  const [isApiKeySelected, setIsApiKeySelected] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingMsg, setLoadingMsg] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<GenerationResult[]>([]);

  // Form states
  const [prompt, setPrompt] = useState('');
  const [selectedSize, setSelectedSize] = useState<ImageSize>(ImageSize.K1);
  const [selectedRatio, setSelectedRatio] = useState<AspectRatio>(AspectRatio.Landscape);
  const [selectedTone, setSelectedTone] = useState<VoiceTone>(VoiceTone.Energetic);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [imageMime, setImageMime] = useState('');

  useEffect(() => {
    checkApiKeyStatus().then(setIsApiKeySelected);
  }, []);

  const handleKeySelection = async () => {
    await openApiKeyDialog();
    setIsApiKeySelected(true);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageMime(file.type);
      const reader = new FileReader();
      reader.onload = (ev) => setUploadedImage(ev.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = async () => {
    if (!prompt && !['image-gen', 'video-animate', 'image-edit'].includes(activeTab)) {
      setError("Please describe your vision first."); return;
    }
    setLoading(true); setError(null);
    try {
      let resultUrl = '';
      let type: GenerationResult['type'] = 'image';
      
      switch (activeTab) {
        case 'image-gen':
          setLoadingMsg('Crafting your masterpiece...');
          resultUrl = await generateImage(prompt, selectedSize);
          break;
        case 'image-edit':
          if (!uploadedImage) throw new Error("Upload an image to start editing.");
          setLoadingMsg('Applying AI intelligence...');
          resultUrl = await editImage(uploadedImage, imageMime, prompt);
          break;
        case 'video-gen':
          setLoadingMsg('Synthesizing cinematic motion...');
          resultUrl = await generateVideo(prompt, selectedRatio);
          type = 'video';
          break;
        case 'video-animate':
          if (!uploadedImage) throw new Error("Upload a photo to animate.");
          setLoadingMsg('Generating frame transitions...');
          resultUrl = await generateVideo(prompt || 'Cinematic photo motion', selectedRatio, { data: uploadedImage, mimeType: imageMime });
          type = 'video';
          break;
        case 'voice-gen':
          setLoadingMsg('Synthesizing neural voiceover...');
          const audioBase64 = await generateSpeech(prompt, selectedTone);
          resultUrl = `data:audio/pcm;base64,${audioBase64}`;
          type = 'audio';
          playAudio(audioBase64);
          break;
      }
      setHistory(prev => [{ type, url: resultUrl, prompt: prompt || 'Generated Asset', timestamp: Date.now() }, ...prev]);
    } catch (err: any) {
      setError(err.message || "Compute error. Please try again.");
      if (err.message.includes('entity was not found')) setIsApiKeySelected(false);
    } finally {
      setLoading(false);
      setLoadingMsg('');
    }
  };

  if (!isApiKeySelected) {
    return (
      <div className="min-h-screen bg-[#020617] flex flex-col items-center justify-center p-8 text-center">
        <Logo size="lg" />
        <p className="text-slate-400 mt-6 mb-10 max-w-sm">The world's most advanced AI studio for viral content creators.</p>
        <button 
          onClick={handleKeySelection} 
          className="btn-viral px-10 py-5 rounded-2xl font-bold text-lg shadow-xl text-white"
        >
          Activate Studio Key
        </button>
        <a href="https://ai.google.dev/gemini-api/docs/billing" className="mt-8 text-slate-500 text-sm hover:underline" target="_blank">
          Billing Info Required
        </a>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-[#020617] overflow-hidden">
      {/* Top Header & Navigation */}
      <header className="shrink-0 bg-[#020617]/40 backdrop-blur-xl border-b border-white/5 z-20">
        <div className="max-w-[1600px] mx-auto h-20 px-6 flex items-center justify-between">
          <Logo size="md" />

          <nav className="flex items-center bg-white/5 p-1 rounded-2xl border border-white/5 mx-4 overflow-x-auto no-scrollbar">
            <ToolButton active={activeTab === 'image-gen'} onClick={() => setActiveTab('image-gen')} label="Thumbnails" icon={Icons.Image} />
            <ToolButton active={activeTab === 'image-edit'} onClick={() => setActiveTab('image-edit')} label="Editor" icon={Icons.Edit} />
            <ToolButton active={activeTab === 'video-gen'} onClick={() => setActiveTab('video-gen')} label="Video" icon={Icons.Video} />
            <ToolButton active={activeTab === 'video-animate'} onClick={() => setActiveTab('video-animate')} label="Motion" icon={Icons.Motion} />
            <ToolButton active={activeTab === 'voice-gen'} onClick={() => setActiveTab('voice-gen')} label="Voice" icon={Icons.Voice} />
          </nav>

          <div className="flex items-center space-x-3">
             <div className="hidden md:flex items-center space-x-2 bg-slate-900/50 px-3 py-1.5 rounded-full border border-white/5">
                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Active Studio</span>
             </div>
             <button 
                onClick={() => setIsApiKeySelected(false)}
                className="p-2.5 bg-white/5 hover:bg-white/10 rounded-xl text-slate-400 hover:text-white transition-all border border-white/5"
                title="Change API Key"
              >
                <Icons.Key />
              </button>
          </div>
        </div>
      </header>

      {/* Full Screen Content Area */}
      <main className="flex-1 overflow-hidden bg-[#050b1a] relative">
        <div className="h-full max-w-[1600px] mx-auto flex flex-col xl:flex-row p-6 xl:p-10 gap-10 overflow-hidden">
          
          {/* Controls Column */}
          <div className="w-full xl:w-[480px] space-y-8 flex flex-col shrink-0 overflow-y-auto no-scrollbar pb-10">
            <div className="glass-panel p-8 rounded-[2.5rem] shadow-2xl relative overflow-hidden shrink-0">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-600/10 blur-3xl pointer-events-none" />
              
              <div className="flex items-center justify-between mb-8">
                <h2 className="text-xs font-black text-slate-500 uppercase tracking-widest">{activeTab.replace('-', ' ')} Workspace</h2>
                <span className="px-2 py-0.5 bg-blue-500/10 text-blue-500 text-[10px] font-black rounded border border-blue-500/20">PRO v2.5</span>
              </div>

              {/* Reference Upload */}
              {['image-edit', 'video-animate'].includes(activeTab) && (
                <div className="mb-8">
                  <label className="text-xs font-black text-slate-500 uppercase tracking-widest block mb-4">Base Asset</label>
                  <div className="relative group creative-input rounded-3xl overflow-hidden aspect-video flex flex-col items-center justify-center cursor-pointer">
                    <input type="file" accept="image/*" onChange={handleFileUpload} className="absolute inset-0 opacity-0 cursor-pointer z-10" />
                    {uploadedImage ? (
                      <div className="relative w-full h-full">
                        <img src={uploadedImage} className="w-full h-full object-cover" />
                        <button onClick={(e) => {e.stopPropagation(); setUploadedImage(null);}} className="absolute top-4 right-4 bg-black/60 p-2 rounded-xl text-red-400 hover:bg-red-500 hover:text-white transition-all"><Icons.Trash /></button>
                      </div>
                    ) : (
                      <div className="text-center p-6">
                        <div className="w-12 h-12 mx-auto bg-slate-800 rounded-2xl flex items-center justify-center text-slate-500 mb-4 group-hover:bg-blue-600 group-hover:text-white transition-all duration-300">
                          <Icons.ArrowDown />
                        </div>
                        <p className="text-xs font-bold text-slate-400 group-hover:text-slate-200 transition-colors">Upload reference image</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Main Prompt */}
              <div className="mb-8">
                <label className="text-xs font-black text-slate-500 uppercase tracking-widest block mb-4">
                  {activeTab === 'voice-gen' ? 'Script Context' : 'Creative Vision'}
                </label>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder={activeTab === 'voice-gen' ? "Narrative text to speak..." : "Describe the scene details..."}
                  className="w-full creative-input rounded-3xl p-6 text-sm font-medium h-48 resize-none outline-none text-slate-200 placeholder:text-slate-600 shadow-inner"
                />
              </div>

              {/* Dynamic Settings */}
              <div className="space-y-6 mb-10">
                {activeTab === 'image-gen' && (
                  <div className="flex flex-col space-y-3">
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Output Quality</span>
                    <div className="flex bg-slate-900/50 p-1.5 rounded-2xl border border-white/5">
                      {Object.values(ImageSize).map(size => (
                        <button key={size} onClick={() => setSelectedSize(size)} className={`flex-1 py-3 text-xs font-bold rounded-xl transition-all ${selectedSize === size ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-slate-500 hover:text-slate-300'}`}>{size}</button>
                      ))}
                    </div>
                  </div>
                )}

                {['video-gen', 'video-animate'].includes(activeTab) && (
                  <div className="flex flex-col space-y-3">
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Video Format</span>
                    <div className="flex bg-slate-900/50 p-1.5 rounded-2xl border border-white/5">
                      {[AspectRatio.Landscape, AspectRatio.Portrait].map(ratio => (
                        <button key={ratio} onClick={() => setSelectedRatio(ratio)} className={`flex-1 py-3 text-xs font-bold rounded-xl transition-all ${selectedRatio === ratio ? 'bg-purple-600 text-white shadow-lg shadow-purple-600/20' : 'text-slate-500 hover:text-slate-300'}`}>{ratio === AspectRatio.Landscape ? 'Landscape' : 'Vertical'}</button>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === 'voice-gen' && (
                  <div className="flex flex-col space-y-3">
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider">Speaker Profile</span>
                    <select
                      value={selectedTone}
                      onChange={(e) => setSelectedTone(e.target.value as VoiceTone)}
                      className="w-full creative-input rounded-2xl px-5 py-4 text-sm font-bold text-slate-300 outline-none"
                    >
                      {Object.values(VoiceTone).map(tone => <option key={tone} value={tone} className="bg-slate-900">{tone}</option>)}
                    </select>
                  </div>
                )}
              </div>

              <button
                disabled={loading}
                onClick={handleGenerate}
                className="w-full py-6 btn-viral rounded-3xl font-black text-sm uppercase tracking-widest shadow-2xl flex items-center justify-center space-x-3 disabled:opacity-40 disabled:grayscale transition-all text-white"
              >
                {loading ? <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" /> : null}
                <span>{loading ? 'Processing...' : 'Generate Viral Content'}</span>
              </button>
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/20 p-6 rounded-[2rem] flex items-start space-x-4 animate-in fade-in slide-in-from-top-4">
                <div className="w-10 h-10 bg-red-500/20 rounded-2xl flex items-center justify-center text-red-500 shrink-0">
                  <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                </div>
                <div>
                  <h4 className="text-xs font-black text-red-500 uppercase mb-1">Engine Error</h4>
                  <p className="text-[13px] text-red-400 font-medium leading-relaxed">{error}</p>
                </div>
              </div>
            )}
          </div>

          {/* Results Gallery Column */}
          <div className="flex-1 space-y-8 flex flex-col min-w-0">
            <div className="flex justify-between items-center mb-2 px-2">
              <h3 className="text-xs font-black text-slate-500 uppercase tracking-[0.2em]">Studio Outputs</h3>
              <div className="text-[10px] font-bold text-slate-600 bg-slate-900/50 px-3 py-1 rounded-full border border-white/5 uppercase">Auto-Saved Session</div>
            </div>

            <div className="flex-1 overflow-y-auto pr-2 pb-20 no-scrollbar">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {loading && (
                  <div className="glass-panel col-span-full rounded-[3rem] p-24 flex flex-col items-center justify-center space-y-8 relative overflow-hidden">
                    <div className="shimmer-bg absolute inset-0 opacity-20" />
                    <div className="w-24 h-24 border-4 border-blue-600/20 border-t-blue-500 rounded-full animate-spin relative z-10" />
                    <div className="text-center relative z-10">
                      <h2 className="text-2xl font-black text-white mb-2 tracking-tight">{loadingMsg}</h2>
                      <p className="text-slate-500 text-sm font-medium">Please wait, synthesizing high-fidelity creative content...</p>
                    </div>
                  </div>
                )}

                {history.length === 0 && !loading && (
                  <div className="col-span-full py-40 flex flex-col items-center justify-center text-center opacity-30 grayscale pointer-events-none">
                    <div className="w-24 h-24 bg-slate-800/50 rounded-[2rem] flex items-center justify-center text-slate-400 mb-8">
                      <Icons.Image />
                    </div>
                    <h2 className="text-xl font-bold uppercase tracking-widest text-slate-400">Empty Canvas</h2>
                    <p className="text-sm font-medium mt-2">Your viral assets will manifest here once generated.</p>
                  </div>
                )}

                {history.map((item, idx) => (
                  <div key={idx} className="glass-panel rounded-[2.5rem] overflow-hidden group hover:border-blue-500/30 transition-all duration-500 hover:shadow-2xl hover:shadow-blue-500/5 flex flex-col">
                    <div className="aspect-video bg-black/40 relative shrink-0">
                      {item.type === 'image' && <img src={item.url} className="w-full h-full object-contain" alt="Gen" />}
                      {item.type === 'video' && <video src={item.url} controls className="w-full h-full object-contain" />}
                      {item.type === 'audio' && (
                        <div className="w-full h-full flex flex-col items-center justify-center p-10 bg-gradient-to-br from-[#0a1229] to-[#020617]">
                          <div className="w-20 h-20 bg-blue-600/10 rounded-3xl flex items-center justify-center text-blue-500 mb-6 shadow-xl">
                            <Icons.Voice />
                          </div>
                          <audio src={item.url} controls className="w-full h-8 opacity-80" />
                        </div>
                      )}
                      
                      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center">
                         <a 
                           href={item.url} 
                           download={`viral-ai-${idx}.${item.type === 'video' ? 'mp4' : item.type === 'audio' ? 'wav' : 'png'}`}
                           className="bg-white text-black px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-widest flex items-center space-x-2 hover:scale-110 transition-transform shadow-2xl"
                         >
                           <Icons.ArrowDown />
                           <span>Save Asset</span>
                         </a>
                      </div>

                      <div className="absolute top-6 left-6 flex items-center space-x-2 bg-black/40 backdrop-blur-md px-3 py-1 rounded-xl border border-white/10">
                         <div className={`w-1.5 h-1.5 rounded-full ${item.type === 'video' ? 'bg-purple-500' : item.type === 'audio' ? 'bg-orange-500' : 'bg-blue-500'}`} />
                         <span className="text-[10px] font-black uppercase tracking-widest text-white/80">{item.type}</span>
                      </div>
                    </div>
                    
                    <div className="p-8 flex-1 flex flex-col">
                      <p className="text-sm font-semibold text-slate-300 italic line-clamp-2 leading-relaxed tracking-tight mb-6 flex-1">"{item.prompt}"</p>
                      <div className="flex items-center justify-between pt-6 border-t border-white/5 mt-auto">
                         <div className="flex flex-col">
                           <span className="text-[10px] font-black text-slate-600 uppercase tracking-tighter">Generated</span>
                           <span className="text-[11px] font-bold text-slate-400">{new Date(item.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                         </div>
                         <button className="text-[10px] font-black text-blue-500 uppercase tracking-widest hover:text-blue-400 transition-colors">Post to Social</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
