class PomodoroTimer {
    constructor() {
        this.timeLeft = 25 * 60;
        this.timerId = null;
        this.isRunning = false;
        this.currentMode = 'pomodoro';

        this.modes = {
            pomodoro: 25 * 60,
            shortBreak: 5 * 60,
            longBreak: 15 * 60
        };

        this.elements = {
            timeDisplay: document.getElementById('time'),
            startBtn: document.getElementById('start-btn'),
            pauseBtn: document.getElementById('pause-btn'),
            resetBtn: document.getElementById('reset-btn'),
            modeBtns: document.querySelectorAll('.mode-btn'),
            themeToggle: document.getElementById('theme-toggle')
        };

        this.audioContext = null;

        this.init();
    }

    init() {
        this.elements.startBtn.addEventListener('click', () => this.start());
        this.elements.pauseBtn.addEventListener('click', () => this.pause());
        this.elements.resetBtn.addEventListener('click', () => this.reset());
        this.elements.themeToggle.addEventListener('click', () => this.toggleTheme());

        this.elements.modeBtns.forEach(btn => {
            btn.addEventListener('click', (e) => this.switchMode(e.target.dataset.mode));
        });

        // Load theme
        const savedTheme = localStorage.getItem('theme') || 'light';
        document.documentElement.setAttribute('data-theme', savedTheme);

        this.updateDisplay();
    }

    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }

    updateDisplay() {
        this.elements.timeDisplay.textContent = this.formatTime(this.timeLeft);
        document.title = `${this.formatTime(this.timeLeft)} - Pomodoro`;
    }

    start() {
        if (this.isRunning) return;

        // Initialize audio context on user interaction
        if (!this.audioContext) {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        }

        this.isRunning = true;
        this.elements.startBtn.disabled = true;
        this.elements.pauseBtn.disabled = false;
        this.elements.modeBtns.forEach(btn => btn.disabled = true);

        this.timerId = setInterval(() => {
            this.timeLeft--;
            this.updateDisplay();

            if (this.timeLeft <= 0) {
                this.complete();
            }
        }, 1000);
    }

    pause() {
        if (!this.isRunning) return;

        this.isRunning = false;
        clearInterval(this.timerId);
        this.elements.startBtn.disabled = false;
        this.elements.pauseBtn.disabled = true;
    }

    reset() {
        this.pause();
        this.timeLeft = this.modes[this.currentMode];
        this.updateDisplay();
        this.elements.modeBtns.forEach(btn => btn.disabled = false);
    }

    switchMode(mode) {
        if (this.isRunning) {
            const confirmSwitch = confirm('Timer is running. Switch mode and reset?');
            if (!confirmSwitch) return;
        }

        this.currentMode = mode;
        this.pause();
        this.timeLeft = this.modes[mode];
        this.updateDisplay();

        // Update active button state
        this.elements.modeBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.mode === mode);
            btn.disabled = false;
        });
    }

    complete() {
        this.pause();
        this.playNotification();
        alert('Timer finished!');
        this.reset();
    }

    playNotification() {
        if (!this.audioContext) return;

        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();

        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(880, this.audioContext.currentTime); // A5
        oscillator.frequency.exponentialRampToValueAtTime(440, this.audioContext.currentTime + 0.5);

        gainNode.gain.setValueAtTime(0.1, this.audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.5);

        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);

        oscillator.start();
        oscillator.stop(this.audioContext.currentTime + 0.5);
    }

    toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
    }
}

// Initialize the app
document.addEventListener('DOMContentLoaded', () => {
    new PomodoroTimer();
});
