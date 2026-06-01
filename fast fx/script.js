// ========== FAST TRADE FX PRO - COMPLETE SCRIPT ==========

let selectedVolatility = "MEDIUM";
let currentMode = "overunder";
let selectedTarget = 5;
let selectedMatchDigit = 5;
let selectedDirection = "OVER";

let selectedDurationUnit = "sec";
let durationValue = 3;
let activeTrade = null;
let fixedStartX = null;
let fixedStartY = null;
let fixedStartPrice = null;

let balance = 1000.00;
let sessionPL = 0.00;
let winStreak = 0;
let lastNumbers = [];
let isTradePending = false;
let leaderboard = [];
let soundEnabled = true;
let autoRoll = true;

let tickCounter = 0;
let requiredTicks = 3;
let tradeInterval = null;
let cursorUpdateInterval = null;

let currentDigit = 0;

const BASE_SCALED = 1287;
let chartData = [];
let lastPrice = BASE_SCALED;
const canvas = document.getElementById('priceChart');
let ctx = canvas.getContext('2d');
const RIGHT_PADDING = 70;

let audioContext = null;

// ========== TRADING MODE SELECTOR ==========
function initModeSelector() {
    document.querySelectorAll('.mode-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const mode = btn.dataset.mode;
            switchMode(mode);
        });
    });
}

// ========== SOUND FUNCTIONS ==========
function initAudio() {
    if (!audioContext) audioContext = new (window.AudioContext || window.webkitAudioContext)();
}

function playWinSound() {
    if (!soundEnabled) return;
    initAudio();
    const now = audioContext.currentTime;
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.connect(gain);
    gain.connect(audioContext.destination);
    osc.type = 'sine';
    osc.frequency.value = 880;
    gain.gain.value = 0.3;
    gain.gain.exponentialRampToValueAtTime(0.00001, now + 0.8);
    osc.start(now);
    osc.stop(now + 0.8);
}

function playLossSound() {
    if (!soundEnabled) return;
    initAudio();
    const now = audioContext.currentTime;
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.connect(gain);
    gain.connect(audioContext.destination);
    osc.type = 'sawtooth';
    osc.frequency.value = 220;
    gain.gain.value = 0.25;
    gain.gain.exponentialRampToValueAtTime(0.00001, now + 0.6);
    osc.start(now);
    osc.stop(now + 0.6);
}

function playCountdownSound() {
    if (!soundEnabled) return;
    initAudio();
    const now = audioContext.currentTime;
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.connect(gain);
    gain.connect(audioContext.destination);
    osc.type = 'sine';
    osc.frequency.value = 523.25;
    gain.gain.value = 0.12;
    gain.gain.exponentialRampToValueAtTime(0.00001, now + 0.2);
    osc.start(now);
    osc.stop(now + 0.2);
}

// ========== FORMATTING ==========
function formatPrice(scaledPrice) {
    return (scaledPrice / 10000).toFixed(5);
}

// ========== BUBBLE HIGHLIGHT FUNCTIONS ==========
function showCurrentDigitCursor(digit) {
    removeCurrentDigitCursor();
    const bubbles = document.querySelectorAll('.bubble');
    bubbles.forEach(bubble => {
        if (parseInt(bubble.dataset.digit) === digit) {
            bubble.classList.add('trade-cursor');
        }
    });
}

function removeCurrentDigitCursor() {
    const bubbles = document.querySelectorAll('.bubble');
    bubbles.forEach(bubble => {
        bubble.classList.remove('trade-cursor');
    });
}

function showTargetHighlight(digit) {
    removeTargetHighlight();
    const bubbles = document.querySelectorAll('.bubble');
    bubbles.forEach(bubble => {
        if (parseInt(bubble.dataset.digit) === digit) {
            bubble.classList.add('target-highlight');
        }
    });
}

function removeTargetHighlight() {
    const bubbles = document.querySelectorAll('.bubble');
    bubbles.forEach(bubble => {
        bubble.classList.remove('target-highlight');
    });
}

function removeAllHighlights() {
    removeCurrentDigitCursor();
    removeTargetHighlight();
}

// ========== UI UPDATE FUNCTIONS ==========
function updateCurrentDigit() {
    let newDigit = Math.abs(Math.floor(lastPrice) % 10);
    currentDigit = newDigit;
}

function updateStatsUI() {
    document.getElementById('balanceVal').innerText = balance.toFixed(0);
    let pnlClass = sessionPL >= 0 ? 'positive' : 'negative';
    document.getElementById('pnlVal').innerHTML = `<span class="${pnlClass}">${sessionPL >= 0 ? '+' : ''}${sessionPL.toFixed(0)}</span>`;
    document.getElementById('streakVal').innerText = winStreak;
    updateProbabilityDisplay();
}

