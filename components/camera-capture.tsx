"use client";

import { useRef, useState, useEffect, useCallback } from "react";
import { Camera, RotateCcw, CheckCircle, VideoOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface CameraCaptureProps {
  onCapture: (dataUrl: string) => void;
  capturedPhoto: string | null;
  autoStart?: boolean;
}

export function CameraCapture({ onCapture, capturedPhoto, autoStart = false }: CameraCaptureProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const videoNodeRef = useRef<HTMLVideoElement | null>(null);

  const [cameraState, setCameraState] = useState<"idle" | "loading" | "active" | "error">("idle");
  const [cameraError, setCameraError] = useState<string | null>(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoNodeRef.current) {
      videoNodeRef.current.srcObject = null;
    }
    setCameraState("idle");
  }, []);

  // Attach stream to video node as soon as both are ready
  const attachStream = useCallback((stream: MediaStream, videoEl: HTMLVideoElement) => {
    videoEl.srcObject = stream;
    videoEl.onloadedmetadata = () => {
      videoEl.play()
        .then(() => setCameraState("active"))
        .catch(() => {
          setCameraError("Could not start video playback. Please try again.");
          setCameraState("error");
          stopCamera();
        });
    };
  }, [stopCamera]);

  // ref callback — called by React when the <video> node mounts or unmounts
  const videoRefCallback = useCallback((node: HTMLVideoElement | null) => {
    videoNodeRef.current = node;
    // If the stream is already ready (e.g. fast devices), attach immediately
    if (node && streamRef.current) {
      attachStream(streamRef.current, node);
    }
  }, [attachStream]);

  const startCamera = useCallback(async () => {
    setCameraError(null);
    setCameraState("loading");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: "user",
        },
        audio: false,
      });
      streamRef.current = stream;

      // If the video node is already rendered (cameraState was "idle" -> re-open case),
      // attach straight away. Otherwise videoRefCallback will handle it when the node mounts.
      if (videoNodeRef.current) {
        attachStream(stream, videoNodeRef.current);
      } else {
        // Trigger render of the <video> element
        setCameraState("loading");
      }
    } catch (err) {
      const e = err as DOMException;
      const msg =
        e.name === "NotAllowedError" || e.name === "PermissionDeniedError"
          ? "Camera access was denied. Please click the camera icon in your browser address bar and allow access, then try again."
          : e.name === "NotFoundError" || e.name === "DevicesNotFoundError"
          ? "No camera found on this device."
          : e.name === "NotReadableError" || e.name === "TrackStartError"
          ? "Camera is already in use by another application. Please close it and try again."
          : `Camera error: ${e.message || "Unknown error."}`;
      setCameraError(msg);
      setCameraState("error");
    }
  }, [attachStream]);

  // Auto-start camera when the component mounts if requested
  useEffect(() => {
    if (autoStart && !capturedPhoto) {
      startCamera();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const takePhoto = useCallback(() => {
    const video = videoNodeRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    const w = video.videoWidth || 640;
    const h = video.videoHeight || 480;
    canvas.width = w;
    canvas.height = h;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Mirror horizontally to match the preview (scale-x-[-1])
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, w, h);

    const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
    onCapture(dataUrl);
    stopCamera();
  }, [onCapture, stopCamera]);

  const retake = useCallback(() => {
    onCapture("");
    startCamera();
  }, [onCapture, startCamera]);

  const isLoading = cameraState === "loading";
  const isActive = cameraState === "active";

  return (
    <div className="flex flex-col gap-3">
      {/* Viewfinder */}
      <div
        className={cn(
          "relative rounded-xl overflow-hidden bg-neutral-900 border border-border",
          "flex items-center justify-center",
          "w-full aspect-video min-h-[240px]"
        )}
      >
        {capturedPhoto ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={capturedPhoto}
              alt="Captured visitor photo"
              className="w-full h-full object-cover"
            />
            <div className="absolute top-3 right-3 flex items-center gap-1.5 bg-emerald-600 text-white text-xs font-medium px-2.5 py-1 rounded-full shadow">
              <CheckCircle className="w-3 h-3" />
              Photo captured
            </div>
          </>
        ) : (
          <>
            {/* Video element — always rendered when loading or active so the ref callback fires */}
            {(isLoading || isActive) && (
              <video
                ref={videoRefCallback}
                autoPlay
                muted
                playsInline
                className="w-full h-full object-cover scale-x-[-1]"
              />
            )}

            {/* Loading overlay */}
            {isLoading && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-neutral-900/80 gap-3">
                <Loader2 className="w-8 h-8 text-white animate-spin" />
                <p className="text-sm text-white/80">Starting camera...</p>
              </div>
            )}

            {/* Face guide when active */}
            {isActive && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div
                  className="border-2 border-white/50 rounded-full"
                  style={{ width: "38%", aspectRatio: "3/4" }}
                />
              </div>
            )}

            {/* Idle / error state */}
            {!isLoading && !isActive && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 p-6">
                {cameraState === "error" ? (
                  <>
                    <VideoOff className="w-10 h-10 text-white/50" />
                    <p className="text-sm text-white/70 text-center leading-relaxed max-w-xs">
                      {cameraError}
                    </p>
                  </>
                ) : (
                  <>
                    <Camera className="w-10 h-10 text-white/40" />
                    <p className="text-sm text-white/60 text-center">
                      Click &quot;Activate Camera&quot; to begin
                    </p>
                  </>
                )}
              </div>
            )}
          </>
        )}
      </div>

      <canvas ref={canvasRef} className="hidden" />

      {/* Controls */}
      <div className="flex gap-2">
        {capturedPhoto ? (
          <Button variant="outline" size="sm" className="flex-1 gap-2" onClick={retake}>
            <RotateCcw className="w-3.5 h-3.5" />
            Retake Photo
          </Button>
        ) : isActive ? (
          <>
            <Button size="sm" className="flex-1 gap-2" onClick={takePhoto}>
              <Camera className="w-3.5 h-3.5" />
              Capture Photo
            </Button>
            <Button variant="outline" size="sm" onClick={stopCamera}>
              Cancel
            </Button>
          </>
        ) : (
          <Button
            size="sm"
            className="flex-1 gap-2"
            onClick={startCamera}
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Starting...
              </>
            ) : (
              <>
                <Camera className="w-3.5 h-3.5" />
                {cameraState === "error" ? "Retry Camera" : "Activate Camera"}
              </>
            )}
          </Button>
        )}
      </div>
    </div>
  );
}
