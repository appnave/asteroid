import { legendPluginConfig, tooltipPluginConfig, zoomPluginConfig } from '../plugins'

export const line = {
  borderSkipped: true,
  borderWidth: 2,
  maintainAspectRatio: false,
  pointStyle: false,
  responsive: true,

  layout: {
    padding: {
      left: -24
    }
  },

  plugins: {
    legend: legendPluginConfig,
    tooltip: tooltipPluginConfig,
    zoom: zoomPluginConfig
  },

  scales: {
    x: {
      border: {
        display: false
      },

      ticks: {
        padding: 8
      }
    },

    y: {
      beginAtZero: true,
      offset: true,

      border: {
        display: false
      },

      ticks: {
        padding: 24,
        stepSize: 1
      }
    }
  }
}
