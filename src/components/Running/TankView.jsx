import { For } from 'solid-js';
import { hexToRgb } from '../../utils/colors';

export const TankView = (props) => {
  // Issue 3: channel color lookup helper
  const channelColor = () =>
    props.targetChannel() === 'r' ? '#ff4b4b'
    : props.targetChannel() === 'g' ? '#10b981'
    : '#3b82f6';

  return (
    <svg
      width="100%"
      height="100%"
      onClick={props.handleTankClick}
      onMouseMove={props.handleMouseMove}
      onContextMenu={props.handleContextMenu}
      style={{ cursor: props.placementMode() ? 'crosshair' : 'default' }}
    >
      {/* Issue 1: Two-ring placement preview — no CSS transform, absolute SVG coords */}
      {props.placementMode() && (
        <g style="pointer-events: none;">
          {/* Outer ring: S4 hard cutoff at 400px */}
          <circle
            cx={props.mousePos().x}
            cy={props.mousePos().y}
            r="400"
            fill="none"
            class={`beacon-preview-outer ${props.targetChannel()}`}
          />
          {/* Inner ring: strong-influence core at 100px */}
          <circle
            cx={props.mousePos().x}
            cy={props.mousePos().y}
            r="100"
            fill="none"
            class={`beacon-preview-inner ${props.targetChannel()}`}
          />
          {/* Issue 2: Cancel instruction near cursor */}
          <text
            x={props.mousePos().x + 18}
            y={props.mousePos().y - 18}
            fill="#a0abbf"
            font-size="11"
            font-family="monospace"
            pointer-events="none"
            opacity="0.65"
          >
            RIGHT-CLICK TO CANCEL
          </text>
        </g>
      )}

      {/* Active Beacon Visuals */}
      {props.activeBeacon() && (
        <g transform={`translate(${props.activeBeacon().x}, ${props.activeBeacon().y})`}>
          <circle cx="0" cy="0" r="80" fill="none" class={`beacon-perimeter ${props.activeBeacon().type} ${props.activeBeacon().channel}`} />
          <circle cx="0" cy="0" class={`ion-ring ring-1 ${props.activeBeacon().channel}`} />
          <circle cx="0" cy="0" class={`ion-ring ring-2 ${props.activeBeacon().channel}`} />
          <circle cx="0" cy="0" class={`ion-ring ring-3 ${props.activeBeacon().channel}`} />
          <circle
            cx="0" cy="0" r="4"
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

      {/* Issue 3: Sensitivity aura layer — glowing rings on responsive circles */}
      {props.placementMode() && (
        <For each={props.dots}>
          {(dot) => {
            const sensitivity = hexToRgb(dot.fillColor)[props.targetChannel()] / 255;
            if (sensitivity <= 0.05) return null;
            return (
              <circle
                cx={dot.x}
                cy={dot.y}
                r={dot.radius + 3 + (sensitivity * 10)}
                fill="none"
                stroke={channelColor()}
                stroke-width={1 + sensitivity * 2}
                opacity={0.15 + sensitivity * 0.55}
              />
            );
          }}
        </For>
      )}

      {/* Main Circle Layer */}
      <For each={props.dots}>
        {(dot) => {
          // Issue 3: Dim non-responders while placement mode is active
          const opacity = (() => {
            if (!props.placementMode()) return dot.alpha;
            const sensitivity = hexToRgb(dot.fillColor)[props.targetChannel()] / 255;
            return sensitivity > 0.05 ? dot.alpha : dot.alpha * 0.2;
          })();

          return (
            <circle
              cx={dot.x}
              cy={dot.y}
              r={dot.radius}
              fill={dot.fillColor}
              stroke={dot.isPregnant ? props.getPulseColor(dot.strokeColor, dot.gestationTimer) : dot.strokeColor}
              stroke-width={dot.isPregnant ? dot.strokeWidth + 1 : dot.strokeWidth}
              stroke-dasharray={dot.strokeDasharray}
              opacity={opacity}
            />
          );
        }}
      </For>
    </svg>
  );
};