function updateProbabilityDisplay() {
    let prob = calculateWinProbability();
    let multi = calculateMultiplier();
    
    if (currentMode === "overunder") {
        let overProb = calculateWinProbabilityForDisplay(selectedTarget, "OVER");
        let underProb = calculateWinProbabilityForDisplay(selectedTarget, "UNDER");
        document.getElementById('overProb').innerText = `${Math.round(overProb)}%`;
        document.getElementById('underProb').innerText = `${Math.round(underProb)}%`;
    } else if (currentMode === "evenodd") {
        document.getElementById('evenProb').innerText = `50%`;
        document.getElementById('oddProb').innerText = `50%`;
    } else if (currentMode === "matches") {
        document.getElementById('matchesProb').innerText = `10%`;
        document.getElementById('differsProb').innerText = `90%`;
    } else if (currentMode === "risefall") {
        document.getElementById('riseProb').innerText = `≈50%`;
        document.getElementById('fallProb').innerText = `≈50%`;
    }
    
    document.getElementById('multiplierDisplay').innerHTML = `📈 Payout: ${multi.toFixed(2)}x | ${Math.round(prob)}%`;
    
    let btn = document.getElementById('buyButton');
    if (currentMode === "overunder") btn.className = selectedDirection === "OVER" ? "buy-button green-mode" : "buy-button red-mode";
    else if (currentMode === "evenodd") btn.className = selectedDirection === "EVEN" ? "buy-button green-mode" : "buy-button red-mode";
    else if (currentMode === "matches") btn.className = selectedDirection === "MATCHES" ? "buy-button green-mode" : "buy-button red-mode";
    else if (currentMode === "risefall") btn.className = selectedDirection === "RISE" ? "buy-button green-mode" : "buy-button red-mode";
}

// ========== GAME CALCULATIONS ==========
function getTimeframeTicks() {
    if (currentMode === "overunder") return parseInt(document.getElementById('timeframeTicks').value) || 3;
    if (currentMode === "evenodd") return parseInt(document.getElementById('timeframeTicksEven').value) || 3;
    if (currentMode === "matches") return parseInt(document.getElementById('timeframeTicksMatch').value) || 3;
    return 3;
}

function getDurationSeconds() {
    let val = durationValue;
    switch(selectedDurationUnit) {
        case "tick": return val;
        case "sec": return val;
        case "min": return val * 60;
        case "hour": return val * 3600;
        default: return 3;
    }
}

function getDurationDisplay() {
    let val = durationValue;
    switch(selectedDurationUnit) {
        case "tick": return `${val} tick${val !== 1 ? 's' : ''}`;
        case "sec": return `${val} second${val !== 1 ? 's' : ''}`;
        case "min": return `${val} minute${val !== 1 ? 's' : ''}`;
        case "hour": return `${val} hour${val !== 1 ? 's' : ''}`;
        default: return `${val} seconds`;
    }
}

function updateDurationLimits() {
    let input = document.getElementById('durationValue');
    let label = document.getElementById('durationUnitLabel');
    switch(selectedDurationUnit) {
        case "tick": input.min = 1; input.max = 10; if(durationValue<1)durationValue=1; if(durationValue>10)durationValue=10; label.innerText = "ticks (1-10)"; break;
        case "sec": input.min = 1; input.max = 55; if(durationValue<1)durationValue=1; if(durationValue>55)durationValue=55; label.innerText = "seconds (1-55)"; break;
        case "min": input.min = 1; input.max = 45; if(durationValue<1)durationValue=1; if(durationValue>45)durationValue=45; label.innerText = "minutes (1-45)"; break;
        case "hour": input.min = 1; input.max = 24; if(durationValue<1)durationValue=1; if(durationValue>24)durationValue=24; label.innerText = "hours (1-24)"; break;
    }
    input.value = durationValue;
}

function getVolatilityMultiplier() {
    switch(selectedVolatility) {
        case "HIGH": return 2.2;
        case "LOW": return 0.35;
        default: return 1.0;
    }
}

function getVolatilityLineColor() {
    switch(selectedVolatility) {
        case "HIGH": return "#ff4466";
        case "LOW": return "#00cc88";
        default: return "#ffaa33";
    }
}

function updateVolatilityButtons() {
    document.querySelectorAll('.vol-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.vol === selectedVolatility.toLowerCase()) btn.classList.add('active');
    });
    updateProbabilityDisplay();
    resetChartData();
    drawChart();
    showFeedback(`Volatility set to ${selectedVolatility}`, false);
}

