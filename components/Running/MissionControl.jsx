import { For } from 'solid-js';
import { BioBeaconHUD } from './BioBeaconHUD';

export const MissionControl = (props) => {
  return (
    <div class={`bottom-hud ${props.isHudMinimized() ? 'hud-minimized' : ''}`}>
      <div class="bottom-hud-header" onClick={() => props.setIsHudMinimized(!props.isHudMinimized())}>
        <span class="mission-font">Mission Control — Elapsed: {props.formatTime(props.elapsedMs)} | Pop: {props.dotsCount}</span>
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
          <div class="hud-session-info">
            <span class="info-label mission-font">Status</span>
            <span class="info-value">ACTIVE</span>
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
