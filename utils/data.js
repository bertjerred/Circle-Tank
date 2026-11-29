export const formatTime = (ms) => {
  if (!ms) return "0:00";
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
};

export const exportCSV = (timeSeriesData, recipes) => {
  if (timeSeriesData.length === 0) return;

  const headers = ["Elapsed_Time", "Total_Population", "Biomass", "Births", "Deaths", "Avg_Generation", "Avg_Speed", "Avg_Awareness", "Avg_Fickleness"];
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
      d.avgFickleness
    ];
    recipes.forEach(r => row.push(d[`Lineage_${r.id}`] || 0));
    return row.join(",");
  });

  const csvContent = "data:text/csv;charset=utf-8," + headers.join(",") + "\n" + rows.join("\n");
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", `tank_data_${new Date().getTime()}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
