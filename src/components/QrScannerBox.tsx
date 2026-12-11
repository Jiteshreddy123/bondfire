import React, { useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import { Camera, CameraOff, CheckCircle2, Link2 } from 'lucide-react';

interface QrScannerBoxProps {
  onScanValue: (rawValue: string) => void;
}

export const QrScannerBox: React.FC<QrScannerBoxProps> = ({ onScanValue }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [cameraStatus, setCameraStatus] = useState<'starting' | 'active' | 'denied' | 'unsupported'>('starting');
  const [manualLink, setManualLink] = useState('');
  const [detected, setDetected] = useState(false);

  useEffect(() => {
    let stream: MediaStream | null = null;
    let rafId = 0;
    let active = true;

    async function startCamera() {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        if (active) setCameraStatus('unsupported');
        return;
      }

      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' }
        });
        if (!active) {
          stream.getTracks().forEach(t => t.stop());
          return;
        }
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.setAttribute('playsinline', 'true');
          await videoRef.current.play();
          setCameraStatus('active');
          tick();
        }
      } catch {
        if (active) setCameraStatus('denied');
      }
    }

    function tick() {
      if (!active) return;
      const video = videoRef.current;
      const canvas = canvasRef.current;

      if (video && canvas && video.readyState === video.HAVE_ENOUGH_DATA) {
        canvas.height = video.videoHeight;
        canvas.width = video.videoWidth;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const code = jsQR(imageData.data, imageData.width, imageData.height, {
            inversionAttempts: 'dontInvert'
          });
          if (code && code.data) {
            setDetected(true);
            active = false;
            if (stream) stream.getTracks().forEach(t => t.stop());
            onScanValue(code.data);
            return;
          }
        }
      }
      rafId = requestAnimationFrame(tick);
    }

    startCamera();

    return () => {
      active = false;
      cancelAnimationFrame(rafId);
      if (stream) stream.getTracks().forEach(t => t.stop());
    };
  }, [onScanValue]);

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualLink.trim()) return;
    onScanValue(manualLink.trim());
  };

  return (
    <div className="space-y-4">
      <div className="relative w-full aspect-square max-w-[260px] mx-auto rounded-3xl overflow-hidden bg-pastel-canvas border-2 border-pastel-border shadow-inner flex items-center justify-center">
        <video
          ref={videoRef}
          className={`w-full h-full object-cover ${cameraStatus === 'active' ? 'block' : 'hidden'}`}
          muted
        />
        <canvas ref={canvasRef} className="hidden" />

        {cameraStatus === 'active' && !detected && (
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
            <div className="w-44 h-44 rounded-2xl border-2 border-white/90 shadow-[0_0_0_9999px_rgba(47,42,38,0.28)] relative">
              <span className="absolute -top-0.5 -left-0.5 w-4 h-4 border-t-4 border-l-4 border-brand-500 rounded-tl-lg" />
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 border-t-4 border-r-4 border-brand-500 rounded-tr-lg" />
              <span className="absolute -bottom-0.5 -left-0.5 w-4 h-4 border-b-4 border-l-4 border-brand-500 rounded-bl-lg" />
              <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 border-b-4 border-r-4 border-brand-500 rounded-br-lg" />
            </div>
          </div>
        )}

        {detected && (
          <div className="absolute inset-0 bg-pastel-sage/95 flex flex-col items-center justify-center text-pastel-sageText p-4 text-center">
            <CheckCircle2 className="w-10 h-10 mb-2 animate-bounce" />
            <span className="text-sm font-bold">QR Found! Connecting...</span>
          </div>
        )}

        {cameraStatus === 'starting' && (
          <div className="flex flex-col items-center gap-2 text-pastel-textMuted p-4 text-center">
            <Camera className="w-8 h-8 text-brand-400 animate-pulse" />
            <span className="text-xs font-medium">Opening camera...</span>
          </div>
        )}

        {(cameraStatus === 'denied' || cameraStatus === 'unsupported') && (
          <div className="flex flex-col items-center gap-2 text-pastel-textMuted p-5 text-center">
            <CameraOff className="w-8 h-8 text-pastel-textLight" />
            <div className="text-xs font-semibold text-pastel-textMain">Camera unavailable here</div>
            <p className="text-[11px] leading-relaxed">
              You can point your phone's regular camera at a Bondfire QR, or paste a friend's invite link below.
            </p>
          </div>
        )}
      </div>

      <form onSubmit={handleManualSubmit} className="flex gap-2">
        <div className="relative flex-1">
          <Link2 className="w-4 h-4 text-pastel-textLight absolute left-3 top-3" />
          <input
            type="text"
            value={manualLink}
            onChange={e => setManualLink(e.target.value)}
            placeholder="Or paste invite link / code..."
            className="w-full bg-pastel-canvas/50 border border-pastel-border rounded-xl pl-9 pr-3 py-2.5 text-xs text-pastel-textMain placeholder:text-pastel-textLight focus:bg-white focus:outline-none focus:border-brand-400"
          />
        </div>
        <button
          type="submit"
          disabled={!manualLink.trim()}
          className="px-4 py-2 rounded-xl bg-brand-500 hover:bg-brand-600 disabled:opacity-40 text-white text-xs font-bold transition"
        >
          Go
        </button>
      </form>
    </div>
  );
};
