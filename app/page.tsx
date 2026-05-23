'use client';

import { useState, useEffect, useRef } from 'react';

type Phase = 'focus' | 'revision' | 'break' | 'longRevision' | 'longBreak';

const TIMES: Record<Phase, number> = {
  focus: 21 * 60, // 18 seconds for testing
  revision: 4 * 60,
  break: 5 * 60,
  longRevision: 20 * 60,
  longBreak: 30 * 60,
};

export default function GuestTimer() {
  const [phase, setPhase] = useState<Phase>('focus'); 
  const [timeLeft, setTimeLeft] = useState<number>(TIMES.focus);
  const [isActive, setIsActive] = useState<boolean>(false);
  const [loopCount, setLoopCount] = useState<number>(1); 

  // We use a React Ref to control the hidden audio element
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((time) => time - 1);
      }, 1000);
    } else if (isActive && timeLeft === 0) {
      handlePhaseTransition();
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, timeLeft]);

  const handlePhaseTransition = () => {
    // Play the sound using the HTML audio element
    if (audioRef.current) {
      audioRef.current.volume = 0.5;
      audioRef.current.play().catch(e => console.log("Audio block:", e));
    }

    if (phase === 'focus') {
      if (loopCount === 4) {
        setPhase('longRevision');
        setTimeLeft(TIMES.longRevision);
      } else {
        setPhase('revision');
        setTimeLeft(TIMES.revision);
      }
    } else if (phase === 'revision') {
      setPhase('break');
      setTimeLeft(TIMES.break);
    } else if (phase === 'longRevision') {
      setPhase('longBreak');
      setTimeLeft(TIMES.longBreak);
    } else if (phase === 'break' || phase === 'longBreak') {
      setPhase('focus');
      setTimeLeft(TIMES.focus);
      setLoopCount((prev) => (prev === 4 ? 1 : prev + 1));
      
      setIsActive(false);
    }
  };

  const startTimer = () => {
    setIsActive(true);
    
    // Mobile Hack: "Unlock" the audio by playing it on the very first screen tap
    if (audioRef.current && audioRef.current.paused) {
        audioRef.current.play().then(() => {
            audioRef.current?.pause();
            if (audioRef.current) audioRef.current.currentTime = 0;
        }).catch(() => console.log("Audio unlock failed"));
    }
  };

  const stopTimer = () => setIsActive(false);
  
  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(TIMES[phase]);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const getPhaseConfig = () => {
    switch (phase) {
      case 'focus':
        return { color: 'bg-[#6366F1]', label: 'Focus Time' };
      case 'revision':
        return { color: 'bg-[#F59E0B]', label: 'Revision Time' };
      case 'break':
        return { color: 'bg-[#10B981]', label: 'Break Time' };
      case 'longRevision':
        return { color: 'bg-[#F59E0B]', label: 'Long Revision' };
      case 'longBreak':
        return { color: 'bg-[#10B981]', label: 'Long Break' };
      default:
        return { color: 'bg-[#6366F1]', label: 'Focus Time' };
    }
  };

  const config = getPhaseConfig();

  const progress = timeLeft / TIMES[phase];
  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - progress * circumference;

  return (
    <div className="min-h-screen bg-[#0F172A] text-white flex flex-col font-sans">
      
      {/* Hidden Audio Element for Mobile Compatibility */}
      <audio ref={audioRef} src="/sounds/chime.mp3" preload="auto" />

      <header className="flex justify-between items-center px-8 py-4 bg-[#0A0F1B]">
        <h1 className="text-2xl font-medium tracking-wide">Promodoor</h1>
        <div className="flex space-x-4">
          <button className="px-6 py-1.5 border border-white rounded-full text-sm active:bg-white/20 transition">
            Login
          </button>
          <button className="px-6 py-1.5 border border-white rounded-full text-sm active:bg-white/20 transition">
            Sign Up
          </button>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center -mt-10">
        <div className="text-2xl mb-8 tracking-wider">
          {loopCount} of 4
        </div>

        <div className="relative w-80 h-80 sm:w-96 sm:h-96 mb-8 flex items-center justify-center rounded-full shadow-2xl">
          
          <div className={`absolute inset-0 rounded-full transition-colors duration-500 ${config.color}`}></div>
          
          <svg 
            className="absolute inset-0 w-full h-full transform -rotate-90 -scale-y-100 pointer-events-none drop-shadow-md" 
            viewBox="0 0 100 100"
          >
            <circle 
              cx="50" 
              cy="50" 
              r={radius} 
              fill="none" 
              stroke="rgba(255,255,255,0.2)" 
              strokeWidth="4" 
            />
            <circle 
              cx="50" 
              cy="50" 
              r={radius} 
              fill="none" 
              stroke="white" 
              strokeWidth="4" 
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-1000 ease-linear"
            />
          </svg>

          <span className="relative z-10 text-7xl sm:text-8xl font-medium tracking-tight tabular-nums">
            {formatTime(timeLeft)}
          </span>
        </div>

        <div className="flex space-x-4 mb-4">
          <button 
            onClick={startTimer}
            className="px-6 py-2 sm:py-1 border border-white rounded-md text-lg active:bg-white/20 active:scale-95 sm:hover:bg-white/10 transition-all"
          >
            start
          </button>
          <button 
            onClick={stopTimer}
            className="px-6 py-2 sm:py-1 border border-white rounded-md text-lg active:bg-white/20 active:scale-95 sm:hover:bg-white/10 transition-all"
          >
            stop
          </button>
          <button 
            onClick={resetTimer}
            className="px-6 py-2 sm:py-1 border border-white rounded-md text-lg active:bg-white/20 active:scale-95 sm:hover:bg-white/10 transition-all"
          >
            reset
          </button>
        </div>

        <div className="text-4xl font-medium tracking-wide mt-2">
          {config.label}
        </div>
      </main>
    </div>
  );
}