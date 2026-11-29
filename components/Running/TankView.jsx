import { For } from 'solid-js';

export const TankView = (props) => {
  return (
    <svg 
      width="100%" 
      height="100%" 
      onClick={props.handleTankClick} 
      onMouseMove={props.handleMouseMove}
      style={{ cursor: props.placementMode() ? 'crosshair' : 'default' }}
    >
      {/* Placement Preview */}
      {props.placementMode() && (
        <circle 
          cx={props.mousePos().x} 
          cy={props.mousePos().y} 
          r="80" 
          class={`beacon-preview ${props.placementMode()} ${props.targetChannel()}`}
        />
      )}

      {props.activeBeacon() && (
        <g>
          <circle 
            cx={props.activeBeacon().x} 
            cy={props.activeBeacon().y} 
            r="40" 
            class={`beacon-ring ${props.activeBeacon().type} ${props.activeBeacon().channel}`}
          />
          <circle 
            cx={props.activeBeacon().x} 
            cy={props.activeBeacon().y} 
            r="5" 
            fill={props.activeBeacon().channel === 'r' ? '#ff4b4b' : props.activeBeacon().channel === 'g' ? '#10b981' : '#3b82f6'}
          />
        </g>
      )}
      
      {/* Ghostly Trail Layer */}
      <g class="breadcrumb-layer">
        <For each={props.breadcrumbs}>
          {(crumb) => (
            <circle 
              cx={crumb.x} 
              cy={crumb.y} 
              r={crumb.radius} 
              fill={crumb.fillColor} 
              stroke={crumb.strokeColor} 
              stroke-width="1"
              opacity={(1 - (crumb.age / crumb.maxLifespan)) * crumb.alpha} 
            />
          )}
        </For>
      </g>
      
      <For each={props.dots}>
        {(dot) => (
          <circle 
            cx={dot.x} 
            cy={dot.y} 
            r={dot.radius} 
            fill={dot.fillColor} 
            stroke={dot.isPregnant ? props.getPulseColor(dot.strokeColor, dot.gestationTimer) : dot.strokeColor} 
            stroke-width={dot.isPregnant ? dot.strokeWidth + 1 : dot.strokeWidth} 
            stroke-dasharray={dot.strokeDasharray} 
            opacity={dot.alpha} 
          />
        )}
      </For>
    </svg>
  );
};
