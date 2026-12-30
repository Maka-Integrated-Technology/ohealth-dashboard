import { useEffect, useRef, useState } from "react";
import {
  Maximize2,
  Mic,
  MicOff,
  PhoneOff,
  Video,
  VideoOff,
} from "lucide-react";
import { cn } from "~/lib/utils/helpers";

interface VideoAreaProps {
  patientName: string;
  onEnd: () => void;
}

const CONTROL_CLASS =
  "flex size-11 items-center justify-center rounded-full text-white";

/** Local camera preview; the patient's stream needs a calling service. */
export function VideoArea({ patientName, onEnd }: VideoAreaProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [cameraOn, setCameraOn] = useState(false);
  const [micOn, setMicOn] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!cameraOn && !micOn) return;
    let active = true;
    let stream: MediaStream | undefined;
    const video = videoRef.current;

    async function start() {
      try {
        const media = await navigator.mediaDevices.getUserMedia({
          video: cameraOn,
          audio: micOn,
        });
        if (!active) {
          media.getTracks().forEach((track) => track.stop());
          return;
        }
        stream = media;
        setError("");
        if (video) video.srcObject = media;
      } catch {
        if (!active) return;
        setError("Allow camera and microphone access in your browser.");
        setCameraOn(false);
        setMicOn(false);
      }
    }
    void start();

    return () => {
      active = false;
      stream?.getTracks().forEach((track) => track.stop());
      if (video) video.srcObject = null;
    };
  }, [cameraOn, micOn]);

  function toggleFullscreen() {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void containerRef.current?.requestFullscreen?.();
  }

  return (
    <div
      ref={containerRef}
      className="bg-muted relative min-h-80 flex-1 overflow-hidden"
    >
      <video
        ref={videoRef}
        autoPlay
        muted
        playsInline
        aria-label="Your camera"
        className={cn(
          "absolute inset-0 size-full object-cover",
          !cameraOn && "hidden"
        )}
      />
      {!cameraOn && (
        <p className="text-muted-foreground absolute inset-0 flex items-center justify-center p-6 text-center text-sm">
          {error || `Waiting for ${patientName || "the patient"} to join`}
        </p>
      )}
      <div className="absolute inset-x-0 bottom-0 flex items-center justify-center gap-3 bg-black/10 p-4 backdrop-blur-sm">
        <button
          type="button"
          aria-label="Microphone"
          aria-pressed={micOn}
          onClick={() => setMicOn((on) => !on)}
          className={cn(CONTROL_CLASS, micOn ? "bg-primary" : "bg-slate-700")}
        >
          {micOn ? <Mic className="size-5" /> : <MicOff className="size-5" />}
        </button>
        <button
          type="button"
          aria-label="Camera"
          aria-pressed={cameraOn}
          onClick={() => setCameraOn((on) => !on)}
          className={cn(
            CONTROL_CLASS,
            cameraOn ? "bg-primary" : "bg-slate-700"
          )}
        >
          {cameraOn ? (
            <Video className="size-5" />
          ) : (
            <VideoOff className="size-5" />
          )}
        </button>
        <button
          type="button"
          onClick={onEnd}
          className="bg-destructive hover:bg-destructive/90 flex h-11 items-center gap-2 rounded-full px-4 text-white"
        >
          <PhoneOff className="size-5" />
          <span className="text-sm font-medium">End</span>
        </button>
        <button
          type="button"
          aria-label="Full screen"
          onClick={toggleFullscreen}
          className={cn(CONTROL_CLASS, "bg-slate-700")}
        >
          <Maximize2 className="size-5" />
        </button>
      </div>
    </div>
  );
}