function calculateWinProbability() {
    if (currentMode === "overunder") {
        if (selectedDirection === "OVER") {
            if (selectedTarget === 4) return 35;
            if (selectedTarget === 5) return 65;
            return ((10 - selectedTarget) / 10) * 100;
        } else {
            if (selectedTarget === 4) return 65;
            if (selectedTarget === 5) return 35;
            return (selectedTarget / 10) * 100;
        }
    } else if (currentMode === "evenodd") return 50;
    else if (currentMode === "matches") return selectedDirection === "MATCHES" ? 10 : 90;
    else if (currentMode === "risefall") return 50;
    return 50;
}

function calculateMultiplier() {
    let prob = calculateWinProbability();
    if(prob === 0) return 0;
    let fairMultiplier = 100 / prob;
    let houseEdgeMultiplier = fairMultiplier * 0.95;
    return Math.round(houseEdgeMultiplier * 100) / 100;
}

function calculateWinProbabilityForDisplay(target, direction) {
    if (target === 4) return direction === "OVER" ? 35 : 65;
    if (target === 5) return direction === "OVER" ? 65 : 35;
    if (direction === "OVER") return ((10 - target) / 10) * 100;
    return (target / 10) * 100;
}

function evaluateTrade(number) {
    if (currentMode === "overunder") {
        if (selectedDirection === "OVER") return number >= selectedTarget;
        return number < selectedTarget;
    } else if (currentMode === "evenodd") {
        if (selectedDirection === "EVEN") return number % 2 === 0;
        return number % 2 !== 0;
    } else if (currentMode === "matches") {
        if (selectedDirection === "MATCHES") return number === selectedMatchDigit;
        return number !== selectedMatchDigit;
    }
    return false;
}

// ========== HISTORY FUNCTIONS ==========
function renderHistory() {
    let container = document.getElementById('historyList');
    if(lastNumbers.length === 0) {
        container.innerHTML = '<span style="color:var(--text-secondary);">— none —</span>';
        return;
    }
    let html = '';
    for(let item of lastNumbers) {
        let resultClass = item.result === 'win' ? 'win' : (item.result === 'loss' ? 'loss' : 'neutral');
        html += `<div class="history-num ${resultClass}">${item.num}</div>`;
    }
    container.innerHTML = html;
}

function addToHistory(number, result) {
    lastNumbers.unshift({ num: number, result: result });
    if(lastNumbers.length > 10) lastNumbers.pop();
    renderHistory();
}

function addLeaderboardEntry(name, profit) {
    leaderboard.unshift({ name, profit, time: new Date().toLocaleTimeString() });
    if(leaderboard.length > 8) leaderboard.pop();
    let container = document.getElementById('leaderboardList');
    if(leaderboard.length === 0) container.innerHTML = '<div class="leaderboard-entry">— No records —</div>';
    else {
        container.innerHTML = leaderboard.map(entry => 
            `<div class="leaderboard-entry"><span>🏆 ${entry.name}</span><span class="positive">+$${entry.profit.toFixed(0)}</span><span>${entry.time}</span></div>`
        ).join('');
    }
}

function updateTradeStatus(message, isError = false) {
    let statusDiv = document.getElementById('tradeStatus');
    statusDiv.innerHTML = message;
    statusDiv.style.color = isError ? 'var(--accent-red)' : 'var(--accent-green)';
    setTimeout(() => {
        if(statusDiv.innerHTML === message) statusDiv.innerHTML = '';
    }, 4000);
}

// ========== CHART FUNCTIONS ==========
function generateRandomDigit() {
    return Math.floor(Math.random() * 10);
}

function generateNewPrice() {
    let volMultiplier = getVolatilityMultiplier();
    let change = (Math.random() - 0.5) * 8 * volMultiplier;
    let newPrice = Math.max(BASE_SCALED - 100, Math.min(BASE_SCALED + 100, lastPrice + change));
    lastPrice = newPrice;
    
    let now = new Date();
    let lastCandle = chartData[chartData.length - 1];
    let open = lastCandle ? lastCandle.close : newPrice;
    let high = Math.max(open, newPrice) + Math.random() * 4 * volMultiplier;
    let low = Math.min(open, newPrice) - Math.random() * 4 * volMultiplier;
    
    chartData.push({ time: now, open: open, high: high, low: low, close: newPrice, price: newPrice });
    while(chartData.length > 50) chartData.shift();
    return newPrice;
}

