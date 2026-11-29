export const formatTime = (ms) => {
  if (!ms) return "0:00";
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
};

export const exportCSV = (timeSeriesData, recipes) => {
  if (timeSeriesData.length === 0) return;

  const headers = [
    "Elapsed_Time", "Total_Population", "Biomass", "Births", "Deaths", 
    "Avg_Generation", "Avg_Speed", "Avg_Awareness", "Avg_Fickleness",
    "Avg_Red", "Avg_Green", "Avg_Blue",
    "Membrane_Solid", "Membrane_Segmented", "Membrane_Porous", "Membrane_Vibrating",
    "Active_Beacon"
  ];
  recipes.forEach((_, i) => headers.push(`Lineage_${i + 1}`));
  
  const rows = timeSeriesData.map(d => {
    const row = [
      formatTime(d.elapsedSeconds * 1000),
      d.totalPopulation,
      d.biomass,
      d.totalBirths,
      d.totalDeaths,
      d.avgGeneration,
      d.avgSpeed,
      d.avgAwareness,
      d.avgFickleness,
      d.avgRed || 0,
      d.avgGreen || 0,
      d.avgBlue || 0,
      d.membraneSolid || 0,
      d.membraneSegmented || 0,
      d.membranePorous || 0,
      d.membraneVibrating || 0,
      d.activeBeacon || 'none'
    ];
    recipes.forEach(r => row.push(d[`Lineage_${r.id}`] || 0));
    return row.join(",");
  });

  const csvContent = headers.join(",") + "\n" + rows.join("\n");
  
  import('@tauri-apps/plugin-dialog').then(({ save }) => {
    import('@tauri-apps/plugin-fs').then(({ writeTextFile }) => {
      save({
        filters: [{ name: 'CSV', extensions: ['csv'] }],
        defaultPath: `tank_data_${new Date().getTime()}.csv`
      }).then(filePath => {
        if (filePath) {
          writeTextFile(filePath, csvContent)
            .then(() => console.log('CSV saved successfully'))
            .catch(err => console.error('Failed to save CSV:', err));
        }
      }).catch(err => console.error('Dialog error:', err));
    }).catch(err => console.error('FS API error:', err));
  }).catch(err => {
    // Fallback for non-Tauri browser environments
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `tank_data_${new Date().getTime()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  });
};
