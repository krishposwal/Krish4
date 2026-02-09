import React, { useState, useMemo, useEffect } from 'react';
import { GameAssets, GameState } from './types';
import AssetUploader from './components/AssetUploader';
import GameLoop from './components/GameLoop';
import Button from './components/Button';
import { 
  RotateCcw, 
  ImagePlus, 
  PlayCircle,
  ArrowLeft,
  User,
  ShieldCheck,
  Mail,
  ChevronLeft,
  Trophy,
  History,
  Info
} from 'lucide-react';

// Extend window interface for global ad functions
declare global {
  interface Window {
    gameRunning: boolean;
    showAd: () => void;
  }
}

const BackgroundAnimation: React.FC = () => {
  const stars = useMemo(() => {
    return Array.from({ length: 50 }).map((_, i) => ({
      id: i,
      top: `${Math.random() * 100}%`,
      left: `${Math.random() * 100}%`,
      size: `${Math.random() * 2 + 1}px`,
      duration: `${Math.random() * 3 + 2}s`,
    }));
  }, []);

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none bg-gradient-to-b from-slate-900 via-slate-950 to-black">
      {stars.map((star) => (
        <div
          key={star.id}
          className="star"
          style={{
            top: star.top,
            left: star.left,
            width: star.size,
            height: star.size,
            '--duration': star.duration,
          } as any}
        />
      ))}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-600/10 blur-[120px] rounded-full"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-600/10 blur-[120px] rounded-full"></div>
    </div>
  );
};

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.LANDING);
  const [assets, setAssets] = useState<GameAssets>({
    birdImageSrc: null,
    bgmSrc: null,
    gameOverSoundSrc: null,
  });
  const [lastScore, setLastScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [scoreHistory, setScoreHistory] = useState<number[]>([]);

  // Effect for initial page load ad and cleaning up ad flag
  useEffect(() => {
    const savedHighScore = localStorage.getItem('flappy_high_score');
    if (savedHighScore) setHighScore(parseInt(savedHighScore, 10));
    const savedHistory = localStorage.getItem('flappy_score_history');
    if (savedHistory) setScoreHistory(JSON.parse(savedHistory));

    // Show ad on page load
    if (typeof window.showAd === 'function') {
      window.showAd();
    }

    return () => {
      window.gameRunning = false;
    };
  }, []);

  // Synchronize global flag with gameState
  useEffect(() => {
    window.gameRunning = (gameState === GameState.PLAYING);
  }, [gameState]);

  const handleAssetsUploaded = (newAssets: GameAssets) => {
    setAssets(newAssets);
    setGameState(GameState.READY);
    setTimeout(() => {
      setGameState(GameState.PLAYING);
    }, 100);
  };

  const handleGameOver = (score: number) => {
    setLastScore(score);
    if (score > highScore) {
      setHighScore(score);
      localStorage.setItem('flappy_high_score', score.toString());
    }
    const newHistory = [score, ...scoreHistory].slice(0, 5);
    setScoreHistory(newHistory);
    localStorage.setItem('flappy_score_history', JSON.stringify(newHistory));
    
    // Set state to game over first
    setGameState(GameState.GAME_OVER);
    
    // Trigger ad after short delay to allow UI to render
    setTimeout(() => {
      if (typeof window.showAd === 'function') {
        window.showAd();
      }
    }, 100);
  };

  const handleRestart = () => {
    // Call ad on restart button click
    if (typeof window.showAd === 'function') {
      window.showAd();
    }
    
    setGameState(GameState.READY);
    setTimeout(() => {
      setGameState(GameState.PLAYING);
    }, 50);
  };

  const handleNewAssets = () => {
      setAssets({ birdImageSrc: null, bgmSrc: null, gameOverSoundSrc: null });
      setGameState(GameState.UPLOAD);
  };

  const showHomePage = () => setGameState(GameState.HOME);
  const showAboutPage = () => setGameState(GameState.ABOUT);
  const showPrivacyPage = () => setGameState(GameState.PRIVACY);
  const showContactPage = () => setGameState(GameState.CONTACT);
  const backToLanding = () => setGameState(GameState.LANDING);

  const PageLayout: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode }> = ({ title, icon, children }) => (
    <div className="flex flex-col h-[100dvh] w-full bg-slate-950 overflow-y-auto no-scrollbar">
      <div className="sticky top-0 z-20 bg-slate-950/80 backdrop-blur-md border-b border-white/5 px-6 py-4 flex items-center justify-between">
        <button onClick={backToLanding} className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors font-black text-[10px] uppercase tracking-widest">
          <ChevronLeft className="w-4 h-4" />
          <span>Back</span>
        </button>
        <div className="text-emerald-400 font-black uppercase tracking-[0.3em] text-[10px]">My Flappy Time</div>
        <div className="w-12"></div>
      </div>
      <div className="flex-1 p-6 md:p-16 max-w-3xl mx-auto w-full">
        <div className="mb-10 text-center md:text-left">
          <h1 className="text-4xl md:text-6xl font-black text-white mb-4 tracking-tighter flex items-center gap-4 justify-center md:justify-start">
            {icon}
            {title}
          </h1>
          <div className="h-1.5 w-20 bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full mx-auto md:mx-0"></div>
        </div>
        <div className="bg-white/5 rounded-[2.5rem] border border-white/10 p-8 md:p-12 shadow-2xl backdrop-blur-xl">
          {children}
        </div>
        <div className="mt-12 mb-12 flex justify-center">
          <Button onClick={backToLanding} variant="secondary" className="flex items-center gap-3 px-10 py-4 rounded-2xl">
            <ArrowLeft className="w-5 h-5" />
            Return to Menu
          </Button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="w-full h-[100dvh] bg-black relative selection:bg-emerald-500/30 overflow-hidden text-slate-200">
      {(gameState === GameState.LANDING) && (
        <div className="flex flex-col h-[100dvh] w-full relative overflow-hidden">
          <BackgroundAnimation />
          <div className="flex-1 flex flex-col items-center justify-center w-full z-10 p-8">
            <div className="animate-float-gentle mb-12 text-center pointer-events-none">
              <h1 className="text-6xl md:text-9xl font-black tracking-tighter shine-green-text leading-[0.9]">
                My Flappy <br className="block md:hidden" /> Time
              </h1>
              <div className="h-1 w-40 mx-auto bg-gradient-to-r from-transparent via-emerald-400 to-transparent rounded-full mt-4 opacity-40"></div>
              <p className="text-emerald-400/60 font-black uppercase tracking-[0.4em] text-[10px] mt-6">Creative Arcade Engine</p>
            </div>
            
            <div className="flex flex-col items-center gap-6 w-full max-w-xs">
              <Button onClick={() => setGameState(GameState.UPLOAD)} className="flex items-center gap-4 text-2xl px-12 py-7 rounded-[2rem] shadow-emerald-500/20 hover:scale-105 transition-all w-full justify-center">
                <PlayCircle className="w-7 h-7" />
                Play Game
              </Button>
              
              {highScore > 0 && (
                <div className="w-full bg-white/5 backdrop-blur-2xl border border-white/10 rounded-[2rem] p-6 flex flex-col gap-5 shadow-2xl">
                  <div className="flex items-center justify-between border-b border-white/5 pb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-yellow-400/10 rounded-full flex items-center justify-center">
                        <Trophy className="w-5 h-5 text-yellow-400" />
                      </div>
                      <span className="text-slate-400 font-black uppercase tracking-[0.2em] text-[10px]">Best Run</span>
                    </div>
                    <span className="text-3xl font-black text-white">{highScore}<span className="text-sm opacity-40 ml-1">m</span></span>
                  </div>
                  
                  {scoreHistory.length > 0 && (
                    <div className="space-y-3">
                      <div className="flex items-center gap-2 text-[10px] text-slate-500 font-black uppercase tracking-[0.2em]">
                        <History className="w-3.5 h-3.5" />
                        Log
                      </div>
                      <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                        {scoreHistory.map((s, i) => (
                          <div key={i} className="flex-shrink-0 bg-white/5 px-4 py-2.5 rounded-xl border border-white/5 text-xs font-black text-slate-400">
                            {s}m
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
          
          <div className="flex flex-col items-center gap-4 w-full text-center z-10 py-8 bg-black/40 backdrop-blur-3xl border-t border-white/5 mt-auto">
            <nav className="flex flex-wrap justify-center items-center gap-x-8 gap-y-2 text-[10px] uppercase tracking-[0.3em] font-black text-slate-500">
              <button onClick={showHomePage} className="hover:text-emerald-400 transition-colors">Home</button>
              <button onClick={showAboutPage} className="hover:text-emerald-400 transition-colors">About</button>
              <button onClick={showPrivacyPage} className="hover:text-emerald-400 transition-colors">Privacy</button>
              <button onClick={showContactPage} className="hover:text-emerald-400 transition-colors">Contact</button>
            </nav>
            <p className="text-[9px] text-slate-700 font-black uppercase tracking-widest">© 2025 MY FLAPPY TIME ENGINE</p>
          </div>
        </div>
      )}

      {gameState === GameState.HOME && <PageLayout title="Home" icon={<Info className="w-8 h-8 text-emerald-400" />}>
          <div className="space-y-6 text-slate-400 leading-relaxed text-base md:text-lg">
            <p><span className="text-white font-black uppercase tracking-wider">My Flappy Time</span> is a modern, high-performance web arcade engine designed for personalization.</p>
            <p>Upload any high-resolution image to transform it into your game avatar instantly. The environment responds to your choices, creating a unique nature-themed escape every time you play.</p>
          </div>
      </PageLayout>}
      
      {gameState === GameState.ABOUT && <PageLayout title="The Engine" icon={<User className="w-8 h-8 text-emerald-400" />}>
          <div className="space-y-6 text-slate-400 leading-relaxed text-base md:text-lg">
            <p>Our goal was to merge classic flappy mechanics with a "World-Class" aesthetic. From parallax hills to dynamic sunrays, every pixel is optimized for mobile immersion.</p>
          </div>
      </PageLayout>}

      {gameState === GameState.PRIVACY && <PageLayout title="Data Security" icon={<ShieldCheck className="w-8 h-8 text-emerald-400" />}>
          <div className="space-y-6 text-slate-400 leading-relaxed text-base md:text-lg">
            <p>We respect your privacy. <span className="text-white font-bold">Local-First processing</span> means your assets never leave your device. We use your browser's local storage solely for high scores and your session state.</p>
          </div>
      </PageLayout>}

      {gameState === GameState.CONTACT && <PageLayout title="Reach Out" icon={<Mail className="w-8 h-8 text-emerald-400" />}>
          <div className="space-y-6 text-slate-400 leading-relaxed text-base md:text-lg">
            <div className="p-6 bg-white/5 rounded-2xl border border-white/5 inline-block">
              <p className="font-black text-white text-xl">krishgurjar2026@gmail.com</p>
            </div>
            <p>Feedback? Bug reports? Custom engine requests? We're listening.</p>
          </div>
      </PageLayout>}

      {gameState === GameState.UPLOAD && <AssetUploader onComplete={handleAssetsUploaded} />}
      {gameState === GameState.PLAYING && (
        <div className="fixed inset-0 w-full h-full bg-black z-[50]">
          <GameLoop assets={assets} onGameOver={handleGameOver} />
        </div>
      )}

      {gameState === GameState.GAME_OVER && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 backdrop-blur-2xl p-8">
          <div className="bg-slate-900/40 p-10 md:p-14 rounded-[3.5rem] border border-white/10 shadow-[0_0_100px_rgba(0,0,0,0.5)] max-w-[400px] w-full text-center space-y-10 animate-in fade-in zoom-in duration-300">
             <div className="space-y-2">
                 <h2 className="text-5xl font-black text-white tracking-tighter uppercase italic">Crash!</h2>
                 <div className="py-4 space-y-10">
                     <div>
                        <p className="text-slate-500 uppercase text-[10px] font-black tracking-[0.5em] mb-2">Distance Traveled</p>
                        <p className="text-8xl font-black text-transparent bg-clip-text bg-gradient-to-br from-emerald-400 via-teal-400 to-emerald-600 drop-shadow-2xl">
                          {lastScore}<span className="text-2xl ml-1 font-bold">m</span>
                        </p>
                     </div>
                     <div className="flex items-center justify-between bg-white/5 px-8 py-5 rounded-3xl border border-white/5 shadow-inner">
                        <div className="flex items-center gap-3">
                           <Trophy className="w-5 h-5 text-yellow-400" />
                           <span className="text-[10px] text-slate-400 font-black uppercase tracking-[0.3em]">All-Time Best</span>
                        </div>
                        <span className="text-2xl font-black text-white">{highScore}m</span>
                     </div>
                 </div>
             </div>
             <div className="space-y-4">
                 <Button onClick={handleRestart} fullWidth className="flex items-center justify-center gap-3 py-6 text-xl rounded-3xl active:scale-95 transition-all"><RotateCcw className="w-6 h-6" />Respawn</Button>
                 <Button onClick={handleNewAssets} variant="secondary" fullWidth className="flex items-center justify-center gap-2 py-5 text-slate-400 text-xs font-black uppercase tracking-widest rounded-2xl bg-white/5 border border-white/5"><ImagePlus className="w-4 h-4" />Change Character</Button>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;