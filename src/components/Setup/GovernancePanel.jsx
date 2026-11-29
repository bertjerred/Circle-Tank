export const GovernancePanel = (props) => {
  return (
    <div class="governance-panel">
      <div class="governance-group">
        <label class="mission-font">Genetic Volatility: <span>{Math.round(props.mutationRate() * 100)}%</span></label>
        <input type="range" min="0" max="0.25" step="0.01" value={props.mutationRate()} onInput={(e) => props.setMutationRate(parseFloat(e.target.value))} />
        <div class="governance-desc">
          {props.mutationRate() < 0.02 ? "Preservation Mode: Species identities remain stable." : 
           props.mutationRate() < 0.08 ? "Evolutionary Mode: Balanced mutation and variety." : 
           "Chaos Mode: Rapid hybridization and genetic noise."}
        </div>
      </div>
      <div class="governance-group">
        <label class="mission-font">Gestation Speed: <span>{props.gestationSeconds()}s</span></label>
        <input type="range" min="1" max="60" value={props.gestationSeconds()} onInput={(e) => props.setGestationSeconds(parseInt(e.target.value))} />
        <div class="governance-desc">
          {props.gestationSeconds() < 5 ? "High-Speed: Rapid generation cycles." : 
           props.gestationSeconds() < 20 ? "Standard: Natural developmental pace." : 
           "Aquarium: Slow, leisurely population growth."}
        </div>
      </div>
      <div class="governance-group">
        <label class="mission-font">Environmental Integrity: <span>{props.isPrimordial() ? "Primordial" : "Pristine"}</span></label>
        <div class="env-toggle-group">
          <button class={props.isPrimordial() ? "env-btn primordial active" : "env-btn primordial"} onClick={() => props.setIsPrimordial(true)}>Primordial</button>
          <button class={!props.isPrimordial() ? "env-btn pristine active" : "env-btn pristine"} onClick={() => props.setIsPrimordial(false)}>Pristine</button>
        </div>
        <div class="governance-desc">
          {props.isPrimordial() ? "Seeded with ancestral spores. Immediate genetic recombination." : 
           "Sterilized tank. Evolution starts after first natural death (approx. 3 min)."}
        </div>
        
        {props.isPrimordial() && (
          <div style="margin-top: 15px; padding-top: 15px; border-top: 1px solid rgba(255,255,255,0.05);">
            <label class="mission-font" style="display: flex; justify-content: space-between;">
              Spore Density <span>{props.sporeCount()}</span>
            </label>
            <input 
              type="range" min="10" max="500" step="10" 
              value={props.sporeCount()} 
              onInput={(e) => props.setSporeCount(parseInt(e.target.value))} 
              style="width: 100%; margin-top: 5px;"
            />
            <div class="governance-desc" style="margin-top: 5px;">
              Starter food count. High density creates an immediate, chaotic feeding frenzy.
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
