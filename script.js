// State Management
const state = {
    currentCubeSize: 2,
    currentScramble: '',
    timerState: 'idle', // idle, ready, steady, running, stopped
    startTime: null,
    elapsedTime: 0,
    timerInterval: null,
    keyDownTime: null,
    times: [],
    lastTimeIndex: null
};

// DOM Elements
const elements = {
    themeToggle: document.getElementById('themeToggle'),
    cubeBtns: document.querySelectorAll('.cube-btn'),
    scrambleText: document.getElementById('scrambleText'),
    newScrambleBtn: document.getElementById('newScrambleBtn'),
    timerSection: document.querySelector('.timer-section'),
    timerStatus: document.getElementById('timerStatus'),
    timerDisplay: document.getElementById('timerDisplay'),
    timerActions: document.getElementById('timerActions'),
    plusTwoBtn: document.getElementById('plusTwoBtn'),
    dnfBtn: document.getElementById('dnfBtn'),
    saveSessionBtn: document.getElementById('saveSessionBtn'),
    clearSessionBtn: document.getElementById('clearSessionBtn'),
    timesList: document.getElementById('timesList'),
    stats: {
        best: document.getElementById('statBest'),
        worst: document.getElementById('statWorst'),
        average: document.getElementById('statAverage'),
        median: document.getElementById('statMedian'),
        stdDev: document.getElementById('statStdDev'),
        ao5: document.getElementById('statAo5'),
        best3of5: document.getElementById('statBest3of5'),
        ao12: document.getElementById('statAo12'),
        best10of12: document.getElementById('statBest10of12')
    }
};

// Scramble Generators
const scrambleGenerators = {
    2: () => {
        const moves = ['R', 'U', 'F'];
        const modifiers = ['', "'", '2'];
        return generateScramble(moves, modifiers, 9);
    },
    3: () => {
        const moves = ['R', 'L', 'U', 'D', 'F', 'B'];
        const modifiers = ['', "'", '2'];
        return generateScramble(moves, modifiers, 20);
    },
    4: () => {
        const moves = ['R', 'L', 'U', 'D', 'F', 'B', 'Rw', 'Lw', 'Uw', 'Dw', 'Fw', 'Bw'];
        const modifiers = ['', "'", '2'];
        return generateScramble(moves, modifiers, 40);
    },
    5: () => {
        const moves = ['R', 'L', 'U', 'D', 'F', 'B', 'Rw', 'Lw', 'Uw', 'Dw', 'Fw', 'Bw'];
        const modifiers = ['', "'", '2'];
        return generateScramble(moves, modifiers, 60);
    },
    6: () => {
        const moves = ['R', 'L', 'U', 'D', 'F', 'B', 'Rw', 'Lw', 'Uw', 'Dw', 'Fw', 'Bw', '3Rw', '3Lw', '3Uw', '3Dw', '3Fw', '3Bw'];
        const modifiers = ['', "'", '2'];
        return generateScramble(moves, modifiers, 80);
    },
    7: () => {
        const moves = ['R', 'L', 'U', 'D', 'F', 'B', 'Rw', 'Lw', 'Uw', 'Dw', 'Fw', 'Bw', '3Rw', '3Lw', '3Uw', '3Dw', '3Fw', '3Bw'];
        const modifiers = ['', "'", '2'];
        return generateScramble(moves, modifiers, 100);
    }
};

function generateScramble(moves, modifiers, length) {
    let scramble = [];
    let lastMove = '';
    let lastAxis = '';
    
    const getAxis = (move) => {
        if (move.includes('R') || move.includes('L')) return 'RL';
        if (move.includes('U') || move.includes('D')) return 'UD';
        if (move.includes('F') || move.includes('B')) return 'FB';
        return '';
    };
    
    for (let i = 0; i < length; i++) {
        let move, axis;
        do {
            move = moves[Math.floor(Math.random() * moves.length)];
            axis = getAxis(move);
        } while (move === lastMove || axis === lastAxis);
        
        const modifier = modifiers[Math.floor(Math.random() * modifiers.length)];
        scramble.push(move + modifier);
        lastMove = move;
        lastAxis = axis;
    }
    
    return scramble.join(' ');
}

