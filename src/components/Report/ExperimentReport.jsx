export const ExperimentReport = (props) => {
  // Determine dominant phenotype from the final snapshot
  const finalSnapshot = props.timeSeriesData && props.timeSeriesData.length > 0 
    ? props.timeSeriesData[props.timeSeriesData.length - 1] 
    : null;

  return (
    <div class="report-screen">
      <div class="report-card">
        <h1 class="mission-font" style="text-transform: uppercase;">{props.ecosystemName} - Report</h1>
        
        <p class={props.stats.endCause === 'extinction' ? "cause-extinction" : "cause-manual"}>
          {props.stats.endCause === 'extinction' 
            ? `Cause: Ecological Extinction at ${props.formatTime(props.stats.endTime - props.stats.startTime)}` 
            : "Cause: Manual Operator Override"}
        </p>

        <div class="chart-container">
          <canvas ref={props.setChartCanvasRef}></canvas>
        </div>

        <div class="stat-grid">
          <div class="stat-box">
            <span class="stat-value">{props.formatTime(props.stats.endTime - props.stats.startTime)}</span>
            <span class="stat-label mission-font">Elapsed Time</span>
          </div>
          <div class="stat-box">
            <span class="stat-value">{props.stats.peakPopulation}</span>
            <span class="stat-label mission-font">Peak Population</span>
          </div>
          <div class="stat-box">
            <span class="stat-value">{props.stats.totalBirths}</span>
            <span class="stat-label mission-font">Total Births</span>
          </div>
          <div class="stat-box">
            <span class="stat-value" style="color: #ff8a8a;">{props.stats.totalDeaths}</span>
            <span class="stat-label mission-font">Total Deaths</span>
          </div>
        </div>

        {finalSnapshot && (
          <div class="genetics-dashboard" style="margin-top: 20px; padding-top: 20px; border-top: 1px solid rgba(255,255,255,0.1); display: flex; justify-content: space-between; gap: 20px;">
            <div style="flex: 1;">
              <span class="stat-label mission-font" style="color: #818cf8; display: block; margin-bottom: 10px;">Final Genetic Drift (Average RGB)</span>
              <div style="display: flex; gap: 10px; font-family: monospace; font-size: 0.8rem;">
                <span style="color: #ff4b4b;">R: {finalSnapshot.avgRed}</span>
                <span style="color: #10b981;">G: {finalSnapshot.avgGreen}</span>
                <span style="color: #3b82f6;">B: {finalSnapshot.avgBlue}</span>
              </div>
              <div style={`margin-top: 10px; width: 100%; height: 10px; border-radius: 5px; background: rgb(${finalSnapshot.avgRed}, ${finalSnapshot.avgGreen}, ${finalSnapshot.avgBlue}); border: 1px solid rgba(255,255,255,0.2);`}></div>
            </div>
            <div style="flex: 1; border-left: 1px solid rgba(255,255,255,0.1); padding-left: 20px;">
              <span class="stat-label mission-font" style="color: #818cf8; display: block; margin-bottom: 10px;">Final Atmospheric State</span>
              <div style="font-family: monospace; font-size: 0.8rem; color: #e0e6f0; line-height: 1.5;">
                <div>Hue: {props.tankHue}°</div>
                <div>Brightness: {Math.round(props.tankBrightness * 100)}%</div>
              </div>
            </div>
          </div>
        )}

        <div class="action-bar-report" style="margin-top: 25px;">
          <button class="secondary mission-font" onClick={props.downloadCSV} style="background: #10b981; color: white;">Download CSV Telemetry</button>
          <button class="inoculate-btn mission-font" onClick={() => props.setAppPhase('setup')}>Return to Lab Bench</button>
        </div>
      </div>
    </div>
  );
};
