import React from 'react';
import { AnalysisResult } from '../types';
import { Sparkles, Scissors, Camera } from './Icons';

interface AnalysisPanelProps {
  analysis: AnalysisResult | null;
  isLoading: boolean;
}

export const AnalysisPanel: React.FC<AnalysisPanelProps> = ({ analysis, isLoading }) => {
  if (isLoading) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 space-y-4 animate-pulse">
        <div className="h-4 bg-zinc-800 rounded w-3/4"></div>
        <div className="h-4 bg-zinc-800 rounded w-1/2"></div>
        <div className="h-32 bg-zinc-800 rounded w-full mt-8"></div>
      </div>
    );
  }

  if (!analysis) return null;

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-emerald-400";
    if (score >= 60) return "text-amber-400";
    return "text-rose-400";
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Score Section */}
      <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6 backdrop-blur-sm">
        <div className="flex justify-between items-end mb-4">
          <h3 className="text-zinc-400 uppercase text-xs font-bold tracking-wider">Composition Score</h3>
          <span className={`text-4xl font-bold ${getScoreColor(analysis.compositionScore)}`}>
            {analysis.compositionScore}<span className="text-lg text-zinc-600">/100</span>
          </span>
        </div>
        <div className="w-full bg-zinc-800 rounded-full h-2">
          <div 
            className={`h-2 rounded-full transition-all duration-1000 ease-out ${
              analysis.compositionScore >= 80 ? 'bg-emerald-500' : 
              analysis.compositionScore >= 60 ? 'bg-amber-500' : 'bg-rose-500'
            }`}
            style={{ width: `${analysis.compositionScore}%` }}
          ></div>
        </div>
      </div>

      {/* Critique Section */}
      <div className="space-y-4">
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6">
          <div className="flex items-center gap-2 mb-3 text-indigo-400">
            <Sparkles size={18} />
            <h3 className="font-semibold text-sm uppercase tracking-wide">Critique</h3>
          </div>
          <p className="text-zinc-300 leading-relaxed">{analysis.critique}</p>
        </div>

        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6">
          <div className="flex items-center gap-2 mb-3 text-pink-400">
            <Scissors size={18} />
            <h3 className="font-semibold text-sm uppercase tracking-wide">Crop Advice</h3>
          </div>
          <p className="text-zinc-300 leading-relaxed">{analysis.cropRecommendation}</p>
        </div>

        <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6">
          <div className="flex items-center gap-2 mb-3 text-amber-400">
            <Camera size={18} />
            <h3 className="font-semibold text-sm uppercase tracking-wide">Lighting & Color</h3>
          </div>
          <p className="text-zinc-300 leading-relaxed">{analysis.editingRecommendation}</p>
        </div>
      </div>

      {/* Tags */}
      <div className="flex flex-wrap gap-2">
        {analysis.technicalTags.map((tag, idx) => (
          <span key={idx} className="px-3 py-1 bg-zinc-800 border border-zinc-700 text-zinc-300 text-xs rounded-full">
            {tag}
          </span>
        ))}
      </div>
    </div>
  );
};