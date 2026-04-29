window.MacroCharts = (() => {
  const chartConfigs = {
    "chart-gnp-comparison": {
      title: "مقاييس الدخل القومي",
      type: "bar",
      data: {
        labels: ["GNP", "NNP", "NI", "PI", "DI"],
        datasets: [
          {
            label: "قيمة افتراضية للمقارنة",
            data: [100, 90, 82, 76, 70],
            backgroundColor: ["#4dd6c2", "#72dbc6", "#f2c97d", "#d3abff", "#8fb8ff"]
          }
        ]
      }
    },
    "chart-savings-investment": {
      title: "علاقة الادخار والاستثمار بسعر الفائدة",
      type: "line",
      data: {
        labels: ["1%", "2%", "3%", "4%", "5%", "6%"],
        datasets: [
          {
            label: "الادخار",
            data: [30, 40, 52, 65, 77, 90],
            borderColor: "#4dd6c2",
            tension: 0.35
          },
          {
            label: "الاستثمار",
            data: [90, 78, 65, 52, 41, 30],
            borderColor: "#f2c97d",
            tension: 0.35
          }
        ]
      }
    },
    "chart-quantity-money": {
      title: "MV = PT",
      type: "line",
      data: {
        labels: ["1", "2", "3", "4", "5"],
        datasets: [
          {
            label: "كمية النقود M",
            data: [20, 25, 30, 35, 40],
            borderColor: "#4dd6c2",
            tension: 0.35
          },
          {
            label: "مستوى الأسعار P",
            data: [20, 25, 30, 35, 40],
            borderColor: "#f2c97d",
            tension: 0.35
          }
        ]
      }
    },
    "chart-labor-market": {
      title: "سوق العمل الكلاسيكي",
      type: "line",
      data: {
        labels: ["1", "2", "3", "4", "5"],
        datasets: [
          {
            label: "طلب العمل",
            data: [90, 75, 60, 48, 38],
            borderColor: "#f2c97d",
            tension: 0.35
          },
          {
            label: "عرض العمل",
            data: [25, 40, 55, 72, 88],
            borderColor: "#4dd6c2",
            tension: 0.35
          }
        ]
      }
    },
    "chart-consumption-fn": {
      title: "دالة الاستهلاك الكينيزية",
      type: "line",
      data: {
        labels: ["100", "200", "300", "400", "500"],
        datasets: [
          {
            label: "C = a + bY",
            data: [120, 190, 255, 315, 370],
            borderColor: "#4dd6c2",
            tension: 0.35
          }
        ]
      }
    },
    "chart-investment-rate": {
      title: "الاستثمار مقابل سعر الفائدة",
      type: "line",
      data: {
        labels: ["2%", "4%", "6%", "8%", "10%"],
        datasets: [
          {
            label: "الاستثمار",
            data: [92, 79, 61, 44, 28],
            borderColor: "#d3abff",
            tension: 0.35
          }
        ]
      }
    },
    "chart-money-demand": {
      title: "الطلب على النقود وتفضيل السيولة",
      type: "line",
      data: {
        labels: ["2%", "4%", "6%", "8%", "10%"],
        datasets: [
          {
            label: "طلب النقود",
            data: [95, 83, 67, 51, 36],
            borderColor: "#8fb8ff",
            tension: 0.35
          },
          {
            label: "عرض النقود",
            data: [60, 60, 60, 60, 60],
            borderColor: "#f2c97d",
            borderDash: [6, 6]
          }
        ]
      }
    },
    "chart-is-curve": {
      title: "منحنى IS",
      type: "line",
      data: {
        labels: ["100", "200", "300", "400", "500"],
        datasets: [
          {
            label: "IS",
            data: [10, 8, 6, 4.5, 3],
            borderColor: "#4dd6c2",
            tension: 0.35
          }
        ]
      }
    },
    "chart-lm-curve": {
      title: "منحنى LM",
      type: "line",
      data: {
        labels: ["100", "200", "300", "400", "500"],
        datasets: [
          {
            label: "LM",
            data: [2, 3.5, 5.5, 7.5, 9],
            borderColor: "#f2c97d",
            tension: 0.35
          }
        ]
      }
    },
    "chart-is-lm": {
      title: "تقاطع IS-LM",
      type: "line",
      data: {
        labels: ["100", "200", "300", "400", "500"],
        datasets: [
          {
            label: "IS",
            data: [10, 8, 6, 4.5, 3],
            borderColor: "#4dd6c2",
            tension: 0.35
          },
          {
            label: "LM",
            data: [2, 3.5, 5.5, 7.5, 9],
            borderColor: "#f2c97d",
            tension: 0.35
          }
        ]
      }
    },
    "chart-ad-as": {
      title: "منحنيَا AD-AS",
      type: "line",
      data: {
        labels: ["100", "200", "300", "400", "500"],
        datasets: [
          {
            label: "AD",
            data: [10, 8, 6, 4.5, 3.5],
            borderColor: "#4dd6c2",
            tension: 0.35
          },
          {
            label: "AS",
            data: [2, 3.2, 4.6, 6.4, 8.8],
            borderColor: "#f2c97d",
            tension: 0.35
          }
        ]
      }
    },
    "chart-business-cycle": {
      title: "الدورة الاقتصادية",
      type: "line",
      data: {
        labels: ["قاع", "انتعاش", "رواج", "تباطؤ", "ركود", "قاع جديد"],
        datasets: [
          {
            label: "الناتج/النشاط",
            data: [20, 45, 88, 60, 28, 36],
            borderColor: "#d3abff",
            tension: 0.45
          }
        ]
      }
    }
  };

  const baseOptions = (title) => ({
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      title: {
        display: true,
        text: title,
        color: "#fff1d2",
        font: {
          family: "Readex Pro",
          size: 16
        }
      },
      legend: {
        labels: {
          color: "#d7e4f6",
          font: {
            family: "Readex Pro"
          }
        }
      }
    },
    scales: {
      x: {
        ticks: {
          color: "#b8c7dd"
        },
        grid: {
          color: "rgba(255,255,255,0.08)"
        }
      },
      y: {
        ticks: {
          color: "#b8c7dd"
        },
        grid: {
          color: "rgba(255,255,255,0.08)"
        }
      }
    }
  });

  const renderCircularFlow = (mount) => {
    mount.innerHTML = `
      <div class="content-section">
        <h3>مخطط التدفق الدائري</h3>
        <div class="flow-diagram">
          <div class="flow-node"><strong>قطاع العائلات</strong><br>يعرض العمل وعوامل الإنتاج ويتلقى الدخول.</div>
          <div class="flow-node"><strong>قطاع الأعمال</strong><br>يوظف عوامل الإنتاج وينتج السلع والخدمات.</div>
          <div class="flow-arrow">الدخول النقدية: أجور، ريع، فوائد، أرباح</div>
          <div class="flow-arrow">الإنفاق الاستهلاكي والاستثماري</div>
          <div class="flow-node"><strong>الحكومة</strong><br>ضرائب، إنفاق عام، إعانات وتنظيم.</div>
          <div class="flow-node"><strong>العالم الخارجي</strong><br>صادرات وواردات وتحويلات عوامل الإنتاج.</div>
        </div>
      </div>
    `;
  };

  const renderChartCanvas = (chartId, mount) => {
    if (chartId === "chart-circular-flow") {
      renderCircularFlow(mount);
      return;
    }

    if (!window.Chart || !chartConfigs[chartId]) {
      mount.innerHTML = `<div class="empty-state">تعذر تحميل الرسم البياني: ${chartId}</div>`;
      return;
    }

    const config = chartConfigs[chartId];
    const wrapper = document.createElement("div");
    wrapper.className = "content-section";
    wrapper.innerHTML = `<div style="height:320px"><canvas></canvas></div>`;
    mount.appendChild(wrapper);
    const canvas = wrapper.querySelector("canvas");

    new Chart(canvas, {
      type: config.type,
      data: config.data,
      options: baseOptions(config.title)
    });
  };

  const renderCharts = (chartIds, mount) => {
    if (!chartIds?.length) {
      return;
    }
    chartIds.forEach((chartId) => renderChartCanvas(chartId, mount));
  };

  return {
    renderCharts
  };
})();