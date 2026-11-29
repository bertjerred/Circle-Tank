import { hexToRgb } from './colors';

export const MEMBRANE_TYPES = {
  solid: { label: 'Continuous', dash: "", speed: 1.0, defense: 1.0, sensing: 1.0 },
  segmented: { label: 'Segmented', dash: "6,4", speed: 0.9, defense: 1.25, sensing: 1.0 },
  porous: { label: 'Porous', dash: "1,4", speed: 1.0, defense: 0.9, sensing: 1.35 },
  vibrating: { label: 'Vibrating', dash: "3,1,1,1", speed: 1.3, defense: 1.0, sensing: 0.8 }
};

export const mutateChannel = (val, mutationRate) => {
  const roll = Math.random();
  if (roll < mutationRate) return Math.random() > 0.5 ? 255 : 0; 
  if (roll < 0.12) return Math.round(Math.max(0, Math.min(255, val + (Math.random() * 80) - 40))); 
  return val; 
};

export const blendHexColors = (hex1, hex2, mutationRate) => {
  const rgb1 = hexToRgb(hex1);
  const rgb2 = hexToRgb(hex2);
  
  const r = mutateChannel(Math.floor((rgb1.r + rgb2.r) / 2), mutationRate);
  const g = mutateChannel(Math.floor((rgb1.g + rgb2.g) / 2), mutationRate);
  const b = mutateChannel(Math.floor((rgb1.b + rgb2.b) / 2), mutationRate);

  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
};

export const calculateTraitsFromDNA = (hexColor, alpha, membraneType = 'solid') => {
  const { r, g, b } = hexToRgb(hexColor);
  const membrane = MEMBRANE_TYPES[membraneType] || MEMBRANE_TYPES.solid;

  return {
    wanderSway: (((r / 255) * 0.4) + 0.05) / membrane.defense, // Sway influenced by defense/bulk
    socialCycleSpeed: ((g / 255) * 0.03) + 0.005, 
    perceptionRadius: (((b / 255) * 150) + 50) * membrane.sensing, 
    speedMod: (1 + (1 - alpha) * 0.5) * membrane.speed 
  };
};

export const determinePredator = (hexColor, alpha) => {
  const { r } = hexToRgb(hexColor);
  return r > 200 && alpha < 0.6; 
};

// Deprecated in favor of explicit Genotype selection
export const calculateStrokeStyle = (membraneType) => {
  return MEMBRANE_TYPES[membraneType]?.dash || "";
};
