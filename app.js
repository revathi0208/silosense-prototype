/**
 * SILOSENSE — MONITORING DASHBOARD & SIMULATION ENGINE (PATCHED)
 * Early Grain-Spoilage Hotspot Detection Prototype
 * 
 * CORE SCIENTIFIC NARRATIVE:
 * CO2 rises FIRST (Microbial respiration) → Temperature stays flat initially → 
 * Localized Temperature in Zone C rises later (Thermal accumulation) → Hotspot Identified.
 */

document.addEventListener('DOMContentLoaded', () => {
    // --- UI DOM ELEMENTS ---
    const simTimeText = document.getElementById('simTimeText');
    const mainStatusPill = document.getElementById('mainStatusPill');
    const mainStatusText = document.getElementById('mainStatusText');

    // Sensor Metric Cards
    const co2Value = document.getElementById('co2Value');
    const co2Badge = document.getElementById('co2Badge');
    const co2RangeBar = document.getElementById('co2RangeBar');

    const tempValue = document.getElementById('tempValue');
    const tempBadge = document.getElementById('tempBadge');
    const avgTempValue = document.getElementById('avgTempValue');
    const maxTempValue = document.getElementById('maxTempValue');
    const tempRangeBar = document.getElementById('tempRangeBar');

    const humidityValue = document.getElementById('humidityValue');
    const humidityBadge = document.getElementById('humidityBadge');
    const humidityRangeBar = document.getElementById('humidityRangeBar');

    // Storage Zone Cards
    const zoneCards = {
        A: document.getElementById('zoneCardA'),
        B: document.getElementById('zoneCardB'),
        C: document.getElementById('zoneCardC'),
        D: document.getElementById('zoneCardD')
    };

    const zoneTemps = {
        A: document.getElementById('zoneTempA'),
        B: document.getElementById('zoneTempB'),
        C: document.getElementById('zoneTempC'),
        D: document.getElementById('zoneTempD')
    };

    const zoneStatuses = {
        A: document.getElementById('zoneStatusA'),
        B: document.getElementById('zoneStatusB'),
        C: document.getElementById('zoneStatusC'),
        D: document.getElementById('zoneStatusD')
    };

    // Controls
    const moistureSlider = document.getElementById('moistureSlider');
    const moistureVal = document.getElementById('moistureVal');
    const moistureRiskBadge = document.getElementById('moistureRiskBadge');

    const btnAdvance24 = document.getElementById('btnAdvance24');
    const btnAdvance48 = document.getElementById('btnAdvance48');
    const btnFastForward = document.getElementById('btnFastForward');
    const btnReset = document.getElementById('btnReset');

    // Automated Action Banner
    const actionBanner = document.getElementById('actionBanner');
    const bannerIcon = document.getElementById('bannerIcon');
    const bannerTitle = document.getElementById('bannerTitle');
    const bannerDesc = document.getElementById('bannerDesc');
    const bannerActionPill = document.getElementById('bannerActionPill');

    // --- SIMULATION STATE MANAGEMENT ---
    let currentDay = 0;
    let currentStep = 0; // 0: Normal, 1: Early Warning, 2: Developing Hotspot, 3: Critical Hotspot
    let trendChart = null;

    // Baseline Data (Day 0 - Initial 5 Time Points)
    const initialLabels = ['Day 0 • 00:00', 'Day 0 • 06:00', 'Day 0 • 12:00', 'Day 0 • 18:00', 'Day 0 • 24:00'];
    const initialCO2 = [418, 420, 422, 421, 424];
    const initialAvgTemp = [24.5, 24.5, 24.5, 24.5, 24.5];
    const initialHumidity = [54, 55, 55, 55, 55];

    // --- CHART.JS INITIALIZATION WITH DYNAMIC Y-AXES ---
    function initTrendChart() {
        const ctx = document.getElementById('sensorTrendChart').getContext('2d');

        trendChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: [...initialLabels],
                datasets: [
                    {
                        label: 'CO₂ (Headspace ppm)',
                        data: [...initialCO2],
                        borderColor: '#38bdf8', // Light Sky Blue
                        backgroundColor: 'rgba(56, 189, 248, 0.06)',
                        borderWidth: 3,
                        fill: true,
                        tension: 0.35,
                        yAxisID: 'yCO2',
                        pointBackgroundColor: '#38bdf8',
                        pointRadius: 3.5,
                        pointHoverRadius: 6
                    },
                    {
                        label: 'Average Temperature (°C)',
                        data: [...initialAvgTemp],
                        borderColor: '#f43f5e', // Rose Red
                        backgroundColor: 'transparent',
                        borderWidth: 2.5,
                        tension: 0.3,
                        yAxisID: 'yTemp',
                        pointBackgroundColor: '#f43f5e',
                        pointRadius: 3.5,
                        pointHoverRadius: 6
                    },
                    {
                        label: 'Relative Humidity (%)',
                        data: [...initialHumidity],
                        borderColor: '#06b6d4', // Cyan
                        backgroundColor: 'transparent',
                        borderWidth: 1.8,
                        borderDash: [4, 4],
                        tension: 0.3,
                        yAxisID: 'yHumidity',
                        pointBackgroundColor: '#06b6d4',
                        pointRadius: 3,
                        pointHoverRadius: 5
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: {
                    mode: 'index',
                    intersect: false
                },
                plugins: {
                    legend: {
                        display: false // Handled by custom visual legend in HTML header
                    },
                    tooltip: {
                        backgroundColor: 'rgba(10, 14, 23, 0.95)',
                        titleFont: { family: 'Plus Jakarta Sans', size: 13, weight: 'bold' },
                        bodyFont: { family: 'JetBrains Mono', size: 12 },
                        borderColor: 'rgba(255, 255, 255, 0.12)',
                        borderWidth: 1,
                        padding: 12,
                        boxPadding: 6,
                        callbacks: {
                            label: function(context) {
                                const datasetLabel = context.dataset.label || '';
                                const value = context.parsed.y;
                                if (datasetLabel.includes('CO₂')) {
                                    return `${datasetLabel}: ${Math.round(value)} ppm`;
                                } else if (datasetLabel.includes('Temperature')) {
                                    return `${datasetLabel}: ${value.toFixed(1)} °C`;
                                } else if (datasetLabel.includes('Humidity')) {
                                    return `${datasetLabel}: ${Math.round(value)} %`;
                                }
                                return `${datasetLabel}: ${value}`;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        grid: { color: 'rgba(255, 255, 255, 0.04)' },
                        ticks: {
                            color: '#94a3b8',
                            font: { family: 'Plus Jakarta Sans', size: 11 },
                            maxRotation: 0,
                            autoSkip: true,
                            maxTicksLimit: 8
                        }
                    },
                    yCO2: {
                        type: 'linear',
                        display: true,
                        position: 'left',
                        title: {
                            display: true,
                            text: 'CO₂ (ppm)',
                            color: '#38bdf8',
                            font: { family: 'Plus Jakarta Sans', size: 11, weight: '600' }
                        },
                        // Dynamic bounds to ensure 420 -> 600 -> 900 ppm is clearly climbing!
                        suggestedMin: 380,
                        suggestedMax: 550,
                        grace: '10%',
                        grid: { color: 'rgba(255, 255, 255, 0.04)' },
                        ticks: {
                            color: '#94a3b8',
                            font: { family: 'JetBrains Mono', size: 10 }
                        }
                    },
                    yTemp: {
                        type: 'linear',
                        display: true,
                        position: 'right',
                        title: {
                            display: true,
                            text: 'Avg Temp (°C)',
                            color: '#f43f5e',
                            font: { family: 'Plus Jakarta Sans', size: 11, weight: '600' }
                        },
                        suggestedMin: 20,
                        suggestedMax: 35,
                        grace: '5%',
                        grid: { drawOnChartArea: false },
                        ticks: {
                            color: '#94a3b8',
                            font: { family: 'JetBrains Mono', size: 10 }
                        }
                    },
                    yHumidity: {
                        type: 'linear',
                        display: true,
                        position: 'right',
                        min: 30,
                        max: 100,
                        grid: { drawOnChartArea: false },
                        ticks: { display: false } // Keep right axis clean by hiding ticks
                    }
                }
            }
        });
    }

    // --- UI REFRESH FUNCTION BASED ON SIMULATION STEP ---
    function updateDashboardUI(co2, avgTemp, humidity, zones, statusState, dayCount) {
        // Update Time Display
        simTimeText.textContent = `Day ${dayCount} | 12:00`;

        // Update Top Cards
        co2Value.textContent = Math.round(co2);
        tempValue.textContent = avgTemp.toFixed(1);
        avgTempValue.textContent = `${avgTemp.toFixed(1)} °C`;
        humidityValue.textContent = Math.round(humidity);

        // Find Max Zone Temp for Temp Card
        const maxTemp = Math.max(zones.A, zones.B, zones.C, zones.D);
        maxTempValue.textContent = `${maxTemp.toFixed(1)} °C`;

        // Update Range Bars
        co2RangeBar.style.width = `${Math.min(100, (co2 / 2500) * 100)}%`;
        tempRangeBar.style.width = `${Math.min(100, (maxTemp / 45) * 100)}%`;
        humidityRangeBar.style.width = `${Math.min(100, humidity)}%`;

        // Update Zone Cards
        const updateZone = (zoneKey, tempVal) => {
            const card = zoneCards[zoneKey];
            const tempEl = zoneTemps[zoneKey];
            const statusEl = zoneStatuses[zoneKey];

            tempEl.textContent = tempVal.toFixed(1);

            if (tempVal >= 38.0) {
                card.className = 'zone-card zone-critical';
                statusEl.textContent = 'Critical Hotspot';
                statusEl.style.color = 'var(--color-critical)';
            } else if (tempVal >= 30.0) {
                card.className = 'zone-card zone-hotspot';
                statusEl.textContent = 'Developing Hotspot';
                statusEl.style.color = 'var(--color-hotspot)';
            } else if (tempVal >= 27.0) {
                card.className = 'zone-card zone-warning';
                statusEl.textContent = 'Elevated Temp';
                statusEl.style.color = 'var(--color-warning)';
            } else {
                card.className = 'zone-card zone-normal';
                statusEl.textContent = 'Normal';
                statusEl.style.color = 'var(--text-secondary)';
            }
        };

        updateZone('A', zones.A);
        updateZone('B', zones.B);
        updateZone('C', zones.C);
        updateZone('D', zones.D);

        // Update Overall Status Pill & Banner based on statusState
        if (statusState === 'NORMAL') {
            mainStatusPill.className = 'status-pill status-normal';
            mainStatusText.textContent = 'NORMAL STORAGE';

            co2Badge.className = 'sensor-badge badge-normal';
            co2Badge.textContent = 'Normal';
            tempBadge.className = 'sensor-badge badge-normal';
            tempBadge.textContent = 'Normal';
            humidityBadge.className = 'sensor-badge badge-normal';
            humidityBadge.textContent = 'Normal';

            actionBanner.className = 'action-banner banner-normal';
            bannerIcon.innerHTML = '<i class="fa-solid fa-circle-check"></i>';
            bannerTitle.textContent = 'SYSTEM STATUS: NORMAL STORAGE CONDITIONS';
            bannerDesc.textContent = 'Grain moisture and headspace gas readings are within safe parameters. No fungal respiration or thermal hotspots detected.';
            bannerActionPill.innerHTML = '<i class="fa-solid fa-shield-halved"></i> Continuous Monitoring Active';
        } 
        else if (statusState === 'EARLY_WARNING') {
            mainStatusPill.className = 'status-pill status-warning';
            mainStatusText.textContent = 'EARLY SPOILAGE RISK';

            co2Badge.className = 'sensor-badge badge-warning';
            co2Badge.textContent = 'Warning';
            tempBadge.className = 'sensor-badge badge-normal';
            tempBadge.textContent = 'Normal';
            humidityBadge.className = 'sensor-badge badge-normal';
            humidityBadge.textContent = 'Normal';

            actionBanner.className = 'action-banner banner-warning';
            bannerIcon.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i>';
            bannerTitle.textContent = 'SYSTEM STATUS: EARLY SPOILAGE WARNING';
            bannerDesc.textContent = `Headspace CO₂ has risen noticeably (${Math.round(co2)} ppm) while temperature remains stable (${avgTemp.toFixed(1)}°C). Fungal respiration detected!`;
            bannerActionPill.innerHTML = '<i class="fa-solid fa-magnifying-glass"></i> Action: Inspect Grain Surface';
        } 
        else if (statusState === 'DEVELOPING_HOTSPOT') {
            mainStatusPill.className = 'status-pill status-hotspot';
            mainStatusText.textContent = 'DEVELOPING HOTSPOT';

            co2Badge.className = 'sensor-badge badge-warning';
            co2Badge.textContent = 'Elevated';
            tempBadge.className = 'sensor-badge badge-warning';
            tempBadge.textContent = 'Hotspot';
            humidityBadge.className = 'sensor-badge badge-warning';
            humidityBadge.textContent = 'Elevated';

            actionBanner.className = 'action-banner banner-hotspot';
            bannerIcon.innerHTML = '<i class="fa-solid fa-fire-flame-curved"></i>';
            bannerTitle.textContent = 'SYSTEM STATUS: DEVELOPING HOTSPOT IN ZONE C';
            bannerDesc.textContent = `Thermal accumulation localized in Zone C (${zones.C.toFixed(1)}°C). High headspace CO₂ (${Math.round(co2)} ppm) confirms active spoilage.`;
            bannerActionPill.innerHTML = '<i class="fa-solid fa-fan"></i> Action: Initiate Aeration in Zone C';
        } 
        else if (statusState === 'CRITICAL_HOTSPOT') {
            mainStatusPill.className = 'status-pill status-critical';
            mainStatusText.textContent = 'CRITICAL HOTSPOT';

            co2Badge.className = 'sensor-badge badge-critical';
            co2Badge.textContent = 'Critical';
            tempBadge.className = 'sensor-badge badge-critical';
            tempBadge.textContent = 'Critical';
            humidityBadge.className = 'sensor-badge badge-critical';
            humidityBadge.textContent = 'Critical';

            actionBanner.className = 'action-banner banner-critical';
            bannerIcon.innerHTML = '<i class="fa-solid fa-radiation"></i>';
            bannerTitle.textContent = 'SYSTEM STATUS: CRITICAL HOTSPOT DETECTED';
            bannerDesc.textContent = `CRITICAL: Zone C temperature reached ${zones.C.toFixed(1)}°C! High biological respiration and thermal runaway present. Urgent action required.`;
            bannerActionPill.innerHTML = '<i class="fa-solid fa-truck-ramp-box"></i> Action: Emergency Grain Discharge';
        }
    }

    // --- SIMULATION TIME ADVANCEMENT LOGIC ---
    function advanceSimulation(daysToAdd) {
        const moisture = parseFloat(moistureSlider.value);
        
        // If moisture is safe (<14%), remain in normal condition even with time
        if (moisture <= 14.0) {
            currentDay += daysToAdd;
            const newCO2 = 420 + Math.random() * 8;
            const newAvgTemp = 24.5 + Math.random() * 0.3;
            const newHumidity = 55 + Math.random() * 2;
            const newZones = { A: 24.5, B: 24.5, C: 24.6, D: 24.5 };

            // Append data to Chart
            trendChart.data.labels.push(`Day ${currentDay} • 12:00`);
            trendChart.data.datasets[0].data.push(newCO2);
            trendChart.data.datasets[1].data.push(newAvgTemp);
            trendChart.data.datasets[2].data.push(newHumidity);
            trendChart.update('smooth');

            updateDashboardUI(newCO2, newAvgTemp, newHumidity, newZones, 'NORMAL', currentDay);
            return;
        }

        // High Moisture Spoilage Progression: Step 0 -> Step 1 -> Step 2 -> Step 3
        currentDay += daysToAdd;

        if (currentDay >= 1 && currentDay <= 2) {
            currentStep = 1; // EARLY SPOILAGE RISK
        } else if (currentDay >= 3 && currentDay <= 4) {
            currentStep = 2; // DEVELOPING HOTSPOT
        } else if (currentDay >= 5) {
            currentStep = 3; // CRITICAL HOTSPOT
        }

        // Determine Sensor Values based on Step
        let co2Val, avgTempVal, humidityVal, zonesVal, statusState;

        if (currentStep === 1) {
            // Early Spoilage Risk: CO2 Rises FIRST (650–920 ppm), Temp stays flat (~24.8°C)
            const factor = Math.min(1, currentDay / 2);
            co2Val = 424 + (850 - 424) * factor + (Math.random() * 20 - 10);
            humidityVal = 55 + 5 * factor;
            zonesVal = {
                A: 24.6 + Math.random() * 0.2,
                B: 24.7 + Math.random() * 0.2,
                C: 25.4 + (currentDay * 0.8), // Zone C slightly starting at 25-26°C
                D: 24.6 + Math.random() * 0.2
            };
            avgTempVal = (zonesVal.A + zonesVal.B + zonesVal.C + zonesVal.D) / 4;
            statusState = 'EARLY_WARNING';
        }
        else if (currentStep === 2) {
            // Developing Hotspot: CO2 (1200–1600 ppm), Zone C temp rises to ~34°C, Avg Temp rises to ~27°C
            co2Val = 920 + (currentDay - 2) * 320 + (Math.random() * 30 - 15);
            humidityVal = 62 + (currentDay - 2) * 4;
            zonesVal = {
                A: 25.0 + Math.random() * 0.2,
                B: 25.2 + Math.random() * 0.2,
                C: 28.5 + (currentDay - 2) * 3.2, // Zone C: 31.7°C -> 34.9°C
                D: 25.1 + Math.random() * 0.2
            };
            avgTempVal = (zonesVal.A + zonesVal.B + zonesVal.C + zonesVal.D) / 4;
            statusState = 'DEVELOPING_HOTSPOT';
        }
        else {
            // Critical Hotspot: CO2 (2100–2650+ ppm), Zone C temp reaches 42.5°C+
            co2Val = 1600 + (currentDay - 4) * 350 + (Math.random() * 40 - 20);
            humidityVal = 75 + Math.min(10, (currentDay - 4) * 3);
            zonesVal = {
                A: 25.4 + Math.random() * 0.3,
                B: 25.6 + Math.random() * 0.3,
                C: Math.min(46.0, 36.5 + (currentDay - 4) * 3.5), // Zone C: 40°C -> 43.5°C+
                D: 25.5 + Math.random() * 0.3
            };
            avgTempVal = (zonesVal.A + zonesVal.B + zonesVal.C + zonesVal.D) / 4;
            statusState = 'CRITICAL_HOTSPOT';
        }

        // Push time point to chart
        trendChart.data.labels.push(`Day ${currentDay} • 12:00`);
        trendChart.data.datasets[0].data.push(co2Val);
        trendChart.data.datasets[1].data.push(avgTempVal);
        trendChart.data.datasets[2].data.push(humidityVal);

        // Dynamically adjust CO2 axis suggested max as CO2 grows
        trendChart.options.scales.yCO2.suggestedMax = Math.max(600, co2Val + 200);

        trendChart.update('smooth');

        updateDashboardUI(co2Val, avgTempVal, humidityVal, zonesVal, statusState, currentDay);
    }

    // --- RESET SIMULATION LOGIC ---
    function resetSimulation() {
        currentDay = 0;
        currentStep = 0;

        // Reset Moisture Slider
        moistureSlider.value = 12;
        moistureVal.textContent = '12';
        moistureRiskBadge.className = 'moisture-risk-badge badge-safe';
        moistureRiskBadge.textContent = 'Safe (<14%)';

        // Reset Chart Data to Baseline
        trendChart.data.labels = [...initialLabels];
        trendChart.data.datasets[0].data = [...initialCO2];
        trendChart.data.datasets[1].data = [...initialAvgTemp];
        trendChart.data.datasets[2].data = [...initialHumidity];
        
        // Reset CO2 scale
        trendChart.options.scales.yCO2.suggestedMin = 380;
        trendChart.options.scales.yCO2.suggestedMax = 550;
        trendChart.update('smooth');

        // Reset UI Components
        const baselineZones = { A: 24.5, B: 24.5, C: 24.5, D: 24.5 };
        updateDashboardUI(424, 24.5, 55, baselineZones, 'NORMAL', 0);
    }

    // --- EVENT LISTENERS ---
    function setupEventListeners() {
        // Slider Input
        moistureSlider.addEventListener('input', (e) => {
            const val = parseFloat(e.target.value);
            moistureVal.textContent = val.toFixed(1);

            if (val <= 14.0) {
                moistureRiskBadge.className = 'moisture-risk-badge badge-safe';
                moistureRiskBadge.textContent = 'Safe (<14%)';
            } else if (val <= 16.5) {
                moistureRiskBadge.className = 'moisture-risk-badge badge-danger';
                moistureRiskBadge.textContent = 'Moderate Risk';
            } else {
                moistureRiskBadge.className = 'moisture-risk-badge badge-danger';
                moistureRiskBadge.textContent = 'High Spoilage Risk (>16%)';
            }
        });

        // Time Control Buttons
        btnAdvance24.addEventListener('click', () => advanceSimulation(2));
        btnAdvance48.addEventListener('click', () => advanceSimulation(3));
        btnFastForward.addEventListener('click', () => {
            // Advance straight to Day 6 Critical state
            if (parseFloat(moistureSlider.value) <= 14.0) {
                moistureSlider.value = 18;
                moistureVal.textContent = '18.0';
                moistureRiskBadge.className = 'moisture-risk-badge badge-danger';
                moistureRiskBadge.textContent = 'High Spoilage Risk (>16%)';
            }
            advanceSimulation(6 - currentDay);
        });

        btnReset.addEventListener('click', resetSimulation);
    }

    // --- INITIALIZATION ---
    initTrendChart();
    setupEventListeners();

    console.log('SiloSense Graph & Simulation Engine Patch Applied Successfully.');
});