// Timer Functions
function formatTime(ms) {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    const milliseconds = ms % 1000;
    
    if (minutes > 0) {
        return `${minutes}:${seconds.toString().padStart(2, '0')}.${milliseconds.toString().padStart(3, '0')}`;
    } else {
        return `${seconds}.${milliseconds.toString().padStart(3, '0')}`;
    }
}

function updateTimerDisplay() {
    if (state.timerState === 'running') {
        state.elapsedTime = Date.now() - state.startTime;
        elements.timerDisplay.textContent = formatTime(state.elapsedTime);
    }
}

function startTimer() {
    state.timerState = 'running';
    state.startTime = Date.now();
    elements.timerSection.className = 'timer-section running';
    elements.timerStatus.textContent = 'SOLVING...';
    state.timerInterval = setInterval(updateTimerDisplay, 10);
}

function stopTimer() {
    state.timerState = 'stopped';
    clearInterval(state.timerInterval);
    elements.timerSection.className = 'timer-section';
    elements.timerStatus.textContent = 'Press SPACE to start';
    
    // Add time to history
    const time = {
        value: state.elapsedTime,
        scramble: state.currentScramble,
        cubeSize: state.currentCubeSize,
        timestamp: Date.now(),
        penalty: null // null, '+2', or 'DNF'
    };
    
    state.times.unshift(time);
    state.lastTimeIndex = 0;
    
    // Show action buttons
    elements.timerActions.style.display = 'flex';
    
    // Update display
    updateTimesDisplay();
    updateStatistics();
}

// Keyboard Handling
let spacebarPressed = false;

document.addEventListener('keydown', (e) => {
    if (e.code !== 'Space') return;
    e.preventDefault();
    
    if (spacebarPressed) return;
    spacebarPressed = true;
    
    if (state.timerState === 'idle' || state.timerState === 'stopped') {
        state.keyDownTime = Date.now();
        state.timerState = 'ready';
        elements.timerSection.className = 'timer-section ready';
        elements.timerStatus.textContent = 'READY...';
        
        // Check for steady state
        setTimeout(() => {
            if (state.timerState === 'ready') {
                const holdTime = Date.now() - state.keyDownTime;
                if (holdTime >= 300) {
                    state.timerState = 'steady';
                    elements.timerSection.className = 'timer-section steady';
                    elements.timerStatus.textContent = 'STEADY...';
                    
                    setTimeout(() => {
                        if (state.timerState === 'steady') {
                            const totalHoldTime = Date.now() - state.keyDownTime;
                            if (totalHoldTime >= 500) {
                                state.timerState = 'go';
                                elements.timerSection.className = 'timer-section go';
                                elements.timerStatus.textContent = 'GO!';
                            }
                        }
                    }, 200);
                }
            }
        }, 300);
    } else if (state.timerState === 'running') {
        stopTimer();
    }
});

document.addEventListener('keyup', (e) => {
    if (e.code !== 'Space') return;
    e.preventDefault();
    
    spacebarPressed = false;
    
    if (state.timerState === 'go') {
        startTimer();
        elements.timerActions.style.display = 'none';
    } else if (state.timerState === 'ready' || state.timerState === 'steady') {
        // Released too early
        state.timerState = 'idle';
        elements.timerSection.className = 'timer-section';
        elements.timerStatus.textContent = 'Hold longer to start';
        setTimeout(() => {
            elements.timerStatus.textContent = 'Press SPACE to start';
        }, 1500);
    }
});

