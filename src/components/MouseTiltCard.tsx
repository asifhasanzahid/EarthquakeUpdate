import React, { useRef, useState, useCallback } from 'react';

interface MouseTiltCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  maxTilt?: number; // max tilt in degrees (default 7)
  glareColor?: string; // e.g. rgba(245, 158, 11, 0.15)
  borderGlowColor?: string; // e.g. rgba(245, 158, 11, 0.4)
  id?: string;
}

export const MouseTiltCard: React.FC<MouseTiltCardProps> = ({
  children,
  className = '',
  onClick,
  maxTilt = 7,
  glareColor = 'rgba(255, 255, 255, 0.12)',
  borderGlowColor = 'rgba(59, 130, 246, 0.35)',
  id,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState<{
    rotateX: number;
    rotateY: number;
    mouseX: number;
    mouseY: number;
    isHovered: boolean;
  }>({
    rotateX: 0,
    rotateY: 0,
    mouseX: 50,
    mouseY: 50,
    isHovered: false,
  });

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!cardRef.current) return;
      const rect = cardRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const mouseXPercent = Math.max(0, Math.min(100, (x / rect.width) * 100));
      const mouseYPercent = Math.max(0, Math.min(100, (y / rect.height) * 100));

      // Calculate tilt: mouse on left tilts right (positive Y), mouse on top tilts down (negative X)
      const rotateX = -((mouseYPercent - 50) / 50) * maxTilt;
      const rotateY = ((mouseXPercent - 50) / 50) * maxTilt;

      setTilt({
        rotateX,
        rotateY,
        mouseX: mouseXPercent,
        mouseY: mouseYPercent,
        isHovered: true,
      });
    },
    [maxTilt]
  );

  const handleMouseEnter = () => {
    setTilt((prev) => ({ ...prev, isHovered: true }));
  };

  const handleMouseLeave = () => {
    setTilt({
      rotateX: 0,
      rotateY: 0,
      mouseX: 50,
      mouseY: 50,
      isHovered: false,
    });
  };

  return (
    <div
      id={id}
      ref={cardRef}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      style={{
        perspective: 1000,
      }}
      className={`relative select-none ${className}`}
    >
      <div
        className="w-full h-full transition-transform duration-200 ease-out will-change-transform rounded-2xl relative overflow-hidden"
        style={{
          transform: tilt.isHovered
            ? `rotateX(${tilt.rotateX.toFixed(2)}deg) rotateY(${tilt.rotateY.toFixed(2)}deg) scale3d(1.02, 1.02, 1.02)`
            : 'rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)',
          transformStyle: 'preserve-3d',
        }}
      >
        {/* Dynamic cursor spotlight glow overlay */}
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-300 rounded-2xl z-20"
          style={{
            opacity: tilt.isHovered ? 1 : 0,
            background: `radial-gradient(400px circle at ${tilt.mouseX}% ${tilt.mouseY}%, ${glareColor}, transparent 70%)`,
          }}
        />

        {/* Dynamic border lighting effect */}
        <div
          className="pointer-events-none absolute -inset-[1px] transition-opacity duration-300 rounded-2xl z-10"
          style={{
            opacity: tilt.isHovered ? 1 : 0,
            background: `radial-gradient(300px circle at ${tilt.mouseX}% ${tilt.mouseY}%, ${borderGlowColor}, transparent 60%)`,
            mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
            WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
            maskComposite: 'exclude',
            WebkitMaskComposite: 'xor',
            padding: '1.5px',
          }}
        />

        {/* Card Content with 3D depth */}
        <div className="relative z-10 w-full h-full">
          {children}
        </div>
      </div>
    </div>
  );
};
