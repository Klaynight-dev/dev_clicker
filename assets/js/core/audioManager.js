export class AudioManager {
    constructor() {
        this.ctx = null;
        this.muted = false;
        this.volume = 0.1;
    }

    init() {
        if (!this.ctx) {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    play(type) {
        if (this.muted) return;
        this.init();

        switch (type) {
            case 'click':
                this.beep(800, 0.05, 'sine');
                break;
            case 'upgrade':
                this.beep(600, 0.1, 'square');
                setTimeout(() => this.beep(800, 0.1, 'square'), 100);
                break;
            case 'error':
                this.beep(200, 0.2, 'sawtooth');
                break;
            case 'success':
                this.beep(1000, 0.1, 'sine');
                setTimeout(() => this.beep(1500, 0.2, 'sine'), 100);
                break;
            case 'levelUp':
                this.playMelody([440, 554, 659, 880], 0.1);
                break;
            case 'hack':
                this.beep(100, 0.05, 'sawtooth');
                break;
            case 'keyboard':
                // Random pitch for variety
                this.beep(200 + Math.random() * 100, 0.03, 'triangle');
                break;
        }
    }

    startMusic() {
        if (this.muted || this.musicNode) return;
        this.init();
        
        // Simple Cyberpunk Drone
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        
        osc.type = 'sawtooth';
        osc.frequency.value = 50; // Low bass
        
        // Filter to make it less harsh
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 200;

        // LFO for modulation
        const lfo = this.ctx.createOscillator();
        lfo.type = 'sine';
        lfo.frequency.value = 0.1; // Slow modulation
        const lfoGain = this.ctx.createGain();
        lfoGain.gain.value = 100;
        
        lfo.connect(lfoGain);
        lfoGain.connect(filter.frequency);

        gain.gain.value = 0.05; // Quiet background
        
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        
        osc.start();
        lfo.start();
        
        this.musicNode = { osc, lfo, gain };
    }

    stopMusic() {
        if (this.musicNode) {
            this.musicNode.osc.stop();
            this.musicNode.lfo.stop();
            this.musicNode = null;
        }
    }

    beep(freq, duration, type = 'sine') {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = type;
        osc.frequency.value = freq;
        
        gain.gain.setValueAtTime(this.volume, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start();
        osc.stop(this.ctx.currentTime + duration);
    }

    playMelody(notes, duration) {
        notes.forEach((note, i) => {
            setTimeout(() => this.beep(note, duration, 'square'), i * duration * 1000);
        });
    }

    toggleMute() {
        this.muted = !this.muted;
        return this.muted;
    }
}

export const audioManager = new AudioManager();
