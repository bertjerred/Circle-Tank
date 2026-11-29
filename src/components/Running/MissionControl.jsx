import { For } from 'solid-js';
import { BioBeaconHUD } from './BioBeaconHUD';

export const MissionControl = (props) => {
  return (
    <div class={`bottom-hud ${props.isHudMinimized() ? 'hud-minimized' : ''}`}>
      <div class="bottom-hud-header" onClick={() => props.setIsHudMinimized(!props.isHudMinimized())}>
        <span class="mission-font" style="text-transform: uppercase;">
          <strong style="color: white; margin-right: 15px;">CIRCLE TANK 2.0</strong> 
          Mission Control — Elapsed: {props.formatTime(props.elapsedMs)} | Pop: {props.dotsCount}
        </span>
        <span class="mission-font">{props.isHudMinimized() ? '▲ EXPAND' : '▼ COLLAPSE'}</span>
      </div>
      
      <div class="bottom-hud-content">
        {/* Column 1: Session Management (1 Part) */}
        <div class="hud-panel session-controls">
          <span class="hud-panel-title mission-font">Session Control</span>
          <div class="session-buttons vertical">
            <button class="hud-btn save mission-font" onClick={props.saveEcosystem}>Save State</button>
            <button class="hud-btn end mission-font" onClick={() => props.endExperiment('manual')}>End Experiment</button>
          </div>

          <div class="lighting-control" style="margin-top: 15px; padding-top: 15px; border-top: 1px solid rgba(255,255,255,0.05); display: flex; flex-direction: column; gap: 10px;">
            <div>
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 5px;">
                <span class="hud-panel-title mission-font" style="margin: 0;">Atmosphere Hue</span>
                <span style="font-size: 0.6rem; color: #5a6b8c; font-family: monospace;">{props.tankHue()}°</span>
              </div>
              <input 
                type="range" min="0" max="360" step="1" 
                value={props.tankHue()} 
                onInput={(e) => props.setTankHue(parseInt(e.target.value))}
                class="hud-slider"
                style={`background: linear-gradient(to right, hsl(0, 50%, 50%), hsl(60, 50%, 50%), hsl(120, 50%, 50%), hsl(180, 50%, 50%), hsl(240, 50%, 50%), hsl(300, 50%, 50%), hsl(360, 50%, 50%));`}
              />
            </div>
            <div>
              <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 5px;">
                <span class="hud-panel-title mission-font" style="margin: 0;">Atmosphere Light</span>
                <span style="font-size: 0.6rem; color: #5a6b8c; font-family: monospace;">{Math.round(props.tankBrightness() * 100)}%</span>
              </div>
              <input 
                type="range" min="0" max="1" step="0.01" 
                value={props.tankBrightness()} 
                onInput={(e) => props.setTankBrightness(parseFloat(e.target.value))}
                class="hud-slider"
              />
            </div>
          </div>

          <div class="hud-session-info" style="flex-direction: column; align-items: flex-start; gap: 4px; padding-top: 15px; border-top: 1px solid rgba(255,255,255,0.05); margin-top: auto;">
            <span class="info-label mission-font" style="font-size: 0.6rem; color: #5a6b8c;">Ecosystem Name</span>
            <input 
              type="text" 
              value={props.ecosystemName()} 
              onInput={(e) => props.setEcosystemName(e.target.value)}
              style="width: 100%; background: rgba(0,0,0,0.2); border: 1px solid rgba(255,255,255,0.1); color: #e0e6f0; padding: 4px; font-family: monospace; font-size: 0.7rem; border-radius: 3px;"
            />
          </div>
        </div>

        {/* Column 2: Environment Controls (2 Parts) */}
        <div class="hud-panel tactical-section">
          <span class="hud-panel-title mission-font">Environment Controls</span>
          <BioBeaconHUD 
            activeBeacon={props.activeBeacon} 
            beaconCooldown={props.beaconCooldown}
            targetChannel={props.targetChannel} 
            setTargetChannel={props.setTargetChannel}
            placementMode={props.placementMode} 
            setPlacementMode={props.setPlacementMode}
            tankBrightness={props.tankBrightness}
            setTankBrightness={props.setTankBrightness}
          />
        </div>

        {/* Column 3: Ancestral Lineages (2 Parts) */}
        <div class="hud-panel analytics-section">
          <span class="hud-panel-title mission-font">Ancestral Lineages</span>
          <div class="hud-scroll-area">
            <For each={props.rankedLineages()}>
              {(lineage) => {
                const changeColor = lineage.percentChange > 0 ? '#10b981' : lineage.percentChange < 0 ? '#ff8a8a' : '#a0abbf';
                return (
                  <div class="hud-stat-row">
                    <div class="hud-stat-label">
                      <svg width="14" height="14"><circle cx="7" cy="7" r="5" fill={lineage.fillColor} stroke={lineage.strokeColor} stroke-width="2" opacity={lineage.alpha} /></svg>
                      Species {lineage.originalIndex}
                    </div>
                    <div style="display: flex; gap: 10px; align-items: baseline;">
                      <span class="hud-stat-value">{lineage.currentCount}</span>
                      <span class="hud-stat-percent" style={`color: ${changeColor};`}>{lineage.percentChange > 0 ? '+' : ''}{lineage.percentChange}%</span>
                    </div>
                  </div>
                );
              }}
            </For>
          </div>
        </div>

        {/* Column 4: Emergent Phenotypes (1 Part) */}
        <div class="hud-panel phenotypes-section">
          <span class="hud-panel-title mission-font">Emergence</span>
          <div class="hud-scroll-area">
            <For each={props.topEmergentPhenotypes()}>
              {(phenotype) => (
                <div class="hud-stat-row compact">
                  <div class="hud-stat-label compact">
                    <svg width="10" height="10"><circle cx="5" cy="5" r="4" fill={phenotype.fillColor} stroke={phenotype.strokeColor} stroke-width="1.5" /></svg>
                    G{phenotype.generation}
                  </div>
                  <span class="hud-stat-value compact">{phenotype.count}</span>
                </div>
              )}
            </For>
            {props.topEmergentPhenotypes().length === 0 && (
              <span style="font-size: 0.6rem; color: #5a6b8c; font-style: italic;">Monitoring mutations...</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