// Statistics Calculations
function calculateStatistics() {
    if (state.times.length === 0) {
        return {
            best: null,
            worst: null,
            average: null,
            median: null,
            stdDev: null,
            ao5: null,
            best3of5: null,
            ao12: null,
            best10of12: null
        };
    }
    
    // Filter out DNF times for most calculations
    const validTimes = state.times
        .map(t => t.penalty === '+2' ? t.value + 2000 : t.value)
        .filter((_, i) => state.times[i].penalty !== 'DNF');
    
    if (validTimes.length === 0) {
        return {
            best: null,
            worst: null,
            average: null,
            median: null,
            stdDev: null,
            ao5: null,
            best3of5: null,
            ao12: null,
            best10of12: null
        };
    }
    
    const sorted = [...validTimes].sort((a, b) => a - b);
    
    const best = sorted[0];
    const worst = sorted[sorted.length - 1];
    const average = validTimes.reduce((a, b) => a + b, 0) / validTimes.length;
    const median = sorted[Math.floor(sorted.length / 2)];
    
    // Standard deviation
    const variance = validTimes.reduce((sum, time) => sum + Math.pow(time - average, 2), 0) / validTimes.length;
    const stdDev = Math.sqrt(variance);
    
    // Average of 5 (remove best and worst)
    let ao5 = null;
    if (validTimes.length >= 5) {
        const last5 = validTimes.slice(0, 5);
        const sorted5 = [...last5].sort((a, b) => a - b);
        ao5 = sorted5.slice(1, 4).reduce((a, b) => a + b, 0) / 3;
    }
    
    // Best 3 of 5
    let best3of5 = null;
    if (validTimes.length >= 5) {
        const last5 = validTimes.slice(0, 5);
        const sorted5 = [...last5].sort((a, b) => a - b);
        best3of5 = sorted5.slice(0, 3).reduce((a, b) => a + b, 0) / 3;
    }
    
    // Average of 12 (remove best and worst)
    let ao12 = null;
    if (validTimes.length >= 12) {
        const last12 = validTimes.slice(0, 12);
        const sorted12 = [...last12].sort((a, b) => a - b);
        ao12 = sorted12.slice(1, 11).reduce((a, b) => a + b, 0) / 10;
    }
    
    // Best 10 of 12
    let best10of12 = null;
    if (validTimes.length >= 12) {
        const last12 = validTimes.slice(0, 12);
        const sorted12 = [...last12].sort((a, b) => a - b);
        best10of12 = sorted12.slice(0, 10).reduce((a, b) => a + b, 0) / 10;
    }
    
    return { best, worst, average, median, stdDev, ao5, best3of5, ao12, best10of12 };
}

function updateStatistics() {
    const stats = calculateStatistics();
    
    elements.stats.best.textContent = stats.best ? formatTime(stats.best) : '--';
    elements.stats.worst.textContent = stats.worst ? formatTime(stats.worst) : '--';
    elements.stats.average.textContent = stats.average ? formatTime(stats.average) : '--';
    elements.stats.median.textContent = stats.median ? formatTime(stats.median) : '--';
    elements.stats.stdDev.textContent = stats.stdDev ? formatTime(stats.stdDev) : '--';
    elements.stats.ao5.textContent = stats.ao5 ? formatTime(stats.ao5) : '--';
    elements.stats.best3of5.textContent = stats.best3of5 ? formatTime(stats.best3of5) : '--';
    elements.stats.ao12.textContent = stats.ao12 ? formatTime(stats.ao12) : '--';
    elements.stats.best10of12.textContent = stats.best10of12 ? formatTime(stats.best10of12) : '--';
}

