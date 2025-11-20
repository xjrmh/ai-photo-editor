import React, { useState, useRef, useEffect } from 'react';
import { Upload, Wand2, Download, Sparkles, ArrowRight, X } from './components/Icons';
import { Button } from './components/Button';
import { AnalysisPanel } from './components/AnalysisPanel';
import { PhotoCanvas } from './components/PhotoCanvas';
import { analyzePhoto, generateEditedImage } from './services/geminiService';
import { AnalysisResult, AppState } from './types';

const SAMPLE_IMAGE_URL = "https://picsum.photos/800/600";

export default function App() {
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [editedImage, setEditedImage] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError("Please upload a valid image file (JPG, PNG, etc.)");
      return;
    }
    setError(null);
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      // Remove data URL prefix for API
      const base64 = result.split(',')[1];
      setOriginalImage(base64);
      setEditedImage(null);
      setAnalysis(null);
      setAppState(AppState.ANALYZING);
      performAnalysis(base64, file.type);
    };
    reader.readAsDataURL(file);
  };

  const performAnalysis = async (base64: string, mimeType: string) => {
    try {
      const result = await analyzePhoto(base64, mimeType);
      setAnalysis(result);
      setAppState(AppState.REVIEW);
    } catch (err) {
      console.error(err);
      setError("Failed to analyze image. Please try again.");
      setAppState(AppState.REVIEW); // Fallback to show image even if analysis fails
    }
  };

  const handleMagicEdit = async (prompt: string) => {
    if (!originalImage) return;
    setAppState(AppState.EDITING);
    try {
      const resultBase64 = await generateEditedImage(originalImage, 'image/jpeg', prompt);
      setEditedImage(resultBase64);
      setAppState(AppState.COMPLETE);
    } catch (err) {
      console.error(err);
      setError("Failed to generate edit. Please try again.");
      setAppState(AppState.REVIEW);
    }
  };

  const handleDownload = () => {
    if (!editedImage) return;
    const link = document.createElement('a');
    link.href = `data:image/jpeg;base64,${editedImage}`;
    link.download = 'edited-photo.jpg';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Drag and drop handlers
  const onDragOver = (e: React.DragEvent) => { e.preventDefault(); setIsDragging(true); };
  const onDragLeave = (e: React.DragEvent) => { e.preventDefault(); setIsDragging(false); };
  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
      {/* Header */}
      <header className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-1.5 rounded-lg">
              <Sparkles size={20} className="text-white" />
            </div>
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-zinc-400">
              PhotoCritique AI
            </h1>
          </div>
          {originalImage && (
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => {
                setOriginalImage(null);
                setEditedImage(null);
                setAnalysis(null);
                setAppState(AppState.IDLE);
              }}
            >
              <X size={16} className="mr-2" /> Reset
            </Button>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-8">
        
        {/* Error Banner */}
        {error && (
          <div className="mb-6 p-4 bg-rose-500/10 border border-rose-500/20 rounded-lg text-rose-200 flex items-center justify-between animate-fadeIn">
            <span>{error}</span>
            <button onClick={() => setError(null)} className="hover:text-white"><X size={18} /></button>
          </div>
        )}

        {appState === AppState.IDLE ? (
          // Upload View
          <div className="max-w-2xl mx-auto mt-12 text-center space-y-8 animate-fadeIn">
            <div className="space-y-4">
              <h2 className="text-4xl md:text-5xl font-bold tracking-tight text-white">
                Professional Photo Analysis <br/>
                <span className="text-indigo-400">Powered by Gemini</span>
              </h2>
              <p className="text-lg text-zinc-400 max-w-lg mx-auto">
                Upload your shot to get instant professional feedback on composition, lighting, and AI-powered editing recommendations.
              </p>
            </div>

            <div 
              className={`relative group border-2 border-dashed rounded-2xl p-12 transition-all duration-300 ${
                isDragging 
                  ? 'border-indigo-500 bg-indigo-500/10 scale-[1.02]' 
                  : 'border-zinc-800 bg-zinc-900/30 hover:border-zinc-700 hover:bg-zinc-900/50'
              }`}
              onDragOver={onDragOver}
              onDragLeave={onDragLeave}
              onDrop={onDrop}
            >
              <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept="image/*"
                onChange={handleFileSelect}
              />
              
              <div className="flex flex-col items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-zinc-800 flex items-center justify-center group-hover:bg-zinc-700 transition-colors">
                  <Upload size={32} className="text-zinc-400 group-hover:text-indigo-400" />
                </div>
                <div className="space-y-1">
                  <p className="text-lg font-medium text-white">Drop your photo here</p>
                  <p className="text-sm text-zinc-500">or click to browse (JPG, PNG)</p>
                </div>
                <Button onClick={() => fileInputRef.current?.click()} variant="secondary" className="mt-4">
                  Select Photo
                </Button>
              </div>
            </div>
            
            <div className="pt-8 flex justify-center gap-8 text-zinc-500 text-sm">
              <div className="flex items-center gap-2">
                <Sparkles size={16} /> Smart Composition
              </div>
              <div className="flex items-center gap-2">
                <Wand2 size={16} /> AI Enhancements
              </div>
            </div>
          </div>
        ) : (
          // Workspace View
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-full">
            
            {/* Left Column: Image Viewer */}
            <div className="lg:col-span-8 flex flex-col gap-6">
              <div className="relative w-full rounded-2xl overflow-hidden bg-zinc-900 border border-zinc-800 min-h-[400px] flex items-center justify-center p-4">
                {appState === AppState.COMPLETE && editedImage ? (
                  <PhotoCanvas 
                    imageBase64={editedImage} 
                    label="Edited by Gemini" 
                  />
                ) : (
                  <PhotoCanvas 
                    imageBase64={originalImage} 
                    label="Original" 
                    className={appState === AppState.EDITING ? "opacity-50" : ""}
                  />
                )}

                {appState === AppState.EDITING && (
                  <div className="absolute inset-0 flex items-center justify-center z-20">
                     <div className="bg-zinc-950/80 backdrop-blur-md px-6 py-4 rounded-xl border border-zinc-800 flex flex-col items-center gap-3">
                       <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-500"></div>
                       <p className="text-indigo-300 font-medium">Applying AI magic...</p>
                     </div>
                  </div>
                )}
              </div>

              {/* Actions Toolbar */}
              <div className="flex flex-wrap items-center gap-4 p-4 bg-zinc-900/50 border border-zinc-800 rounded-xl backdrop-blur-sm">
                 {appState === AppState.COMPLETE ? (
                    <>
                      <Button onClick={() => handleDownload()} icon={<Download size={18} />}>
                        Download Result
                      </Button>
                      <Button variant="outline" onClick={() => setAppState(AppState.REVIEW)}>
                        Back to Original
                      </Button>
                    </>
                 ) : (
                   <>
                      <Button 
                        disabled={appState === AppState.ANALYZING || appState === AppState.EDITING}
                        onClick={() => handleMagicEdit(analysis?.cropRecommendation || "Crop optimally and balance colors.")}
                        icon={<Wand2 size={18} />}
                      >
                        Auto Crop & Enhance
                      </Button>
                      <Button 
                        variant="secondary"
                        disabled={appState === AppState.ANALYZING || appState === AppState.EDITING}
                        onClick={() => handleMagicEdit("Make it look cinematic with high contrast and moody lighting.")}
                      >
                        Cinematic Style
                      </Button>
                      <Button 
                         variant="secondary"
                         disabled={appState === AppState.ANALYZING || appState === AppState.EDITING}
                         onClick={() => handleMagicEdit("Apply a bright, airy, professional studio look.")}
                      >
                        Studio Look
                      </Button>
                   </>
                 )}
              </div>
            </div>

            {/* Right Column: Analysis & Controls */}
            <div className="lg:col-span-4 flex flex-col gap-6">
              <div className="bg-zinc-950 rounded-2xl p-1">
                {appState === AppState.ANALYZING ? (
                   <div className="flex flex-col items-center justify-center h-64 gap-4 text-center p-8 border border-zinc-800 rounded-xl bg-zinc-900/30">
                      <Sparkles className="text-indigo-500 animate-pulse" size={32} />
                      <div>
                        <h3 className="text-lg font-medium text-white">Analyzing Photo</h3>
                        <p className="text-zinc-400 text-sm mt-1">Examining composition, lighting, and subject...</p>
                      </div>
                   </div>
                ) : (
                  <AnalysisPanel 
                    analysis={analysis} 
                    isLoading={appState === AppState.ANALYZING} 
                  />
                )}
              </div>
            </div>

          </div>
        )}
      </main>
    </div>
  );
}