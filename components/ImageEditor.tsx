
import React, { useState } from 'react';
import { editProductImage } from '../services/geminiService';

interface ImageEditorProps {
  currentImageUrl: string;
  onSave: (newUrl: string) => void;
  onClose: () => void;
}

const ImageEditor: React.FC<ImageEditorProps> = ({ currentImageUrl, onSave, onClose }) => {
  const [prompt, setPrompt] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(currentImageUrl);
  const [error, setError] = useState<string | null>(null);

  const handleEdit = async () => {
    if (!prompt.trim()) return;
    
    setIsProcessing(true);
    setError(null);
    try {
      const editedUrl = await editProductImage(previewUrl, prompt);
      setPreviewUrl(editedUrl);
      setPrompt('');
    } catch (err: any) {
      setError(err.message || 'Failed to edit image');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-4xl rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row h-[80vh]">
        {/* Preview Area */}
        <div className="flex-1 bg-slate-100 p-8 flex items-center justify-center relative overflow-hidden">
          <img 
            src={previewUrl} 
            alt="Product Preview" 
            className="max-w-full max-h-full object-contain rounded-lg shadow-lg"
          />
          {isProcessing && (
            <div className="absolute inset-0 bg-white/60 flex flex-col items-center justify-center backdrop-blur-sm">
              <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
              <p className="mt-4 font-semibold text-slate-800 animate-pulse">Gemini is re-imagining your photo...</p>
            </div>
          )}
        </div>

        {/* Controls Area */}
        <div className="w-full md:w-80 bg-white p-8 border-l border-slate-100 flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold">AI Image Editor</h3>
            <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="flex-1 space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Instructions</label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g., 'Add a vintage filter', 'Remove background', 'Add natural lighting'..."
                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-transparent min-h-[120px] transition-all"
                disabled={isProcessing}
              />
              <p className="text-xs text-slate-400 mt-2">Powered by Gemini 2.5 Flash Image</p>
            </div>

            {error && (
              <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg flex items-start gap-2">
                <svg className="w-4 h-4 mt-0.5 shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
                {error}
              </div>
            )}

            <div className="space-y-2">
               <button
                onClick={handleEdit}
                disabled={isProcessing || !prompt.trim()}
                className="w-full py-4 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 disabled:opacity-50 transition-all flex items-center justify-center gap-2"
              >
                {isProcessing ? 'Generating...' : 'Apply AI Edit'}
              </button>
              
              <div className="grid grid-cols-2 gap-2 mt-4">
                {['Black & White', 'Studio Light', 'Bokeh', 'Vivid'].map(tag => (
                  <button 
                    key={tag}
                    onClick={() => setPrompt(`Apply ${tag} effect`)}
                    className="text-xs py-2 px-3 bg-slate-50 border border-slate-100 rounded-lg hover:border-indigo-300 transition-colors text-slate-600"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-100 flex gap-4">
            <button 
              onClick={onClose} 
              className="flex-1 py-3 px-4 border border-slate-200 rounded-xl font-medium hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button 
              onClick={() => onSave(previewUrl)}
              disabled={isProcessing || previewUrl === currentImageUrl}
              className="flex-1 py-3 px-4 bg-slate-900 text-white rounded-xl font-medium hover:bg-black disabled:opacity-50 transition-colors"
            >
              Save Image
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ImageEditor;
