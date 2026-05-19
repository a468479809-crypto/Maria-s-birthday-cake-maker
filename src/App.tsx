import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { GameStage, Decoration, FRUITS, Ingredient, DECORATIONS_LIST } from './types.ts';
import { Button } from './components/Button.tsx';
import { 
  RawCake, BakedCake, Oven, 
  TopDownBowl, WhiskTool, RoundCakeBase, PipingBag, CakeBase45,
  CandleAsset, Confetti, ChocolatePlate
} from './components/GameAssets.tsx';
import { SpeechBubble } from './components/SpeechBubble.tsx';
import { ChefHat, Check, ArrowRight, Play, RotateCcw, Upload, Heart, Sparkles } from 'lucide-react';

// Gift Icons (Steps 1-9)
const GIFT_ICONS = ['🎩', '🥣', '🍴', '👛', '🖼️', '🎧', '🕯️', '🐴', '🧸'];

const STEPS = [
  { id: 1, title: 'オーブンでふっくら', instruction: 'おいしく焼けるのを待とう' },
  { id: 2, title: '材料をまぜまぜ', instruction: 'ボウルをタップして混ぜよう！' },
  { id: 3, title: '生クリームをたっぷり', instruction: 'ケーキを白くおめかししよう' },
  { id: 4, title: 'キラキラデコレーション', instruction: 'もっと豪華にしていこう！' },
  { id: 5, title: 'お祝いのプレート', instruction: '大切な名前を刻もう' },
  { id: 6, title: '魔法のキャンドル', instruction: '願いを込めて並べよう' },
  { id: 7, title: '点火', instruction: '火をともしましょう' },
  { id: 8, title: '完成', instruction: 'おめでとう！' },
];