function updateChartDisplay() {
    let newPrice = generateNewPrice();
    updateCurrentDigit();
    document.getElementById('currentPriceDisplay').innerText = formatPrice(newPrice);
    drawChart();
    
    if (isTradePending && (currentMode === "overunder" || currentMode === "risefall")) {
        showCurrentDigitCursor(currentDigit);
    }
    
    if (activeTrade && currentMode === "risefall") {
        let remaining = Math.max(0, Math.ceil((activeTrade.endTime - Date.now()) / 1000));
        document.getElementById('countdownDisplay').innerHTML = `⏳ ${remaining}s`;
    }
}

function drawChart() {
    if(!ctx || chartData.length === 0) return;
    let w = canvas.clientWidth, h = canvas.clientHeight;
    canvas.width = w; canvas.height = h;
    ctx.clearRect(0, 0, w, h);
    
    let allPrices = chartData.flatMap(d => [d.open, d.high, d.low, d.close]);
    let minVal = Math.min(...allPrices, BASE_SCALED - 30);
    let maxVal = Math.max(...allPrices, BASE_SCALED + 30);
    let range = maxVal - minVal || 1;
    let availableWidth = w - RIGHT_PADDING;
    let stepX = chartData.length > 1 ? availableWidth / (chartData.length - 1) : 0;
    
    let lineColor = getVolatilityLineColor();
    let gridColor = lineColor + '40';
    let bgColor = lineColor + '15';
    
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, w, h);
    
    ctx.strokeStyle = gridColor;
    ctx.lineWidth = 0.5;
    for(let i = 0; i <= 4; i++) {
        let y = h - (i / 4) * h * 0.85 - 20;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w - RIGHT_PADDING + 10, y);
        ctx.stroke();
        let priceVal = minVal + (i / 4) * range;
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 11px monospace';
        ctx.shadowBlur = 2;
        ctx.shadowColor = 'rgba(0,0,0,0.5)';
        ctx.fillText(formatPrice(priceVal), 5, y - 3);
    }
    
    ctx.beginPath();
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 2.5;
    for(let i = 0; i < chartData.length; i++) {
        let x = i * stepX;
        let y = h - ((chartData[i].close - minVal) / range) * h * 0.85 - 20;
        if(i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
    }
    ctx.stroke();
    
    let lastX = (chartData.length - 1) * stepX;
    ctx.lineTo(lastX, h - 20);
    ctx.lineTo(0, h - 20);
    ctx.fillStyle = lineColor + '20';
    ctx.fill();
    
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 10px monospace';
    ctx.shadowBlur = 2;
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    for(let i = 0; i < chartData.length; i += 8) {
        let x = i * stepX;
        if(x > 15 && x < w - RIGHT_PADDING - 30) {
            let timeLabel = chartData[i].time.toLocaleTimeString().slice(0, 5);
            ctx.fillText(timeLabel, x - 12, h - 8);
        }
    }
    
    let lastPoint = chartData[chartData.length - 1];
    let lastXPos = availableWidth;
    let lastYPos = h - ((lastPoint.close - minVal) / range) * h * 0.85 - 20;
    
    ctx.beginPath();
    ctx.arc(lastXPos, lastYPos, 8, 0, 2 * Math.PI);
    ctx.fillStyle = lineColor + '40';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(lastXPos, lastYPos, 5, 0, 2 * Math.PI);
    ctx.fillStyle = lineColor;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(lastXPos, lastYPos, 2, 0, 2 * Math.PI);
    ctx.fillStyle = 'white';
    ctx.fill();
    
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 11px monospace';
    ctx.fillText(formatPrice(lastPoint.close), lastXPos - 55, lastYPos - 5);
    ctx.shadowBlur = 0;
    
    ctx.beginPath();
    ctx.strokeStyle = getComputedStyle(document.body).getPropertyValue('--border-color').trim() || '#2a2f55';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 5]);
    ctx.moveTo(availableWidth, 0);
    ctx.lineTo(availableWidth, h);
    ctx.stroke();
    ctx.setLineDash([]);
    
    if (fixedStartX !== null && fixedStartY !== null && fixedStartPrice !== null && currentMode === "risefall" && activeTrade) {
        let isRise = selectedDirection === "RISE";
        let markerColor = isRise ? '#00ff88' : '#ff4466';
        
        ctx.beginPath();
        ctx.strokeStyle = markerColor;
        ctx.lineWidth = 2.5;
        ctx.setLineDash([8, 6]);
        ctx.moveTo(fixedStartX, 20);
        ctx.lineTo(fixedStartX, h - 20);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(0, fixedStartY);
        ctx.lineTo(w - RIGHT_PADDING + 10, fixedStartY);
        ctx.stroke();
        ctx.setLineDash([]);
        
        let startY = fixedStartY;
        let currentY = lastYPos;
        let fillStart = Math.min(startY, currentY);
        let fillHeight = Math.abs(currentY - startY);
        
        if (fillHeight > 0) {
            let gradient = ctx.createLinearGradient(0, fillStart, 0, fillStart + fillHeight);
            gradient.addColorStop(0, markerColor + '80');
            gradient.addColorStop(0.5, markerColor + '40');
            gradient.addColorStop(1, markerColor + '00');
            ctx.fillStyle = gradient;
            ctx.fillRect(0, fillStart, w - RIGHT_PADDING + 10, fillHeight);
        }
        
        ctx.shadowBlur = 10;
        ctx.shadowColor = markerColor;
        let pulse = 1 + Math.sin(Date.now() / 300) * 0.1;
        ctx.beginPath();
        ctx.arc(fixedStartX, fixedStartY, 12 * pulse, 0, 2 * Math.PI);
        ctx.fillStyle = markerColor + '30';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(fixedStartX, fixedStartY, 8, 0, 2 * Math.PI);
        ctx.fillStyle = markerColor + '80';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(fixedStartX, fixedStartY, 5, 0, 2 * Math.PI);
        ctx.fillStyle = markerColor;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(fixedStartX, fixedStartY, 2, 0, 2 * Math.PI);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.shadowBlur = 0;
        
        ctx.fillStyle = markerColor;
        ctx.font = 'bold 11px monospace';
        if (isRise) {
            ctx.fillText("RISE", fixedStartX - 30, fixedStartY - 12);
        } else {
            ctx.fillText("FALL", fixedStartX - 30, fixedStartY + 22);
        }
    }
}

