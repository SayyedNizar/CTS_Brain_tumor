import React, { useState, useRef, useEffect } from 'react';
import { ArrowRight, Check } from 'lucide-react';

interface SliderCaptchaProps {
  onVerify: (verified: boolean) => void;
}

export function SliderCaptcha({ onVerify }: SliderCaptchaProps) {
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [isDragging, setIsDragging] = useState(false);
  const [sliderPos, setSliderPos] = useState(0);
  const [targetX, setTargetX] = useState(0);
  
  const containerRef = useRef<HTMLDivElement>(null);
  
  const IMAGE_WIDTH = 280;
  const IMAGE_HEIGHT = 150;
  const PUZZLE_SIZE = 50;
  const TOLERANCE = 8;
  
  // Randomize target position on mount
  useEffect(() => {
    const min = IMAGE_WIDTH * 0.3;
    const max = IMAGE_WIDTH - PUZZLE_SIZE - 10;
    setTargetX(Math.floor(Math.random() * (max - min + 1) + min));
  }, []);

  const handlePointerDown = (e: React.PointerEvent) => {
    if (step === 2) return;
    setIsDragging(true);
    e.preventDefault();
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging || step === 2 || !containerRef.current) return;
    
    const containerRect = containerRef.current.getBoundingClientRect();
    const maxX = containerRect.width - 48; // 48 is slider button width
    
    let newX = e.clientX - containerRect.left - 24;
    if (newX < 0) newX = 0;
    if (newX > maxX) newX = maxX;
    
    setSliderPos(newX);
  };

  const handlePointerUp = () => {
    if (!isDragging || step === 2) return;
    setIsDragging(false);
    
    // Check if within tolerance
    const maxSliderX = 280 - 48; // Max movement of slider
    const puzzleMoveRatio = (IMAGE_WIDTH - PUZZLE_SIZE) / maxSliderX;
    const currentPuzzleX = sliderPos * puzzleMoveRatio;
    
    if (Math.abs(currentPuzzleX - targetX) <= TOLERANCE) {
      setStep(2);
      setSliderPos(targetX / puzzleMoveRatio);
      onVerify(true);
    } else {
      setSliderPos(0);
    }
  };

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('pointerup', handlePointerUp);
    }
    return () => window.removeEventListener('pointerup', handlePointerUp);
  }, [isDragging, step, sliderPos, targetX]);

  const maxSliderX = 280 - 48;
  const puzzleMoveRatio = (IMAGE_WIDTH - PUZZLE_SIZE) / maxSliderX;
  const puzzleX = sliderPos * puzzleMoveRatio;

  const bgStyle = {
    background: 'linear-gradient(45deg, #4f46e5, #0ea5e9, #10b981)',
    width: '100%',
    height: '100%'
  };

  const svgDef = (
    <svg width="0" height="0" style={{ position: 'absolute' }}>
      <defs>
        <clipPath id="puzzle-clip" clipPathUnits="objectBoundingBox">
          <path d="M0.15,0 L0.85,0 L0.85,0.25 A0.15,0.15 0 1,1 0.85,0.75 L0.85,1 L0.15,1 L0.15,0.75 A0.15,0.15 0 1,0 0.15,0.25 Z" />
        </clipPath>
      </defs>
    </svg>
  );

  if (step === 0) {
    return (
      <div 
        style={{ width: '280px', margin: '0 auto 24px', background: '#fafafa', padding: '12px 16px', borderRadius: '3px', border: '1px solid #d3d3d3', display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxShadow: '0px 0px 4px rgba(0,0,0,0.05)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div 
            onClick={() => setStep(1)}
            style={{ width: '28px', height: '28px', border: '2px solid #c1c1c1', borderRadius: '2px', backgroundColor: '#fff', cursor: 'pointer', transition: 'all 0.2s' }}></div>
          <span style={{ fontSize: '14px', color: '#222', fontFamily: 'Roboto, sans-serif' }}>I'm not a robot</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <img src="https://www.gstatic.com/recaptcha/api2/logo_48.png" alt="reCAPTCHA logo" style={{ width: '28px' }} />
          <div style={{ fontSize: '10px', color: '#555', marginTop: '2px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <span>reCAPTCHA</span>
            <span style={{ fontSize: '8px', color: '#999' }}>Privacy - Terms</span>
          </div>
        </div>
      </div>
    );
  }

  if (step === 2) {
    return (
      <div 
        style={{ width: '280px', margin: '0 auto 24px', background: '#fafafa', padding: '12px 16px', borderRadius: '3px', border: '1px solid #d3d3d3', display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxShadow: '0px 0px 4px rgba(0,0,0,0.05)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Check size={32} color="#0f9d58" strokeWidth={4} />
          </div>
          <span style={{ fontSize: '14px', color: '#222', fontFamily: 'Roboto, sans-serif' }}>I'm not a robot</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <img src="https://www.gstatic.com/recaptcha/api2/logo_48.png" alt="reCAPTCHA logo" style={{ width: '28px' }} />
          <div style={{ fontSize: '10px', color: '#555', marginTop: '2px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <span>reCAPTCHA</span>
            <span style={{ fontSize: '8px', color: '#999' }}>Privacy - Terms</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ width: '280px', margin: '0 auto 24px', position: 'relative' }}>
      {/* The Image Area */}
      <div style={{ 
        width: IMAGE_WIDTH + 'px', 
        height: IMAGE_HEIGHT + 'px', 
        position: 'relative',
        borderRadius: '4px',
        overflow: 'hidden',
        marginBottom: '16px',
        boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.1)'
      }}>
        {svgDef}

        {/* Background Image */}
        <div style={bgStyle}></div>

        {/* The Target Hole */}
        <div style={{
          position: 'absolute',
          top: '50px',
          left: targetX + 'px',
          width: '50px',
          height: '50px',
          background: 'rgba(0, 0, 0, 0.7)',
          boxShadow: 'inset 0 4px 6px rgba(0,0,0,0.8)',
          clipPath: 'url(#puzzle-clip)'
        }}></div>

        {/* The Movable Piece */}
        <div style={{
          position: 'absolute',
          top: '50px',
          left: puzzleX + 'px',
          width: '50px',
          height: '50px',
          background: bgStyle.background,
          boxShadow: '0 2px 8px rgba(0,0,0,0.6)',
          clipPath: 'url(#puzzle-clip)',
          // Offset the background so it matches perfectly when overlaying target
          backgroundPosition: `-${targetX}px -50px`,
          zIndex: 10
        }}></div>
      </div>

      {/* The Slider Track */}
      <div 
        ref={containerRef}
        style={{
          position: 'relative',
          width: '100%',
          height: '40px',
          backgroundColor: '#f1f5f9',
          borderRadius: '20px',
          border: '1px solid #cbd5e1',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          touchAction: 'none',
          userSelect: 'none'
        }}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerUp}
      >
        <div style={{
          position: 'absolute',
          left: 0,
          top: 0,
          bottom: 0,
          width: sliderPos + 24 + 'px',
          backgroundColor: '#e0f2fe',
          borderTopLeftRadius: '20px',
          borderBottomLeftRadius: '20px',
        }}></div>

        <span style={{ 
          position: 'relative', 
          zIndex: 1, 
          color: '#64748b', 
          fontSize: '13px', 
          pointerEvents: 'none'
        }}>
          Slide to complete the puzzle
        </span>

        <div 
          onPointerDown={handlePointerDown}
          style={{
            position: 'absolute',
            left: sliderPos + 'px',
            top: '-2px',
            width: '44px',
            height: '44px',
            backgroundColor: '#fff',
            border: '1px solid #cbd5e1',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'grab',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            zIndex: 2,
            transition: isDragging ? 'none' : 'left 0.3s ease'
          }}
        >
          <ArrowRight size={20} color="#3b82f6" />
        </div>
      </div>
    </div>
  );
}


