import { createSignal, createEffect, onMount, onCleanup, For } from 'solid-js';
import { createStore, unwrap } from 'solid-js/store';
import Chart from 'chart.js/auto';

// Utils & Constants
import { 
  FPS, TANK_CAPACITY, LIFESPAN_MIN, LIFESPAN_MAX, BREADCRUMB_LIFESPAN 
} from './utils/constants';
import { 
  hexToRgb, getRandomColor 
} from './utils/colors';
import { 
  mutateChannel, blendHexColors, calculateTraitsFromDNA, 
  determinePredator, calculateStrokeStyle 
} from './utils/biology';
import { 
  formatTime, exportCSV 
} from './utils/data';

// Components
import { 
  GovernancePanel, SpeciesCard, GenomeLegend, 
  BioBeaconHUD, MissionControl, TankView, ExperimentReport 
} from './components';

import './App.css';

function App() {
  const [appPhase, setAppPhase] = createSignal('setup'); 
  const [dots, setDots] = createStore([]);
  const [breadcrumbs, setBreadcrumbs] = createStore([]);
  const [now, setNow] = createSignal(Date.now());
  const [isHudMinimized, setIsHudMinimized] = createSignal(false);
  const [mutationRate, setMutationRate] = createSignal(0.04);
  const [gestationSeconds, setGestationSeconds] = createSignal(12);
  const [isPrimordial, setIsPrimordial] = createSignal(true);
  
  const [activeBeacon, setActiveBeacon] = createSignal(null);
  const [beaconCooldown, setBeaconCooldown] = createSignal(0);
  const [targetChannel, setTargetChannel] = createSignal('g');
  const [placementMode, setPlacementMode] = createSignal(null); 
  const [mousePos, setMousePos] = createSignal({ x: 0, y: 0 });
  const [tankBrightness, setTankBrightness] = createSignal(0);
  const [tankHue, setTankHue] = createSignal(220); // Default to deep blue
  const [sporeCount, setSporeCount] = createSignal(100);
  const [ecosystemName, setEcosystemName] = createSignal(`Circle Tank [${new Date().toLocaleTimeString()}]`);

  createEffect(() => {
    // Dynamic HSL coloring based on user-controlled hue and brightness
    const lightness = 12 + (15 * tankBrightness()); // Ranges from 12% to 27% lightness
    document.body.style.backgroundColor = `hsl(${tankHue()}, 40%, ${lightness}%)`;
  });

  const [recipes, setRecipes] = createStore([
    { id: 1, fillColor: getRandomColor(), strokeColor: getRandomColor(), alpha: 0.9, spawnCount: 25, membraneType: 'solid' },
    { id: 2, fillColor: getRandomColor(), strokeColor: getRandomColor(), alpha: 0.9, spawnCount: 25, membraneType: 'segmented' },
    { id: 3, fillColor: getRandomColor(), strokeColor: getRandomColor(), alpha: 0.9, spawnCount: 25, membraneType: 'porous' },
    { id: 4, fillColor: getRandomColor(), strokeColor: getRandomColor(), alpha: 0.9, spawnCount: 25, membraneType: 'vibrating' },
  ]);

  const [stats, setStats] = createStore({
    startTime: 0,
    endTime: 0,
    totalBirths: 0,
    totalDeaths: 0,
    peakPopulation: 0,
    endCause: null 
  });

  const [timeSeriesData, setTimeSeriesData] = createSignal([]);
  let animationFrameId;
  let chartInstance;
  let chartCanvasRef;
  let frameCounter = 0;

  onMount(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);

    // Issue 2: Escape key cancels beacon placement mode
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && placementMode()) setPlacementMode(null);
    };
    window.addEventListener('keydown', handleKeyDown);

    onCleanup(() => {
      clearInterval(timer);
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('keydown', handleKeyDown);
    });
  });

  const rerollGenetics = (index) => {
    const membraneKeys = ['solid', 'segmented', 'porous', 'vibrating'];
    setRecipes(index, { 
      fillColor: getRandomColor(), 
      strokeColor: getRandomColor(),
      alpha: parseFloat((0.2 + Math.random() * 0.8).toFixed(2)),
      membraneType: membraneKeys[Math.floor(Math.random() * membraneKeys.length)]
    });
  };

  const addSpecies = () => {
    if (recipes.length < 8) {
      const id = Math.max(...recipes.map(r => r.id), 0) + 1;
      const membraneKeys = ['solid', 'segmented', 'porous', 'vibrating'];
      setRecipes([...recipes, { 
        id, 
        fillColor: getRandomColor(), 
        strokeColor: getRandomColor(), 
        alpha: 0.9, 
        spawnCount: 25,
        membraneType: membraneKeys[Math.floor(Math.random() * membraneKeys.length)]
      }]);
    }
  };

  const removeSpecies = (id) => {
    setRecipes(recipes.filter(r => r.id !== id));
  };

  const getTotalSpawnCount = () => recipes.reduce((sum, r) => sum + r.spawnCount, 0);

  const saveEcosystem = () => {
    const state = {
      saveVersion: "2.0.0",
      ecosystemName: ecosystemName(),
      dots: unwrap(dots),
      breadcrumbs: unwrap(breadcrumbs),
      recipes: unwrap(recipes),
      mutationRate: mutationRate(),
      gestationSeconds: gestationSeconds(),
      isPrimordial: isPrimordial(),
      tankBrightness: tankBrightness(),
      tankHue: tankHue(),
      sporeCount: sporeCount(),
      stats: unwrap(stats),
      timeSeriesData: timeSeriesData(),
      timestamp: Date.now()
    };
    const stateJson = JSON.stringify(state);
    const safeName = ecosystemName().replace(/[^a-z0-9]/gi, '_').toLowerCase();
    
    import('@tauri-apps/plugin-dialog').then(({ save }) => {
      import('@tauri-apps/plugin-fs').then(({ writeTextFile }) => {
        save({
          filters: [{ name: 'JSON', extensions: ['json'] }],
          defaultPath: `${safeName}.json`
        }).then(filePath => {
          if (filePath) {
            writeTextFile(filePath, stateJson)
              .then(() => console.log('State saved successfully'))
              .catch(err => console.error('Failed to save state:', err));
          }
        }).catch(err => console.error('Dialog error:', err));
      }).catch(err => console.error('FS API error:', err));
    }).catch(err => {
      const blob = new Blob([stateJson], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${safeName}.json`;
      a.click();
    });
  };

  const loadEcosystem = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        const state = JSON.parse(event.target.result);
        if (state.ecosystemName) setEcosystemName(state.ecosystemName);
        setDots(state.dots);
        setBreadcrumbs(state.breadcrumbs);
        setRecipes(state.recipes);
        setMutationRate(state.mutationRate || 0.04);
        setGestationSeconds(state.gestationSeconds || 12);
        setIsPrimordial(state.isPrimordial !== undefined ? state.isPrimordial : true);
        if (state.tankBrightness !== undefined) setTankBrightness(state.tankBrightness);
        if (state.tankHue !== undefined) setTankHue(state.tankHue);
        if (state.sporeCount !== undefined) setSporeCount(state.sporeCount);
        setStats(state.stats);
        setTimeSeriesData(state.timeSeriesData);
        setAppPhase('running');
        requestAnimationFrame(updatePhysics);
      };
      reader.readAsText(file);
    };
    input.click();
  };

  const inoculateTank = () => {
    setDots([]);
    setBreadcrumbs([]);
    setTimeSeriesData([]);
    setStats({ startTime: Date.now(), endTime: 0, totalBirths: 0, totalDeaths: 0, peakPopulation: 0, endCause: null });
    
    let totalToSpawn = getTotalSpawnCount();
    if (totalToSpawn > TANK_CAPACITY) totalToSpawn = TANK_CAPACITY;

    // Ancestral Spores (Starter Breadcrumbs)
    const newBreadcrumbs = [];
    if (isPrimordial() && sporeCount() > 0) {
      for (let i = 0; i < sporeCount(); i++) {
        newBreadcrumbs.push({
          id: Math.random().toString(36).substr(2, 9),
          x: Math.random() * window.innerWidth,
          y: Math.random() * window.innerHeight,
          radius: 2 + Math.random() * 2,
          fillColor: '#818cf8',
          strokeColor: '#e0e6f0',
          alpha: 0.6,
          age: 0,
          maxLifespan: 1200 // Spores last a long time (20 seconds) to ensure they are found
        });
      }
    }
    setBreadcrumbs(newBreadcrumbs);

    const newDots = [];
    recipes.forEach(recipe => {
      const count = recipe.spawnCount;
      const traits = calculateTraitsFromDNA(recipe.fillColor, recipe.alpha, recipe.membraneType);
      const isPredator = determinePredator(recipe.fillColor, recipe.alpha);
      const strokeDasharray = calculateStrokeStyle(recipe.membraneType);

      for (let i = 0; i < count; i++) {
        if (newDots.length >= TANK_CAPACITY) break;
        
        const ageOffset = isPrimordial() ? Math.random() * (LIFESPAN_MAX * 0.4) : 0;
        const geneticMaxRadius = 10 + (recipe.alpha * 12);

        newDots.push({
          id: Math.random().toString(36).substr(2, 9),
          speciesId: recipe.id,
          generation: 1,
          x: Math.random() * window.innerWidth,
          y: Math.random() * window.innerHeight,
          vx: (Math.random() - 0.5) * 2,
          vy: (Math.random() - 0.5) * 2,
          radius: 5, 
          maxRadius: geneticMaxRadius,
          fillColor: recipe.fillColor,
          strokeColor: recipe.strokeColor,
          alpha: recipe.alpha,
          age: ageOffset,
          maxLifespan: LIFESPAN_MIN + (Math.random() * (LIFESPAN_MAX - LIFESPAN_MIN)) + (recipe.alpha * 120 * FPS),
          isPregnant: false,
          gestationTimer: 0,
          pregnancyCooldown: 0, // S2: initialize refractory counter
          ...traits,
          isPredator,
          strokeWidth: isPredator ? 3 : 1.5,
          strokeDasharray,
          membraneType: recipe.membraneType
        });
      }
    });

    setDots(newDots);
    setAppPhase('running');
    requestAnimationFrame(updatePhysics);
  };

  const endExperiment = (cause) => {
    cancelAnimationFrame(animationFrameId);
    setStats('endTime', Date.now());
    setStats('endCause', cause);
    setAppPhase('report');
    setTimeout(renderChart, 100); 
  };

  const renderChart = () => {
    if (chartInstance) chartInstance.destroy();
    if (!chartCanvasRef) return;
    const ctx = chartCanvasRef.getContext('2d');
    const data = timeSeriesData();
    
    chartInstance = new Chart(ctx, {
      type: 'line',
      data: {
        labels: data.map(d => formatTime(d.elapsedSeconds * 1000)),
        datasets: [
          {
            label: 'Total Population',
            data: data.map(d => d.totalPopulation),
            borderColor: '#818cf8',
            backgroundColor: 'rgba(129, 140, 248, 0.1)',
            fill: true,
            tension: 0.4
          },
          {
            label: 'Avg Generation',
            data: data.map(d => d.avgGeneration),
            borderColor: '#10b981',
            yAxisID: 'y1',
            tension: 0.4
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        scales: {
          y: { beginAtZero: true, grid: { color: 'rgba(255,255,255,0.05)' } },
          y1: { position: 'right', beginAtZero: true, grid: { drawOnChartArea: false } },
          x: { grid: { display: false } }
        },
        plugins: { legend: { labels: { color: '#a0abbf' } } }
      }
    });
  };

  const updatePhysics = () => {
    if (appPhase() !== 'running') return;
    frameCounter++;

    const width = window.innerWidth;
    const height = window.innerHeight;
    const nextDots = [];
    const nextBreadcrumbs = [];
    
    if (activeBeacon()) {
      setActiveBeacon(prev => {
        if (prev.timeLeft <= 1) return null;
        return { ...prev, timeLeft: prev.timeLeft - 1 };
      });
    }
    if (beaconCooldown() > 0) setBeaconCooldown(prev => prev - 1);

    breadcrumbs.forEach(crumb => {
      if (crumb.age < crumb.maxLifespan) {
        nextBreadcrumbs.push({ ...crumb, age: crumb.age + 1 });
      }
    });

    let sumGen = 0, sumSpeed = 0, sumAwareness = 0, sumSocial = 0;
    const MAX_BIRTHS_PER_FRAME = 5; // S7: birth-rate governor constant
    let birthsThisFrame = 0;        // S7: reset each frame

    dots.forEach(dot => {
      let { x, y, vx, vy, age, maxLifespan, isPregnant, gestationTimer, radius, maxRadius, pregnancyCooldown = 0 } = dot; // S2: destructure cooldown

      age += 1;
      if (age >= maxLifespan) {
        setStats('totalDeaths', d => d + 1);
        nextBreadcrumbs.push({
          id: Math.random().toString(36).substr(2, 9),
          x, y, radius: radius * 0.8,
          fillColor: dot.fillColor, strokeColor: dot.strokeColor,
          alpha: 0.6, age: 0, maxLifespan: BREADCRUMB_LIFESPAN
        });
        return; 
      }

      if (radius < maxRadius) {
        radius += 0.01; 
      }

      vx += (Math.random() - 0.5) * dot.wanderSway;
      vy += (Math.random() - 0.5) * dot.wanderSway;

      if (activeBeacon()) {
        const dx = activeBeacon().x - x;
        const dy = activeBeacon().y - y;
        const distSq = dx*dx + dy*dy;
        const dist = Math.sqrt(distSq);
        
        // S4: Max-range cutoff — prevents whole-tank convergence at the beacon point
        if (dist <= 400) {
          const rgb = hexToRgb(dot.fillColor);
          const channelValue = rgb[activeBeacon().channel]; // 'r', 'g', or 'b'
          const sensitivity = channelValue / 255;
          
          if (sensitivity > 0.05) { // Minimum sensitivity threshold
            // Infinite Decay: Force diminishes smoothly, now bounded to 400px radius
            const baseForce = activeBeacon().type === 'attract' ? 0.25 : -0.4;
            const force = (baseForce * sensitivity) / (1 + (dist / 50)); 
            
            if (dist > 2) { // Prevent singularity errors at exact center
              vx += (dx / dist) * force;
              vy += (dy / dist) * force;
            }

            // Core Dampener: Prevent the extreme slingshot effect near attractors
            if (activeBeacon().type === 'attract' && dist < 30) {
               vx *= 0.95; vy *= 0.95; 
            }
          }
        }
      }

      let nearestDistSq = Infinity;
      let nearestTarget = null;
      
      const searchList = dot.isPredator ? dots : nextBreadcrumbs;
      searchList.forEach(target => {
        if (target.id === dot.id) return;
        const dx = target.x - x;
        const dy = target.y - y;
        const dSq = dx*dx + dy*dy;
        if (dSq < dot.perceptionRadius * dot.perceptionRadius && dSq < nearestDistSq) {
          nearestDistSq = dSq;
          nearestTarget = target;
        }
      });

      if (nearestTarget) {
        const dx = nearestTarget.x - x;
        const dy = nearestTarget.y - y;
        const dist = Math.sqrt(nearestDistSq);
        const force = 0.08;
        vx += (dx / dist) * force;
        vy += (dy / dist) * force;

        if (dist < radius + nearestTarget.radius) {
          if (!dot.isPredator) {
            // S5: Floor age regression — circles can't be kept perpetually juvenile
            age = Math.max(maxLifespan * 0.1, age - (FPS * 5));
            nearestTarget.age = nearestTarget.maxLifespan; 
            // S2 + S3 + S6: Multi-factor pregnancy guard
            if (!isPregnant
                && age > FPS * 10                              // S6: must be ≥10s old to conceive
                && age < maxLifespan * 0.6                    // natural fertility window
                && pregnancyCooldown <= 0                     // S2: post-birth refractory period
                && nextDots.length < TANK_CAPACITY * 0.85) {  // S3: suppress at 85% tank capacity
              isPregnant = true;
              gestationTimer = gestationSeconds() * FPS;
            }
          }
        }
      }

      const speed = Math.sqrt(vx*vx + vy*vy);
      const maxSpeed = 2.5 * dot.speedMod;
      if (speed > maxSpeed) { vx = (vx / speed) * maxSpeed; vy = (vy / speed) * maxSpeed; }

      x += vx; y += vy;
      if (x < 0 || x > width) vx *= -1;
      if (y < 0 || y > height) vy *= -1;

      if (isPregnant) {
        gestationTimer -= 1;
        if (gestationTimer <= 0) {
          isPregnant = false;
          pregnancyCooldown = gestationSeconds() * FPS; // S2: start post-birth refractory period
          setStats('totalBirths', b => b + 1);
          
          // S1: Hard cap — never push past TANK_CAPACITY
          // S7: Birth-rate governor — max MAX_BIRTHS_PER_FRAME deliveries per physics tick
          if (nextDots.length < TANK_CAPACITY && birthsThisFrame < MAX_BIRTHS_PER_FRAME) {
            birthsThisFrame++;
            const partner = dots.find(d => d.speciesId === dot.speciesId && d.id !== dot.id);
            const childColor = partner ? blendHexColors(dot.fillColor, partner.fillColor, mutationRate()) : dot.fillColor;
            const childAlpha = partner ? (dot.alpha + partner.alpha) / 2 : dot.alpha;
            
            const childMaxRadius = 10 + (childAlpha * 12);

            nextDots.push({
              ...dot,
              id: Math.random().toString(36).substr(2, 9),
              generation: dot.generation + 1,
              age: 0,
              fillColor: childColor,
              alpha: childAlpha,
              radius: 4, 
              maxRadius: childMaxRadius,
              isPregnant: false,
              pregnancyCooldown: 0, // S2: newborn starts with no cooldown
              ...calculateTraitsFromDNA(childColor, childAlpha, dot.membraneType),
              isPredator: determinePredator(childColor, childAlpha),
              strokeDasharray: calculateStrokeStyle(dot.membraneType),
              membraneType: dot.membraneType
            });
          }
        }
      }

      if (pregnancyCooldown > 0) pregnancyCooldown--; // S2: tick down refractory counter
      nextDots.push({ ...dot, x, y, vx, vy, age, isPregnant, gestationTimer, radius, pregnancyCooldown });
      sumGen += dot.generation;
      sumSpeed += speed;
      sumAwareness += dot.perceptionRadius;
      sumSocial += dot.socialCycleSpeed;
    });

    setDots(nextDots);
    setBreadcrumbs(nextBreadcrumbs);
    if (nextDots.length > stats.peakPopulation) setStats('peakPopulation', nextDots.length);

    if (stats.startTime > 0 && frameCounter % 60 === 0) {
      const currentElapsed = Math.floor((Date.now() - stats.startTime) / 1000);
      if (currentElapsed > timeSeriesData().length) {
        const pop = nextDots.length;
        
        let sumR = 0, sumG = 0, sumB = 0;
        let mSolid = 0, mSegmented = 0, mPorous = 0, mVibrating = 0;
        
        nextDots.forEach(d => {
          const rgb = hexToRgb(d.fillColor);
          sumR += rgb.r; sumG += rgb.g; sumB += rgb.b;
          if (d.membraneType === 'solid') mSolid++;
          if (d.membraneType === 'segmented') mSegmented++;
          if (d.membraneType === 'porous') mPorous++;
          if (d.membraneType === 'vibrating') mVibrating++;
        });

        const snapshot = { 
          elapsedSeconds: currentElapsed, 
          totalPopulation: pop,
          biomass: nextBreadcrumbs.length,
          totalBirths: stats.totalBirths,
          totalDeaths: stats.totalDeaths,
          avgGeneration: pop > 0 ? parseFloat((sumGen / pop).toFixed(2)) : 0,
          avgSpeed: pop > 0 ? parseFloat((sumSpeed / pop).toFixed(2)) : 0,
          avgAwareness: pop > 0 ? parseFloat((sumAwareness / pop).toFixed(0)) : 0,
          avgFickleness: pop > 0 ? parseFloat((sumSocial / pop).toFixed(4)) : 0,
          avgRed: pop > 0 ? Math.round(sumR / pop) : 0,
          avgGreen: pop > 0 ? Math.round(sumG / pop) : 0,
          avgBlue: pop > 0 ? Math.round(sumB / pop) : 0,
          membraneSolid: mSolid,
          membraneSegmented: mSegmented,
          membranePorous: mPorous,
          membraneVibrating: mVibrating,
          activeBeacon: activeBeacon() ? `${activeBeacon().type}_${activeBeacon().channel}` : 'none'
        };
        recipes.forEach(r => {
          snapshot[`Lineage_${r.id}`] = nextDots.filter(d => d.speciesId === r.id).length;
        });
        setTimeSeriesData(prev => [...prev, snapshot]);
      }
    }

    if (nextDots.length === 0 && nextBreadcrumbs.length === 0) {
      endExperiment('extinction');
      return; 
    }

    animationFrameId = requestAnimationFrame(updatePhysics);
  };

  const handleTankClick = (e) => {
    if (placementMode() && beaconCooldown() <= 0) {
      const rect = e.currentTarget.getBoundingClientRect();
      setActiveBeacon({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        type: placementMode(),
        channel: targetChannel(),
        timeLeft: 60 * FPS
      });
      setBeaconCooldown(60 * FPS);
      setPlacementMode(null);
    }
  };

  const handleMouseMove = (e) => {
    if (placementMode()) {
      const rect = e.currentTarget.getBoundingClientRect();
      setMousePos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
    }
  };

  // Issue 2: Right-click cancels beacon placement mode
  const handleContextMenu = (e) => {
    if (placementMode()) {
      e.preventDefault();
      setPlacementMode(null);
    }
  };

  const rankedLineages = () => {
    return recipes.map((recipe, index) => {
      const currentCount = dots.filter(d => d.speciesId === recipe.id).length;
      const percentChange = recipe.spawnCount === 0 ? 0 : Math.round(((currentCount - recipe.spawnCount) / recipe.spawnCount) * 100);
      return { ...recipe, originalIndex: index + 1, currentCount, percentChange };
    }).sort((a, b) => b.currentCount - a.currentCount);
  };

  const topEmergentPhenotypes = () => {
    const counts = {};
    dots.forEach(d => {
      if (d.generation > 1) { 
        const key = `${d.fillColor}|${d.strokeColor}|${d.generation}`;
        counts[key] = (counts[key] || 0) + 1;
      }
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 4) 
      .map(([key, count]) => {
        const [fillColor, strokeColor, generation] = key.split('|');
        return { fillColor, strokeColor, generation, count };
      });
  };

  const getPulseColor = (baseColor, timer) => {
    const intensity = ((Math.sin(timer * 0.15) + 1) / 2) * 100; 
    return `color-mix(in srgb, #ffffff ${intensity}%, ${baseColor})`;
  };

  return (
    <div class="tank-container">
      
      {appPhase() === 'setup' && (
        <div class="lab-bench">
          <div class="setup-dashboard">
            <div class="dashboard-left">
              <div class="lab-header">
                <div>
                  <h1 class="mission-font" style="color: white; text-transform: uppercase;">CIRCLE TANK 2.0</h1>
                  <div class={getTotalSpawnCount() > TANK_CAPACITY ? "capacity-meter capacity-warning" : "capacity-meter"}>
                    Projected Population: <strong>{getTotalSpawnCount()}</strong> / {TANK_CAPACITY}
                  </div>
                </div>
                <div class="action-bar">
                  <button class="secondary mission-font" onClick={addSpecies} disabled={recipes.length >= 8}>+ Species</button>
                  <button class="secondary mission-font" onClick={loadEcosystem} style="background: #6366f1; color: white;">Load State</button>
                  <button class="inoculate-btn mission-font" onClick={inoculateTank} disabled={getTotalSpawnCount() === 0 || getTotalSpawnCount() > TANK_CAPACITY}>
                    Inoculate Tank
                  </button>
                </div>
              </div>

              <GovernancePanel 
                mutationRate={mutationRate} setMutationRate={setMutationRate}
                gestationSeconds={gestationSeconds} setGestationSeconds={setGestationSeconds}
                isPrimordial={isPrimordial} setIsPrimordial={setIsPrimordial}
                sporeCount={sporeCount} setSporeCount={setSporeCount}
              />
            </div>
            <GenomeLegend />
          </div>

          <div class="recipe-grid">
            <For each={recipes}>
              {(recipe, index) => (
                <SpeciesCard 
                  recipe={recipe} index={index} 
                  rerollGenetics={rerollGenetics} setRecipes={setRecipes} removeSpecies={removeSpecies} 
                />
              )}
            </For>
          </div>
        </div>
      )}

      {appPhase() === 'running' && (
        <>
          <MissionControl 
            elapsedMs={now() - stats.startTime} dotsCount={dots.length}
            isHudMinimized={isHudMinimized} setIsHudMinimized={setIsHudMinimized}
            rankedLineages={rankedLineages} topEmergentPhenotypes={topEmergentPhenotypes}
            formatTime={formatTime}
            activeBeacon={activeBeacon} beaconCooldown={beaconCooldown}
            targetChannel={targetChannel} setTargetChannel={setTargetChannel}
            placementMode={placementMode} setPlacementMode={setPlacementMode}
            saveEcosystem={saveEcosystem} endExperiment={endExperiment}
            tankBrightness={tankBrightness} setTankBrightness={setTankBrightness}
            tankHue={tankHue} setTankHue={setTankHue}
            ecosystemName={ecosystemName} setEcosystemName={setEcosystemName}
          />

          <TankView 
            handleTankClick={handleTankClick} handleMouseMove={handleMouseMove}
            handleContextMenu={handleContextMenu}
            placementMode={placementMode} mousePos={mousePos} targetChannel={targetChannel}
            activeBeacon={activeBeacon} breadcrumbs={breadcrumbs} dots={dots}
            getPulseColor={getPulseColor}
          />
        </>
      )}

      {appPhase() === 'report' && (
        <ExperimentReport 
          stats={stats} 
          setChartCanvasRef={(el) => { chartCanvasRef = el; }}
          formatTime={formatTime} setAppPhase={setAppPhase}
          downloadCSV={() => exportCSV(timeSeriesData(), recipes)}
          ecosystemName={ecosystemName()}
          tankBrightness={tankBrightness()}
          tankHue={tankHue()}
          timeSeriesData={timeSeriesData()}
        />
      )}

    </div>
  );
}

export default App;