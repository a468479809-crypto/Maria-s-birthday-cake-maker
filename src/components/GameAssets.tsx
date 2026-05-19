import React from 'react';
import { motion } from 'motion/react';

// --- Step 1 Assets (Side View) ---

export const RawCake = () => (
  <div className="w-48 h-24 bg-yellow-100 rounded-full shadow-inner border-2 border-yellow-200 relative transform rotate-x-12">
    <div className="absolute top-0 left-0 w-full h-full opacity-20 bg-[radial-gradient(circle,_#d97706_1px,_transparent_1px)] [background-size:8px_8px] rounded-full"></div>
  </div>
);

export const BakedCake = () => (
  <div className="w-48 h-24 bg-[#eab308] rounded-[2rem] shadow-lg border-2 border-[#a16207] relative overflow-hidden flex items-center justify-center">
    <div className="absolute inset-0 bg-black opacity-10"></div>
    {/* Pores */}
    <div className="absolute top-4 left-8 w-2 h-2 bg-[#854d0e] rounded-full opacity-30"></div>
    <div className="absolute top-10 left-20 w-3 h-3 bg-[#854d0e] rounded-full opacity-30"></div>
    <div className="absolute bottom-6 right-10 w-2 h-2 bg-[#854d0e] rounded-full opacity-30"></div>
  </div>
);

export const Oven = ({ isOpen, isBaking, children }: any) => (
  <div className="w-80 h-80 bg-slate-200 rounded-3xl border-4 border-slate-300 shadow-2xl flex flex-col items-center justify-center relative p-4 z-0">
    {/* Controls */}
    <div className="absolute top-4 w-full flex justify-center space-x-4">
      <div className={`w-3 h-3 rounded-full ${isBaking ? 'bg-red-500 animate-pulse' : 'bg-slate-400'}`}></div>
      <div className="w-3 h-3 rounded-full bg-slate-400"></div>
    </div>
    
    {/* Glass Door / Internal */}
    <div className={`w-64 h-56 mt-6 bg-slate-700 rounded-xl relative flex items-center justify-center overflow-hidden transition-colors duration-1000 ${isBaking ? 'bg-orange-900' : ''}`}>
      {isBaking && <div className="absolute inset-0 bg-orange-500 opacity-20 animate-pulse"></div>}
      {children}
    </div>
    
    {/* Door Overlay for 'Closed' state */}
    {!isOpen && (
      <div className="absolute inset-0 bg-white opacity-10 rounded-3xl pointer-events-none"></div>
    )}
  </div>
);

// --- Step 2 Assets (Top Down View) ---

export const TopDownBowl = ({ 
  hasMilk, 
  fruitEmoji, 
  mixProgress, 
  targetColor 
}: { 
  hasMilk: boolean, 
  fruitEmoji: string | null, 
  mixProgress: number,
  targetColor: string 
}) => {
  // Interpolate color from White (milk) to TargetColor
  const displayColor = mixProgress > 0 ? targetColor : '#ffffff';

  return (
    <div className="w-64 h-64 rounded-full bg-slate-100 border-8 border-slate-300 shadow-2xl relative flex items-center justify-center overflow-hidden">
      {/* Inner Shadow */}
      <div className="absolute inset-0 rounded-full shadow-[inset_0_0_40px_rgba(0,0,0,0.1)] pointer-events-none z-20"></div>
      
      {/* Liquid Content */}
      <div 
        className={`w-full h-full rounded-full transition-all duration-1000 ease-in-out transform ${hasMilk ? 'scale-100' : 'scale-0'}`}
        style={{ 
          backgroundColor: displayColor,
          opacity: hasMilk ? 1 : 0,
        }}
      >
        {/* Swirl animation when mixing */}
        {mixProgress > 0 && mixProgress < 100 && (
          <div className="absolute inset-0 border-4 border-white opacity-50 rounded-full animate-spin [animation-duration:3s]"></div>
        )}
      </div>

      {/* Fruit Floating */}
      {fruitEmoji && (
        <div 
          className={`absolute text-4xl transition-all duration-500 ${mixProgress > 50 ? 'scale-0 opacity-0' : 'scale-100 animate-bounce'}`}
        >
          {fruitEmoji}
        </div>
      )}
    </div>
  );
};