const App: React.FC = () => {
  const [stage, setStage] = useState<GameStage>(GameStage.START);
  const [currentStepIdx, setCurrentStepIdx] = useState(0);
  
  // --- Gift State ---
  const [showGift, setShowGift] = useState<string | null>(null);

  // --- Stage Logic States ---
  const [bakeProgress, setBakeProgress] = useState(0);
  const [isBaking, setIsBaking] = useState(false);
  const [hasMilk, setHasMilk] = useState(false);
  const [selectedFruit, setSelectedFruit] = useState<Ingredient | null>(null);
  const [mixProgress, setMixProgress] = useState(0);
  const bowlRef = useRef<HTMLDivElement>(null);
  const mixAngleRef = useRef<{ lastAngle: number | null; totalAngle: number }>({ lastAngle: null, totalAngle: 0 });

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [paintProgress, setPaintProgress] = useState(0);
  const [isPainting, setIsPainting] = useState(false);
  const [canvasImageData, setCanvasImageData] = useState<string | null>(null);

  const [decorations, setDecorations] = useState<Decoration[]>([]);
  const [hasPlate, setHasPlate] = useState(false);
  const [candlePositions, setCandlePositions] = useState<{x: number, y: number}[]>([]);
  const [isLit, setIsLit] = useState(false);

  // --- Global UI State ---
  const [dragItem, setDragItem] = useState<{ type: string, id: string, emoji?: string } | null>(null);
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });
  const [tableMatImage, setTableMatImage] = useState<string | null>(null);
  const [characterImages, setCharacterImages] = useState<(string | null)[]>([null, null, null, null, null]);
  const stageMessages: Partial<Record<GameStage, string>> = {
    [GameStage.BAKE]: "おいしく焼けるかな？",
    [GameStage.MIX]: "よく混ぜてね！",
    [GameStage.FROST]: "きれいに塗れるかな？",
    [GameStage.DECORATE]: "かわいく飾っちゃおう！",
    [GameStage.CANDLES]: "願いを込めて並べよう！",
  };

  // Gift Trigger
  const triggerGift = (idx: number) => {
    if (idx < GIFT_ICONS.length) {
      setShowGift(GIFT_ICONS[idx]);
    }
  };

  const nextStep = () => {
    const stageFlow: GameStage[] = [
      GameStage.BAKE,
      GameStage.MIX, 
      GameStage.FROST, 
      GameStage.DECORATE, 
      GameStage.PLATE, 
      GameStage.CANDLES, 
      GameStage.LIGHT, 
      GameStage.SHOWCASE
    ];

    if (currentStepIdx < stageFlow.length - 1) {
      // Trigger gift based on the new step we are entering
      triggerGift(currentStepIdx + 1);
      const nextStage = stageFlow[currentStepIdx + 1];
      setStage(nextStage);
      setCurrentStepIdx(prev => prev + 1);
    } else if (currentStepIdx === stageFlow.length - 1) {
      // Transition to final result
      triggerGift(8); // Final gift
      setStage(GameStage.FINISH);
    }
  };

  useEffect(() => {
    const handleMove = (e: PointerEvent) => {
      setCursorPos({ x: e.clientX, y: e.clientY });

      if (dragItem?.type === 'whisk' && stage === GameStage.MIX && hasMilk && selectedFruit) {
        if (bowlRef.current) {
          const rect = bowlRef.current.getBoundingClientRect();
          const dx = e.clientX - (rect.left + rect.width / 2);
          const dy = e.clientY - (rect.top + rect.height / 2);
          if (Math.sqrt(dx*dx + dy*dy) < 100) {
            const currentAngle = Math.atan2(dy, dx) * (180 / Math.PI);
            if (mixAngleRef.current.lastAngle !== null) {
              let diff = currentAngle - mixAngleRef.current.lastAngle;
              if (diff > 180) diff -= 360;
              if (diff < -180) diff += 360;
              mixAngleRef.current.totalAngle += Math.abs(diff);
              setMixProgress(Math.min((mixAngleRef.current.totalAngle / 720) * 100, 100));
            }
            mixAngleRef.current.lastAngle = currentAngle;
          }
        }
      }
    };

    const handleUp = (e: PointerEvent) => {
      if (!dragItem) return;
      
      if (stage === GameStage.MIX && bowlRef.current) {
        const rect = bowlRef.current.getBoundingClientRect();
        if (e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom) {
          if (dragItem.type === 'milk') setHasMilk(true);
          else if (dragItem.type === 'fruit') setSelectedFruit(FRUITS.find(f => f.id === dragItem.id) || null);
        }
      }

      if (stage === GameStage.DECORATE || stage === GameStage.PLATE || stage === GameStage.CANDLES) {
        const container = document.getElementById('cake-canvas-container');
        if (container) {
          const rect = container.getBoundingClientRect();
          if (e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom) {
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            if (dragItem.type === 'deco') {
              setDecorations(prev => [...prev, { id: Date.now(), emoji: dragItem.emoji || '❓', x, y, scale: 1 + Math.random() * 0.5 }]);
            } else if (dragItem.type === 'plate') {
              setHasPlate(true);
            } else if (dragItem.type === 'candle') {
              setCandlePositions(prev => [...prev, { x, y }]);
            }
          }
        }
      }
      setDragItem(null);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };
  }, [dragItem, stage, hasMilk, selectedFruit]);

  useEffect(() => {
    let interval: any;
    if (isBaking) {
      interval = setInterval(() => {
        setBakeProgress(prev => {
          if (prev >= 100) { clearInterval(interval); setIsBaking(false); return 100; }
          return prev + 1;
        });
      }, 50);
    }
    return () => clearInterval(interval);
  }, [isBaking]);

  const paintOnCanvas = (e: React.PointerEvent) => {
    if (!isPainting || !canvasRef.current || stage !== GameStage.FROST) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    const rect = canvasRef.current.getBoundingClientRect();
    ctx.fillStyle = selectedFruit?.color || '#ffffff'; // Match selected fruit color
    ctx.beginPath();
    ctx.arc(e.clientX - rect.left, e.clientY - rect.top, 15, 0, Math.PI * 2);
    ctx.fill();
    setCanvasImageData(canvasRef.current.toDataURL());
    setPaintProgress(prev => Math.min(prev + 1, 100));
  };

  const handleReset = () => {
    setStage(GameStage.START);
    setCurrentStepIdx(0);
    setBakeProgress(0);
    setHasMilk(false);
    setSelectedFruit(null);
    setMixProgress(0);
    mixAngleRef.current = { lastAngle: null, totalAngle: 0 };
    setPaintProgress(0);
    setDecorations([]);
    setHasPlate(false);
    setCandlePositions([]);
    setIsLit(false);
    setCanvasImageData(null);
    setShowGift(null);
    setIsBaking(false);
  };

  const renderStart = () => (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white p-8 rounded-3xl shadow-xl border-4 border-pink-200 text-center max-w-sm">
      <h1 className="text-4xl font-bold text-pink-500 mb-2">ケーキメーカー</h1>
      <p className="text-gray-400 text-sm mb-8">おいしいケーキを一から作りましょう！</p>
      
      <div className="space-y-4 mb-8 text-left">
        <div>
          <label className="block text-[10px] font-bold text-slate-400">背景 (オプション)</label>
          <input type="file" onChange={(e) => {
            const reader = new FileReader();
            reader.onload = (ev) => setTableMatImage(ev.target?.result as string);
            if (e.target.files) reader.readAsDataURL(e.target.files[0]);
          }} className="block w-full text-[10px]" />
        </div>
        <div className="grid grid-cols-5 gap-1">
          {[0,1,2,3,4].map(i => (
            <div key={i} className="relative w-full h-8 bg-pink-50 rounded border border-pink-100 flex items-center justify-center overflow-hidden">
               <Upload size={12} className="text-pink-300 pointer-events-none" />
               <input type="file" onChange={(e) => {
                 const reader = new FileReader();
                 reader.onload = (ev) => setCharacterImages(prev => { const n = [...prev]; n[i] = ev.target?.result as string; return n; });
                 if (e.target.files) reader.readAsDataURL(e.target.files[0]);
               }} className="absolute inset-0 opacity-0 cursor-pointer" />
            </div>
          ))}
        </div>
      </div>

      <Button onClick={() => { setStage(GameStage.BAKE); triggerGift(0); }} className="w-full text-lg">
        <Play fill="currentColor" size={20} className="inline mr-2"/> ゲームスタート
      </Button>
    </motion.div>
  );

  const renderMix = () => (
    <div className="flex flex-col items-center w-full max-w-4xl">
      <h2 className="text-2xl font-bold text-slate-600 mb-6">ステップ 2: ボウルで混ぜる</h2>
      <div className="flex gap-4 mb-8 bg-white p-4 rounded-xl shadow border border-pink-50">
        <div 
          className={`p-2 rounded-full transition-all ${hasMilk ? 'opacity-30' : 'bg-blue-50 cursor-grab hover:scale-110'}`} 
          onPointerDown={() => !hasMilk && setDragItem({ type: 'milk', id: 'milk' })}
        >
          <div className="w-14 h-14 rounded-full flex items-center justify-center text-3xl">🥛</div>
        </div>
        {FRUITS.map(f => (
          <div 
            key={f.id} 
            className={`p-2 rounded-full transition-all ${selectedFruit ? 'opacity-30' : 'bg-pink-50 cursor-grab hover:scale-110'}`} 
            onPointerDown={() => !selectedFruit && setDragItem({ type: 'fruit', id: f.id })}
          >
            <div className="w-14 h-14 rounded-full flex items-center justify-center text-3xl">{f.emoji}</div>
          </div>
        ))}
        <div 
          className="p-2 bg-slate-50 rounded-full cursor-grab hover:scale-110 transition-all" 
          onPointerDown={() => setDragItem({ type: 'whisk', id: 'whisk' })}
        >
          <div className="w-14 h-14 flex items-center justify-center scale-75">
            <WhiskTool />
          </div>
        </div>
      </div>

      <div className="flex items-center gap-6">
        {characterImages[1] && (
          <div className="relative">
            <img src={characterImages[1]!} className="w-48 h-48 object-contain" />
            <SpeechBubble message={stageMessages[GameStage.MIX]!} position="left" />
          </div>
        )}
        <div ref={bowlRef}>
          <TopDownBowl hasMilk={hasMilk} fruitEmoji={selectedFruit?.emoji || null} mixProgress={mixProgress} targetColor={selectedFruit?.color || '#fff'} />
        </div>
      </div>

      <div className="h-3 w-80 bg-slate-200 rounded-full mt-8 overflow-hidden shadow-inner">
        <div className="h-full bg-green-400 transition-all" style={{ width: `${mixProgress}%` }} />
      </div>

      {mixProgress >= 100 && (
        <Button onClick={() => nextStep()} variant="success" className="mt-8"> 次へ <ArrowRight size={18} className="inline ml-1"/></Button>
      )}
    </div>
  );

  const renderPour = () => (
    <div className="flex flex-col items-center gap-12">
      <div className="relative">
        <motion.div initial={{ y: -50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="text-[8rem] filter drop-shadow-2xl">🥣</motion.div>
        <motion.div animate={{ rotate: [0, -10, 10, 0] }} transition={{ repeat: Infinity, duration: 2 }} className="absolute -bottom-4 -right-4 text-4xl">✨</motion.div>
      </div>
      <Button onClick={() => nextStep()} variant="success" className="px-12 py-6 text-2xl rounded-full shadow-2xl bg-gradient-to-r from-pink-500 to-rose-400">
        型に流し込む
      </Button>
    </div>
  );

  const renderBake = () => (
    <div className="flex flex-col items-center gap-8">
      <h2 className="text-2xl font-bold text-slate-600">ステップ 1: ケーキを焼く</h2>
      <div className="flex flex-row items-center gap-6">
        {characterImages[0] && (
          <div className="relative">
            <img src={characterImages[0]!} className="w-48 h-48 object-contain" />
            <SpeechBubble message={stageMessages[GameStage.BAKE]!} position="left" />
          </div>
        )}
        <div className="flex flex-col items-center">
          <Oven isOpen={!isBaking} isBaking={isBaking}> 
            {bakeProgress < 50 ? <RawCake /> : <BakedCake />} 
          </Oven>
          <div className="w-64 h-3 bg-slate-200 rounded-full mt-4 overflow-hidden">
            <div className="h-full bg-orange-400" style={{ width: `${bakeProgress}%` }} />
          </div>
          <div className="flex gap-4 mt-6">
            {bakeProgress === 0 && <Button onClick={() => setIsBaking(true)}>オーブン開始</Button>}
            {bakeProgress === 100 && (
              <Button onClick={() => nextStep()} variant="success"> 次へ <ArrowRight size={18} className="inline ml-1"/></Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  const renderFrost = () => (
    <div className="flex flex-col items-center w-full max-w-3xl">
      <h2 className="text-2xl font-bold text-slate-600 mb-6">ステップ 3: クリームを塗る</h2>
      <div className="flex items-center gap-8">
        {characterImages[2] && (
          <div className="relative">
            <img src={characterImages[2]!} className="w-48 h-48 object-contain" />
            <SpeechBubble message={stageMessages[GameStage.FROST]!} position="left" />
          </div>
        )}
        <div className="flex flex-col gap-4">
          <div className="cursor-grab p-2 hover:bg-slate-50 rounded-xl transition-all" onPointerDown={() => setDragItem({ type: 'pipingBag', id: 'pipingBag' })}>
            <PipingBag color={selectedFruit?.color || '#ffffff'} />
          </div>
          <Button onClick={() => { const ctx = canvasRef.current?.getContext('2d'); ctx?.clearRect(0,0,320,320); setPaintProgress(0); setCanvasImageData(null); }} variant="secondary">やり直す</Button>
        </div>
        <div id="cake-canvas-container" className="relative w-[320px] h-[320px] flex items-center justify-center">
           <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
             <CakeBase45 size="w-72 h-72" />
           </div>
           <canvas ref={canvasRef} width={320} height={320} className="absolute inset-0 z-20 cursor-crosshair"
             onPointerDown={(e) => { setIsPainting(true); paintOnCanvas(e); }}
             onPointerUp={() => setIsPainting(false)}
             onPointerMove={paintOnCanvas}
           />
        </div>
      </div>
      <div className="h-3 w-80 bg-slate-200 rounded-full mt-8 overflow-hidden shadow-inner">
        <div className="h-full bg-pink-300 transition-all duration-300" style={{ width: `${paintProgress}%` }} />
      </div>
      {paintProgress > 20 && (
        <Button onClick={() => nextStep()} variant="success" className="mt-8"> 次へ <ArrowRight size={18} className="inline ml-1"/></Button>
      )}
    </div>
  );

  const renderDecorate = () => (
    <div className="flex flex-col items-center w-full max-w-4xl">
      <h2 className="text-2xl font-bold text-slate-600 mb-6">ステップ 4: デコレーション</h2>
      <div className="flex items-start gap-12">
        <div className="w-40 bg-white p-3 rounded-lg shadow grid grid-cols-2 gap-2 max-h-[320px] overflow-y-auto border border-pink-50">
           {DECORATIONS_LIST.map((e, i) => (
             <div key={i} className="text-2xl p-1 cursor-grab hover:bg-pink-50 rounded flex justify-center" onPointerDown={() => setDragItem({ type: 'deco', id: `d-${i}`, emoji: e })}>{e}</div>
           ))}
        </div>
        <div id="cake-canvas-container" className="relative w-[320px] h-[320px]">
           <div className="absolute inset-0 flex items-center justify-center z-0">
             <CakeBase45 size="w-72 h-72" />
           </div>
           {canvasImageData && <img src={canvasImageData} className="absolute inset-0 z-10 w-full h-full pointer-events-none" />}
           {decorations.map(d => (
             <div key={d.id} className="absolute text-2xl z-20 pointer-events-none" style={{ left: d.x, top: d.y, transform: `translate(-50%, -50%) scale(${d.scale})` }}>{d.emoji}</div>
           ))}
        </div>
        {characterImages[3] && (
           <div className="relative">
             <img src={characterImages[3]!} className="w-48 h-48 object-contain" />
             <SpeechBubble message={stageMessages[GameStage.DECORATE]!} position="right" />
           </div>
        )}
      </div>
      <Button onClick={() => nextStep()} variant="success" className="mt-8 px-10">完成しました！ <Check className="inline ml-1"/></Button>
    </div>
  );

  const renderPlate = () => (
    <div className="flex flex-col items-center gap-8">
      <h2 className="text-2xl font-bold text-slate-600">ステップ 5: お祝いのプレート</h2>
      <div className="flex items-center gap-12">
        <div className="cursor-grab p-6 bg-white rounded-xl shadow-lg border border-pink-50 font-bold text-pink-500 hover:scale-105 transition-transform" onPointerDown={() => setDragItem({ type: 'plate', id: 'plate' })}>
          お祝いプレート
        </div>
        <div id="cake-canvas-container" className="relative w-[320px] h-[320px]">
           <div className="absolute inset-0 flex items-center justify-center z-0"><CakeBase45 size="w-72 h-72" /></div>
           {canvasImageData && <img src={canvasImageData} className="absolute inset-0 z-10 w-full h-full pointer-events-none" />}
           {decorations.map(d => (
             <div key={d.id} className="absolute text-2xl z-20 pointer-events-none" style={{ left: d.x, top: d.y, transform: `translate(-50%, -50%) scale(${d.scale})` }}>{d.emoji}</div>
           ))}
           {hasPlate && (
             <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute top-[40%] left-1/2 -translate-x-1/2 -translate-y-1/2 z-30">
                <ChocolatePlate size="w-24 h-12" />
             </motion.div>
           )}
        </div>
      </div>
      {hasPlate && <Button onClick={() => nextStep()} variant="success" className="shadow-md px-10">次へ進む</Button>}
    </div>
  );

  const renderCandles = () => (
    <div className="flex flex-col items-center gap-12">
      <h2 className="text-2xl font-bold text-slate-600">ステップ 6: 魔法のキャンドル</h2>
      <div className="flex items-center gap-16">
        <div id="cake-canvas-container" className="relative w-[320px] h-[320px]">
           <div className="absolute inset-0 flex items-center justify-center z-0"><CakeBase45 size="w-72 h-72" /></div>
           {canvasImageData && <img src={canvasImageData} className="absolute inset-0 z-10 w-full h-full pointer-events-none" />}
           {decorations.map(d => (
             <div key={d.id} className="absolute text-2xl z-20 pointer-events-none" style={{ left: d.x, top: d.y, transform: `translate(-50%, -50%) scale(${d.scale})` }}>{d.emoji}</div>
           ))}
           {hasPlate && <div className="absolute top-[40%] left-1/2 -translate-x-1/2 -translate-y-1/2 z-25"><ChocolatePlate size="w-24 h-12" /></div>}
           {candlePositions.map((pos, i) => (
              <motion.div key={i} initial={{ y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="absolute z-40" style={{ left: pos.x, top: pos.y, transform: 'translate(-50%, -100%)' }}>
                 <CandleAsset />
              </motion.div>
           ))}
        </div>
      </div>
      <div className="flex gap-4">
        {candlePositions.length === 0 ? (
          <Button onClick={() => setCandlePositions([{x: 95, y: 125}, {x: 160, y: 110}, {x: 225, y: 125}, {x: 125, y: 150}, {x: 195, y: 150}])} className="shadow-lg px-8 py-3 rounded-full bg-blue-400 hover:bg-blue-500 text-white">キャンドルを並べる ✨</Button>
        ) : (
          <Button onClick={() => nextStep()} variant="success" className="shadow-lg px-12 py-4 rounded-full text-xl">火を灯す準備 ✨</Button>
        )}
      </div>
    </div>
  );

  const renderLight = () => (
    <div className="flex flex-col items-center gap-8">
      <h2 className="text-2xl font-bold text-slate-600">ステップ 7: 火を灯そう</h2>
      {isLit && <Confetti />}
      <div id="cake-canvas-container" className="relative w-[380px] h-[380px] cursor-pointer group" onClick={() => { if(!isLit){ setIsLit(true); setTimeout(() => nextStep(), 3000); } }}>
           <div className="absolute inset-0 flex items-center justify-center z-0"><CakeBase45 size="w-80 h-80" /></div>
           {canvasImageData && <img src={canvasImageData} className="absolute inset-0 z-10 w-full h-full pointer-events-none" />}
           {decorations.map(d => (
             <div key={d.id} className="absolute text-2xl z-20 pointer-events-none" style={{ left: d.x * 1.18, top: d.y * 1.18, transform: `translate(-50%, -50%) scale(${d.scale})` }}>{d.emoji}</div>
           ))}
           {hasPlate && <div className="absolute top-[40%] left-1/2 -translate-x-1/2 -translate-y-1/2 z-25"><ChocolatePlate size="w-28 h-14" /></div>}
           {candlePositions.map((pos, i) => (
              <div key={i} className="absolute z-40" style={{ left: pos.x * 1.18, top: pos.y * 1.18, transform: 'translate(-50%, -100%)' }}>
                 <CandleAsset isLit={isLit} />
              </div>
           ))}
           {!isLit && (
             <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 flex items-center justify-center z-50 pointer-events-none">
               <div className="bg-pink-500 text-white font-bold px-10 py-5 rounded-full text-2xl shadow-[0_0_30px_rgba(236,72,153,0.5)] border-4 border-white animate-pulse">ここをタップして点火！ ✨</div>
             </motion.div>
           )}
      </div>
    </div>
  );

  const renderShowcase = () => (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center gap-16">
        <div className="text-center">
          <motion.h2 initial={{ y: -20 }} animate={{ y: 0 }} className="text-6xl font-bold text-pink-500 mb-6 font-[Fredoka] tracking-tight">おめでとうございます！</motion.h2>
          <p className="text-slate-500 text-2xl font-medium">世界に一つだけの、最高のケーキが完成しました！</p>
        </div>
        <div className="scale-125 transform mt-8 mb-8">
           <div className="relative w-[320px] h-[320px]">
              <div className="absolute inset-0 flex items-center justify-center z-0"><CakeBase45 size="w-72 h-72" className="shadow-2xl" /></div>
              {canvasImageData && <img src={canvasImageData} className="absolute inset-0 z-10 w-full h-full pointer-events-none" />}
              {decorations.map(d => (
                <div key={d.id} className="absolute text-2xl z-20 pointer-events-none" style={{ left: d.x, top: d.y, transform: `translate(-50%, -50%) scale(${d.scale})` }}>{d.emoji}</div>
              ))}
              {hasPlate && <div className="absolute top-[40%] left-1/2 -translate-x-1/2 -translate-y-1/2 z-25"><ChocolatePlate size="w-24 h-12" /></div>}
              {candlePositions.map((pos, i) => (
                <div key={i} className="absolute z-40" style={{ left: pos.x, top: pos.y, transform: 'translate(-50%, -100%)' }}>
                   <CandleAsset isLit={true} />
                </div>
              ))}
           </div>
        </div>
        <Button onClick={() => nextStep()} className="px-20 py-8 text-3xl rounded-[4rem] shadow-[0_20px_50px_rgba(236,72,153,0.3)] hover:scale-105 transition-all mt-16 bg-gradient-to-r from-pink-500 to-rose-400 border-b-8 border-rose-600 text-white font-bold">
           メッセージをみる 💌
        </Button>
    </motion.div>
  );

  const renderFinishCard = () => (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-pink-100/30 backdrop-blur-sm overflow-hidden">
       {/* Screen-filling Confetti */}
       <Confetti />

       <motion.div 
         initial={{ y: 100, opacity: 0, rotate: -3 }} 
         animate={{ y: 0, opacity: 1, rotate: 0 }} 
         className="relative bg-white aspect-[3/4] max-w-lg w-full p-12 rounded-[1rem] shadow-[0_50px_100px_rgba(0,0,0,0.1)] flex flex-col items-center border-[20px] border-pink-50"
       >
          {/* Card texture/pattern */}
          <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 0)', backgroundSize: '16px 16px' }} />
          
          <div className="flex-1 w-full flex flex-col items-center justify-center text-center z-10">
             <motion.div 
               animate={{ scale: [1, 1.1, 1] }} 
               transition={{ repeat: Infinity, duration: 2 }}
               className="mb-8"
             >
                <div className="w-24 h-24 bg-pink-100 rounded-full flex items-center justify-center text-5xl">🎂</div>
             </motion.div>
             
             <h3 className="text-pink-400 font-bold text-xl mb-4 tracking-widest uppercase">Special Card</h3>
             
             <div className="h-0.5 w-16 bg-pink-200 mb-8" />
             
             <h1 className="text-4xl font-black text-slate-800 mb-2">Mariaちゃんへ</h1>
             <p className="text-3xl font-black text-rose-500 leading-tight">
                お誕生日<br/>おめでとう！
             </p>
             
             <div className="mt-12 text-slate-400 font-medium italic">
                世界にひとつだけの<br/>特別なケーキを贈ります
             </div>
          </div>
          
          <div className="w-full mt-12 flex gap-4 z-10">
            <Button onClick={handleReset} variant="secondary" className="flex-1 py-4 border-2 border-slate-100 rounded-xl">
               <RotateCcw size={20} className="inline mr-2" /> 最初から
            </Button>
            <Button onClick={() => {}} className="flex-[2] py-4 rounded-xl bg-pink-500 shadow-lg text-white font-bold">
               特別な思い出を保存 ✨
            </Button>
          </div>

          {/* Decorative elements */}
          <div className="absolute top-4 right-4 flex gap-1">
             <div className="w-2 h-2 rounded-full bg-pink-200" />
             <div className="w-2 h-2 rounded-full bg-pink-100" />
          </div>
       </motion.div>
    </div>
  );

  return (
    <div className="min-h-screen w-full flex flex-col items-center bg-gingham font-[Fredoka] pb-20">
      <header className="w-full bg-white/50 backdrop-blur-md p-4 shadow-sm flex items-center justify-between z-[100]">
         <div className="flex items-center">
            <div className="bg-pink-500 text-white p-2 rounded-xl shadow-lg"><ChefHat size={24}/></div>
            <span className="font-bold text-2xl text-pink-600 ml-3 tracking-tight">いちごキッチン</span>
         </div>
         {stage !== GameStage.START && (
           <div className="bg-white/80 px-6 py-2 rounded-full border-2 border-pink-100 shadow-sm">
             <span className="text-pink-500 font-bold text-sm tracking-widest uppercase">Step {currentStepIdx + 1} / 9</span>
           </div>
         )}
      </header>

      <main className="flex-1 w-full flex items-start justify-center p-4 pt-10 min-h-[600px] relative z-0">
         {tableMatImage && <div className="absolute inset-0 opacity-40 pointer-events-none" style={{ backgroundImage: `url(${tableMatImage})`, backgroundSize: 'cover' }} />}
         <div className="relative z-10 w-full flex justify-center">
            <AnimatePresence mode="wait">
              <motion.div key={stage} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -30 }} transition={{ duration: 0.5 }}>
                {stage === GameStage.START && renderStart()}
                {stage === GameStage.MIX && renderMix()}
                {stage === GameStage.POUR && renderPour()}
                {stage === GameStage.BAKE && renderBake()}
                {stage === GameStage.FROST && renderFrost()}
                {stage === GameStage.DECORATE && renderDecorate()}
                {stage === GameStage.PLATE && renderPlate()}
                {stage === GameStage.CANDLES && renderCandles()}
                {stage === GameStage.LIGHT && renderLight()}
                {stage === GameStage.SHOWCASE && renderShowcase()}
                {stage === GameStage.FINISH && renderFinishCard()}
              </motion.div>
            </AnimatePresence>
         </div>
      </main>

      <AnimatePresence>
        {showGift && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }} 
            className="fixed inset-0 z-[2000] flex items-center justify-center bg-pink-100/40 backdrop-blur-2xl" 
            onClick={() => setShowGift(null)}
          >
             <motion.div 
               initial={{ scale: 0.3, rotate: -45, opacity: 0 }} 
               animate={{ scale: 1, rotate: 0, opacity: 1 }} 
               exit={{ scale: 1.5, opacity: 0 }} 
               transition={{ type: "spring", damping: 15, stiffness: 100 }}
               className="bg-white p-12 rounded-[4rem] shadow-[0_50px_100px_-20px_rgba(255,180,200,0.4)] border-[10px] border-white flex flex-col items-center relative overflow-hidden group"
             >
                <div className="absolute inset-0 bg-gradient-to-br from-pink-50 to-transparent opacity-50" />
                <motion.span 
                  animate={{ y: [0, -10, 0], scale: [1, 1.05, 1] }} 
                  transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }} 
                  className="text-[6rem] select-none leading-none drop-shadow-[0_20px_30px_rgba(0,0,0,0.1)] z-10"
                >
                  {showGift}
                </motion.span>
                <div className="mt-16 bg-pink-500/10 px-8 py-3 rounded-full flex items-center gap-3 animate-pulse z-10 border border-pink-200">
                  <Sparkles size={24} className="text-pink-400"/>
                  <span className="text-pink-500 font-black tracking-[0.5em] text-sm italic">UNLOCKED</span>
                </div>
                
                {/* Decorative particles */}
                <div className="absolute inset-0 pointer-events-none">
                  {[...Array(6)].map((_, i) => (
                    <motion.div 
                      key={i} 
                      animate={{ scale: [1, 1.5, 1], opacity: [0.3, 0.6, 0.3] }} 
                      transition={{ repeat: Infinity, duration: 2 + i, delay: i }}
                      className="absolute w-4 h-4 rounded-full bg-pink-200" 
                      style={{ top: `${Math.random()*100}%`, left: `${Math.random()*100}%` }} 
                    />
                  ))}
                </div>
             </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {dragItem && (
        <div className="fixed pointer-events-none z-[3000] text-8xl drop-shadow-[0_15px_30px_rgba(0,0,0,0.2)]" style={{ left: cursorPos.x, top: cursorPos.y, transform: 'translate(-50%, -50%) rotate(10deg)' }}>
           {dragItem.type === 'milk' && <span className="filter saturate-150">🥛</span>}
           {dragItem.type === 'fruit' && <span className="filter saturate-150">{FRUITS.find(f => f.id === dragItem.id)?.emoji}</span>}
           {dragItem.type === 'whisk' && <div className="scale-125"><WhiskTool /></div>}
           {dragItem.type === 'deco' && <span className="filter saturate-150 scale-125 inline-block">{dragItem.emoji}</span>}
           {dragItem.type === 'pipingBag' && <div className="scale-150 -rotate-12"><PipingBag isActive color={selectedFruit?.color || '#ffffff'} /></div>}
           {dragItem.type === 'plate' && <div className="bg-pink-100/90 backdrop-blur-sm px-8 py-4 rounded-2xl border-4 border-white shadow-2xl font-bold text-sm text-pink-600 scale-110 flex items-center justify-center"><Sparkles size={16} className="text-pink-400" /></div>}
           {dragItem.type === 'candle' && <div className="scale-125"><CandleAsset /></div>}
        </div>
      )}
    </div>
  );
};

export default App;
