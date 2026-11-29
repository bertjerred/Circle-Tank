import { MEMBRANE_TYPES, calculateStrokeStyle } from '../../utils/biology';

export const SpeciesCard = (props) => {
  const toggleMembrane = () => {
    const keys = Object.keys(MEMBRANE_TYPES);
    const currentIndex = keys.indexOf(props.recipe.membraneType || 'solid');
    const nextIndex = (currentIndex + 1) % keys.length;
    props.setRecipes(props.index(), 'membraneType', keys[nextIndex]);
  };

  const getMembraneLabel = () => {
    return MEMBRANE_TYPES[props.recipe.membraneType]?.label || 'Continuous';
  };

  return (
    <div class="species-card">
      <div class="preview-window">
        <svg width="60" height="60">
          <circle 
            cx="30" 
            cy="30" 
            r="20" 
            fill={props.recipe.fillColor} 
            stroke={props.recipe.strokeColor} 
            stroke-width="4" 
            opacity={props.recipe.alpha} 
            stroke-dasharray={calculateStrokeStyle(props.recipe.membraneType)}
          />
        </svg>
      </div>
      
      <div class="controls">
        <button class="secondary mission-font" onClick={() => props.rerollGenetics(props.index())}>Reroll genotype</button>
        
        <div class="membrane-selector" style="margin-top: 10px;">
          <label class="mission-font" style="font-size: 0.6rem; color: #5a6b8c; display: block; margin-bottom: 4px;">Membrane Architecture</label>
          <button class="secondary mission-font" onClick={toggleMembrane} style="width: 100%; border-color: rgba(129, 140, 248, 0.4);">
            {getMembraneLabel()}
          </button>
        </div>

        <div class="genetic-overrides">
          <div class="color-group">
            <label>Fill</label>
            <input type="color" value={props.recipe.fillColor} onInput={(e) => props.setRecipes(props.index(), 'fillColor', e.target.value)} />
          </div>
          <div class="color-group">
            <label>Stroke</label>
            <input type="color" value={props.recipe.strokeColor} onInput={(e) => props.setRecipes(props.index(), 'strokeColor', e.target.value)} />
          </div>
        </div>

        <label>Opacity: <span>{Math.round(props.recipe.alpha * 100)}%</span></label>
        <input type="range" min="0.1" max="1.0" step="0.05" value={props.recipe.alpha} onInput={(e) => props.setRecipes(props.index(), 'alpha', parseFloat(e.target.value))} />

        <label>Spawn Count: <span>{props.recipe.spawnCount}</span></label>
        <input type="range" min="0" max="100" value={props.recipe.spawnCount} onInput={(e) => props.setRecipes(props.index(), 'spawnCount', parseInt(e.target.value))} />
      </div>

      <button class="secondary mission-font" onClick={() => props.removeSpecies(props.recipe.id)} style="background: transparent; color: #ff6b6b; font-size: 0.7rem; border: none; margin-top: 5px;">
        Remove Species
      </button>
    </div>
  );
};
