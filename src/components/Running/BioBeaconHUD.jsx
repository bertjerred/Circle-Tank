import { Show } from 'solid-js';

export const BioBeaconHUD = (props) => {
  return (
    <div class="beacon-controls">
      <div class="beacon-status-panel">
        <Show 
          when={props.activeBeacon()} 
          fallback={
            <div class="beacon-directive mission-font">
              <span class="directive-dot"></span>
              AWAITING FREQUENCY
            </div>
          }
        >
          <div class="beacon-active-telemetry">
            <div class="telemetry-main">
              <span class="mission-font" style="color: #818cf8; font-size: 0.6rem;">SIGNAL ACTIVE</span>
              <span class="telemetry-countdown">{(props.activeBeacon()?.timeLeft / 60 || 0).toFixed(1)}s</span>
            </div>
            <div class="signal-visualizer">
              <div class="signal-bar"></div>
              <div class="signal-bar"></div>
              <div class="signal-bar"></div>
              <div class="signal-bar"></div>
            </div>
          </div>
        </Show>
      </div>

      <div class="beacon-header" style="margin-top: 5px;">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <span class="beacon-title mission-font">Bio-Beacon Matrix</span>
          <div class="info-tip-container">
            <span class="info-icon">i</span>
            <div class="info-tooltip mission-font">
              Infinite Decay Gravity: Proportionally attracts or repulses based on specific DNA saturation.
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

    </div>
  );
};
