import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Mic, MicOff, Volume2, VolumeX, AlertCircle, Radio } from 'lucide-react';

export const VoiceInterview = ({ onSpeechInput, currentQuestionText, isAiResponding }) => {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(true);
  const [ttsSupported, setTtsSupported] = useState(true);
  const [voiceError, setVoiceError] = useState(null);

  const recognitionRef = useRef(null);
  const onSpeechInputRef = useRef(onSpeechInput);
  const isListeningRef = useRef(false);

  // Keep callback ref updated without triggering re-initialization
  useEffect(() => {
    onSpeechInputRef.current = onSpeechInput;
  }, [onSpeechInput]);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechSupported(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onstart = () => {
        setIsListening(true);
        isListeningRef.current = true;
        setVoiceError(null);
      };

      recognition.onresult = (event) => {
        let fullTranscript = '';
        for (let i = 0; i < event.results.length; i++) {
          fullTranscript += event.results[i][0].transcript + ' ';
        }
        const cleaned = fullTranscript.trim();
        if (cleaned && onSpeechInputRef.current) {
          onSpeechInputRef.current(cleaned);
        }
      };

      recognition.onerror = (event) => {
        console.warn('Speech recognition error event:', event.error);
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setIsListening(false);
          isListeningRef.current = false;
          setVoiceError('Microphone access blocked. Click the lock/tune icon in your address bar to allow Microphone.');
        } else if (event.error !== 'no-speech') {
          setVoiceError(`Voice notice: ${event.error}`);
        }
      };

      recognition.onend = () => {
        // If user didn't intentionally stop listening, auto-restart to keep continuous mic
        if (isListeningRef.current) {
          try {
            recognition.start();
          } catch (e) {
            setIsListening(false);
            isListeningRef.current = false;
          }
        } else {
          setIsListening(false);
        }
      };

      recognitionRef.current = recognition;
    } catch (err) {
      console.warn('Could not initialize SpeechRecognition:', err);
      setSpeechSupported(false);
    }

    if (!('speechSynthesis' in window)) {
      setTtsSupported(false);
    }

    return () => {
      isListeningRef.current = false;
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (e) {}
      }
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []); // Run ONCE on mount, NEVER on timer/parent re-render!

  const toggleListening = async () => {
    if (!speechSupported || !recognitionRef.current) {
      setVoiceError('Speech recognition is not supported in this browser. Please use Chrome or Edge.');
      return;
    }

    if (isListening) {
      isListeningRef.current = false;
      try {
        recognitionRef.current.stop();
      } catch (e) {}
      setIsListening(false);
    } else {
      setVoiceError(null);
      // Prompt microphone permissions explicitly
      try {
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          await navigator.mediaDevices.getUserMedia({ audio: true });
        }
        isListeningRef.current = true;
        recognitionRef.current.start();
        setIsListening(true);
      } catch (err) {
        console.error('Microphone permission request error:', err);
        setVoiceError('Microphone permission denied. Please allow microphone permissions in browser.');
        setIsListening(false);
        isListeningRef.current = false;
      }
    }
  };

  const speakQuestion = () => {
    if (!ttsSupported || !currentQuestionText) return;

    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(currentQuestionText);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* Mic Record Button */}
      {speechSupported ? (
        <button
          type="button"
          onClick={toggleListening}
          disabled={isAiResponding}
          className={`inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
            isListening
              ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/30 animate-pulse'
              : 'bg-slate-800 text-slate-200 hover:bg-slate-700 border border-slate-700'
          }`}
          title={isListening ? 'Click to stop voice answer' : 'Click to answer with voice'}
        >
          {isListening ? (
            <>
              <Radio className="w-3.5 h-3.5 animate-spin text-white" />
              <span>Listening (Click to Stop)</span>
            </>
          ) : (
            <>
              <Mic className="w-3.5 h-3.5 text-indigo-400" />
              <span>Voice Answer</span>
            </>
          )}
        </button>
      ) : (
        <span className="text-[11px] text-slate-500 italic">
          Voice input available on Chrome/Edge
        </span>
      )}

      {/* Text to Speech Read Aloud Button */}
      {ttsSupported && currentQuestionText && (
        <button
          type="button"
          onClick={speakQuestion}
          className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
            isSpeaking
              ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
              : 'bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700'
          }`}
          title={isSpeaking ? 'Stop speaking question' : 'Read question aloud'}
        >
          {isSpeaking ? (
            <>
              <VolumeX className="w-3.5 h-3.5 text-white animate-pulse" />
              <span>Stop Audio</span>
            </>
          ) : (
            <>
              <Volume2 className="w-3.5 h-3.5 text-indigo-400" />
              <span>Read Question Aloud</span>
            </>
          )}
        </button>
      )}

      {voiceError && (
        <div className="w-full flex items-center space-x-1.5 text-[11px] text-amber-400 mt-1">
          <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
          <span>{voiceError}</span>
        </div>
      )}
    </div>
  );
};