export const MilkCarton = ({ isPouring }: { isPouring: boolean }) => (
  <div className={`relative transition-transform duration-300 ${isPouring ? 'rotate-[-45deg]' : ''}`}>
    <div className="w-20 h-32 bg-blue-500 rounded-lg relative overflow-hidden border-2 border-blue-600 shadow-md">
       <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-2xl">🥛</div>
       <div className="absolute top-4 left-1/2 -translate-x-1/2 font-bold text-white text-xs tracking-widest">MILK</div>
    </div>
    {/* Pouring Stream */}
    {isPouring && (
      <div className="absolute top-2 -left-4 w-4 h-48 bg-white rounded-full z-0 animate-pulse origin-top transform rotate-45"></div>
    )}
  </div>
);

export const WhiskTool = () => (
  <div className="w-12 h-32 flex flex-col items-center pointer-events-none">
    {/* Handle */}
    <div className="w-4 h-16 bg-slate-400 rounded-full shadow-sm"></div>
    {/* Wires */}
    <div className="w-10 h-16 border-2 border-slate-500 rounded-b-full rounded-t-lg relative mt-[-4px]">
      <div className="absolute inset-0 border-2 border-slate-500 rounded-b-full rounded-t-lg transform rotate-45"></div>
      <div className="absolute inset-0 border-2 border-slate-500 rounded-b-full rounded-t-lg transform -rotate-45"></div>
    </div>
  </div>
);

// --- Step 3/4 Assets ---

export const RoundCakeBase = ({ size = "w-64 h-64" }: { size?: string }) => (
  <div className={`${size} bg-[#fcd34d] rounded-full shadow-xl border-4 border-[#d97706] relative`}>
    <div className="absolute inset-0 rounded-full border-8 border-[#fbbf24] opacity-50"></div>
    <div className="absolute inset-0 bg-[radial-gradient(circle,_#b45309_1px,_transparent_1px)] [background-size:12px_12px] opacity-20"></div>
  </div>
);

export const CakeBaseSponge = ({ size = "w-72 h-72", className = "" }: { size?: string, className?: string }) => (
  <div className={`${size} ${className} relative flex items-center justify-center`}>
    <img src="/sponge_cake.png" alt="Cake Base" className="w-full h-full object-contain drop-shadow-md" onError={(e) => {
      // Fallback if image not found - more realistic sponge cake gradient
      e.currentTarget.style.display = 'none';
      const fallback = e.currentTarget.parentElement?.querySelector('.fallback-cake');
      if (fallback) (fallback as HTMLElement).style.display = 'flex';
    }} />
    <div className="fallback-cake hidden absolute inset-0 rounded-full bg-gradient-to-b from-[#fde68a] to-[#f59e0b] shadow-xl border-b-8 border-amber-600 flex items-center justify-center overflow-hidden">
       <div className="absolute inset-0 bg-white opacity-20 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#b45309 1px, transparent 0)', backgroundSize: '15px 15px' }} />
    </div>
  </div>
);

export const CakeBase45 = ({ size = "w-64 h-64", className = "" }: { size?: string, className?: string }) => (
  <CakeBaseSponge size={size} className={className} />
);

