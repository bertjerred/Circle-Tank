export const ExperimentReport = (props) => {
  return (
    <div class="report-screen">
      <div class="report-card">
        <h1 class="mission-font">Experiment Concluded</h1>
        
        <p class={props.stats.endCause === 'extinction' ? "cause-extinction" : "cause-manual"}>
          {props.stats.endCause === 'extinction' ? "Cause: Ecological Extinction (Population 0)" : "Cause: Manual Operator Override"}
        </p>

        <div class="chart-container">
          <canvas ref={props.chartCanvasRef}></canvas>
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

        <div class="action-bar-report">
          <button class="secondary mission-font" onClick={props.downloadCSV} style="background: #10b981; color: white;">Download Detailed CSV Log</button>
          <button class="inoculate-btn mission-font" onClick={() => props.setAppPhase('setup')}>Return to Lab Bench</button>
        </div>
      </div>
    </div>
  );
};
