import { createSignal, onMount, onCleanup, For, Show } from 'solid-js';

export default function Muyu() {
  const [count, setCount] = createSignal(0);
  const [audioContext, setAudioContext] = createSignal<AudioContext | null>(null);
  const [animations, setAnimations] = createSignal<{id: number, text: string}[]>([]);
  const [isAuto, setIsAuto] = createSignal(false);
  let autoInterval: any = null;

  // Try to load count from localStorage
  onMount(() => {
    const saved = localStorage.getItem('muyu-count');
    if (saved) setCount(parseInt(saved, 10));

    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioContext) {
      setAudioContext(new AudioContext());
    }

    window.addEventListener('keydown', handleKeydown);
  });

  onCleanup(() => {
    window.removeEventListener('keydown', handleKeydown);
    if (autoInterval) clearInterval(autoInterval);
  });

  const handleKeydown = (e: KeyboardEvent) => {
    if (e.code === 'Space') {
      e.preventDefault(); // Prevent scrolling
      knock();
    }
  };

  const playSound = () => {
    const ctx = audioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume();

    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    // Wooden fish sound simulation
    // High pitch, short decay
    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, t);
    osc.frequency.exponentialRampToValueAtTime(100, t + 0.1);

    gain.gain.setValueAtTime(0.5, t);
    gain.gain.exponentialRampToValueAtTime(0.01, t + 0.1);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(t);
    osc.stop(t + 0.1);
  };

  const knock = () => {
    setCount(c => {
      const newCount = c + 1;
      localStorage.setItem('muyu-count', newCount.toString());
      return newCount;
    });
    playSound();

    // Add floating text
    const id = Date.now() + Math.random();
    setAnimations(prev => [...prev, { id, text: '功德 +1' }]);

    // Clean up animation after it finishes
    setTimeout(() => {
      setAnimations(prev => prev.filter(a => a.id !== id));
    }, 1000);
  };

  const toggleAuto = () => {
    if (isAuto()) {
      clearInterval(autoInterval);
      setIsAuto(false);
    } else {
      setIsAuto(true);
      autoInterval = setInterval(() => {
        knock();
      }, 1000); // 1 beat per second
    }
  };

  const resetCount = () => {
    if (confirm('Reset merit?')) {
        setCount(0);
        localStorage.setItem('muyu-count', '0');
    }
  }

  return (
    <div class="flex flex-col items-center justify-center gap-8 py-10 select-none">
      <h1 class="text-4xl font-bold">功德: {count()}</h1>

      <div
        class="relative cursor-pointer transition-transform active:scale-95 touch-manipulation"
        onClick={() => knock()}
      >
        {/* Wooden Fish SVG */}
        <svg width="200" height="200" viewBox="0 0 200 200" class="drop-shadow-xl">
           <path d="M100 20
                    C 160 20, 190 60, 190 110
                    C 190 160, 160 190, 100 190
                    C 40 190, 10 160, 10 110
                    C 10 60, 40 20, 100 20 Z"
                 fill="#8B4513" stroke="#5D4037" stroke-width="5" />
           <circle cx="140" cy="110" r="15" fill="#3E2723" />
           <path d="M 30 110 Q 100 140 170 110" stroke="#3E2723" stroke-width="5" fill="none" />
           <path d="M 100 20 L 100 50" stroke="#5D4037" stroke-width="5" />
        </svg>

        {/* Floating Text Container */}
        <div class="absolute top-0 left-0 w-full h-full pointer-events-none overflow-visible">
            <For each={animations()}>
              {(anim) => (
                <div
                  class="absolute top-0 left-1/2 text-2xl font-bold text-white whitespace-nowrap"
                  style={{
                      transform: 'translateX(-50%)',
                      animation: 'float-up 0.8s ease-out forwards'
                  }}
                >
                  {anim.text}
                </div>
              )}
            </For>
        </div>
      </div>

      <div class="flex gap-4">
        <button
            class="px-6 py-2 bg-slate-200 dark:bg-slate-700 rounded-lg hover:bg-slate-300 dark:hover:bg-slate-600 transition-colors"
            onClick={toggleAuto}
        >
            {isAuto() ? '停止自动 (Stop Auto)' : '自动敲击 (Auto)'}
        </button>
         <button
            class="px-6 py-2 bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200 rounded-lg hover:bg-red-200 dark:hover:bg-red-800 transition-colors"
            onClick={resetCount}
        >
            重置 (Reset)
        </button>
      </div>

      <p class="text-sm opacity-50">按下空格键或点击木鱼 (Press Space or Click)</p>
    </div>
  );
}