// ========== TRADE EXECUTION ==========
function executeNormalTrade() {
    if (isTradePending) {
        updateTradeStatus("Trade in progress!", true);
        return;
    }
    
    let stake = parseFloat(document.getElementById('stakeAmount').value);
    if (isNaN(stake) || stake <= 0 || stake > balance) {
        updateTradeStatus("Invalid stake!", true);
        return;
    }
    
    let ticks = getTimeframeTicks();
    if (ticks < 1 || ticks > 10) {
        updateTradeStatus("Ticks must be 1-10!", true);
        return;
    }
    
    let multiplier = calculateMultiplier();
    if (multiplier === 0) {
        updateTradeStatus("Impossible bet!", true);
        return;
    }
    
    isTradePending = true;
    tickCounter = 0;
    requiredTicks = ticks;
    
    document.getElementById('buyButton').disabled = true;
    document.getElementById('countdownDisplay').innerHTML = `⏳ 0/${ticks}s`;
    
    if (currentMode === "overunder") {
        showTargetHighlight(selectedTarget);
    }
    
    if (cursorUpdateInterval) clearInterval(cursorUpdateInterval);
    cursorUpdateInterval = setInterval(() => {
        if (isTradePending) {
            updateCurrentDigit();
            showCurrentDigitCursor(currentDigit);
        }
    }, 500);
    
    if (tradeInterval) clearInterval(tradeInterval);
    
    tradeInterval = setInterval(() => {
        tickCounter++;
        if (tickCounter >= requiredTicks) {
            clearInterval(tradeInterval);
            tradeInterval = null;
            clearInterval(cursorUpdateInterval);
            cursorUpdateInterval = null;
            
            let resultNumber = generateRandomDigit();
            let isWin = evaluateTrade(resultNumber);
            let profitLoss = 0;
            
            removeAllHighlights();
            
            if (isWin) {
                profitLoss = stake * (multiplier - 1);
                balance += profitLoss;
                sessionPL += profitLoss;
                winStreak++;
                playWinSound();
                updateTradeStatus(`WIN! #${resultNumber} | +$${profitLoss.toFixed(2)}`);
                addToHistory(resultNumber, 'win');
                if (profitLoss >= 100) addLeaderboardEntry("BIG WINNER", profitLoss);
            } else {
                profitLoss = -stake;
                balance += profitLoss;
                sessionPL += profitLoss;
                winStreak = 0;
                playLossSound();
                updateTradeStatus(`LOSS! #${resultNumber} | -$${stake.toFixed(2)}`);
                addToHistory(resultNumber, 'loss');
            }
            
            if (balance < 0) balance = 0;
            updateStatsUI();
            
            document.getElementById('countdownDisplay').innerHTML = "Ready";
            document.getElementById('buyButton').disabled = false;
            isTradePending = false;
        } else {
            document.getElementById('countdownDisplay').innerHTML = `⏳ ${tickCounter}/${requiredTicks}s`;
            playCountdownSound();
        }
    }, 1000);
}

