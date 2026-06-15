'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import { Loader2, Download, Share2, MessageCircle, Facebook } from 'lucide-react';

const SUBJECTS = [
  { id: 'buddha', label: 'Seated Buddha Statue', image: 'https://picsum.photos/seed/buddha/200/200?blur=2' },
  { id: 'pahan', label: 'Traditional Pahan', image: 'https://picsum.photos/seed/pahan/200/200?blur=2' },
  { id: 'bo-leaf', label: 'Sacred Bo Tree Leaf', image: 'https://picsum.photos/seed/bo/200/200?blur=2' },
  { id: 'mihintale', label: 'Mihintale Mountain', image: 'https://picsum.photos/seed/mihintale/200/200?blur=2' }
];

const MESSAGES = {
  Sinhala: [
    "පින්බර පොසොන් මඟල්යක් වේවා!",
    "නිවන් සුව ලැබේවා!",
    "ශ්‍රද්ධාභක්තිමත් පොසොන් පෝය දිනයක් වේවා!"
  ],
  English: [
    "Wishing you a peaceful Poson Poya Day!",
    "May the blessings of Poson bring peace to your heart."
  ]
};

export default function PosonCardGenerator() {
  const [subject, setSubject] = useState(SUBJECTS[0].label);
  const [language, setLanguage] = useState<'Sinhala' | 'English'>('Sinhala');
  const [message, setMessage] = useState(MESSAGES.Sinhala[0]);
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [generatedImageUrl, setGeneratedImageUrl] = useState<string | null>(null);
  const [watermarkedCanvasDataUrl, setWatermarkedCanvasDataUrl] = useState<string | null>(null);
  
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    // Reset message when language changes
    setMessage(MESSAGES[language][0]);
  }, [language]);

  const generateImage = async () => {
    setIsGenerating(true);
    setGeneratedImageUrl(null);
    setWatermarkedCanvasDataUrl(null);
    
    try {
      const response = await fetch('/api/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject, language, message })
      });
      
      const data = await response.json();
      
      if (!response.ok) throw new Error(data.error || 'Failed to generate image');
      
      setGeneratedImageUrl(data.imageUrl);
      await processCanvas(data.imageUrl);
    } catch (error) {
      console.error(error);
      alert(error instanceof Error ? error.message : "Error generating image");
    } finally {
      setIsGenerating(false);
    }
  };

  const processCanvas = async (rawImageUrl: string) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Standard aspect ratio 3:4 for vertical card
    const targetWidth = 1200;
    const targetHeight = 1600;
    
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.src = rawImageUrl;
    
    await new Promise((resolve, reject) => {
      img.onload = () => {
        // Draw the main image
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);
        
        // Add minimal, premium watermark at bottom center
        ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
        ctx.fillRect(0, targetHeight - 80, targetWidth, 80);
        
        ctx.fillStyle = "#ffffff";
        ctx.font = "500 24px 'Inter', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.letterSpacing = "2px";
        
        const watermarkText = "POWERED BY EBIX SOFTWARE SOLUTION — www.ebixsoftwaresolution.site";
        ctx.fillText(watermarkText, targetWidth / 2, targetHeight - 40);
        
        setWatermarkedCanvasDataUrl(canvas.toDataURL('image/png'));
        resolve(true);
      };
      img.onerror = reject;
    });
  };

  const handleDownload = () => {
    if (!watermarkedCanvasDataUrl) return;
    const link = document.createElement('a');
    link.href = watermarkedCanvasDataUrl;
    link.download = `poson-greeting-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const shareCard = async (platform: 'whatsapp' | 'facebook') => {
    if (!watermarkedCanvasDataUrl) return;
    
    try {
      setIsUploading(true);
      
      const response = await fetch('/api/upload-share', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64: watermarkedCanvasDataUrl })
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        if (response.status === 501) {
           // Fallback to web share if upload is not configured
           await fallbackWebShare();
           return;
        }
        throw new Error(data.error);
      }
      
      const shareUrl = `${window.location.origin}/share/${data.cardId}`;
      const text = encodeURIComponent("I created a custom Poson Blessing for you! ✨\n");
      
      if (platform === 'whatsapp') {
        window.open(`https://api.whatsapp.com/send?text=${text}%20${encodeURIComponent(shareUrl)}`, '_blank');
      } else if (platform === 'facebook') {
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`, '_blank');
      }
      
    } catch (error) {
      console.error(error);
      // Fallback
      await fallbackWebShare();
    } finally {
      setIsUploading(false);
    }
  };
  
  const fallbackWebShare = async () => {
      try {
        if (!watermarkedCanvasDataUrl) return;
        const res = await fetch(watermarkedCanvasDataUrl);
        const blob = await res.blob();
        const file = new File([blob], 'poson-greeting.png', { type: 'image/png' });
        if (navigator.share && navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: 'Poson Blessing',
            text: 'I created a custom Poson Blessing for you!',
            files: [file]
          });
        } else {
          alert('Configuring Supabase Storage is required for link sharing, and your device does not support native file sharing.');
        }
      } catch (err) {
        console.error("Web share failed", err);
      }
  };

  return (
    <div className="w-full max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12">
      {/* Configuration Panel */}
      <div className="flex flex-col space-y-8 p-6 bg-white/90 backdrop-blur-md shadow-xl rounded-3xl border border-gray-100">
        
        <div>
          <h2 className="text-xl font-medium text-gray-900 mb-4">Step 1: Choose Subject</h2>
          <div className="grid grid-cols-2 gap-4">
            {SUBJECTS.map((sub) => (
              <button
                key={sub.id}
                onClick={() => setSubject(sub.label)}
                className={`relative group overflow-hidden rounded-xl border-2 transition-all p-2 flex flex-col items-center gap-2 ${
                  subject === sub.label ? 'border-orange-500 bg-orange-50' : 'border-transparent bg-gray-50 hover:bg-gray-100'
                }`}
              >
                <div className="w-full aspect-[4/3] rounded-lg overflow-hidden bg-gray-200">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={sub.image} alt={sub.label} className="w-full h-full object-cover opacity-60 group-hover:opacity-100 transition" />
                </div>
                <span className={`text-sm font-medium ${subject === sub.label ? 'text-orange-700' : 'text-gray-600'}`}>{sub.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-xl font-medium text-gray-900 mb-4">Step 2: Message & Language</h2>
          <div className="flex bg-gray-100 rounded-lg p-1 mb-4 select-none">
            {(['Sinhala', 'English'] as const).map(lang => (
              <button
                key={lang}
                onClick={() => setLanguage(lang)}
                className={`flex-1 py-2 text-sm font-medium rounded-md transition ${language === lang ? 'bg-white shadow text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
              >
                {lang}
              </button>
            ))}
          </div>
          
          <select 
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full p-4 rounded-xl border border-gray-200 bg-gray-50 text-gray-900 focus:outline-none focus:ring-2 focus:ring-orange-500 transition"
          >
            {MESSAGES[language].map((msg, i) => (
              <option key={i} value={msg}>{msg}</option>
            ))}
          </select>
        </div>

        <button
          onClick={generateImage}
          disabled={isGenerating}
          className="w-full py-4 px-6 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white rounded-xl font-medium text-lg shadow-lg hover:shadow-xl transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-3"
        >
          {isGenerating ? (
            <>
              <Loader2 className="w-6 h-6 animate-spin" />
              Creating your unique Poson greeting card...
            </>
          ) : (
            'Generate My Blessed Greeting'
          )}
        </button>
      </div>

      {/* Preview Panel */}
      <div className="flex flex-col items-center justify-center bg-gray-100/50 rounded-3xl border border-gray-200 p-6 min-h-[600px] relative">
        <canvas 
          ref={canvasRef} 
          className="hidden" // Used for processing
        />
        
        {watermarkedCanvasDataUrl ? (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-sm flex flex-col items-center"
          >
             <div className="relative aspect-[3/4] w-full rounded-2xl overflow-hidden shadow-2xl mb-8 border-4 border-white">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img 
                  src={watermarkedCanvasDataUrl} 
                  alt="Generated Poson Greeting"
                  className="w-full h-full object-cover" 
                />
             </div>
             
             <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
               <button 
                 onClick={handleDownload}
                 className="flex items-center justify-center gap-2 py-3 bg-gray-900 text-white rounded-xl font-medium hover:bg-gray-800 transition shadow-md"
               >
                 <Download className="w-5 h-5" />
                 Download PNG
               </button>
               <button 
                 onClick={() => shareCard('whatsapp')}
                 disabled={isUploading}
                 className="flex items-center justify-center gap-2 py-3 bg-green-600 text-white rounded-xl font-medium hover:bg-green-700 transition shadow-md disabled:opacity-70"
               >
                 {isUploading ? <Loader2 className="w-5 h-5 animate-spin" /> : <MessageCircle className="w-5 h-5" />}
                 WhatsApp
               </button>
             </div>
             <button 
                onClick={() => shareCard('facebook')}
                disabled={isUploading}
                className="w-full flex items-center justify-center gap-2 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition shadow-md disabled:opacity-70"
              >
                {isUploading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Facebook className="w-5 h-5" />}
                Share on Facebook
              </button>
          </motion.div>
        ) : (
          <div className="flex flex-col items-center justify-center text-gray-400 text-center p-8">
            {isGenerating ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center"
              >
                <div className="w-16 h-16 border-4 border-orange-200 border-t-orange-500 rounded-full animate-spin mb-4" />
                <p className="font-medium text-gray-600">Synthesizing visual elements...</p>
              </motion.div>
            ) : (
              <>
                <div className="w-24 h-24 mb-6 rounded-2xl bg-gray-200 flex items-center justify-center">
                   <div className="w-12 h-12 bg-white rounded-full opacity-60"></div>
                </div>
                <p className="text-lg">Your generated greeting card will appear here.</p>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
