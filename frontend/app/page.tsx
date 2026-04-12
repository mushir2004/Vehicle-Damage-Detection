"use client";
import { useState } from "react";
import { UploadCloud, AlertTriangle, Car, CheckCircle, Brain, Cpu, Zap, Layers, Network } from "lucide-react";

export default function Home() {
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [results, setResults] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedImage(file);
      setPreviewUrl(URL.createObjectURL(file));
      setResults(null);
    }
  };

  const analyzeDamage = async () => {
    if (!selectedImage) return;
    setLoading(true);
    const formData = new FormData();
    formData.append("file", selectedImage);

    try {
      const response = await fetch("http://localhost:8000/analyze", {
        method: "POST",
        body: formData,
      });
      const data = await response.json();
      setResults(data);
    } catch (error) {
      console.error("API Error:", error);
      alert("Make sure your Python backend is running on port 8000!");
    } finally {
      setLoading(false);
    }
  };

  const getSeverityColor = (severity: string) => {
    if (severity === "Severe") return "text-red-500 bg-red-500/10 border-red-500/20";
    if (severity === "Moderate") return "text-orange-400 bg-orange-400/10 border-orange-400/20";
    return "text-emerald-400 bg-emerald-400/10 border-emerald-400/20";
  };

  return (
    <main className="min-h-screen bg-[#0a0f1c] text-white selection:bg-blue-500/30 font-sans pb-20">
      
      {/* 1. HERO SECTION */}
      <div className="relative pt-32 pb-20 px-8 flex flex-col items-center text-center overflow-hidden">
        {/* Background Glow */}
        <div className="absolute top-[-20%] left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-blue-600/20 rounded-full blur-[120px] pointer-events-none"></div>
        
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-sm font-medium mb-6">
          <Zap size={16} /> Powered by NVIDIA RAPIDS & PyTorch
        </div>
        
        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6">
          AI Vehicle <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">Damage Analysis</span>
        </h1>
        <p className="text-lg text-slate-400 max-w-2xl mb-12 leading-relaxed">
          Upload an image of a damaged vehicle to instantly localize the impact zones and predict the severity using our GPU-accelerated Deep Learning pipeline.
        </p>
      </div>

      {/* 2. THE AI TOOL SECTION */}
      <div id="analyzer" className="max-w-4xl mx-auto px-6 mb-32 relative z-10">
        <div className="backdrop-blur-xl bg-slate-900/60 p-8 md:p-12 rounded-3xl shadow-2xl border border-slate-700/50">
          
          {!previewUrl ? (
            <label className="flex flex-col items-center justify-center h-80 border-2 border-dashed border-slate-600 hover:border-blue-500/50 rounded-2xl cursor-pointer bg-slate-800/30 hover:bg-slate-800/50 transition-all duration-300 group">
              <div className="p-4 bg-slate-800 rounded-full mb-4 group-hover:scale-110 group-hover:bg-blue-500/20 transition-all">
                <UploadCloud size={48} className="text-blue-400" />
              </div>
              <span className="text-xl font-semibold text-slate-200 mb-2">Drag & drop vehicle image</span>
              <span className="text-sm text-slate-500">Supports JPG, PNG, WEBP</span>
              <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
            </label>
          ) : (
            <div className="flex flex-col items-center animate-in fade-in zoom-in duration-500">
              <div className="relative group rounded-2xl overflow-hidden mb-8 border border-slate-600 shadow-2xl">
                <img src={previewUrl} alt="Preview" className="max-h-[400px] object-cover" />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <label className="px-6 py-2 bg-white/10 backdrop-blur-md rounded-full text-white cursor-pointer hover:bg-white/20 font-medium">
                    Change Image
                    <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                  </label>
                </div>
              </div>
              
              <button 
                onClick={analyzeDamage}
                disabled={loading}
                className="w-full md:w-auto min-w-[250px] bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-bold py-4 px-10 rounded-xl transition-all flex justify-center items-center gap-3 disabled:opacity-50 disabled:cursor-not-allowed shadow-[0_0_40px_-10px_rgba(59,130,246,0.5)]"
              >
                {loading ? (
                  <><Cpu className="animate-spin" size={24} /> Processing via GPU...</>
                ) : (
                  <><Brain size={24} /> Analyze Damage</>
                )}
              </button>
            </div>
          )}

          {/* Results Dashboard */}
          {results && (
            <div className="mt-12 animate-in slide-in-from-bottom-8 duration-700">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                {/* Severity Card */}
                <div className={`col-span-1 md:col-span-3 p-6 rounded-2xl border flex items-center justify-between ${getSeverityColor(results.severity)}`}>
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-black/20 rounded-xl">
                      <AlertTriangle size={32} />
                    </div>
                    <div>
                      <p className="text-sm font-medium opacity-80 uppercase tracking-wider mb-1">Estimated Severity</p>
                      <h2 className="text-3xl font-extrabold">{results.severity} Damage</h2>
                    </div>
                  </div>
                </div>
              </div>

              {/* Detections */}
              <div className="bg-slate-800/50 p-6 rounded-2xl border border-slate-700/50">
                <h3 className="text-lg font-semibold text-slate-200 mb-4 flex items-center gap-2">
                  <Layers size={20} className="text-blue-400"/> Localized Damage Points
                </h3>
                {results.detections.length > 0 ? (
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {results.detections.map((det: any, idx: number) => (
                      <div key={idx} className="bg-slate-900/80 p-4 rounded-xl border border-slate-700 flex flex-col items-center text-center">
                        <span className="font-semibold text-slate-200 capitalize mb-2">
                          {det.type.replace(/-/g, ' ')}
                        </span>
                        <span className="text-xs font-bold px-3 py-1 bg-blue-500/20 text-blue-400 rounded-full border border-blue-500/20">
                          {det.confidence}% Match
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-slate-400 text-center py-4">No specific damage patterns recognized by YOLO model.</p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 3. FLASHCARDS SECTION */}
      <div className="max-w-6xl mx-auto px-6 mb-32">
        <h2 className="text-3xl font-bold text-center mb-12">Under The Hood: <span className="text-blue-400">The Pipeline</span></h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          <div className="bg-slate-800/40 border border-slate-700 p-8 rounded-3xl hover:-translate-y-2 transition-transform duration-300">
            <div className="w-14 h-14 bg-blue-500/20 text-blue-400 flex items-center justify-center rounded-2xl mb-6 border border-blue-500/20">
              <Layers size={28} />
            </div>
            <h3 className="text-xl font-bold mb-3">1. YOLOv8 Detection</h3>
            <p className="text-slate-400 leading-relaxed">
              Custom-trained computer vision model scans the vehicle to localize specific damage points like broken glass, scratches, or detached parts.
            </p>
          </div>

          <div className="bg-slate-800/40 border border-slate-700 p-8 rounded-3xl hover:-translate-y-2 transition-transform duration-300">
            <div className="w-14 h-14 bg-emerald-500/20 text-emerald-400 flex items-center justify-center rounded-2xl mb-6 border border-emerald-500/20">
              <Network size={28} />
            </div>
            <h3 className="text-xl font-bold mb-3">2. PyTorch Feature Extraction</h3>
            <p className="text-slate-400 leading-relaxed">
              The damaged area is passed through a pre-trained ResNet18 neural network to extract deep mathematical features and complex textures.
            </p>
          </div>

          <div className="bg-slate-800/40 border border-slate-700 p-8 rounded-3xl hover:-translate-y-2 transition-transform duration-300">
            <div className="w-14 h-14 bg-purple-500/20 text-purple-400 flex items-center justify-center rounded-2xl mb-6 border border-purple-500/20">
              <Cpu size={28} />
            </div>
            <h3 className="text-xl font-bold mb-3">3. RAPIDS Classification</h3>
            <p className="text-slate-400 leading-relaxed">
              Features are scaled and fed into a GPU-accelerated Random Forest model (via cuML) to logically classify the overall severity.
            </p>
          </div>

        </div>
      </div>

      {/* 4. ARCHITECTURE DIAGRAM SECTION */}
      <div className="max-w-5xl mx-auto px-6 text-center">
        <h2 className="text-3xl font-bold mb-10">System Architecture</h2>
        <div className="bg-slate-800/40 border border-slate-700 p-4 rounded-3xl shadow-2xl">
          <div className="w-full h-auto min-h-[300px] bg-slate-900 rounded-2xl flex flex-col items-center justify-center border border-slate-700/50 p-4 overflow-hidden">
             
             {/* THIS IS THE FIX! We use a real img tag and point directly to /architecture.png */}
             <img 
                src="/architecture.png" 
                alt="System Architecture Flow" 
                className="w-full h-auto object-contain rounded-xl"
             />
             
          </div>
        </div>
      </div>

    </main>
  );
}