function updateTimesDisplay() {
    if (state.times.length === 0) {
        elements.timesList.innerHTML = '<div class="no-times">No solves yet. Start timing!</div>';
        return;
    }
    
    const stats = calculateStatistics();
    
    elements.timesList.innerHTML = state.times.map((time, index) => {
        const displayValue = time.penalty === '+2' ? time.value + 2000 : time.value;
        const isBest = time.penalty !== 'DNF' && displayValue === stats.best;
        const isWorst = time.penalty !== 'DNF' && displayValue === stats.worst;
        
        let classes = 'time-item';
        if (isBest) classes += ' best';
        if (isWorst) classes += ' worst';
        if (time.penalty === '+2') classes += ' plus-two';
        if (time.penalty === 'DNF') classes += ' dnf';
        
        return `
            <div class="${classes}">
                <div class="time-info">
                    <span class="time-number">#${state.times.length - index}</span>
                    <span class="time-value">${time.penalty === 'DNF' ? 'DNF' : formatTime(displayValue)}</span>
                    ${time.penalty === '+2' ? '<span class="time-badge">+2</span>' : ''}
                    ${time.penalty === 'DNF' ? '<span class="time-badge dnf-badge">DNF</span>' : ''}
                </div>
                <button class="delete-time" onclick="deleteTime(${index})">×</button>
            </div>
        `;
    }).join('');
}

function deleteTime(index) {
    if (confirm('Delete this solve?')) {
        state.times.splice(index, 1);
        if (state.lastTimeIndex === index) {
            state.lastTimeIndex = null;
            elements.timerActions.style.display = 'none';
        }
        updateTimesDisplay();
        updateStatistics();
    }
}

// Penalty Functions
function applyPlusTwo() {
    if (state.lastTimeIndex !== null && state.times[state.lastTimeIndex]) {
        const time = state.times[state.lastTimeIndex];
        if (time.penalty === '+2') {
            time.penalty = null;
        } else {
            time.penalty = '+2';
        }
        updateTimesDisplay();
        updateStatistics();
    }
}

function applyDNF() {
    if (state.lastTimeIndex !== null && state.times[state.lastTimeIndex]) {
        const time = state.times[state.lastTimeIndex];
        if (time.penalty === 'DNF') {
            time.penalty = null;
        } else {
            time.penalty = 'DNF';
        }
        updateTimesDisplay();
        updateStatistics();
    }
}

// Session Management
function saveSession() {
    if (state.times.length === 0) {
        alert('No times to save!');
        return;
    }
    
    const content = state.times.map((time, index) => {
        const displayValue = time.penalty === '+2' ? time.value + 2000 : time.value;
        const penaltyStr = time.penalty ? ` (${time.penalty})` : '';
        return `${state.times.length - index}. ${time.penalty === 'DNF' ? 'DNF' : formatTime(displayValue)}${penaltyStr}`;
    }).join('\n');
    
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cube-session-${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
}

function clearSession() {
    if (state.times.length === 0) return;
    
    if (confirm('Clear all solve times? This cannot be undone.')) {
        state.times = [];
        state.lastTimeIndex = null;
        elements.timerActions.style.display = 'none';
        updateTimesDisplay();
        updateStatistics();
    }
}

// Theme Toggle
function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
}

// Initialize
function init() {
    // Load theme
    const savedTheme = localStorage.getItem('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    
    // Event Listeners
    elements.themeToggle.addEventListener('click', toggleTheme);
    
    elements.cubeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            elements.cubeBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            state.currentCubeSize = parseInt(btn.dataset.cube);
            generateNewScramble();
        });
    });
    
    elements.newScrambleBtn.addEventListener('click', generateNewScramble);
    elements.plusTwoBtn.addEventListener('click', applyPlusTwo);
    elements.dnfBtn.addEventListener('click', applyDNF);
    elements.saveSessionBtn.addEventListener('click', saveSession);
    elements.clearSessionBtn.addEventListener('click', clearSession);
    
    // Generate initial scramble
    generateNewScramble();
}

function generateNewScramble() {
    state.currentScramble = scrambleGenerators[state.currentCubeSize]();
    elements.scrambleText.textContent = state.currentScramble;
}

// Make deleteTime available globally
window.deleteTime = deleteTime;

// Start the app
init();