export const PipingBag = ({ isActive, color = "#fbcfe8" }: { isActive?: boolean, color?: string }) => (
  <div className={`relative transition-transform ${isActive ? 'scale-110' : ''}`}>
    <div className="w-16 h-24 bg-pink-100 rounded-t-full rounded-b-lg relative overflow-hidden border-2 border-pink-200 shadow-md">
      {/* Top tip */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[8px] border-r-[8px] border-t-[16px] border-t-pink-200"></div>
      {/* Decor lines */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 w-8 h-1 bg-pink-300 rounded-full"></div>
      <div className="absolute top-8 left-1/2 -translate-x-1/2 w-6 h-1 bg-pink-300 rounded-full"></div>
      {/* Bottom opening */}
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-3 h-3 bg-pink-400 rounded-full"></div>
    </div>
    {/* Cream stream */}
    {isActive && (
      <div 
        className="absolute bottom-0 left-1/2 -translate-x-1/2 w-2 h-10 rounded-full animate-pulse blur-[1px]"
        style={{ backgroundColor: color }}
      ></div>
    )}
  </div>
);

export const FlameAsset = () => (
  <motion.div 
    animate={{ 
      scale: [1, 1.1, 0.9, 1.1, 1],
      y: [0, -2, 0, -3, 0],
      rotate: [-1, 1, -1, 2, 0]
    }}
    transition={{ repeat: Infinity, duration: 1, ease: "easeInOut" }}
    className="relative flex flex-col items-center"
  >
    {/* Outer glow */}
    <div className="absolute -top-6 w-10 h-10 bg-orange-500 rounded-full blur-xl opacity-20" />
    
    {/* Outer flame */}
    <div className="w-6 h-10 bg-gradient-to-t from-orange-600 via-orange-400 to-yellow-200 rounded-full blur-[1px] shadow-[0_0_15px_rgba(251,146,60,0.6)]" 
         style={{ borderRadius: '50% 50% 20% 20% / 70% 70% 30% 30%' }} />
    
    {/* Inner flame */}
    <div className="absolute bottom-1 w-3 h-6 bg-white rounded-full blur-[1px] opacity-80" 
         style={{ borderRadius: '50% 50% 20% 20% / 70% 70% 30% 30%' }} />

    {/* Blue core */}
    <div className="absolute bottom-0 w-2 h-2 bg-blue-400 rounded-full blur-[2px] opacity-60" />
  </motion.div>
);

export const CandleAsset = ({ isLit }: { isLit?: boolean }) => (
  <div className="relative w-4 h-16 flex flex-col items-center">
    {/* Flame */}
    {isLit && (
      <div className="absolute -top-9 left-1/2 -translate-x-1/2 z-50">
        <FlameAsset />
      </div>
    )}
    {/* Wick */}
    <div className="w-[1px] h-3 bg-slate-800 mb-[-1px] rounded-t-full"></div>
    {/* Body */}
    <div className="w-4 h-14 bg-white rounded-sm border-x border-b border-slate-200 shadow-sm overflow-hidden relative">
      <div className="absolute inset-0 bg-gradient-to-r from-blue-100 via-transparent to-blue-50 opacity-40"></div>
      <div className="absolute top-2 w-full h-1 bg-blue-400 transform -rotate-12"></div>
      <div className="absolute top-6 w-full h-1 bg-red-400 transform rotate-12"></div>
      <div className="absolute top-10 w-full h-1 bg-yellow-400 transform -rotate-12"></div>
    </div>
  </div>
);

export const Confetti = () => {
  const pieces = Array.from({ length: 120 });
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-[200]">
      {pieces.map((_, i) => (
        <motion.div
          key={i}
          initial={{ y: -20, x: `${Math.random() * 100}vw`, rotate: 0, opacity: 1 }}
          animate={{ 
            y: '110vh', 
            rotate: 360 * (Math.random() > 0.5 ? 1 : -1),
            x: `${(Math.random() * 100) + (Math.sin(i * 0.5) * 15)}vw`
          }}
          transition={{ 
            duration: 3 + Math.random() * 4, 
            repeat: Infinity, 
            ease: "linear",
            delay: Math.random() * 4 
          }}
          className="absolute w-2.5 h-2.5 rounded-sm"
          style={{
            backgroundColor: ['#F472B6', '#60A5FA', '#34D399', '#FBBF24', '#A78BFA', '#FCA5A5'][Math.floor(Math.random() * 6)],
          }}
        />
      ))}
    </div>
  );
};

export const ChocolatePlate = ({ size = "w-32 h-16" }: { size?: string }) => (
  <motion.div 
    initial={{ scale: 0, rotate: -5 }}
    animate={{ scale: 1, rotate: 0 }}
    className={`${size} bg-[#3d1f14] rounded-lg border-2 border-[#5c2e1d] shadow-xl flex items-center justify-center p-2 relative overflow-hidden`}
  >
    {/* Decorative swirl */}
    <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
       <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
         <path d="M0,20 Q50,0 100,20 T0,60 T100,100" fill="none" stroke="white" strokeWidth="2" />
       </svg>
    </div>
    <div className="text-yellow-100 font-bold text-sm tracking-tighter whitespace-nowrap z-10" style={{ fontFamily: '"M PLUS Rounded 1c", sans-serif' }}>
       お誕生日おめでとう
    </div>
    {/* Corner highlights */}
    <div className="absolute top-1 left-1 w-2 h-2 bg-white/20 rounded-full blur-[1px]"></div>
  </motion.div>
);
