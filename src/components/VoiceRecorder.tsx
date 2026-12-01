"use client";

import React, { useState, useRef, useEffect } from "react";
import { Mic, Square, Loader2, AlertCircle } from "lucide-react";
import { WavRecorder } from "@/lib/audioRecorder";

interface VoiceRecorderProps {
  onTranscriptionComplete: (text: string, detectedLang: string) => void;
  preferredLanguage?: string;
}

export default function VoiceRecorder({
  onTranscriptionComplete,
  preferredLanguage,
}: VoiceRecorderProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [duration, setDuration] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const recorderRef = useRef<WavRecorder | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (recorderRef.current) recorderRef.current.cancel();
    };
  }, []);

  const startRecording = async () => {
    setErrorMsg(null);

    try {
      const rec = new WavRecorder();
      recorderRef.current = rec;
      await rec.start();

      setIsRecording(true);
      setDuration(0);

      timerRef.current = setInterval(() => {
        setDuration((prev) => prev + 1);
      }, 1000);
    } catch (err: any) {
      console.error("Microphone access error:", err);
      setErrorMsg("Microphone access denied or unsupported. Please check browser permissions or type your complaint.");
    }
  };

  const stopRecording = async () => {
    if (recorderRef.current && isRecording) {
      setIsRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);

      try {
        const audioBlob = await recorderRef.current.stop();
        await processAudio(audioBlob);
      } catch (err: any) {
        console.error("Error stopping recorder:", err);
        setErrorMsg("Failed to capture audio. Please try again or type your complaint.");
      }
    }
  };

  const cancelRecording = () => {
    if (recorderRef.current && isRecording) {
      recorderRef.current.cancel();
      setIsRecording(false);
      if (timerRef.current) clearInterval(timerRef.current);
    }
  };

  const processAudio = async (blob: Blob) => {
    setIsProcessing(true);
    setErrorMsg(null);

    try {
      const formData = new FormData();
      formData.append("file", blob, "voice_grievance.wav");
      if (preferredLanguage) {
        formData.append("language_code", preferredLanguage);
      }

      const res = await fetch("/api/transcribe", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to transcribe audio");
      }

      const data = await res.json();
      if (!data.transcript || !data.transcript.trim()) {
        setErrorMsg("No clear speech detected. Please speak closer to the mic or try again.");
      } else {
        onTranscriptionComplete(data.transcript, data.language_code);
      }
    } catch (err: any) {
      console.error("Transcription error:", err);
      setErrorMsg(err.message || "Failed to process voice. Please type your grievance.");
    } finally {
      setIsProcessing(false);
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-3">
        {!isRecording && !isProcessing && (
          <button
            type="button"
            onClick={startRecording}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition"
          >
            <Mic className="w-4 h-4" />
            Speak Grievance (Voice)
          </button>
        )}

        {isRecording && (
          <div className="flex items-center gap-3 bg-red-50 border border-red-200 px-4 py-2 rounded-xl">
            <span className="flex h-3 w-3 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
            </span>
            <span className="text-xs font-semibold text-red-700 tracking-wider">
              RECORDING {formatTime(duration)}
            </span>

            {/* Audio wave animation */}
            <div className="flex items-center gap-1 h-4">
              <span className="w-1 bg-red-500 rounded-full animate-bounce h-3"></span>
              <span className="w-1 bg-red-500 rounded-full animate-bounce h-4 delay-100"></span>
              <span className="w-1 bg-red-500 rounded-full animate-bounce h-2 delay-200"></span>
              <span className="w-1 bg-red-500 rounded-full animate-bounce h-4 delay-150"></span>
            </div>

            <button
              type="button"
              onClick={stopRecording}
              className="ml-2 inline-flex items-center gap-1.5 px-3 py-1 bg-red-600 hover:bg-red-700 text-white rounded-lg text-xs font-medium"
            >
              <Square className="w-3 h-3 fill-white" /> Stop & Transcribe
            </button>
            <button
              type="button"
              onClick={cancelRecording}
              className="text-xs text-gray-500 hover:text-gray-700 underline"
            >
              Cancel
            </button>
          </div>
        )}

        {isProcessing && (
          <div className="flex items-center gap-2 px-4 py-2 bg-sky-50 border border-sky-200 rounded-xl text-sky-800 text-sm">
            <Loader2 className="w-4 h-4 animate-spin text-sky-600" />
            Transcribing with Sarvam Saaras AI...
          </div>
        )}
      </div>

      {errorMsg && (
        <div className="flex items-center gap-2 text-xs text-amber-800 bg-amber-50 border border-amber-200 px-3 py-2 rounded-lg">
          <AlertCircle className="w-3.5 h-3.5 flex-shrink-0 text-amber-600" />
          <span>{errorMsg}</span>
        </div>
      )}
    </div>
  );
}
