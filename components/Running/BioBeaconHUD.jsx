import { Show } from 'solid-js';

export const BioBeaconHUD = (props) => {
  return (
    <div class="beacon-controls">
      <div class="beacon-header">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <span class="beacon-title mission-font">Bio-Beacon Matrix</span>
          <div class="info-tip-container">
            <span class="info-icon">i</span>
            <div class="info-tooltip mission-font">
              Target a color frequency to attract or repulse specimens within the tank environment.
            </div>
          </div>
        </div>
        <div class="beacon-timer-track">
          <div 
            class="beacon-timer-fill" 
            style={`width: ${props.activeBeacon() ? (props.activeBeacon().timeLeft / 3600) * 100 : 0}%; background: ${props.activeBeacon() ? '#818cf8' : 'rgba(255,255,255,0.1)'};`}
          />
        </div>
      </div>

      <div class="frequency-picker">
        <button 
          class={`freq-btn red ${props.targetChannel() === 'r' ? 'active' : ''}`}
          onClick={() => props.setTargetChannel('r')}
        >RED</button>
        <button 
          class={`freq-btn green ${props.targetChannel() === 'g' ? 'active' : ''}`}
          onClick={() => props.setTargetChannel('g')}
        >GREEN</button>
        <button 
          class={`freq-btn blue ${props.targetChannel() === 'b' ? 'active' : ''}`}
          onClick={() => props.setTargetChannel('b')}
        >BLUE</button>
      </div>

      <div class="action-buttons">
        <button 
          class={`beacon-btn ${props.placementMode() === 'attract' ? 'active' : ''}`}
          onClick={() => props.setPlacementMode(props.placementMode() === 'attract' ? null : 'attract')}
          disabled={props.beaconCooldown() > 0}
        >
          {props.beaconCooldown() > 0 ? `COOLDOWN` : 'PLACE ATTRACTOR'}
        </button>
        <button 
          class={`beacon-btn ${props.placementMode() === 'repulse' ? 'active' : ''}`}
          onClick={() => props.setPlacementMode(props.placementMode() === 'repulse' ? null : 'repulse')}
          disabled={props.beaconCooldown() > 0}
        >
          {props.beaconCooldown() > 0 ? `COOLDOWN` : 'PLACE REPULSOR'}
        </button>
      </div>

      {/* Laboratory Lighting Slider */}
      <div class="lighting-control" style="margin-top: 15px; padding-top: 15px; border-top: 1px solid rgba(255,255,255,0.05);">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
          <span class="beacon-title mission-font">Laboratory Lighting</span>
          <span style="font-size: 0.6rem; color: #5a6b8c; font-family: monospace;">{Math.round(props.tankBrightness() * 100)}%</span>
        </div>
        <input 
          type="range" 
          min="0" 
          max="1" 
          step="0.01" 
          value={props.tankBrightness()} 
          onInput={(e) => props.setTankBrightness(parseFloat(e.target.value))}
          class="hud-slider"
        />
      </div>
    </div>
  );
};