function executeRiseFallTrade() {
    if (isTradePending) {
        updateTradeStatus("Trade in progress!", true);
        return;
    }
    
    let stake = parseFloat(document.getElementById('stakeAmount').value);
    if (isNaN(stake) || stake <= 0 || stake > balance) {
        updateTradeStatus("Invalid stake!", true);
        return;
    }
    
    if (activeTrade !== null) {
        updateTradeStatus("Previous trade still active!", true);
        return;
    }
    
    let durationSec = getDurationSeconds();
    let durationDisplay = getDurationDisplay();
    
    let startPrice = lastPrice;
    let startPriceFormatted = formatPrice(startPrice);
    let direction = selectedDirection;
    let startDigit = Math.abs(Math.floor(startPrice) % 10);
    
    let w = canvas.clientWidth, h = canvas.clientHeight;
    let allPrices = chartData.flatMap(d => [d.open, d.high, d.low, d.close]);
    let minVal = Math.min(...allPrices, BASE_SCALED - 30);
    let maxVal = Math.max(...allPrices, BASE_SCALED + 30);
    let range = maxVal - minVal || 1;
    let availableWidth = w - RIGHT_PADDING;
    let stepX = chartData.length > 1 ? availableWidth / (chartData.length - 1) : 0;
    
    let startX = (chartData.length - 1) * stepX;
    let startY = h - ((startPrice - minVal) / range) * h * 0.85 - 20;
    
    fixedStartX = startX;
    fixedStartY = startY;
    fixedStartPrice = startPrice;
    
    isTradePending = true;
    document.getElementById('buyButton').disabled = true;
    
    let endTime = Date.now() + (durationSec * 1000);
    document.getElementById('countdownDisplay').innerHTML = `⏳ ${durationSec}s`;
    updateTradeStatus(`📊 ${direction} from ${startPriceFormatted} for ${durationDisplay}`, false);
    
    if (cursorUpdateInterval) clearInterval(cursorUpdateInterval);
    cursorUpdateInterval = setInterval(() => {
        if (isTradePending) {
            updateCurrentDigit();
            showCurrentDigitCursor(currentDigit);
        }
    }, 500);
    
    let countdownInterval = setInterval(() => {
        let remaining = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
        document.getElementById('countdownDisplay').innerHTML = `⏳ ${remaining}s`;
        if (remaining > 0 && remaining <= durationSec) playCountdownSound();
        if (remaining <= 0 && countdownInterval) clearInterval(countdownInterval);
    }, 1000);
    
    let timeoutId = setTimeout(() => {
        clearInterval(countdownInterval);
        clearInterval(cursorUpdateInterval);
        cursorUpdateInterval = null;
        
        let endPrice = lastPrice;
        let endPriceFormatted = formatPrice(endPrice);
        let endDigit = Math.abs(Math.floor(endPrice) % 10);
        let isWin = false;
        
        if (direction === "RISE") isWin = endPrice > startPrice;
        else isWin = endPrice < startPrice;
        
        let multiplier = 1.9;
        let profitLoss = 0;
        
        removeAllHighlights();
        
        if (isWin) {
            profitLoss = stake * (multiplier - 1);
            balance += profitLoss;
            sessionPL += profitLoss;
            winStreak++;
            playWinSound();
            updateTradeStatus(`WIN! ${direction} from ${startPriceFormatted} to ${endPriceFormatted} → +$${profitLoss.toFixed(2)}`);
            addToHistory(endDigit, 'win');
            if (profitLoss >= 100) addLeaderboardEntry("RISE/FALL WINNER", profitLoss);
        } else {
            profitLoss = -stake;
            balance += profitLoss;
            sessionPL += profitLoss;
            winStreak = 0;
            playLossSound();
            updateTradeStatus(`LOSS! ${direction} from ${startPriceFormatted} to ${endPriceFormatted} → -$${stake.toFixed(2)}`);
            addToHistory(endDigit, 'loss');
        }
        
        if (balance < 0) balance = 0;
        updateStatsUI();
        
        document.getElementById('countdownDisplay').innerHTML = "Ready";
        document.getElementById('buyButton').disabled = false;
        
        fixedStartX = null;
        fixedStartY = null;
        fixedStartPrice = null;
        activeTrade = null;
        isTradePending = false;
        drawChart();
    }, durationSec * 1000);
    
    activeTrade = {
        startPrice: startPrice,
        direction: direction,
        stake: stake,
        endTime: endTime,
        timeoutId: timeoutId,
        intervalId: countdownInterval
    };
    
    drawChart();
}

