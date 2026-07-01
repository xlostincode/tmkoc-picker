import { useEffect, useState } from 'react';
import { loadCatalog } from './lib/catalog';
import { pickEpisode } from './lib/picker';
import { Button } from './components/ui/button';
import { Slider } from './components/ui/slider';
import { Input } from './components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from './components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from './components/ui/dropdown-menu';

const MODES = [
  'Random',
  'Most Liked',
  'Least Liked',
  'Most Viewed',
  'Least Viewed',
  'Most Commented',
  'Least Commented',
];

function App() {
  const [activeTab, setActiveTab] = useState(() => {
    return localStorage.getItem('tmkoc-picker:activeTab') || 'Random';
  });
  const [fromVal, setFromVal] = useState(() => {
    const saved = localStorage.getItem('tmkoc-picker:fromVal');
    return saved !== null ? Number(saved) : 1;
  });
  const [toVal, setToVal] = useState(() => {
    const saved = localStorage.getItem('tmkoc-picker:toVal');
    return saved !== null ? Number(saved) : 4633;
  });
  const [cutoffVal, setCutoffVal] = useState(() => {
    const saved = localStorage.getItem('tmkoc-picker:cutoffVal');
    return saved !== null ? Number(saved) : 2500;
  });
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('tmkoc-picker:isDarkMode');
    return saved !== null ? saved === 'true' : true;
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    localStorage.setItem('tmkoc-picker:activeTab', activeTab);
  }, [activeTab]);

  useEffect(() => {
    localStorage.setItem('tmkoc-picker:fromVal', String(fromVal));
  }, [fromVal]);

  useEffect(() => {
    localStorage.setItem('tmkoc-picker:toVal', String(toVal));
  }, [toVal]);

  useEffect(() => {
    localStorage.setItem('tmkoc-picker:cutoffVal', String(cutoffVal));
  }, [cutoffVal]);

  useEffect(() => {
    localStorage.setItem('tmkoc-picker:isDarkMode', String(isDarkMode));
  }, [isDarkMode]);

  useEffect(() => {
    loadCatalog().catch((error) => {
      console.error('Failed to preload catalog', error);
    });
  }, []);

  useEffect(() => {
    const root = window.document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [isDarkMode]);

  const handleWatchEpisode = async () => {
    setIsLoading(true);
    try {
      const result = await pickEpisode(activeTab, fromVal, toVal, cutoffVal);
      if (!result.episode || !result.episode.url) {
        alert('No episode found for the selected options. Try different settings.');
        return;
      }
      window.open(result.episode.url, '_blank', 'noopener,noreferrer');
    } catch (error) {
      console.error(error);
      alert('Something went wrong while picking an episode. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const getModeText = () => {
    switch (activeTab) {
      case 'Random':
        return `Pick a random episode between Ep. ${fromVal} and Ep. ${toVal}`;
      case 'Most Viewed':
        return `Pick a random episode from the top ${cutoffVal} most viewed episodes`;
      case 'Least Viewed':
        return `Pick a random episode from the top ${cutoffVal} least viewed episodes`;
      case 'Most Liked':
        return `Pick a random episode from the top ${cutoffVal} most liked episodes`;
      case 'Least Liked':
        return `Pick a random episode from the top ${cutoffVal} least liked episodes`;
      case 'Most Commented':
        return `Pick a random episode from the top ${cutoffVal} most commented episodes`;
      case 'Least Commented':
        return `Pick a random episode from the top ${cutoffVal} least commented episodes`;
      default:
        return '';
    }
  };

  return (
    <div
      className={`${isDarkMode ? 'dark' : ''} relative min-h-screen w-full flex flex-col justify-center items-center px-4 py-6 sm:py-10`}
      style={{ backgroundImage: "url('/images/gd_bg.webp')", backgroundSize: 'cover', backgroundPosition: 'center' }}
    >
      {/* Backdrop blur overlay */}
      <div className="absolute inset-0 backdrop-blur-sm bg-white/30 dark:bg-black/40 transition-colors duration-300" />
      <main className="relative z-10 w-full max-w-[600px] bg-white dark:bg-slate-800 rounded-xl shadow-[0_20px_40px_rgba(245,158,11,0.15)] dark:shadow-[0_20px_40px_rgba(0,0,0,0.45)] border-[4px] sm:border-[8px] border-white dark:border-slate-800 p-5 sm:p-10 text-center transition-all duration-300">

        {/* Header Row */}
        <div className="flex justify-between items-center mb-6 gap-4">
          <h1 className="text-lg sm:text-[22px] md:text-[26px] font-bold text-amber-900 dark:text-slate-100 flex items-center gap-2 text-left m-0">
            <span>TMKOC Episode Picker</span>
            <span>🎬</span>
          </h1>
          <div className="flex items-center gap-2 shrink-0">
            <Dialog>
              <DialogTrigger asChild>
                <Button
                  variant="ghost"
                  className="rounded-md px-3 py-1.5 sm:px-4 sm:py-2 text-sm sm:text-base text-indigo-500 hover:bg-indigo-100 hover:text-indigo-700 bg-white/50 shadow-sm border border-indigo-100 dark:bg-slate-800/50 dark:border-slate-700 dark:hover:bg-slate-800 dark:text-indigo-400"
                >
                  <span className="font-bold text-md">Help</span>
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle className="text-xl text-indigo-500">How to use TMKOC Picker?</DialogTitle>
                  <DialogDescription className="text-gray-600 dark:text-gray-400 mt-2 space-y-3">
                    <p>Do you ever sit down to eat but can't decide which TMKOC episode to watch? Well, you've come to the right place!</p>
                    <p><strong>1. Random:</strong> Pick a truly random episode within the range you select using the slider.</p>
                    <p><strong>2. Metrics (Most Liked, etc.):</strong> Discover top episodes based on Youtube statistics! Use the <em>Cut Off</em> slider to narrow down the selection pool (e.g. searching only within the Top 50 most viewed).</p>
                    <p className="pt-2 italic text-sm"><strong>Hit 'Watch Episode' and enjoy!</strong></p>
                    <p className="pt-2 italic text-sm">Currently, this website tracks episode 1 to 4633 of TMKOC and more will be added soon.</p>
                  </DialogDescription>
                </DialogHeader>
              </DialogContent>
            </Dialog>

            <Button
              onClick={() => setIsDarkMode((prev) => !prev)}
              variant="secondary"
              size="icon"
              className="bg-amber-100 dark:bg-slate-700 hover:bg-amber-200 dark:hover:bg-slate-600 text-amber-900 dark:text-slate-100 w-11 h-11 rounded-md cursor-pointer flex items-center justify-center shrink-0 border-0 transition-all duration-[250ms] hover:scale-110 shadow-none"
              aria-label="Toggle theme"
              title="Toggle theme"
            >
              {isDarkMode ? '☀️' : '🌙'}
            </Button>
          </div>
        </div>

        {/* Modes Select - Desktop Tab Pills vs Mobile Custom Dropdown Menu */}
        <div className="relative mb-8 w-full flex justify-center">
          {/* Desktop view: Pill row layout */}
          <div className="hidden md:flex md:flex-wrap md:justify-center gap-2.5 w-full">
            {MODES.map((mode) => (
              <Button
                key={mode}
                onClick={() => setActiveTab(mode)}
                variant={activeTab === mode ? 'default' : 'secondary'}
                className={`h-auto font-bold px-[18px] py-2.5 rounded-full cursor-pointer transition-all duration-200 border-0 shadow-none
                  ${activeTab === mode
                    ? 'bg-amber-400 text-amber-800 shadow-[0_6px_12px_rgba(245,158,11,0.3)] hover:bg-amber-500'
                    : 'bg-amber-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 hover:bg-amber-200 dark:hover:bg-slate-600 hover:text-amber-900 dark:hover:text-slate-100 hover:-translate-y-px'
                  }`}
              >
                {mode}
              </Button>
            ))}
          </div>

          {/* Mobile view: Compact select dropdown showing only active mode with menu indicator */}
          <div className="flex md:hidden flex-col items-center w-full max-w-[280px]">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="default"
                  className="w-full h-auto font-bold px-[18px] py-3 rounded-full cursor-pointer transition-all duration-200 border-0 bg-amber-400 text-amber-800 shadow-[0_6px_12px_rgba(245,158,11,0.3)] hover:bg-amber-500 flex items-center justify-between gap-2"
                >
                  <span>{activeTab}</span>
                  <span className="text-[10px]">▼</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-[280px] bg-white dark:bg-slate-800 border-2 border-amber-200 dark:border-slate-700 rounded-xl p-1 shadow-xl z-20 flex flex-col gap-0.5 mt-1 overflow-hidden">
                {MODES.map((mode) => (
                  <DropdownMenuItem
                    key={mode}
                    onClick={() => setActiveTab(mode)}
                    className={`w-full text-center justify-center px-5 py-3 text-sm font-bold transition-colors border-0 cursor-pointer rounded-lg
                      ${activeTab === mode
                        ? 'bg-amber-100 dark:bg-slate-700 text-amber-900 dark:text-slate-100'
                        : 'bg-transparent text-slate-500 dark:text-slate-400 hover:bg-amber-50/50 dark:hover:bg-slate-700/40 hover:text-amber-950 dark:hover:text-slate-200'
                      }`}
                  >
                    {mode}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Controls Card */}
        <div className="bg-amber-50 dark:bg-[#0f172a] rounded-md p-6 mb-8 border-2 border-dashed border-amber-200 dark:border-slate-700 transition-all duration-300">
          {activeTab === 'Random' ? (
            <>
              <div className="text-[15px] font-bold text-slate-400 dark:text-slate-500 mb-2 uppercase tracking-wide">
                Set Episode Range
              </div>
              <div className="flex justify-center gap-5 mb-6">
                <div className="bg-white dark:bg-slate-800 border bg-clip-padding border-amber-200 dark:border-slate-600 rounded-sm p-2.5 flex-1 max-w-[140px] transition-all duration-300 flex flex-col items-center">
                  <div className="text-[11px] font-bold uppercase text-slate-400 dark:text-slate-500 mb-0.5 select-none">From</div>
                  <div className="flex items-center text-xl font-bold text-amber-900 dark:text-slate-100">
                    <span className="text-sm text-slate-400 dark:text-slate-500 mr-2 select-none">Ep.</span>
                    <Input
                      type="number"
                      min={1}
                      max={toVal - 1}
                      value={fromVal}
                      onChange={(e) => {
                        const val = Math.max(1, Math.min(Number(e.target.value), toVal - 1));
                        setFromVal(val);
                      }}
                      className="w-16 h-7 text-center font-bold text-amber-900 dark:text-slate-100 border-0 bg-transparent p-0 focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:border-0 shadow-none text-xl select-all [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none [appearance:textfield]"
                    />
                  </div>
                </div>
                <div className="bg-white dark:bg-slate-800 border bg-clip-padding border-amber-200 dark:border-slate-600 rounded-sm p-2.5 flex-1 max-w-[140px] transition-all duration-300 flex flex-col items-center">
                  <div className="text-[11px] font-bold uppercase text-slate-400 dark:text-slate-500 mb-0.5 select-none">Till</div>
                  <div className="flex items-center text-xl font-bold text-amber-900 dark:text-slate-100">
                    <span className="text-sm text-slate-400 dark:text-slate-500 mr-2 select-none">Ep.</span>
                    <Input
                      type="number"
                      min={fromVal + 1}
                      max={4633}
                      value={toVal}
                      onChange={(e) => {
                        const val = Math.max(fromVal + 1, Math.min(Number(e.target.value), 4633));
                        setToVal(val);
                      }}
                      className="w-16 h-7 text-center font-bold text-amber-900 dark:text-slate-100 border-0 bg-transparent p-0 focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:border-0 shadow-none text-xl select-all [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none [appearance:textfield]"
                    />
                  </div>
                </div>
              </div>

              {/* Dual Range Slider using Shadcn Slider */}
              <div className="py-2.5">
                <Slider
                  min={1}
                  max={4633}
                  step={1}
                  value={[fromVal, toVal]}
                  onValueChange={([newFrom, newTo]) => {
                    setFromVal(newFrom);
                    setToVal(newTo);
                  }}
                  className="w-full cursor-pointer h-2"
                  trackClassName="bg-amber-100 dark:bg-slate-700/60 h-2"
                  rangeClassName="bg-amber-400"
                  thumbClassName="border-4 border-white dark:border-slate-800 bg-amber-400 size-6 shadow-[0_4px_10px_rgba(245,158,11,0.4)]"
                />
              </div>
            </>
          ) : (
            <>
              <div className="text-[15px] font-bold text-slate-400 dark:text-slate-500 mb-2 uppercase tracking-wide">
                Filter episodes by cutoff value
              </div>
              <div className="flex justify-center gap-5 mb-6">
                <div className="bg-white dark:bg-slate-800 border bg-clip-padding border-amber-200 dark:border-slate-600 rounded-sm p-2.5 flex-1 max-w-[180px] transition-all duration-300 flex flex-col items-center">
                  <div className="text-[11px] font-bold uppercase text-slate-400 dark:text-slate-500 mb-0.5 select-none">{activeTab} Cutoff</div>
                  <div className="flex items-center text-xl font-bold text-amber-900 dark:text-slate-100">
                    <span className="text-sm text-slate-400 dark:text-slate-500 mr-2 select-none">Ep.</span>
                    <Input
                      type="number"
                      min={1}
                      max={4633}
                      value={cutoffVal}
                      onChange={(e) => {
                        const val = Math.max(1, Math.min(Number(e.target.value), 4633));
                        setCutoffVal(val);
                      }}
                      className="w-16 h-7 text-center font-bold text-amber-900 dark:text-slate-100 border-0 bg-transparent p-0 focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:border-0 shadow-none text-xl select-all [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none [appearance:textfield]"
                    />
                  </div>
                </div>
              </div>

              {/* Single Slider using Shadcn Slider */}
              <div className="py-2.5">
                <Slider
                  min={1}
                  max={4633}
                  step={1}
                  value={[cutoffVal]}
                  onValueChange={([newCutoff]) => setCutoffVal(newCutoff)}
                  className="w-full cursor-pointer h-2"
                  trackClassName="bg-amber-100 dark:bg-slate-700/60 h-2"
                  rangeClassName="bg-amber-400"
                  thumbClassName="border-4 border-white dark:border-slate-800 bg-amber-400 size-6 shadow-[0_4px_10px_rgba(245,158,11,0.4)]"
                />
              </div>
            </>
          )}
        </div>

        {/* Mode description */}
        <p className="text-[13px] font-medium text-slate-400 dark:text-slate-500 text-center italic mb-4 leading-relaxed opacity-85">
          {getModeText()}
        </p>

        {/* Watch Button */}
        <Button
          onClick={handleWatchEpisode}
          disabled={isLoading}
          variant="default"
          size="lg"
          className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold h-14 rounded-md cursor-pointer shadow-[0_8px_20px_rgba(16,185,129,0.3)] hover:shadow-[0_12px_24px_rgba(16,185,129,0.4)] transition-all duration-[250ms] flex items-center justify-center gap-2.5 hover:scale-[1.03] hover:-translate-y-0.5 active:scale-[0.98] active:translate-y-px disabled:opacity-60 disabled:cursor-not-allowed border-0 text-xl"
        >
          <span>{isLoading ? 'Finding episode...' : 'Watch Episode!'}</span>
          <span>📺</span>
        </Button>
      </main>

      {/* Footer */}
      <footer className="relative z-10 mt-8 text-sm font-medium text-slate-600 dark:text-slate-200">
        Made with ❤️ by{' '}
        <a href="https://github.com/xlostincode" target="_blank" rel="noreferrer" className="text-amber-900 dark:text-slate-100 no-underline font-bold hover:underline">
          Vihar
        </a>{' '}
        •{' '}
        <a href="https://github.com/xlostincode/tmkoc-picker" target="_blank" rel="noreferrer" className="text-amber-900 dark:text-slate-100 no-underline font-bold hover:underline">
          Source code
        </a>
      </footer>
    </div>
  );
}

export default App;
