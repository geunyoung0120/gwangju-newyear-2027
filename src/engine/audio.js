// Quiet synthesized winter ambience; nothing plays until the user turns it on.
export class Audio {
  on = false;
  toggle(v = !this.on) {
    this.on = v; if (v && !this.c) this.make(); if (this.c) { v && this.c.resume(); this.out.gain.setTargetAtTime(v ? .5 : 0, this.c.currentTime, .4); } return v;
  }
  make() {
    const c = this.c = new (window.AudioContext ?? window.webkitAudioContext)(), o = this.out = c.createGain(); o.gain.value = 0; o.connect(c.destination);
    const b = this.buf = c.createBuffer(1, c.sampleRate * 4, c.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { l = l * .97 + (Math.random() * 2 - 1) * .03; d[i] = l * 5; }
    const noise = (f, q, g, type = 'bandpass') => { const s = c.createBufferSource(); s.buffer = b; s.loop = true; const F = c.createBiquadFilter(); F.type = type; F.frequency.value = f; F.Q.value = q; const G = c.createGain(); G.gain.value = g; s.connect(F).connect(G).connect(o); s.start(); return [F, G]; };
    const [wf, wg] = noise(380, .8, .16); noise(160, .5, .22, 'lowpass'); const lfo = c.createOscillator(), a = c.createGain(); lfo.frequency.value = .07; a.gain.value = .08; lfo.connect(a).connect(wg.gain); lfo.start(); const f2 = c.createGain(); f2.gain.value = 140; lfo.connect(f2).connect(wf.frequency);
  }
  step() { if (!this.on) return; const c = this.c, t = c.currentTime, s = c.createBufferSource(), F = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.buf; F.type = 'bandpass'; F.frequency.value = 1500 + Math.random() * 900; F.Q.value = .7; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.5, t + .03); g.gain.exponentialRampToValueAtTime(.001, t + .2); s.connect(F).connect(g).connect(this.out); s.start(t, Math.random() * 3, .25); }
}