function executePrediction() {
    if (currentMode === "risefall") {
        executeRiseFallTrade();
    } else {
        executeNormalTrade();
    }
}

// ========== MODE SWITCHING ==========
function switchMode(mode) {
    if (tradeInterval) clearInterval(tradeInterval);
    if (cursorUpdateInterval) clearInterval(cursorUpdateInterval);
    if (activeTrade) {
        clearTimeout(activeTrade.timeoutId);
        clearInterval(activeTrade.intervalId);
        activeTrade = null;
        fixedStartX = null;
        fixedStartY = null;
        fixedStartPrice = null;
        drawChart();
    }
    
    removeAllHighlights();
    
    currentMode = mode;
    
    document.querySelectorAll('.mode-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.mode === mode) {
            btn.classList.add('active');
        }
    });
    
    document.getElementById('overunderPanel').style.display = mode === 'overunder' ? 'block' : 'none';
    document.getElementById('evenoddPanel').style.display = mode === 'evenodd' ? 'block' : 'none';
    document.getElementById('matchesPanel').style.display = mode === 'matches' ? 'block' : 'none';
    document.getElementById('risefallPanel').style.display = mode === 'risefall' ? 'block' : 'none';
    
    if (mode === 'overunder') {
        selectedDirection = "OVER";
        document.getElementById('overCard').classList.add('selected');
        document.getElementById('underCard').classList.remove('selected');
    } else if (mode === 'evenodd') {
        selectedDirection = "EVEN";
        document.getElementById('evenCard').classList.add('selected');
        document.getElementById('oddCard').classList.remove('selected');
    } else if (mode === 'matches') {
        selectedDirection = "MATCHES";
        document.getElementById('matchesCard').classList.add('selected');
        document.getElementById('differsCard').classList.remove('selected');
    } else if (mode === 'risefall') {
        selectedDirection = "RISE";
        document.getElementById('riseCard').classList.add('selected');
        document.getElementById('fallCard').classList.remove('selected');
    }
    
    isTradePending = false;
    document.getElementById('buyButton').disabled = false;
    document.getElementById('countdownDisplay').innerHTML = "Ready";
    updateProbabilityDisplay();
}

