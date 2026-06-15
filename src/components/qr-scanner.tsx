"use client";

import { useEffect, useRef, useState } from "react";

type BarcodeDetectorConstructor = new (options?: { formats?: string[] }) => {
  detect: (source: ImageBitmapSource) => Promise<Array<{ rawValue?: string }>>;
};

declare global {
  interface Window {
    BarcodeDetector?: BarcodeDetectorConstructor;
  }
}

export function QrScanner({
  inputId
}: {
  inputId: string;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const frameRef = useRef<number | null>(null);
  const detectorRef = useRef<InstanceType<BarcodeDetectorConstructor> | null>(null);
  const [status, setStatus] = useState("Use camera scan if your browser supports QR detection.");
  const [isScanning, setIsScanning] = useState(false);

  useEffect(() => {
    return () => {
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
      }
      streamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  async function scanLoop() {
    const video = videoRef.current;
    const detector = detectorRef.current;
    if (!video || !detector) return;

    try {
      const results = await detector.detect(video);
      const code = results.find((item) => item.rawValue)?.rawValue;
      if (code) {
        const input = document.getElementById(inputId) as HTMLInputElement | null;
        if (input) {
          input.value = code.split("/").pop() || code;
          input.dispatchEvent(new Event("input", { bubbles: true }));
        }
        setStatus("QR code captured. You can submit the form now.");
        stopScanning();
        return;
      }
    } catch {
      setStatus("Camera scan failed. Use the wallet code field instead.");
      stopScanning();
      return;
    }

    frameRef.current = requestAnimationFrame(scanLoop);
  }

  async function startScanning() {
    if (!window.BarcodeDetector) {
      setStatus("This browser does not support in-browser QR scanning yet.");
      return;
    }

    try {
      detectorRef.current = new window.BarcodeDetector({ formats: ["qr_code"] });
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" }
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }

      setIsScanning(true);
      setStatus("Point the camera at the customer QR code.");
      frameRef.current = requestAnimationFrame(scanLoop);
    } catch {
      setStatus("Camera access was blocked. Use the wallet code field instead.");
      stopScanning();
    }
  }

  function stopScanning() {
    if (frameRef.current) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    setIsScanning(false);
  }

  return (
    <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-slate-900">Scan customer QR</p>
        {isScanning ? (
          <button
            type="button"
            onClick={stopScanning}
            className="rounded-2xl border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700"
          >
            Stop scan
          </button>
        ) : (
          <button
            type="button"
            onClick={startScanning}
            className="rounded-2xl bg-slate-900 px-3 py-2 text-sm font-semibold text-white"
          >
            Start camera scan
          </button>
        )}
      </div>
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-black">
        <video ref={videoRef} className="aspect-video w-full object-cover" muted playsInline />
      </div>
      <p className="text-sm text-slate-600">{status}</p>
    </div>
  );
}