// ========== UI BUILDERS ==========
function initDurationSelector() {
    document.querySelectorAll('.duration-btn').forEach(btn => {
        btn.onclick = () => {
            document.querySelectorAll('.duration-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            selectedDurationUnit = btn.dataset.duration;
            updateDurationLimits();
            showFeedback(`Duration set to ${selectedDurationUnit.toUpperCase()}`, false);
        };
    });
    let input = document.getElementById('durationValue');
    input.onchange = () => {
        let newVal = parseInt(input.value);
        if (!isNaN(newVal)) {
            durationValue = newVal;
            updateDurationLimits();
        }
    };
    updateDurationLimits();
}

function buildTargetSelector() {
    let container = document.getElementById('targetNumbersContainer');
    for(let i = 0; i <= 9; i++) {
        let btn = document.createElement('div');
        btn.classList.add('num-option');
        if(i === selectedTarget) btn.classList.add('selected');
        btn.innerText = i;
        btn.onclick = () => {
            selectedTarget = i;
            document.querySelectorAll('#targetNumbersContainer .num-option').forEach(el => el.classList.remove('selected'));
            btn.classList.add('selected');
            updateProbabilityDisplay();
        };
        container.appendChild(btn);
    }
}

function buildMatchDigitSelector() {
    let container = document.getElementById('matchDigitContainer');
    for(let i = 0; i <= 9; i++) {
        let btn = document.createElement('div');
        btn.classList.add('num-option');
        if(i === selectedMatchDigit) btn.classList.add('selected');
        btn.innerText = i;
        btn.onclick = () => {
            selectedMatchDigit = i;
            document.querySelectorAll('#matchDigitContainer .num-option').forEach(el => el.classList.remove('selected'));
            btn.classList.add('selected');
            updateProbabilityDisplay();
        };
        container.appendChild(btn);
    }
}

function resetChartData() {
    chartData = [];
    lastPrice = BASE_SCALED;
    let price = BASE_SCALED;
    let now = new Date();
    let volMultiplier = getVolatilityMultiplier();
    for(let i = 0; i < 50; i++) {
        let change = (Math.random() - 0.5) * 10 * volMultiplier;
        let newPrice = Math.max(BASE_SCALED - 100, Math.min(BASE_SCALED + 100, price + change));
        let time = new Date(now.getTime() - (50 - i) * 2000);
        chartData.push({
            time: time,
            open: price,
            high: Math.max(price, newPrice) + Math.random() * 4 * volMultiplier,
            low: Math.min(price, newPrice) - Math.random() * 4 * volMultiplier,
            close: newPrice,
            price: newPrice
        });
        price = newPrice;
    }
    lastPrice = chartData[chartData.length - 1].price;
    updateCurrentDigit();
    document.getElementById('currentPriceDisplay').innerText = formatPrice(lastPrice);
    drawChart();
}

function showFeedback(msg, isError) {
    let fb = document.getElementById('feedbackMsg');
    fb.innerHTML = isError ? `⚠️ ${msg}` : `✅ ${msg}`;
    setTimeout(() => {
        if(fb.innerHTML.includes(msg)) fb.innerHTML = `🟢 Cursor only during trade | 🟡 Target digit highlighted`;
    }, 4000);
}

// ========== INITIALIZATION ==========
function init() {
    buildTargetSelector();
    buildMatchDigitSelector();
    initDurationSelector();
    initModeSelector();
    
    document.querySelectorAll('.vol-btn').forEach(btn => {
        btn.onclick = () => {
            selectedVolatility = btn.dataset.vol.toUpperCase();
            updateVolatilityButtons();
        };
    });
    
    document.getElementById('overCard').onclick = () => { selectedDirection = "OVER"; document.getElementById('overCard').classList.add('selected'); document.getElementById('underCard').classList.remove('selected'); updateProbabilityDisplay(); };
    document.getElementById('underCard').onclick = () => { selectedDirection = "UNDER"; document.getElementById('underCard').classList.add('selected'); document.getElementById('overCard').classList.remove('selected'); updateProbabilityDisplay(); };
    document.getElementById('evenCard').onclick = () => { selectedDirection = "EVEN"; document.getElementById('evenCard').classList.add('selected'); document.getElementById('oddCard').classList.remove('selected'); updateProbabilityDisplay(); };
    document.getElementById('oddCard').onclick = () => { selectedDirection = "ODD"; document.getElementById('oddCard').classList.add('selected'); document.getElementById('evenCard').classList.remove('selected'); updateProbabilityDisplay(); };
    document.getElementById('matchesCard').onclick = () => { selectedDirection = "MATCHES"; document.getElementById('matchesCard').classList.add('selected'); document.getElementById('differsCard').classList.remove('selected'); updateProbabilityDisplay(); };
    document.getElementById('differsCard').onclick = () => { selectedDirection = "DIFFERS"; document.getElementById('differsCard').classList.add('selected'); document.getElementById('matchesCard').classList.remove('selected'); updateProbabilityDisplay(); };
    document.getElementById('riseCard').onclick = () => { selectedDirection = "RISE"; document.getElementById('riseCard').classList.add('selected'); document.getElementById('fallCard').classList.remove('selected'); updateProbabilityDisplay(); };
    document.getElementById('fallCard').onclick = () => { selectedDirection = "FALL"; document.getElementById('fallCard').classList.add('selected'); document.getElementById('riseCard').classList.remove('selected'); updateProbabilityDisplay(); };
    
    document.getElementById('buyButton').onclick = () => executePrediction();
    document.getElementById('autoRollToggle').onchange = (e) => autoRoll = e.target.checked;
    document.getElementById('soundToggle').onchange = (e) => soundEnabled = e.target.checked;
    document.getElementById('themeToggleBtn').onclick = () => {
        document.body.classList.toggle('light-mode');
        drawChart();
    };
    
    let price = BASE_SCALED;
    let now = new Date();
    for(let i = 0; i < 50; i++) {
        let change = (Math.random() - 0.5) * 10;
        let newPrice = Math.max(BASE_SCALED - 60, Math.min(BASE_SCALED + 60, price + change));
        let time = new Date(now.getTime() - (50 - i) * 2000);
        chartData.push({ time: time, open: price, high: Math.max(price, newPrice) + Math.random() * 5, low: Math.min(price, newPrice) - Math.random() * 5, close: newPrice, price: newPrice });
        price = newPrice;
    }
    lastPrice = chartData[chartData.length - 1].price;
    updateCurrentDigit();
    document.getElementById('currentPriceDisplay').innerText = formatPrice(lastPrice);
    drawChart();
    
    updateStatsUI();
    setInterval(() => { if(document.hasFocus()) updateChartDisplay(); }, 1500);
}

init();