import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { Lensflare, LensflareElement } from 'three/examples/jsm/objects/Lensflare.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

// If your custom public/pelican.glb faces backwards or sideways,
// change this to Math.PI, Math.PI / 2, or -Math.PI / 2
const CUSTOM_SHIP_ROTATION_Y = 0;

// ============================================================================
// 0. UNIVERSE CATALOG & EARTH COUNTRIES (SURFACE MAP)
// ============================================================================
const EARTH_SURFACE_COUNTRIES = [
    { name: 'NEW YORK', x: 0, z: -260, accent: '#fbbf24' },
    { name: 'UNITED KINGDOM', x: -780, z: -920, accent: '#38bdf8' },
    { name: 'FRANCE', x: 420, z: -860, accent: '#60a5fa' },
    { name: 'ITALY', x: 960, z: -240, accent: '#34d399' },
    { name: 'SPAIN', x: -1350, z: 280, accent: '#f87171' },
    { name: 'BRAZIL', x: -720, z: 1080, accent: '#4ade80' },
    { name: 'EGYPT', x: 1120, z: 760, accent: '#f59e0b' },
    { name: 'JAPAN', x: 1480, z: -1120, accent: '#f472b6' },
];

const UNIVERSES = [
    {
        id: 'earth',
        name: 'EARTH',
        sector: 'PLANETARY SURFACE // CINEMATIC LOW ALTITUDE',
        threat: 'MODERATE',
        accent: '#38bdf8',
        isSurfaceWorld: true,
        description: 'Photorealistic Earth with animated oceans, suspension bridges, real 3D New York City, soft clouds, and alpine mountains.',
        sunColor: 0xfff5e0,
        sunIntensity: 3.4,
        sunDir: [0.48, 0.56, -0.68],
        hemiSky: 0xbfe3ff,
        hemiGround: 0x4a6644,
        flareTint: 0xfff5e0,
        fleet: { motherships: 1, hostiles: 4, patrols: 5 },
    },
    {
        id: 'crimson-nebula',
        name: 'CRIMSON NEBULA',
        sector: 'SECTOR 07 // VULCAN RIFT',
        threat: 'EXTREME',
        accent: '#f87171',
        isSurfaceWorld: false,
        description: 'Animated 3D solar system bathed in a superheated crimson nebula cloud.',
        nebulaBg: '#090204',
        nebulaColors: ['rgba(165, 28, 36, 0.12)', 'rgba(210, 82, 24, 0.08)', 'rgba(95, 18, 52, 0.09)'],
        starTint: [0xffd6c2, 0xffa88a, 0xfff0d4, 0xff7b66],
        sunColor: 0xffb38a,
        sunIntensity: 4.4,
        sunDir: [-0.62, 0.32, -0.71],
        hemiSky: 0x7a1c1c,
        hemiGround: 0x120406,
        flareTint: 0xff9e75,
        asteroidColor: 0x4a3535,
        fleet: { motherships: 3, hostiles: 7, patrols: 3 },
    },
    {
        id: 'andromeda-core',
        name: 'ANDROMEDA CORE',
        sector: 'SECTOR 14 // CRYO EXPANSE',
        threat: 'HIGH',
        accent: '#67e8f9',
        isSurfaceWorld: false,
        description: 'Animated 3D solar system orbiting beneath a brilliant blue-white star.',
        nebulaBg: '#02060d',
        nebulaColors: ['rgba(14, 145, 195, 0.11)', 'rgba(130, 56, 190, 0.09)', 'rgba(42, 200, 180, 0.06)'],
        starTint: [0xe0f7ff, 0x93c5fd, 0xffffff, 0xc4b5fd],
        sunColor: 0xd8f3ff,
        sunIntensity: 4.3,
        sunDir: [0.42, 0.48, -0.77],
        hemiSky: 0x1d6a8a,
        hemiGround: 0x060b16,
        flareTint: 0xbbeeff,
        asteroidColor: 0x6b7c8f,
        fleet: { motherships: 2, hostiles: 6, patrols: 5 },
    },
    {
        id: 'obsidian-void',
        name: 'OBSIDIAN VOID',
        sector: 'SECTOR 99 // SHADOW MARGIN',
        threat: 'CRITICAL',
        accent: '#c084fc',
        isSurfaceWorld: false,
        description: 'Eclipsed dark-matter solar system haunted by dreadnought patrols and violet nebulae.',
        nebulaBg: '#030108',
        nebulaColors: ['rgba(104, 34, 168, 0.11)', 'rgba(54, 24, 118, 0.1)', 'rgba(190, 62, 165, 0.055)'],
        starTint: [0xe9d5ff, 0xc4b5fd, 0xf5d0fe, 0xffffff],
        sunColor: 0xd8b4fe,
        sunIntensity: 3.4,
        sunDir: [-0.45, -0.22, -0.86],
        hemiSky: 0x4c1d95,
        hemiGround: 0x04020a,
        flareTint: 0xd8b4fe,
        asteroidColor: 0x3a3347,
        fleet: { motherships: 3, hostiles: 8, patrols: 2 },
    },
    {
        id: 'golden-expanse',
        name: 'GOLDEN EXPANSE',
        sector: 'SECTOR 04 // HELIOS TRADE LANE',
        threat: 'LOW',
        accent: '#fbbf24',
        isSurfaceWorld: false,
        description: 'Sun-lit animated solar system along a busy golden trade corridor.',
        nebulaBg: '#060402',
        nebulaColors: ['rgba(195, 130, 38, 0.1)', 'rgba(145, 78, 28, 0.08)', 'rgba(235, 190, 95, 0.055)'],
        starTint: [0xfffbeb, 0xfde68a, 0xfed7aa, 0xffffff],
        sunColor: 0xffe8b0,
        sunIntensity: 4.5,
        sunDir: [0.68, 0.18, -0.71],
        hemiSky: 0x854d0e,
        hemiGround: 0x0d0803,
        flareTint: 0xfde68a,
        asteroidColor: 0x7c6852,
        fleet: { motherships: 1, hostiles: 4, patrols: 8 },
    },
    {
        id: 'emerald-rift',
        name: 'EMERALD RIFT',
        sector: 'SECTOR 22 // VERDANT FRONTIER',
        threat: 'HIGH',
        accent: '#34d399',
        isSurfaceWorld: false,
        description: 'Animated solar system suspended amid an ionized emerald rift.',
        nebulaBg: '#010706',
        nebulaColors: ['rgba(16, 148, 108, 0.11)', 'rgba(20, 115, 138, 0.085)', 'rgba(105, 195, 92, 0.055)'],
        starTint: [0xd1fae5, 0xa7f3d0, 0xffffff, 0x99f6e4],
        sunColor: 0xdffef0,
        sunIntensity: 4.1,
        sunDir: [-0.5, 0.42, -0.76],
        hemiSky: 0x0f766e,
        hemiGround: 0x020b09,
        flareTint: 0xa7f3d0,
        asteroidColor: 0x4e635a,
        fleet: { motherships: 2, hostiles: 7, patrols: 4 },
    },
];

// ============================================================================
// 1. PROCEDURAL CINEMA AUDIO ENGINE (Web Audio API)
// ============================================================================
class SpaceAudioEngine {
    constructor() {
        this.ctx = null;
        this.muted = false;
        this.initialized = false;
        this.noiseBuffer = null;
        this.activeVoices = 0;
        this.maxVoices = 12;
    }

    createDistortionCurve(amount = 48) {
        const samples = 4096;
        const curve = new Float32Array(samples);
        const deg = Math.PI / 180;
        for (let i = 0; i < samples; i++) {
            const x = (i * 2) / samples - 1;
            curve[i] = ((3 + amount) * x * 20 * deg) / (Math.PI + amount * Math.abs(x));
        }
        return curve;
    }

    init() {
        if (this.initialized) {
            this.ensureActive();
            return;
        }
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        this.ctx = new AudioCtx();

        // Main bus (engine, lasers, UI)
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.42;

        this.compressor = this.ctx.createDynamicsCompressor();
        this.compressor.threshold.value = -10;
        this.compressor.knee.value = 12;
        this.compressor.ratio.value = 8;
        this.compressor.attack.value = 0.003;
        this.compressor.release.value = 0.15;

        this.masterGain.connect(this.compressor);
        this.compressor.connect(this.ctx.destination);

        // Dedicated explosion bus (bypasses gun shaper & gun compressor)
        this.explosionGain = this.ctx.createGain();
        this.explosionGain.gain.value = 0.9;

        this.explosionLimiter = this.ctx.createDynamicsCompressor();
        this.explosionLimiter.threshold.value = -3;
        this.explosionLimiter.knee.value = 6;
        this.explosionLimiter.ratio.value = 4;
        this.explosionLimiter.attack.value = 0.002;
        this.explosionLimiter.release.value = 0.2;

        this.explosionGain.connect(this.explosionLimiter);
        this.explosionLimiter.connect(this.ctx.destination);

        this.weaponShaper = this.ctx.createWaveShaper();
        this.weaponShaper.curve = this.createDistortionCurve(48);
        this.weaponShaper.oversample = '2x';
        this.weaponShaper.connect(this.masterGain);

        const bufLen = this.ctx.sampleRate * 3;
        this.noiseBuffer = this.ctx.createBuffer(1, bufLen, this.ctx.sampleRate);
        const data = this.noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufLen; i++) {
            data[i] = Math.random() * 2 - 1;
        }

        this.engineOsc = this.ctx.createOscillator();
        this.engineOsc.type = 'sawtooth';
        this.engineOsc.frequency.value = 42;

        this.engineFilter = this.ctx.createBiquadFilter();
        this.engineFilter.type = 'lowpass';
        this.engineFilter.frequency.value = 110;

        this.engineGain = this.ctx.createGain();
        this.engineGain.gain.value = 0.18;

        this.engineOsc.connect(this.engineFilter);
        this.engineFilter.connect(this.engineGain);
        this.engineGain.connect(this.masterGain);
        this.engineOsc.start();
        this.initialized = true;
    }

    ensureActive() {
        if (!this.ctx) return false;
        if (this.ctx.state === 'suspended') {
            this.ctx.resume().catch(() => { });
        }
        return this.ctx.state === 'running';
    }

    updateEngine(speedRatio, boosting) {
        if (!this.initialized || this.muted || !this.ensureActive()) return;
        const now = this.ctx.currentTime;
        this.engineOsc.frequency.setTargetAtTime(38 + speedRatio * 48 + (boosting ? 26 : 0), now, 0.1);
        this.engineFilter.frequency.setTargetAtTime(90 + speedRatio * 180 + (boosting ? 260 : 0), now, 0.1);
    }

    playHyperspaceJump() {
        if (!this.initialized || this.muted || !this.ensureActive()) return;
        const now = this.ctx.currentTime;
        const duration = 1.45;

        const warpOsc = this.ctx.createOscillator();
        const warpGain = this.ctx.createGain();
        warpOsc.type = 'sawtooth';
        warpOsc.frequency.setValueAtTime(55, now);
        warpOsc.frequency.exponentialRampToValueAtTime(1180, now + 0.52);
        warpOsc.frequency.exponentialRampToValueAtTime(64, now + duration);

        const warpFilter = this.ctx.createBiquadFilter();
        warpFilter.type = 'bandpass';
        warpFilter.Q.value = 3.2;
        warpFilter.frequency.setValueAtTime(140, now);
        warpFilter.frequency.exponentialRampToValueAtTime(2800, now + 0.52);
        warpFilter.frequency.exponentialRampToValueAtTime(160, now + duration);

        warpGain.gain.setValueAtTime(0.001, now);
        warpGain.gain.linearRampToValueAtTime(0.55, now + 0.42);
        warpGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

        warpOsc.connect(warpFilter);
        warpFilter.connect(warpGain);
        warpGain.connect(this.masterGain);
        warpOsc.start(now);
        warpOsc.stop(now + duration + 0.05);

        const boomOsc = this.ctx.createOscillator();
        const boomGain = this.ctx.createGain();
        boomOsc.type = 'sine';
        boomOsc.frequency.setValueAtTime(140, now + 0.45);
        boomOsc.frequency.exponentialRampToValueAtTime(24, now + 1.25);
        boomGain.gain.setValueAtTime(0.001, now + 0.44);
        boomGain.gain.linearRampToValueAtTime(0.85, now + 0.48);
        boomGain.gain.exponentialRampToValueAtTime(0.001, now + 1.3);
        boomOsc.connect(boomGain);
        boomGain.connect(this.masterGain);
        boomOsc.start(now + 0.44);
        boomOsc.stop(now + 1.35);

        const noise = this.ctx.createBufferSource();
        noise.buffer = this.noiseBuffer;
        const nFilter = this.ctx.createBiquadFilter();
        nFilter.type = 'bandpass';
        nFilter.Q.value = 1.2;
        nFilter.frequency.setValueAtTime(220, now);
        nFilter.frequency.exponentialRampToValueAtTime(3200, now + 0.52);
        nFilter.frequency.exponentialRampToValueAtTime(180, now + duration);
        const nGain = this.ctx.createGain();
        nGain.gain.setValueAtTime(0.001, now);
        nGain.gain.linearRampToValueAtTime(0.5, now + 0.48);
        nGain.gain.exponentialRampToValueAtTime(0.001, now + duration);
        noise.connect(nFilter);
        nFilter.connect(nGain);
        nGain.connect(this.masterGain);
        noise.start(now, 0, duration + 0.05);
    }

    playLaser(isEnemy = false, isCapital = false, pan = 0) {
        if (!this.initialized || this.muted || !this.ensureActive()) return;
        if (isEnemy && this.activeVoices >= this.maxVoices) return;

        this.activeVoices += 1;
        const now = this.ctx.currentTime;
        const jitter = 0.92 + Math.random() * 0.16;
        const tailDur = isCapital ? 0.52 : isEnemy ? 0.2 : 0.26;

        const outBus = this.ctx.createGain();
        outBus.gain.value = isCapital ? 0.75 : isEnemy ? 0.32 : 0.55;

        let panner = null;
        if (this.ctx.createStereoPanner && pan !== 0) {
            panner = this.ctx.createStereoPanner();
            panner.pan.setValueAtTime(Math.max(-1, Math.min(1, pan)), now);
            outBus.connect(panner);
            panner.connect(this.weaponShaper);
        } else {
            outBus.connect(this.weaponShaper);
        }

        // LAYER 1: SUPERSONIC MUZZLE CRACK
        const crackSrc = this.ctx.createBufferSource();
        crackSrc.buffer = this.noiseBuffer;

        const crackHp = this.ctx.createBiquadFilter();
        crackHp.type = 'highpass';
        crackHp.frequency.setValueAtTime((isCapital ? 950 : 1650) * jitter, now);

        const crackLp = this.ctx.createBiquadFilter();
        crackLp.type = 'lowpass';
        crackLp.frequency.setValueAtTime((isCapital ? 4200 : 6200) * jitter, now);

        const crackGain = this.ctx.createGain();
        const crackDur = isCapital ? 0.045 : 0.024;
        crackGain.gain.setValueAtTime(0.001, now);
        crackGain.gain.linearRampToValueAtTime(isCapital ? 1.1 : isEnemy ? 0.5 : 0.95, now + 0.0015);
        crackGain.gain.exponentialRampToValueAtTime(0.001, now + crackDur);

        crackSrc.connect(crackHp);
        crackHp.connect(crackLp);
        crackLp.connect(crackGain);
        crackGain.connect(outBus);
        crackSrc.start(now, Math.random() * 1.2, crackDur + 0.01);

        // LAYER 2: HEAVY CONCUSSIVE BLAST BODY
        const blastSrc = this.ctx.createBufferSource();
        blastSrc.buffer = this.noiseBuffer;

        const blastFilter = this.ctx.createBiquadFilter();
        blastFilter.type = 'lowpass';
        blastFilter.Q.value = 0.85;
        blastFilter.frequency.setValueAtTime((isCapital ? 980 : 1450) * jitter, now);
        blastFilter.frequency.exponentialRampToValueAtTime(isCapital ? 95 : 160, now + tailDur);

        const blastGain = this.ctx.createGain();
        blastGain.gain.setValueAtTime(0.001, now);
        blastGain.gain.linearRampToValueAtTime(isCapital ? 1.0 : isEnemy ? 0.45 : 0.85, now + 0.004);
        blastGain.gain.exponentialRampToValueAtTime(0.001, now + tailDur);

        blastSrc.connect(blastFilter);
        blastFilter.connect(blastGain);
        blastGain.connect(outBus);
        blastSrc.start(now, Math.random() * 1.1, tailDur + 0.02);

        // LAYER 3: TIGHT SUB RECOIL PUNCH
        const subDur = isCapital ? 0.25 : 0.12;
        const subOsc = this.ctx.createOscillator();
        subOsc.type = 'triangle';
        subOsc.frequency.setValueAtTime((isCapital ? 115 : 142) * jitter, now);
        subOsc.frequency.exponentialRampToValueAtTime(isCapital ? 24 : 32, now + subDur);

        const subFilter = this.ctx.createBiquadFilter();
        subFilter.type = 'lowpass';
        subFilter.frequency.value = isCapital ? 180 : 240;

        const subGain = this.ctx.createGain();
        subGain.gain.setValueAtTime(0.001, now);
        subGain.gain.linearRampToValueAtTime(isCapital ? 1.1 : isEnemy ? 0.35 : 0.9, now + 0.003);
        subGain.gain.exponentialRampToValueAtTime(0.001, now + subDur);

        subOsc.connect(subFilter);
        subFilter.connect(subGain);
        subGain.connect(outBus);
        subOsc.start(now);
        subOsc.stop(now + subDur + 0.01);

        // LAYER 4: MECHANICAL BREECH CLANK
        if (!isEnemy || isCapital) {
            const clankDur = 0.038;
            const clankOsc = this.ctx.createOscillator();
            clankOsc.type = 'square';
            clankOsc.frequency.setValueAtTime((isCapital ? 220 : 340) * jitter, now);
            clankOsc.frequency.exponentialRampToValueAtTime((isCapital ? 90 : 150) * jitter, now + clankDur);

            const clankFilter = this.ctx.createBiquadFilter();
            clankFilter.type = 'bandpass';
            clankFilter.Q.value = 2.8;
            clankFilter.frequency.value = (isCapital ? 480 : 820) * jitter;

            const clankGain = this.ctx.createGain();
            clankGain.gain.setValueAtTime(0.001, now);
            clankGain.gain.linearRampToValueAtTime(isCapital ? 0.35 : 0.26, now + 0.002);
            clankGain.gain.exponentialRampToValueAtTime(0.001, now + clankDur);

            clankOsc.connect(clankFilter);
            clankFilter.connect(clankGain);
            clankGain.connect(outBus);
            clankOsc.start(now);
            clankOsc.stop(now + clankDur + 0.01);
        }

        blastSrc.onended = () => {
            this.activeVoices = Math.max(0, this.activeVoices - 1);
            try {
                outBus.disconnect();
                if (panner) panner.disconnect();
            } catch { /* ignore */ }
        };
    }

    playLockTone(isLocked = false, progress = 0) {
        if (!this.initialized || this.muted || !this.ensureActive()) return;
        const now = this.ctx.currentTime;

        if (isLocked) {
            [1320, 1760].forEach((freq, idx) => {
                const osc = this.ctx.createOscillator();
                const gain = this.ctx.createGain();
                osc.type = 'sine';
                const t = now + idx * 0.065;
                osc.frequency.setValueAtTime(freq, t);
                gain.gain.setValueAtTime(0.001, t);
                gain.gain.linearRampToValueAtTime(0.22, t + 0.008);
                gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
                osc.connect(gain);
                gain.connect(this.masterGain);
                osc.start(t);
                osc.stop(t + 0.15);
            });
        } else {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'triangle';
            const freq = 680 + progress * 520;
            osc.frequency.setValueAtTime(freq, now);
            gain.gain.setValueAtTime(0.001, now);
            gain.gain.linearRampToValueAtTime(0.14, now + 0.006);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
            osc.connect(gain);
            gain.connect(this.masterGain);
            osc.start(now);
            osc.stop(now + 0.07);
        }
    }

    playMissileLaunch() {
        if (!this.initialized || this.muted || !this.ensureActive()) return;
        const now = this.ctx.currentTime;
        const duration = 0.72;

        const subOsc = this.ctx.createOscillator();
        const subGain = this.ctx.createGain();
        subOsc.type = 'sine';
        subOsc.frequency.setValueAtTime(180, now);
        subOsc.frequency.exponentialRampToValueAtTime(34, now + 0.32);
        subGain.gain.setValueAtTime(0.65, now);
        subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
        subOsc.connect(subGain);
        subGain.connect(this.masterGain);
        subOsc.start(now);
        subOsc.stop(now + 0.35);

        const screamOsc = this.ctx.createOscillator();
        const screamGain = this.ctx.createGain();
        screamOsc.type = 'sawtooth';
        screamOsc.frequency.setValueAtTime(420, now);
        screamOsc.frequency.exponentialRampToValueAtTime(980, now + 0.14);
        screamOsc.frequency.exponentialRampToValueAtTime(210, now + duration);

        const screamFilter = this.ctx.createBiquadFilter();
        screamFilter.type = 'bandpass';
        screamFilter.Q.value = 5.0;
        screamFilter.frequency.setValueAtTime(750, now);
        screamFilter.frequency.exponentialRampToValueAtTime(1600, now + 0.16);
        screamFilter.frequency.exponentialRampToValueAtTime(320, now + duration);

        screamGain.gain.setValueAtTime(0.001, now);
        screamGain.gain.linearRampToValueAtTime(0.32, now + 0.03);
        screamGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

        screamOsc.connect(screamFilter);
        screamFilter.connect(screamGain);
        screamGain.connect(this.masterGain);
        screamOsc.start(now);
        screamOsc.stop(now + duration + 0.02);

        const noise = this.ctx.createBufferSource();
        noise.buffer = this.noiseBuffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.Q.value = 1.4;
        filter.frequency.setValueAtTime(460, now);
        filter.frequency.exponentialRampToValueAtTime(2200, now + 0.18);
        filter.frequency.exponentialRampToValueAtTime(280, now + duration);

        const noiseGain = this.ctx.createGain();
        noiseGain.gain.setValueAtTime(0.001, now);
        noiseGain.gain.linearRampToValueAtTime(0.75, now + 0.04);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

        noise.connect(filter);
        filter.connect(noiseGain);
        noiseGain.connect(this.masterGain);
        noise.start(now, Math.random() * 0.8, duration + 0.02);
    }

    playShieldHit() {
        if (!this.initialized || this.muted || !this.ensureActive()) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(190, now);
        osc.frequency.exponentialRampToValueAtTime(55, now + 0.18);
        gain.gain.setValueAtTime(0.32, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 0.2);
    }

    playExplosion(big = true) {
        if (!this.initialized) this.init();
        if (!this.initialized || this.muted || !this.ensureActive()) return;

        const now = this.ctx.currentTime;
        const jitter = 0.92 + Math.random() * 0.16;
        const duration = big ? 1.45 : 0.55;

        // 1. MASSIVE SUB-BASS BOOM (clean, punches right through gunfire)
        const subDur = big ? 0.95 : 0.32;
        const subOsc = this.ctx.createOscillator();
        subOsc.type = 'sine';
        subOsc.frequency.setValueAtTime((big ? 155 : 170) * jitter, now);
        subOsc.frequency.exponentialRampToValueAtTime(big ? 22 : 36, now + subDur);

        const subGain = this.ctx.createGain();
        subGain.gain.setValueAtTime(0.001, now);
        subGain.gain.linearRampToValueAtTime(big ? 1.0 : 0.55, now + 0.008);
        subGain.gain.exponentialRampToValueAtTime(0.001, now + subDur);

        subOsc.connect(subGain);
        subGain.connect(this.explosionGain);
        subOsc.start(now);
        subOsc.stop(now + subDur + 0.02);

        // 2. HULL-SHATTER CRACK (sharp metallic/debris snap)
        const crackSrc = this.ctx.createBufferSource();
        crackSrc.buffer = this.noiseBuffer;

        const crackFilter = this.ctx.createBiquadFilter();
        crackFilter.type = 'bandpass';
        crackFilter.Q.value = 0.7;
        crackFilter.frequency.setValueAtTime((big ? 2400 : 2800) * jitter, now);
        crackFilter.frequency.exponentialRampToValueAtTime(380, now + 0.12);

        const crackGain = this.ctx.createGain();
        crackGain.gain.setValueAtTime(0.001, now);
        crackGain.gain.linearRampToValueAtTime(big ? 0.95 : 0.55, now + 0.003);
        crackGain.gain.exponentialRampToValueAtTime(0.001, now + (big ? 0.18 : 0.09));

        crackSrc.connect(crackFilter);
        crackFilter.connect(crackGain);
        crackGain.connect(this.explosionGain);
        crackSrc.start(now, Math.random() * 0.8, 0.22);

        // 3. ROARING FIREBALL BODY
        const roarSrc = this.ctx.createBufferSource();
        roarSrc.buffer = this.noiseBuffer;

        const roarFilter = this.ctx.createBiquadFilter();
        roarFilter.type = 'lowpass';
        roarFilter.Q.value = 1.4;
        roarFilter.frequency.setValueAtTime((big ? 1800 : 950) * jitter, now);
        roarFilter.frequency.exponentialRampToValueAtTime(big ? 42 : 70, now + duration);

        const roarGain = this.ctx.createGain();
        roarGain.gain.setValueAtTime(0.001, now);
        roarGain.gain.linearRampToValueAtTime(big ? 0.95 : 0.5, now + 0.015);
        roarGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

        roarSrc.connect(roarFilter);
        roarFilter.connect(roarGain);
        roarGain.connect(this.explosionGain);
        roarSrc.start(now, Math.random() * 0.6, duration + 0.04);

        // 4. SECONDARY FUEL-TANK DETONATION
        if (big) {
            const delay = 0.11;
            const secSrc = this.ctx.createBufferSource();
            secSrc.buffer = this.noiseBuffer;
            const secFilter = this.ctx.createBiquadFilter();
            secFilter.type = 'lowpass';
            secFilter.frequency.setValueAtTime(1100 * jitter, now + delay);
            secFilter.frequency.exponentialRampToValueAtTime(38, now + delay + 1.0);
            const secGain = this.ctx.createGain();
            secGain.gain.setValueAtTime(0.001, now + delay);
            secGain.gain.linearRampToValueAtTime(0.75, now + delay + 0.02);
            secGain.gain.exponentialRampToValueAtTime(0.001, now + delay + 1.05);
            secSrc.connect(secFilter);
            secFilter.connect(secGain);
            secGain.connect(this.explosionGain);
            secSrc.start(now + delay, Math.random() * 0.7, 1.1);
        }
    }

    playCapitalExplosion() {
        if (!this.initialized) this.init();
        if (!this.initialized || this.muted || !this.ensureActive()) return;

        const now = this.ctx.currentTime;
        const duration = 2.6;

        // Massive primary sub-bass shockwave
        const subOsc = this.ctx.createOscillator();
        const subGain = this.ctx.createGain();
        subOsc.type = 'sine';
        subOsc.frequency.setValueAtTime(110, now);
        subOsc.frequency.exponentialRampToValueAtTime(18, now + 2.1);
        subGain.gain.setValueAtTime(0.001, now);
        subGain.gain.linearRampToValueAtTime(1.15, now + 0.015);
        subGain.gain.exponentialRampToValueAtTime(0.001, now + 2.2);
        subOsc.connect(subGain);
        subGain.connect(this.explosionGain);
        subOsc.start(now);
        subOsc.stop(now + 2.25);

        // Sustained roaring fireball
        const noise = this.ctx.createBufferSource();
        noise.buffer = this.noiseBuffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.Q.value = 1.4;
        filter.frequency.setValueAtTime(1400, now);
        filter.frequency.exponentialRampToValueAtTime(28, now + duration);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(1.1, now + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.explosionGain);
        noise.start(now, 0, duration + 0.04);

        // Staggered reactor chain-detonations
        [0.22, 0.55].forEach((offset, idx) => {
            const burst = this.ctx.createBufferSource();
            burst.buffer = this.noiseBuffer;
            const bFilter = this.ctx.createBiquadFilter();
            bFilter.type = 'lowpass';
            bFilter.frequency.setValueAtTime(1250 - idx * 250, now + offset);
            bFilter.frequency.exponentialRampToValueAtTime(42, now + offset + 1.2);
            const bGain = this.ctx.createGain();
            bGain.gain.setValueAtTime(0.001, now + offset);
            bGain.gain.linearRampToValueAtTime(0.85 - idx * 0.15, now + offset + 0.015);
            bGain.gain.exponentialRampToValueAtTime(0.001, now + offset + 1.25);
            burst.connect(bFilter);
            bFilter.connect(bGain);
            bGain.connect(this.explosionGain);
            burst.start(now + offset, Math.random() * 0.5, 1.3);
        });
    }

    toggleMute() {
        this.muted = !this.muted;
        if (this.masterGain) this.masterGain.gain.value = this.muted ? 0 : 0.42;
        if (this.explosionGain) this.explosionGain.gain.value = this.muted ? 0 : 0.9;
        return this.muted;
    }

    dispose() {
        if (this.ctx) this.ctx.close().catch(() => { });
    }
}

// ============================================================================
// 2. PROCEDURAL NOISE & CINEMATIC EARTH ASSETS (PBR BUILDINGS, BRIDGES, OCEAN)
// ============================================================================
function hash2D(x, y) {
    const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
    return n - Math.floor(n);
}

function valueNoise(x, y) {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = x - ix;
    const fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx);
    const uy = fy * fy * (3 - 2 * fy);
    const a = hash2D(ix, iy);
    const b = hash2D(ix + 1, iy);
    const c = hash2D(ix, iy + 1);
    const d = hash2D(ix + 1, iy + 1);
    return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm(x, y, octaves = 5) {
    let val = 0, amp = 0.5, freq = 1;
    for (let i = 0; i < octaves; i++) {
        val += amp * valueNoise(x * freq, y * freq);
        freq *= 2.02;
        amp *= 0.5;
    }
    return val;
}

function sampleEarthSurfaceHeight(x, z) {
    const scale = 0.00085;
    const continent = fbm(x * scale + 11.4, z * scale + 5.2, 4);
    const ridgeNoise = 1.0 - Math.abs(fbm(x * scale * 2.1 + 3.7, z * scale * 2.1 + 8.1, 4) * 2.0 - 1.0);
    const detail = fbm(x * scale * 5.0 + 1.9, z * scale * 5.0 + 2.3, 3);

    let h = (continent - 0.44) * 210 + Math.pow(ridgeNoise, 2.2) * 165 * Math.max(0, continent - 0.36) + (detail - 0.5) * 22;

    // Scenic sea bay right in front of the starting flight path
    const bayDist = Math.hypot((x - 10) * 0.7, (z - 60) * 1.1);
    if (bayDist < 260) {
        const k = 1 - bayDist / 260;
        h -= k * k * 85;
    }

    // Flatten coastal plateaus around each country city hub
    for (let i = 0; i < EARTH_SURFACE_COUNTRIES.length; i++) {
        const c = EARTH_SURFACE_COUNTRIES[i];
        const dist = Math.hypot(x - c.x, z - c.z);
        if (dist < 240) {
            const t = Math.max(0, 1 - dist / 240);
            const smooth = t * t * (3 - 2 * t);
            h = h * (1 - smooth * 0.9) + 18 * (smooth * 0.9);
        }
    }

    return h;
}

function createDaySkyTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0.0, '#124687');
    grad.addColorStop(0.28, '#3884d4');
    grad.addColorStop(0.46, '#9fd4f2');
    grad.addColorStop(0.51, '#f7e6ce');
    grad.addColorStop(0.56, '#c5e2f2');
    grad.addColorStop(1.0, '#1a4a6e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 512);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function createNightSkyTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0.0, '#02050f');
    grad.addColorStop(0.38, '#071226');
    grad.addColorStop(0.50, '#15284a');
    grad.addColorStop(0.58, '#0a1628');
    grad.addColorStop(1.0, '#030812');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 480; i++) {
        const sx = Math.random() * 512;
        const sy = Math.random() * 245;
        const r = Math.random() > 0.85 ? 1.5 : 0.8;
        ctx.fillStyle = `rgba(226, 240, 255, ${0.4 + Math.random() * 0.6})`;
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function createSoftCloudTexture() {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, size, size);

    const puffs = [
        [128, 132, 92, 0.55],
        [86, 140, 68, 0.45],
        [170, 142, 66, 0.45],
        [106, 106, 62, 0.48],
        [152, 110, 58, 0.44],
        [128, 122, 56, 0.55],
    ];
    puffs.forEach(([x, y, r, alpha]) => {
        const grad = ctx.createRadialGradient(x, y - r * 0.12, r * 0.08, x, y, r);
        grad.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
        grad.addColorStop(0.55, `rgba(242, 248, 255, ${alpha * 0.55})`);
        grad.addColorStop(1, 'rgba(225, 238, 252, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
    });

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function createGlassSkyscraperTextures() {
    const size = 512;
    const colorCanvas = document.createElement('canvas');
    const roughCanvas = document.createElement('canvas');
    const emissiveCanvas = document.createElement('canvas');
    const bumpCanvas = document.createElement('canvas');
    [colorCanvas, roughCanvas, emissiveCanvas, bumpCanvas].forEach((c) => {
        c.width = size; c.height = size;
    });

    const cCtx = colorCanvas.getContext('2d');
    const rCtx = roughCanvas.getContext('2d');
    const eCtx = emissiveCanvas.getContext('2d');
    const bCtx = bumpCanvas.getContext('2d');

    cCtx.fillStyle = '#bcc6d4';
    cCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = '#9e9e9e';
    rCtx.fillRect(0, 0, size, size);
    eCtx.fillStyle = '#000000';
    eCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#dcdcdc';
    bCtx.fillRect(0, 0, size, size);

    const cols = 10;
    const rows = 20;
    const cellW = size / cols;
    const cellH = size / rows;

    for (let row = 0; row < rows; row++) {
        const isSpandrel = row % 6 === 0;
        const floorLitChance = isSpandrel ? 0.03 : 0.28 + (row % 3) * 0.14;

        for (let col = 0; col < cols; col++) {
            const x = col * cellW + 3;
            const y = row * cellH + 3;
            const w = cellW - 6;
            const h = cellH - 6;

            if (isSpandrel) {
                cCtx.fillStyle = '#8b99ab';
                cCtx.fillRect(x, y, w, h);
                rCtx.fillStyle = '#757575';
                rCtx.fillRect(x, y, w, h);
                bCtx.fillStyle = '#909090';
                bCtx.fillRect(x, y, w, h);
                continue;
            }

            const glassGrad = cCtx.createLinearGradient(x, y, x, y + h);
            const tint = hash2D(col, row);
            if (tint > 0.65) {
                glassGrad.addColorStop(0, '#9bc4e2');
                glassGrad.addColorStop(1, '#5882a8');
            } else if (tint > 0.25) {
                glassGrad.addColorStop(0, '#7fa9cc');
                glassGrad.addColorStop(1, '#476e91');
            } else {
                glassGrad.addColorStop(0, '#a8c6dc');
                glassGrad.addColorStop(1, '#6889a6');
            }
            cCtx.fillStyle = glassGrad;
            cCtx.fillRect(x, y, w, h);

            rCtx.fillStyle = '#181818';
            rCtx.fillRect(x, y, w, h);
            bCtx.fillStyle = '#404040';
            bCtx.fillRect(x, y, w, h);

            const rand = hash2D(col * 3.1 + 1.7, row * 7.3 + 2.9);
            if (rand < floorLitChance) {
                const warm = hash2D(col + 9, row + 4);
                eCtx.fillStyle = warm > 0.55 ? '#ffdf9e' : warm > 0.2 ? '#fff1cc' : '#cce8ff';
                eCtx.fillRect(x + 1, y + 1, w - 2, h - 2);
            }
        }
    }

    const map = new THREE.CanvasTexture(colorCanvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.wrapS = map.wrapT = THREE.RepeatWrapping;

    const roughnessMap = new THREE.CanvasTexture(roughCanvas);
    roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;

    const emissiveMap = new THREE.CanvasTexture(emissiveCanvas);
    emissiveMap.colorSpace = THREE.SRGBColorSpace;
    emissiveMap.wrapS = emissiveMap.wrapT = THREE.RepeatWrapping;

    const bumpMap = new THREE.CanvasTexture(bumpCanvas);
    bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;

    return { map, roughnessMap, emissiveMap, bumpMap };
}

function createLimestoneFacadeTextures() {
    const size = 512;
    const colorCanvas = document.createElement('canvas');
    const roughCanvas = document.createElement('canvas');
    const emissiveCanvas = document.createElement('canvas');
    const bumpCanvas = document.createElement('canvas');
    [colorCanvas, roughCanvas, emissiveCanvas, bumpCanvas].forEach((c) => {
        c.width = size; c.height = size;
    });

    const cCtx = colorCanvas.getContext('2d');
    const rCtx = roughCanvas.getContext('2d');
    const eCtx = emissiveCanvas.getContext('2d');
    const bCtx = bumpCanvas.getContext('2d');

    cCtx.fillStyle = '#d4cfc5';
    cCtx.fillRect(0, 0, size, size);
    rCtx.fillStyle = '#dcdcdc';
    rCtx.fillRect(0, 0, size, size);
    eCtx.fillStyle = '#000000';
    eCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#e5e5e5';
    bCtx.fillRect(0, 0, size, size);

    for (let y = 0; y < size; y += 16) {
        cCtx.fillStyle = 'rgba(0, 0, 0, 0.045)';
        cCtx.fillRect(0, y, size, 2);
    }

    const cols = 8;
    const rows = 18;
    const cellW = size / cols;
    const cellH = size / rows;

    for (let row = 0; row < rows; row++) {
        for (let col = 0; col < cols; col++) {
            const x = col * cellW + 10;
            const y = row * cellH + 5;
            const w = cellW - 20;
            const h = cellH - 10;

            cCtx.fillStyle = '#4f657a';
            cCtx.fillRect(x, y, w, h);
            rCtx.fillStyle = '#242424';
            rCtx.fillRect(x, y, w, h);
            bCtx.fillStyle = '#303030';
            bCtx.fillRect(x, y, w, h);

            if (hash2D(col * 5.3, row * 2.7) < 0.34) {
                eCtx.fillStyle = '#ffe6a8';
                eCtx.fillRect(x + 1, y + 1, w - 2, h - 2);
            }
        }
    }

    const map = new THREE.CanvasTexture(colorCanvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.wrapS = map.wrapT = THREE.RepeatWrapping;

    const roughnessMap = new THREE.CanvasTexture(roughCanvas);
    roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;

    const emissiveMap = new THREE.CanvasTexture(emissiveCanvas);
    emissiveMap.colorSpace = THREE.SRGBColorSpace;
    emissiveMap.wrapS = emissiveMap.wrapT = THREE.RepeatWrapping;

    const bumpMap = new THREE.CanvasTexture(bumpCanvas);
    bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;

    return { map, roughnessMap, emissiveMap, bumpMap };
}

function createRoadDeckTexture() {
    const w = 128, h = 256;
    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#383f4a';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 600; i++) {
        ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.06)';
        ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    }

    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(10, 0, 3, h);
    ctx.fillRect(w - 13, 0, 3, h);

    ctx.fillStyle = '#eab308';
    ctx.fillRect(w / 2 - 4, 0, 2.5, h);
    ctx.fillRect(w / 2 + 1.5, 0, 2.5, h);

    ctx.fillStyle = '#e2e8f0';
    for (let y = 10; y < h; y += 36) {
        ctx.fillRect(w * 0.28, y, 2.5, 18);
        ctx.fillRect(w * 0.72, y, 2.5, 18);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 14);
    return tex;
}

function createTerrainDetailBumpTexture() {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');
    const img = ctx.createImageData(size, size);
    for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
            const idx = (y * size + x) * 4;
            const n = Math.floor(fbm((x / size) * 16, (y / size) * 16, 4) * 255);
            img.data[idx] = n;
            img.data[idx + 1] = n;
            img.data[idx + 2] = n;
            img.data[idx + 3] = 255;
        }
    }
    ctx.putImageData(img, 0, 0);
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(42, 42);
    return tex;
}

function createCinematicOceanMaterial(sunDirection) {
    return new THREE.ShaderMaterial({
        uniforms: {
            uTime: { value: 0 },
            uSunDir: { value: sunDirection.clone().normalize() },
            uSunColor: { value: new THREE.Color(0xfff4d6) },
            uSkyColor: { value: new THREE.Color(0x8bcbf2) },
            uDeepColor: { value: new THREE.Color(0x062d52) },
            uShallowColor: { value: new THREE.Color(0x14749c) },
            uFogColor: { value: new THREE.Color(0x9fd4f2) },
            uFogDensity: { value: 0.00036 },
        },
        vertexShader: `
            varying vec3 vWorldPos;
            void main() {
                vec4 wp = modelMatrix * vec4(position, 1.0);
                vWorldPos = wp.xyz;
                gl_Position = projectionMatrix * viewMatrix * wp;
            }
        `,
        fragmentShader: `
            uniform float uTime;
            uniform vec3 uSunDir;
            uniform vec3 uSunColor;
            uniform vec3 uSkyColor;
            uniform vec3 uDeepColor;
            uniform vec3 uShallowColor;
            uniform vec3 uFogColor;
            uniform float uFogDensity;
            varying vec3 vWorldPos;

            float wave(vec2 p, float t) {
                float w = sin(p.x * 0.045 + t * 1.15) * cos(p.y * 0.038 + t * 0.85) * 0.5;
                w += sin(p.x * 0.11 - p.y * 0.09 + t * 1.65) * 0.25;
                w += cos(p.x * 0.24 + p.y * 0.21 - t * 2.1) * 0.12;
                return w;
            }

            void main() {
                vec2 p = vWorldPos.xz;
                float eps = 0.8;
                float h0 = wave(p, uTime);
                float hx = wave(p + vec2(eps, 0.0), uTime);
                float hz = wave(p + vec2(0.0, eps), uTime);
                vec3 normal = normalize(vec3((h0 - hx) * 0.45, 1.0, (h0 - hz) * 0.45));

                vec3 viewDir = normalize(cameraPosition - vWorldPos);
                float fresnel = pow(1.0 - max(dot(viewDir, normal), 0.0), 3.6);

                vec3 baseWater = mix(uDeepColor, uShallowColor, clamp(h0 * 0.5 + 0.45, 0.0, 1.0));
                vec3 col = mix(baseWater, uSkyColor, clamp(fresnel * 0.88 + 0.08, 0.0, 1.0));

                vec3 halfVec = normalize(uSunDir + viewDir);
                float spec = pow(max(dot(normal, halfVec), 0.0), 180.0);
                float broadSpec = pow(max(dot(normal, halfVec), 0.0), 24.0) * 0.18;
                col += uSunColor * (spec * 1.85 + broadSpec);

                float dist = length(cameraPosition - vWorldPos);
                float fogFactor = 1.0 - exp(-pow(dist * uFogDensity, 2.0));
                col = mix(col, uFogColor, clamp(fogFactor, 0.0, 1.0));

                gl_FragColor = vec4(col, 0.94);
            }
        `,
        transparent: true,
    });
}

function buildSeaBridge(startX, startZ, endX, endZ, deckY, lightMat, beaconMat, roadTex) {
    const bridgeGroup = new THREE.Group();
    const dx = endX - startX;
    const dz = endZ - startZ;
    const length = Math.hypot(dx, dz);
    const midX = (startX + endX) / 2;
    const midZ = (startZ + endZ) / 2;
    const angle = Math.atan2(dx, dz);

    bridgeGroup.position.set(midX, 0, midZ);
    bridgeGroup.rotation.y = angle;

    const roadMat = new THREE.MeshStandardMaterial({ map: roadTex, roughness: 0.78, metalness: 0.12 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0xb53226, roughness: 0.45, metalness: 0.55 });
    const darkSteelMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55, metalness: 0.6 });
    const cableMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.32, metalness: 0.82 });
    const pierMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.9, metalness: 0.08 });

    const deck = new THREE.Mesh(new THREE.BoxGeometry(18, 2.4, length), roadMat);
    deck.position.set(0, deckY, 0);
    bridgeGroup.add(deck);

    const truss = new THREE.Mesh(new THREE.BoxGeometry(16.5, 3.6, length), darkSteelMat);
    truss.position.set(0, deckY - 3.0, 0);
    bridgeGroup.add(truss);

    [-8.8, 8.8].forEach((xSide) => {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.8, 2.0, length), steelMat);
        rail.position.set(xSide, deckY + 2.0, 0);
        bridgeGroup.add(rail);
    });

    const towerZ1 = -length * 0.24;
    const towerZ2 = length * 0.24;
    const towerHeight = 82;
    const towerTopY = deckY + towerHeight;

    [towerZ1, towerZ2].forEach((tz) => {
        const pier = new THREE.Mesh(new THREE.BoxGeometry(26, deckY + 46, 13), pierMat);
        pier.position.set(0, (deckY - 46) / 2, tz);
        bridgeGroup.add(pier);

        [-9.4, 9.4].forEach((tx) => {
            const lowerPylon = new THREE.Mesh(new THREE.BoxGeometry(3.4, towerHeight * 0.55, 4.2), steelMat);
            lowerPylon.position.set(tx, deckY + towerHeight * 0.275 - 4, tz);
            bridgeGroup.add(lowerPylon);

            const upperPylon = new THREE.Mesh(new THREE.BoxGeometry(2.4, towerHeight * 0.52, 3.0), steelMat);
            upperPylon.position.set(tx, deckY + towerHeight * 0.74, tz);
            bridgeGroup.add(upperPylon);

            const beacon = new THREE.Mesh(new THREE.SphereGeometry(1.5, 8, 8), beaconMat);
            beacon.position.set(tx, towerTopY + 2.2, tz);
            bridgeGroup.add(beacon);
        });

        [deckY + 22, deckY + 46, deckY + 68, towerTopY - 2].forEach((cy) => {
            const cross = new THREE.Mesh(new THREE.BoxGeometry(19.5, 2.6, 2.8), steelMat);
            cross.position.set(0, cy, tz);
            bridgeGroup.add(cross);
        });
    });

    const halfLen = length * 0.49;
    [-9.4, 9.4].forEach((tx) => {
        const catenaryPoints = [];
        const samples = 36;
        for (let i = 0; i <= samples; i++) {
            const z = -halfLen + (i / samples) * (halfLen * 2);
            let y;
            if (z < towerZ1) {
                const t = (z - (-halfLen)) / (towerZ1 - (-halfLen));
                y = deckY + 4 + Math.pow(t, 1.75) * (towerHeight - 6);
            } else if (z <= towerZ2) {
                const t = (z - towerZ1) / (towerZ2 - towerZ1) * 2 - 1;
                const sag = towerHeight - 14;
                y = deckY + 12 + t * t * sag;
            } else {
                const t = (halfLen - z) / (halfLen - towerZ2);
                y = deckY + 4 + Math.pow(t, 1.75) * (towerHeight - 6);
            }
            catenaryPoints.push(new THREE.Vector3(tx, y, z));

            if (i > 1 && i < samples - 1 && Math.abs(z - towerZ1) > 8 && Math.abs(z - towerZ2) > 8) {
                const ropeH = Math.max(2, y - deckY);
                const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, ropeH, 5), cableMat);
                rope.position.set(tx, deckY + ropeH / 2, z);
                bridgeGroup.add(rope);
            }
        }
        const curve = new THREE.CatmullRomCurve3(catenaryPoints);
        const mainCable = new THREE.Mesh(new THREE.TubeGeometry(curve, 48, 0.72, 6, false), cableMat);
        bridgeGroup.add(mainCable);
    });

    const lampCount = Math.max(8, Math.floor(length / 36));
    for (let i = 0; i <= lampCount; i++) {
        const lz = -length * 0.46 + (i / lampCount) * (length * 0.92);
        [-8.2, 8.2].forEach((lx) => {
            const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 7, 5), darkSteelMat);
            pole.position.set(lx, deckY + 4.5, lz);
            bridgeGroup.add(pole);

            const lamp = new THREE.Mesh(new THREE.SphereGeometry(1.05, 6, 6), lightMat);
            lamp.position.set(lx, deckY + 8.2, lz);
            bridgeGroup.add(lamp);
        });
    }

    return bridgeGroup;
}

function buildEarthSurfaceWorld(sunDirection) {
    const worldGroup = new THREE.Group();

    // 1. DAY / NIGHT SKY DOME
    const daySkyTex = createDaySkyTexture();
    const nightSkyTex = createNightSkyTexture();
    const skyMat = new THREE.MeshBasicMaterial({
        map: daySkyTex,
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
    });
    const skyDome = new THREE.Mesh(new THREE.SphereGeometry(5800, 32, 24), skyMat);
    worldGroup.add(skyDome);

    // 2. SMOOTH PBR SCULPTED TERRAIN
    const terrainSize = 6000;
    const segments = 190;
    const terrainGeo = new THREE.PlaneGeometry(terrainSize, terrainSize, segments, segments);
    terrainGeo.rotateX(-Math.PI / 2);

    const pos = terrainGeo.attributes.position;
    const colors = new Float32Array(pos.count * 3);

    for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const z = pos.getZ(i);
        const y = sampleEarthSurfaceHeight(x, z);
        pos.setY(i, y);

        let r, g, b;
        if (y < -4) {
            r = 0.06; g = 0.18; b = 0.28;
        } else if (y < 6) {
            r = 0.80; g = 0.74; b = 0.56;
        } else if (y < 42) {
            const t = (y - 6) / 36;
            r = 0.18 + t * 0.08;
            g = 0.40 + t * 0.08;
            b = 0.15 + t * 0.04;
        } else if (y < 95) {
            const t = (y - 42) / 53;
            r = 0.24 + t * 0.22;
            g = 0.36 + t * 0.06;
            b = 0.18 + t * 0.18;
        } else if (y < 142) {
            const t = (y - 95) / 47;
            r = 0.45 + t * 0.18;
            g = 0.43 + t * 0.17;
            b = 0.41 + t * 0.19;
        } else {
            r = 0.94; g = 0.96; b = 1.0;
        }

        colors[i * 3] = r;
        colors[i * 3 + 1] = g;
        colors[i * 3 + 2] = b;
    }

    terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    terrainGeo.computeVertexNormals();

    const terrainBump = createTerrainDetailBumpTexture();
    const terrainMesh = new THREE.Mesh(
        terrainGeo,
        new THREE.MeshStandardMaterial({
            vertexColors: true,
            bumpMap: terrainBump,
            bumpScale: 2.4,
            roughness: 0.94,
            metalness: 0.03,
        })
    );
    worldGroup.add(terrainMesh);

    // 3. PAVED CONCRETE CITY PLAZAS UNDER EACH COUNTRY HUB (skip index 0 since New York has its own streets)
    const plazaMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.9, metalness: 0.08 });
    EARTH_SURFACE_COUNTRIES.forEach((c, idx) => {
        if (idx === 0) return;
        const plaza = new THREE.Mesh(new THREE.CylinderGeometry(165, 175, 4, 24), plazaMat);
        plaza.position.set(c.x, 16.5, c.z);
        worldGroup.add(plaza);
    });

    // 4. CINEMATIC ANIMATED GLSL OCEAN
    const oceanMat = createCinematicOceanMaterial(sunDirection);
    const seaMesh = new THREE.Mesh(new THREE.PlaneGeometry(terrainSize, terrainSize), oceanMat);
    seaMesh.rotation.x = -Math.PI / 2;
    seaMesh.position.y = 0;
    worldGroup.add(seaMesh);

    // 5. MOVIE-GRADE SUSPENSION BRIDGES
    const bridgeLightsMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.4, 1.15, 0.75) });
    const aviationBeaconMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(4.2, 0.35, 0.25) });
    const roadTex = createRoadDeckTexture();

    worldGroup.add(buildSeaBridge(-280, 60, 300, 60, 26, bridgeLightsMat, aviationBeaconMat, roadTex));
    worldGroup.add(buildSeaBridge(-380, -480, 220, -640, 28, bridgeLightsMat, aviationBeaconMat, roadTex));
    worldGroup.add(buildSeaBridge(360, 360, 920, 420, 26, bridgeLightsMat, aviationBeaconMat, roadTex));

    // 6. MULTI-STYLE ARCHITECTURAL SKYSCRAPERS FOR OTHER COUNTRIES (DESTRUCTIBLE)
    const glassTex = createGlassSkyscraperTextures();
    const glassMat = new THREE.MeshStandardMaterial({
        map: glassTex.map,
        roughnessMap: glassTex.roughnessMap,
        bumpMap: glassTex.bumpMap,
        bumpScale: 0.25,
        emissiveMap: glassTex.emissiveMap,
        emissive: new THREE.Color(0xffe0a3),
        emissiveIntensity: 0.0,
        roughness: 0.65,
        metalness: 0.45,
        envMapIntensity: 1.8,
    });

    const stoneTex = createLimestoneFacadeTextures();
    const stoneMat = new THREE.MeshStandardMaterial({
        map: stoneTex.map,
        roughnessMap: stoneTex.roughnessMap,
        bumpMap: stoneTex.bumpMap,
        bumpScale: 0.3,
        emissiveMap: stoneTex.emissiveMap,
        emissive: new THREE.Color(0xffe0a3),
        emissiveIntensity: 0.0,
        roughness: 0.85,
        metalness: 0.12,
        envMapIntensity: 1.0,
    });

    const roofMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.7, metalness: 0.3 });
    const spireMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35, metalness: 0.8 });

    const boxGeo = new THREE.BoxGeometry(1, 1, 1);
    boxGeo.translate(0, 0.5, 0);
    const cylGeo = new THREE.CylinderGeometry(0.46, 0.56, 1, 16);
    cylGeo.translate(0, 0.5, 0);
    const spireGeo = new THREE.CylinderGeometry(0.12, 0.45, 1, 6);
    spireGeo.translate(0, 0.5, 0);
    const beaconGeo = new THREE.SphereGeometry(0.85, 6, 6);

    const glassList = [];
    const cylList = [];
    const stoneList = [];
    const buildingsData = [];

    EARTH_SURFACE_COUNTRIES.forEach((country, cIdx) => {
        // Keep the New York hub (index 0) clear for the real 3D /scene.gltf city block
        if (cIdx === 0) return;

        const count = 60;
        for (let i = 0; i < count; i++) {
            const angle = (i / count) * Math.PI * 2 + hash2D(cIdx, i) * 0.8;
            const dist = (i < 16 ? 14 : 50) + hash2D(i * 3.7, cIdx * 5.1) * 135;
            const bx = country.x + Math.cos(angle) * dist;
            const bz = country.z + Math.sin(angle) * dist;
            const by = sampleEarthSurfaceHeight(bx, bz);

            if (by > 4 && by < 65) {
                const isDowntown = i < 18;
                const width = isDowntown ? 12 + hash2D(cIdx, i + 10) * 10 : 9 + hash2D(cIdx, i + 40) * 9;
                const depth = isDowntown ? 12 + hash2D(i + 20, cIdx) * 10 : 9 + hash2D(i + 50, cIdx) * 9;
                const height = isDowntown
                    ? 42 + hash2D(cIdx * 7, i * 3) * 72
                    : 15 + hash2D(cIdx * 11, i * 5) * 28;

                const styleRoll = hash2D(cIdx * 13 + 3, i * 7 + 5);
                const style = styleRoll < 0.42 ? 'glass' : styleRoll < 0.70 ? 'stone' : 'cyl';

                const entry = {
                    idx: buildingsData.length,
                    style,
                    poolIdx: style === 'glass' ? glassList.length : style === 'stone' ? stoneList.length : cylList.length,
                    x: bx,
                    y: by - 2,
                    z: bz,
                    width,
                    height,
                    depth,
                    rotY: hash2D(cIdx, i * 13) * Math.PI,
                    hasSpire: isDowntown && height > 66,
                    hp: isDowntown ? 3 : 2,
                    alive: true,
                };
                buildingsData.push(entry);
                if (style === 'glass') glassList.push(entry);
                else if (style === 'stone') stoneList.push(entry);
                else cylList.push(entry);
            }
        }
    });

    const glassInst = new THREE.InstancedMesh(boxGeo, glassMat, Math.max(1, glassList.length));
    const stoneInst = new THREE.InstancedMesh(boxGeo, stoneMat, Math.max(1, stoneList.length));
    const cylInst = new THREE.InstancedMesh(cylGeo, glassMat, Math.max(1, cylList.length));
    const tiersInst = new THREE.InstancedMesh(boxGeo, roofMat, Math.max(1, buildingsData.length));
    const spiresInst = new THREE.InstancedMesh(spireGeo, spireMat, Math.max(1, buildingsData.length));
    const beaconsInst = new THREE.InstancedMesh(beaconGeo, aviationBeaconMat, Math.max(1, buildingsData.length));

    const dummy = new THREE.Object3D();
    buildingsData.forEach((b) => {
        dummy.position.set(b.x, b.y, b.z);
        dummy.rotation.set(0, b.rotY, 0);
        dummy.scale.set(b.width, b.height, b.depth);
        dummy.updateMatrix();

        if (b.style === 'glass') glassInst.setMatrixAt(b.poolIdx, dummy.matrix);
        else if (b.style === 'stone') stoneInst.setMatrixAt(b.poolIdx, dummy.matrix);
        else cylInst.setMatrixAt(b.poolIdx, dummy.matrix);

        const tierH = Math.max(3, b.height * 0.14);
        dummy.position.set(b.x, b.y + b.height, b.z);
        dummy.rotation.set(0, b.rotY, 0);
        dummy.scale.set(b.width * 0.62, tierH, b.depth * 0.62);
        dummy.updateMatrix();
        tiersInst.setMatrixAt(b.idx, dummy.matrix);

        if (b.hasSpire) {
            const spireH = 14 + (b.idx % 5) * 3;
            dummy.position.set(b.x, b.y + b.height + tierH, b.z);
            dummy.rotation.set(0, 0, 0);
            dummy.scale.set(1, spireH, 1);
            dummy.updateMatrix();
            spiresInst.setMatrixAt(b.idx, dummy.matrix);

            dummy.position.set(b.x, b.y + b.height + tierH + spireH, b.z);
            dummy.scale.set(1, 1, 1);
            dummy.updateMatrix();
            beaconsInst.setMatrixAt(b.idx, dummy.matrix);
        } else {
            dummy.position.set(0, -500, 0);
            dummy.scale.set(0.001, 0.001, 0.001);
            dummy.updateMatrix();
            spiresInst.setMatrixAt(b.idx, dummy.matrix);
            beaconsInst.setMatrixAt(b.idx, dummy.matrix);
        }
    });

    [glassInst, stoneInst, cylInst, tiersInst, spiresInst, beaconsInst].forEach((inst) => {
        inst.instanceMatrix.needsUpdate = true;
        worldGroup.add(inst);
    });

    // 7. REAL 3D NEW YORK CITY BLOCK FROM public/scene.gltf
    const gltfLoader = new GLTFLoader();
    gltfLoader.load(
        '/scene.gltf',
        (gltf) => {
            const cityModel = gltf.scene;
            const box = new THREE.Box3().setFromObject(cityModel);
            const size = box.getSize(new THREE.Vector3());
            const center = box.getCenter(new THREE.Vector3());

            const maxHoriz = Math.max(size.x, size.z) || 1;
            const scale = 380 / maxHoriz;
            cityModel.scale.setScalar(scale);

            cityModel.position.set(
                0 - center.x * scale,
                18 - box.min.y * scale,
                -260 - center.z * scale
            );

            cityModel.traverse((child) => {
                if (child.isMesh && child.material) {
                    const mats = Array.isArray(child.material) ? child.material : [child.material];
                    mats.forEach((m) => {
                        m.envMapIntensity = 1.4;
                    });
                }
            });

            worldGroup.add(cityModel);
        },
        undefined,
        (err) => {
            console.warn('Could not load /scene.gltf:', err);
        }
    );

    // 8. SOFT VOLUMETRIC CUMULUS CLOUD SPRITES
    const cloudTex = createSoftCloudTexture();
    const cloudSpriteMat = new THREE.SpriteMaterial({
        map: cloudTex,
        color: 0xffffff,
        transparent: true,
        opacity: 0.72,
        depthWrite: false,
        fog: true,
    });
    const clusterCount = 65;
    for (let i = 0; i < clusterCount; i++) {
        const cx = (hash2D(i * 1.7, 3.1) - 0.5) * 4600;
        const cz = (hash2D(i * 2.9, 8.7) - 0.5) * 4600;
        const cy = 360 + hash2D(i * 4.3, 1.9) * 190;
        for (let p = 0; p < 3; p++) {
            const sprite = new THREE.Sprite(cloudSpriteMat);
            sprite.position.set(
                cx + (hash2D(i, p * 3.1) - 0.5) * 140,
                cy + (hash2D(i, p * 5.7) - 0.5) * 24,
                cz + (hash2D(i, p * 8.3) - 0.5) * 140
            );
            const scaleW = 180 + hash2D(i + p, 11.2) * 190;
            const scaleH = scaleW * (0.42 + hash2D(i + p, 17.5) * 0.16);
            sprite.scale.set(scaleW, scaleH, 1);
            worldGroup.add(sprite);
        }
    }

    return {
        group: worldGroup,
        glassInst,
        stoneInst,
        cylInst,
        tiersInst,
        spiresInst,
        beaconsInst,
        buildingsData,
        glassMat,
        stoneMat,
        skyMat,
        daySkyTex,
        nightSkyTex,
        bridgeLightsMat,
        cloudSpriteMat,
        oceanMat,
    };
}

function createHullTextures(repeat = 1) {
    const size = 512;
    const colorCanvas = document.createElement('canvas');
    const bumpCanvas = document.createElement('canvas');
    colorCanvas.width = bumpCanvas.width = size;
    colorCanvas.height = bumpCanvas.height = size;
    const cCtx = colorCanvas.getContext('2d');
    const bCtx = bumpCanvas.getContext('2d');

    cCtx.fillStyle = '#c8d1dc'; cCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = '#808080'; bCtx.fillRect(0, 0, size, size);

    for (let i = 0; i < 1400; i++) {
        cCtx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.05)';
        cCtx.fillRect(0, Math.random() * size, size, 1);
    }

    const panels = [
        [0, 0, 256, 128], [256, 0, 256, 128],
        [0, 128, 170, 192], [170, 128, 170, 192], [340, 128, 172, 192],
        [0, 320, 256, 192], [256, 320, 256, 192],
    ];
    panels.forEach(([x, y, w, h], i) => {
        const shade = 190 + (i % 3) * 14;
        cCtx.fillStyle = `rgb(${shade}, ${shade + 6}, ${shade + 14})`;
        cCtx.fillRect(x + 2, y + 2, w - 4, h - 4);
        cCtx.strokeStyle = '#334155'; cCtx.lineWidth = 2; cCtx.strokeRect(x + 1, y + 1, w - 2, h - 2);
        bCtx.strokeStyle = '#181818'; bCtx.lineWidth = 3; bCtx.strokeRect(x + 1, y + 1, w - 2, h - 2);
    });

    const map = new THREE.CanvasTexture(colorCanvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(repeat, repeat);
    const bumpMap = new THREE.CanvasTexture(bumpCanvas);
    bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
    bumpMap.repeat.set(repeat, repeat);
    return { map, bumpMap };
}

function createNebulaSkyboxTexture(
    bgColor = '#020307',
    palette = ['rgba(32, 62, 128, 0.085)', 'rgba(92, 48, 124, 0.065)', 'rgba(185, 135, 92, 0.05)']
) {
    const w = 1024, h = 512;
    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = bgColor; ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 120; i++) {
        const x = Math.random() * w;
        const bandY = h * 0.5 + Math.sin((x / w) * Math.PI * 2) * 80 + (Math.random() - 0.5) * 120;
        const r = 45 + Math.random() * 130;
        const grad = ctx.createRadialGradient(x, bandY, 2, x, bandY, r);
        grad.addColorStop(0, palette[i % palette.length]);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.beginPath(); ctx.arc(x, bandY, r, 0, Math.PI * 2); ctx.fill();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
}

function createFlareTexture(type = 'main') {
    const size = 256;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d');
    const c = size / 2;

    if (type === 'main') {
        const grad = ctx.createRadialGradient(c, c, 2, c, c, c);
        grad.addColorStop(0, 'rgba(255, 255, 245, 1)');
        grad.addColorStop(0.18, 'rgba(255, 230, 175, 0.85)');
        grad.addColorStop(0.45, 'rgba(255, 180, 90, 0.25)');
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grad; ctx.fillRect(0, 0, size, size);

        const streak = ctx.createLinearGradient(0, c, size, c);
        streak.addColorStop(0, 'rgba(56, 189, 248, 0)');
        streak.addColorStop(0.5, 'rgba(186, 230, 253, 0.65)');
        streak.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = streak; ctx.fillRect(0, c - 4, size, 8);
    } else {
        ctx.translate(c, c);
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
            const a = (i / 6) * Math.PI * 2;
            const x = Math.cos(a) * (c * 0.72), y = Math.sin(a) * (c * 0.72);
            if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fillStyle = 'rgba(147, 197, 253, 0.16)';
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.3)';
        ctx.lineWidth = 3; ctx.fill(); ctx.stroke();
    }
    return new THREE.CanvasTexture(canvas);
}

// ============================================================================
// 3. CUSTOM GLSL SHADERS
// ============================================================================
const CinematicPostShader = {
    uniforms: {
        tDiffuse: { value: null },
        uTime: { value: 0 },
        uAberration: { value: 0.0018 },
    },
    vertexShader: `
        varying vec2 vUv;
        void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,
    fragmentShader: `
        uniform sampler2D tDiffuse; uniform float uTime; uniform float uAberration;
        varying vec2 vUv;
        float rand(vec2 co) { return fract(sin(dot(co.xy, vec2(12.9898, 78.233))) * 43758.5453); }
        void main() {
            vec2 offset = (vUv - 0.5) * uAberration;
            vec3 col = vec3(
                texture2D(tDiffuse, vUv + offset).r,
                texture2D(tDiffuse, vUv).g,
                texture2D(tDiffuse, vUv - offset).b
            );
            float dist = distance(vUv, vec2(0.5));
            col *= smoothstep(0.95, 0.32, dist * 0.92);
            col += (rand(vUv + fract(uTime)) - 0.5) * 0.018;
            gl_FragColor = vec4(col, 1.0);
        }
    `,
};

// ============================================================================
// 4. SHIP, MOTHERSHIP & MISSILE BUILDERS
// ============================================================================
function buildFallbackShip() {
    const group = new THREE.Group();
    const { map: hullMap, bumpMap: hullBump } = createHullTextures();
    const hullMat = new THREE.MeshStandardMaterial({ map: hullMap, bumpMap: hullBump, bumpScale: 0.06, metalness: 0.82, roughness: 0.3 });
    const darkMat = new THREE.MeshStandardMaterial({ color: 0x1e2530, bumpMap: hullBump, bumpScale: 0.04, metalness: 0.88, roughness: 0.36 });
    const accentMat = new THREE.MeshStandardMaterial({ color: 0xb91c1c, metalness: 0.45, roughness: 0.35 });
    const canopyMat = new THREE.MeshPhysicalMaterial({ color: 0x050b14, metalness: 0.15, roughness: 0.04, clearcoat: 1.0, reflectivity: 1.0 });
    const coreMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 3.0, 4.8) });

    const noseGeo = new THREE.ConeGeometry(0.95, 5.4, 8);
    noseGeo.rotateX(-Math.PI / 2); noseGeo.scale(1.2, 0.56, 1);
    const nose = new THREE.Mesh(noseGeo, hullMat); nose.position.z = -1.9; group.add(nose);

    const body = new THREE.Mesh(new THREE.BoxGeometry(1.95, 0.82, 3.4), darkMat); body.position.z = 1.2; group.add(body);

    const canopyGeo = new THREE.SphereGeometry(0.62, 24, 18); canopyGeo.scale(0.95, 0.62, 2.3);
    const canopy = new THREE.Mesh(canopyGeo, canopyMat); canopy.position.set(0, 0.42, -0.55); group.add(canopy);

    const wingShape = new THREE.Shape();
    wingShape.moveTo(0, 0); wingShape.lineTo(4.8, -2.1); wingShape.lineTo(4.8, -2.85); wingShape.lineTo(0.4, -1.75); wingShape.closePath();
    const wingGeo = new THREE.ExtrudeGeometry(wingShape, { depth: 0.14, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04 });
    wingGeo.rotateX(Math.PI / 2);
    const rightWing = new THREE.Mesh(wingGeo, hullMat); rightWing.position.set(0.7, 0.05, 0.25); group.add(rightWing);
    const leftWing = rightWing.clone(); leftWing.scale.x = -1; leftWing.position.x = -0.7; group.add(leftWing);

    const finGeo = new THREE.BoxGeometry(0.1, 1.2, 1.6);
    [-1.15, 1.15].forEach((xPos) => {
        const fin = new THREE.Mesh(finGeo, accentMat);
        fin.position.set(xPos, 0.65, 2.15); fin.rotation.z = xPos > 0 ? -0.28 : 0.28; group.add(fin);
    });

    const plumes = [];
    const plumeGeo = new THREE.ConeGeometry(0.32, 2.4, 16, 1, true);
    plumeGeo.rotateX(Math.PI / 2); plumeGeo.translate(0, 0, 1.2);

    [-0.72, 0.72].forEach((xPos) => {
        const nacelle = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.45, 2.3, 20).rotateX(Math.PI / 2), darkMat);
        nacelle.position.set(xPos, -0.05, 2.1); group.add(nacelle);
        const core = new THREE.Mesh(new THREE.CircleGeometry(0.32, 20), coreMat);
        core.position.set(xPos, -0.05, 3.26); group.add(core);
        const plume = new THREE.Mesh(
            plumeGeo,
            new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 1.8, 3.6), transparent: true, opacity: 0.65, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })
        );
        plume.position.set(xPos, -0.05, 3.25); group.add(plume); plumes.push(plume);
    });

    return { group, plumes };
}

function buildMuzzleFlashMesh() {
    const group = new THREE.Group();
    const coreMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(2.2, 4.8, 6.0),
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
    });
    const flareMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(0.6, 2.8, 5.2),
        transparent: true,
        opacity: 0.85,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
    });

    const core = new THREE.Mesh(new THREE.SphereGeometry(0.45, 8, 8), coreMat);
    group.add(core);

    const coneGeo = new THREE.ConeGeometry(0.55, 2.8, 8, 1, true);
    coneGeo.rotateX(-Math.PI / 2);
    coneGeo.translate(0, 0, -1.3);
    const cone = new THREE.Mesh(coneGeo, flareMat);
    group.add(cone);

    const cross1 = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 0.42), flareMat);
    const cross2 = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 2.3), flareMat);
    group.add(cross1, cross2);

    group.visible = false;
    return group;
}

function buildEnemyInterceptor(id) {
    const group = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.82, roughness: 0.28 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, metalness: 0.55, roughness: 0.3 });
    const glowMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(4.5, 0.55, 0.3) });

    const core = new THREE.Mesh(new THREE.ConeGeometry(1.4, 7.2, 6).rotateX(-Math.PI / 2), bodyMat);
    group.add(core);

    const cockpit = new THREE.Mesh(new THREE.SphereGeometry(0.85, 14, 12), glowMat);
    cockpit.scale.set(0.85, 0.45, 1.7);
    cockpit.position.set(0, 0.55, -0.5);
    group.add(cockpit);

    const wingGeo = new THREE.BoxGeometry(0.24, 3.4, 7.2);
    [-3.2, 3.2].forEach((xPos) => {
        const strut = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.32, 1.6), trimMat);
        strut.position.set(xPos * 0.5, 0, 0.6);
        group.add(strut);

        const wing = new THREE.Mesh(wingGeo, bodyMat);
        wing.position.set(xPos, 0, -0.2);
        wing.rotation.z = xPos > 0 ? 0.24 : -0.24;
        group.add(wing);

        const tip = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 3.0), glowMat);
        tip.position.set(xPos, 0, -1.6);
        group.add(tip);
    });

    const plumeGeo = new THREE.ConeGeometry(0.75, 5.5, 12, 1, true);
    plumeGeo.rotateX(Math.PI / 2);
    plumeGeo.translate(0, 0, 2.75);
    const plume = new THREE.Mesh(
        plumeGeo,
        new THREE.MeshBasicMaterial({
            color: new THREE.Color(4.0, 0.7, 0.25),
            transparent: true,
            opacity: 0.75,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            side: THREE.DoubleSide,
        })
    );
    plume.position.set(0, 0, 3.5);
    group.add(plume);

    group.scale.setScalar(1.35);
    group.userData = {
        id,
        role: 'HOSTILE',
        hp: 3,
        maxHp: 3,
        hitRadius: 11.5,
        aiState: 'ATTACK_RUN',
        breakTimer: 0,
        fireCooldown: 1.0 + Math.random() * 1.4,
        strafeOffset: new THREE.Vector3((Math.random() - 0.5) * 45, (Math.random() - 0.5) * 28, (Math.random() - 0.5) * 35),
        baseSpeed: 115 + Math.random() * 25,
        plume,
    };
    return group;
}

function buildNeutralCruiser(id, hullTextures) {
    const group = new THREE.Group();
    const hullMat = new THREE.MeshStandardMaterial({
        map: hullTextures.map,
        bumpMap: hullTextures.bumpMap,
        bumpScale: 0.05,
        color: 0xdbeafe,
        metalness: 0.72,
        roughness: 0.35,
    });
    const accentMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, metalness: 0.5, roughness: 0.35 });
    const glowMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 2.8, 4.5) });
    const navMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(4.0, 2.8, 0.6) });

    const hull = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.8, 12.0), hullMat);
    group.add(hull);

    const bow = new THREE.Mesh(new THREE.ConeGeometry(2.1, 4.5, 4).rotateX(-Math.PI / 2).rotateZ(Math.PI / 4), accentMat);
    bow.position.z = -8.2;
    group.add(bow);

    const bridge = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.2, 3.2), hullMat);
    bridge.position.set(0, 1.4, 1.2);
    group.add(bridge);

    const bridgeWindow = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.35, 0.2), navMat);
    bridgeWindow.position.set(0, 1.55, -0.42);
    group.add(bridgeWindow);

    const plumes = [];
    const plumeGeo = new THREE.ConeGeometry(0.65, 5.2, 12, 1, true);
    plumeGeo.rotateX(Math.PI / 2);
    plumeGeo.translate(0, 0, 2.6);

    [-3.1, 3.1].forEach((xPos) => {
        const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.95, 7.5, 12).rotateX(Math.PI / 2), hullMat);
        pod.position.set(xPos, -0.1, 1.4);
        group.add(pod);

        const pylon = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.35, 2.8), accentMat);
        pylon.position.set(xPos * 0.55, -0.1, 1.2);
        group.add(pylon);

        const nozzle = new THREE.Mesh(new THREE.CircleGeometry(0.7, 14), glowMat);
        nozzle.position.set(xPos, -0.1, 5.2);
        group.add(nozzle);

        const plume = new THREE.Mesh(
            plumeGeo,
            new THREE.MeshBasicMaterial({
                color: new THREE.Color(0.4, 2.2, 4.2),
                transparent: true,
                opacity: 0.7,
                blending: THREE.AdditiveBlending,
                depthWrite: false,
                side: THREE.DoubleSide,
            })
        );
        plume.position.set(xPos, -0.1, 5.25);
        group.add(plume);
        plumes.push(plume);
    });

    group.scale.setScalar(1.25);
    group.userData = {
        id,
        role: 'PATROL',
        hp: 5,
        maxHp: 5,
        hitRadius: 13.5,
        aiState: 'CRUISE',
        breakTimer: 0,
        fireCooldown: 1.5,
        cruiseDir: new THREE.Vector3(0, 0, -1),
        strafeOffset: new THREE.Vector3((Math.random() - 0.5) * 60, (Math.random() - 0.5) * 35, 0),
        baseSpeed: 55 + Math.random() * 35,
        plumes,
    };
    return group;
}

function buildMothership(id, capitalHullTextures, variant = 0) {
    const group = new THREE.Group();
    const isDreadnought = variant % 2 === 0;

    const armorMat = new THREE.MeshStandardMaterial({
        map: capitalHullTextures.map,
        bumpMap: capitalHullTextures.bumpMap,
        bumpScale: 0.25,
        color: isDreadnought ? 0x2a3342 : 0x3b4252,
        metalness: 0.82,
        roughness: 0.36,
    });
    const darkArmorMat = new THREE.MeshStandardMaterial({
        map: capitalHullTextures.map,
        bumpMap: capitalHullTextures.bumpMap,
        bumpScale: 0.18,
        color: 0x161b24,
        metalness: 0.88,
        roughness: 0.42,
    });
    const trimMat = new THREE.MeshStandardMaterial({
        color: isDreadnought ? 0x991b1b : 0xb45309,
        metalness: 0.58,
        roughness: 0.34,
    });
    const coreGlowColor = isDreadnought ? new THREE.Color(4.8, 0.75, 0.35) : new THREE.Color(4.5, 2.2, 0.35);
    const coreGlowMat = new THREE.MeshBasicMaterial({ color: coreGlowColor });
    const windowGlowMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(3.6, 2.6, 1.1) });
    const hangarGlowMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(0.5, 2.6, 4.4),
        transparent: true,
        opacity: 0.85,
    });

    const mainHull = new THREE.Mesh(new THREE.BoxGeometry(34, 18, 128), armorMat);
    group.add(mainHull);

    const prowCenter = new THREE.Mesh(
        new THREE.ConeGeometry(22, 56, 4).rotateX(-Math.PI / 2).rotateZ(Math.PI / 4),
        armorMat
    );
    prowCenter.scale.set(1.05, 0.56, 1.0);
    prowCenter.position.set(0, 0, -90);
    group.add(prowCenter);

    [-26, 26].forEach((xPos) => {
        const sponson = new THREE.Mesh(new THREE.BoxGeometry(20, 13, 102), darkArmorMat);
        sponson.position.set(xPos, -1, 4);
        group.add(sponson);

        const sponsonCap = new THREE.Mesh(new THREE.BoxGeometry(22, 4, 92), armorMat);
        sponsonCap.position.set(xPos, 6.5, 4);
        group.add(sponsonCap);

        const trimStripe = new THREE.Mesh(new THREE.BoxGeometry(22.6, 1.6, 86), trimMat);
        trimStripe.position.set(xPos, 3.2, 2);
        group.add(trimStripe);

        const prong = new THREE.Mesh(new THREE.BoxGeometry(10, 8, 44), armorMat);
        prong.position.set(xPos * 0.92, -1, -66);
        group.add(prong);

        for (let z = -34; z <= 36; z += 14) {
            const winStrip = new THREE.Mesh(new THREE.BoxGeometry(0.6, 1.2, 6.5), windowGlowMat);
            winStrip.position.set(xPos + (xPos > 0 ? 10.2 : -10.2), 1.5, z);
            group.add(winStrip);
        }

        [-32, 0, 32].forEach((zPos) => {
            const turretBase = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 4.0, 2.8, 10), darkArmorMat);
            turretBase.position.set(xPos, 9.5, zPos);
            group.add(turretBase);

            const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.85, 9.5, 8).rotateX(Math.PI / 2), trimMat);
            barrel.position.set(xPos, 10.2, zPos - 4.2);
            group.add(barrel);
        });
    });

    const citadelBase = new THREE.Mesh(new THREE.BoxGeometry(26, 14, 46), darkArmorMat);
    citadelBase.position.set(0, 15, 22);
    group.add(citadelBase);

    const citadelUpper = new THREE.Mesh(new THREE.BoxGeometry(18, 11, 28), armorMat);
    citadelUpper.position.set(0, 26, 28);
    group.add(citadelUpper);

    const bridgeHammerhead = new THREE.Mesh(new THREE.BoxGeometry(34, 6.5, 11), armorMat);
    bridgeHammerhead.position.set(0, 34, 32);
    group.add(bridgeHammerhead);

    const bridgeViewport = new THREE.Mesh(new THREE.BoxGeometry(28, 2.2, 0.8), windowGlowMat);
    bridgeViewport.position.set(0, 34.2, 26.2);
    group.add(bridgeViewport);

    [-11, 11].forEach((xPos) => {
        const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 1.3, 14, 8), darkArmorMat);
        spire.position.set(xPos, 43, 32);
        group.add(spire);
        const beacon = new THREE.Mesh(new THREE.SphereGeometry(1.1, 10, 10), coreGlowMat);
        beacon.position.set(xPos, 50.5, 32);
        group.add(beacon);
    });

    const rotatingArray = new THREE.Group();
    rotatingArray.position.set(0, 2, -16);
    const torusRing = new THREE.Mesh(new THREE.TorusGeometry(28, 2.2, 10, 36), darkArmorMat);
    rotatingArray.add(torusRing);
    for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const fin = new THREE.Mesh(new THREE.BoxGeometry(3.5, 7.5, 5.0), trimMat);
        fin.position.set(Math.cos(a) * 28, Math.sin(a) * 28, 0);
        fin.rotation.z = a;
        rotatingArray.add(fin);
    }
    const coreRingGlow = new THREE.Mesh(new THREE.TorusGeometry(25.2, 0.7, 8, 36), coreGlowMat);
    rotatingArray.add(coreRingGlow);
    group.add(rotatingArray);

    const hangarFrame = new THREE.Mesh(new THREE.BoxGeometry(22, 6, 48), darkArmorMat);
    hangarFrame.position.set(0, -11, -6);
    group.add(hangarFrame);

    const hangarField = new THREE.Mesh(new THREE.BoxGeometry(16, 1.2, 38), hangarGlowMat);
    hangarField.position.set(0, -14.1, -6);
    group.add(hangarField);

    const plumes = [];
    const plumeGeo = new THREE.ConeGeometry(4.4, 34, 16, 1, true);
    plumeGeo.rotateX(Math.PI / 2);
    plumeGeo.translate(0, 0, 17);

    const enginePositions = [
        [-26, 2, 58], [-26, -6, 58],
        [-10, 0, 66], [10, 0, 66],
        [26, 2, 58], [26, -6, 58],
    ];
    enginePositions.forEach(([ex, ey, ez]) => {
        const housing = new THREE.Mesh(
            new THREE.CylinderGeometry(4.6, 5.6, 14, 16).rotateX(Math.PI / 2),
            darkArmorMat
        );
        housing.position.set(ex, ey, ez);
        group.add(housing);

        const nozzle = new THREE.Mesh(new THREE.CircleGeometry(4.2, 16), coreGlowMat);
        nozzle.position.set(ex, ey, ez + 7.1);
        group.add(nozzle);

        const plume = new THREE.Mesh(
            plumeGeo,
            new THREE.MeshBasicMaterial({
                color: isDreadnought ? new THREE.Color(4.2, 0.85, 0.3) : new THREE.Color(4.2, 2.0, 0.35),
                transparent: true,
                opacity: 0.72,
                blending: THREE.AdditiveBlending,
                depthWrite: false,
                side: THREE.DoubleSide,
            })
        );
        plume.position.set(ex, ey, ez + 7.2);
        group.add(plume);
        plumes.push(plume);
    });

    const coreLight = new THREE.PointLight(isDreadnought ? 0xff4522 : 0xf59e0b, 30, 160);
    coreLight.position.set(0, 0, 72);
    group.add(coreLight);

    const turretHardpoints = [
        new THREE.Vector3(-26, 11, -32),
        new THREE.Vector3(26, 11, -32),
        new THREE.Vector3(-26, 11, 0),
        new THREE.Vector3(26, 11, 0),
        new THREE.Vector3(-26, 11, 32),
        new THREE.Vector3(26, 11, 32),
    ];

    group.userData = {
        id,
        name: isDreadnought ? 'DREADNOUGHT MOTHERSHIP' : 'CARRIER MOTHERSHIP',
        role: 'MOTHERSHIP',
        hp: 40,
        maxHp: 40,
        hitRadius: 58,
        aiState: 'CRUISE',
        fireCooldown: 1.4 + Math.random() * 1.2,
        turretIndex: 0,
        turretHardpoints,
        baseSpeed: 20 + Math.random() * 7,
        plumes,
        rotatingArray,
    };
    return group;
}

function buildMissileMesh() {
    const group = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.65, roughness: 0.3 });
    const tipMat = new THREE.MeshStandardMaterial({ color: 0xef4444, metalness: 0.4, roughness: 0.35 });
    const flameMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(4.5, 1.9, 0.35),
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
    });

    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 3.6, 8).rotateX(Math.PI / 2), bodyMat);
    group.add(body);

    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.1, 8).rotateX(-Math.PI / 2), tipMat);
    nose.position.z = -2.35;
    group.add(nose);

    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.32, 3.4, 8).rotateX(Math.PI / 2), flameMat);
    flame.position.z = 3.4;
    group.add(flame);

    const glow = new THREE.PointLight(0xff8c24, 10, 45);
    glow.position.z = 2.2;
    group.add(glow);

    return group;
}

function disposeGroup(group) {
    group.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
            const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
            mats.forEach((mat) => {
                if (mat.map) mat.map.dispose();
                if (mat.bumpMap) mat.bumpMap.dispose();
                if (mat.roughnessMap) mat.roughnessMap.dispose();
                if (mat.emissiveMap) mat.emissiveMap.dispose();
                if (mat.uniforms && mat.uniforms.uNightMap && mat.uniforms.uNightMap.value) {
                    mat.uniforms.uNightMap.value.dispose();
                }
                mat.dispose();
            });
        }
    });
    while (group.children.length > 0) {
        group.remove(group.children[0]);
    }
}

// ============================================================================
// 5. MAIN COMPONENT
// ============================================================================
export default function SpaceFlight() {
    const mountRef = useRef(null);
    const jumpToUniverseRef = useRef(null);
    const showUniverseMenuRef = useRef(false);

    const [currentUniverse, setCurrentUniverse] = useState(UNIVERSES[0]);
    const [showUniverseMenu, setShowUniverseMenu] = useState(false);
    const [warpOverlay, setWarpOverlay] = useState({ active: false, targetName: '', accent: '#38bdf8' });

    const [hud, setHud] = useState({
        speed: 0,
        boost: 100,
        shield: 100,
        missiles: 4,
        maxMissiles: 4,
        lockStatus: 'NO LOCK',
        lockProgress: 0,
        score: 0,
        kills: 0,
        buildingsDestroyed: 0,
        hostilesActive: 4,
        patrolsActive: 5,
        mothershipsActive: 1,
        camMode: 'DYNAMIC CHASE',
        mouseSteer: true,
        shipType: 'PROCEDURAL PBR',
        muted: false,
        damageFlash: false,
        altitude: 140,
        earthNight: false,
        coords: { x: 0, y: 140, z: 320 },
    });
    const [shipMarkers, setShipMarkers] = useState([]);
    const [countryMarkers, setCountryMarkers] = useState([]);
    const [mouseCursor, setMouseCursor] = useState({ x: 0, y: 0 });
    const [showHelp, setShowHelp] = useState(true);

    useEffect(() => {
        showUniverseMenuRef.current = showUniverseMenu;
    }, [showUniverseMenu]);

    const handleSelectUniverse = (universe) => {
        if (jumpToUniverseRef.current) {
            jumpToUniverseRef.current(universe);
        }
        setShowUniverseMenu(false);
    };

    useEffect(() => {
        const container = mountRef.current;
        if (!container) return;

        const audio = new SpaceAudioEngine();
        const scene = new THREE.Scene();
        const initW = Math.max(1, container.clientWidth);
        const initH = Math.max(1, container.clientHeight);
        const camera = new THREE.PerspectiveCamera(60, initW / initH, 0.1, 9000);

        const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
        renderer.setSize(initW, initH);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.08;
        container.appendChild(renderer.domElement);

        // --- POST-PROCESSING ---
        const composer = new EffectComposer(renderer);
        composer.addPass(new RenderPass(scene, camera));
        const bloomPass = new UnrealBloomPass(new THREE.Vector2(initW, initH), 0.35, 0.45, 0.88);
        composer.addPass(bloomPass);
        composer.addPass(new OutputPass());
        const cinemaPass = new ShaderPass(CinematicPostShader);
        composer.addPass(cinemaPass);

        // --- PBR ENVIRONMENT MAP ---
        const pmrem = new THREE.PMREMGenerator(renderer);
        const envScene = new THREE.Scene();
        envScene.add(new THREE.Mesh(new THREE.SphereGeometry(50, 24, 16), new THREE.MeshBasicMaterial({ map: createDaySkyTexture(), side: THREE.BackSide })));
        const eL1 = new THREE.DirectionalLight(0xfff4e0, 5); eL1.position.set(10, 8, -12); envScene.add(eL1);
        const eL2 = new THREE.DirectionalLight(0x93c5fd, 2.5); eL2.position.set(-10, 4, 10); envScene.add(eL2);
        const envRT = pmrem.fromScene(envScene, 0.04);
        scene.environment = envRT.texture;
        pmrem.dispose();

        // --- SPACE SKYBOX & STARS ---
        const skyboxMat = new THREE.MeshBasicMaterial({
            map: createNebulaSkyboxTexture(),
            side: THREE.BackSide,
            depthWrite: false,
        });
        const skybox = new THREE.Mesh(new THREE.SphereGeometry(6200, 32, 24), skyboxMat);
        scene.add(skybox);

        const starCount = 6000;
        const starPos = new Float32Array(starCount * 3);
        const starCol = new Float32Array(starCount * 3);
        for (let i = 0; i < starCount; i++) {
            const r = 1400 + Math.random() * 3800;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
            starPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
            starPos[i * 3 + 2] = r * Math.cos(phi);
        }
        const starGeo = new THREE.BufferGeometry();
        starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
        starGeo.setAttribute('color', new THREE.BufferAttribute(starCol, 3));
        const starField = new THREE.Points(starGeo, new THREE.PointsMaterial({ size: 2.8, vertexColors: true, transparent: true, opacity: 0.95 }));
        scene.add(starField);

        const applyStarColors = (hexPalette) => {
            const cols = hexPalette.map((h) => new THREE.Color(h));
            const attr = starGeo.attributes.color;
            for (let i = 0; i < starCount; i++) {
                const c = cols[i % cols.length];
                const b = 0.55 + Math.random() * 0.75;
                attr.setXYZ(i, c.r * b, c.g * b, c.b * b);
            }
            attr.needsUpdate = true;
        };

        // --- SUN & OPTICAL LENS FLARE ---
        const sunDir = new THREE.Vector3(0.48, 0.56, -0.68).normalize();
        const sunLight = new THREE.DirectionalLight(0xfff5e0, 3.4);
        sunLight.position.copy(sunDir).multiplyScalar(3600);
        scene.add(sunLight);

        const hemiLight = new THREE.HemisphereLight(0xbfe3ff, 0x4a6644, 1.15);
        scene.add(hemiLight);

        const mainFlareTex = createFlareTexture('main');
        const hexTex = createFlareTexture('hex');
        const lensflare = new Lensflare();
        const mainFlareEl = new LensflareElement(mainFlareTex, 480, 0, new THREE.Color(0xfff5e0));
        lensflare.addElement(mainFlareEl);
        lensflare.addElement(new LensflareElement(hexTex, 80, 0.35, new THREE.Color(0x38bdf8)));
        lensflare.addElement(new LensflareElement(hexTex, 120, 0.62, new THREE.Color(0x93c5fd)));
        lensflare.addElement(new LensflareElement(hexTex, 60, 0.88, new THREE.Color(0xfde68a)));
        sunLight.add(lensflare);

        // --- WORLD GROUPS (SOLAR SYSTEM GLB vs EARTH SURFACE) ---
        const universePlanetsGroup = new THREE.Group();
        scene.add(universePlanetsGroup);

        const earthSurfaceGroup = new THREE.Group();
        scene.add(earthSurfaceGroup);

        let earthWorldRefs = null;
        let solarSystemMixer = null;
        let spaceLoadId = 0;
        const solarGltfLoader = new GLTFLoader();
        const rubbleDummy = new THREE.Object3D();

        // --- ASTEROIDS & DUST ---
        const asteroidMat = new THREE.MeshStandardMaterial({ color: 0x6b6762, roughness: 0.95, metalness: 0.08, flatShading: true });
        const createAsteroidMesh = () => {
            const radius = 6 + Math.random() * 14;
            const geo = new THREE.IcosahedronGeometry(radius, 2);
            const pos = geo.attributes.position;
            const v = new THREE.Vector3();
            for (let i = 0; i < pos.count; i++) {
                v.fromBufferAttribute(pos, i);
                v.multiplyScalar(0.75 + fbm(v.x * 0.12 + 3.1, v.y * 0.12 + v.z * 0.12, 3) * 0.45);
                pos.setXYZ(i, v.x, v.y, v.z);
            }
            geo.computeVertexNormals();
            const mesh = new THREE.Mesh(geo, asteroidMat);
            mesh.userData = { radius, rotSpeed: new THREE.Vector3((Math.random() - 0.5) * 0.6, (Math.random() - 0.5) * 0.6, (Math.random() - 0.5) * 0.6) };
            return mesh;
        };
        const asteroidsGroup = new THREE.Group();
        scene.add(asteroidsGroup);
        const asteroids = [];
        const spawnAsteroidNear = (mesh, center) => {
            const dist = 180 + Math.random() * 680;
            const dir = new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize();
            mesh.position.copy(center).addScaledVector(dir, dist);
        };
        for (let i = 0; i < 60; i++) {
            const ast = createAsteroidMesh();
            spawnAsteroidNear(ast, new THREE.Vector3(0, 0, -240));
            asteroidsGroup.add(ast);
            asteroids.push(ast);
        }

        const dustCount = 450;
        const dustPositions = new Float32Array(dustCount * 3);
        for (let i = 0; i < dustCount * 3; i++) dustPositions[i] = (Math.random() - 0.5) * 260;
        const dustGeo = new THREE.BufferGeometry();
        dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
        const dustPoints = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: 0x94a3b8, size: 0.55, transparent: true, opacity: 0.45 }));
        scene.add(dustPoints);

        // --- PLAYER SHIP ROOT + VISUAL BANKING GROUP + MUZZLE FLASHES ---
        const shipRoot = new THREE.Group();
        scene.add(shipRoot);

        const shipVisual = new THREE.Group();
        shipRoot.add(shipVisual);

        const engineLight = new THREE.PointLight(0x38bdf8, 5, 22);
        engineLight.position.set(0, 0, 4.2);
        shipVisual.add(engineLight);

        const leftMuzzleFlash = buildMuzzleFlashMesh();
        leftMuzzleFlash.position.set(-3.5, -0.05, -0.9);
        shipVisual.add(leftMuzzleFlash);

        const rightMuzzleFlash = buildMuzzleFlashMesh();
        rightMuzzleFlash.position.set(3.5, -0.05, -0.9);
        shipVisual.add(rightMuzzleFlash);

        const muzzleLight = new THREE.PointLight(0x38bdf8, 0, 30);
        muzzleLight.position.set(0, 0.2, -1.2);
        shipVisual.add(muzzleLight);

        const { group: fallbackShip, plumes } = buildFallbackShip();
        shipVisual.add(fallbackShip);

        let shipLabel = 'PROCEDURAL PBR';
        new GLTFLoader().load(
            '/pelican.glb',
            (gltf) => {
                const model = gltf.scene;
                const box = new THREE.Box3().setFromObject(model);
                const size = box.getSize(new THREE.Vector3());
                const center = box.getCenter(new THREE.Vector3());
                const scale = 9.0 / (Math.max(size.x, size.y, size.z) || 1);
                model.scale.setScalar(scale);
                model.position.sub(center.multiplyScalar(scale));
                model.traverse((child) => {
                    if (child.isMesh && child.material) {
                        const mats = Array.isArray(child.material) ? child.material : [child.material];
                        mats.forEach((m) => {
                            m.envMapIntensity = 1.4;
                        });
                    }
                });

                const shipWrapper = new THREE.Group();
                shipWrapper.rotation.y = CUSTOM_SHIP_ROTATION_Y;
                shipWrapper.add(model);

                shipVisual.remove(fallbackShip);
                shipVisual.add(shipWrapper);
                shipLabel = 'PELICAN DROPSHIP';
            },
            undefined,
            (err) => {
                console.warn('Could not load /pelican.glb:', err);
            }
        );

        // --- AI FLEET ---
        const sharedHullTex = createHullTextures(1);
        const capitalHullTex = createHullTextures(4);
        const aiShips = [];
        const spawnFwd = new THREE.Vector3();
        const spawnRight = new THREE.Vector3();
        const spawnUp = new THREE.Vector3();
        const spawnMat = new THREE.Matrix4();

        const state = {
            speed: 80, targetSpeed: 80, boost: 100, shield: 100, shieldDelay: 0,
            score: 0, kills: 0, buildingsDestroyed: 0, pitchVel: 0, yawVel: 0, rollVel: 0,
            fireCooldown: 0, gunSide: 1, cockpitView: false, mouseSteer: true, damageFlashTimer: 0,
            leftFlashTimer: 0, rightFlashTimer: 0, recoilKick: 0, recoilRoll: 0,
            missiles: 4, maxMissiles: 4, missileRecharge: 0, missileCooldown: 0, missileSide: 1,
            lockTarget: null, lockProgress: 0, lockToneTimer: 0, lockConfirmed: false,
            warpTimer: 0,
            isSurfaceMode: true,
            earthNight: false,
        };

        const applyEarthTimeOfDay = (isNight) => {
            if (!state.isSurfaceMode || !earthWorldRefs) return;
            state.earthNight = isNight;
            earthWorldRefs.skyMat.map = isNight ? earthWorldRefs.nightSkyTex : earthWorldRefs.daySkyTex;
            earthWorldRefs.skyMat.needsUpdate = true;

            const u = earthWorldRefs.oceanMat.uniforms;
            if (isNight) {
                scene.fog = new THREE.FogExp2(0x060c1a, 0.00045);
                sunLight.color.setHex(0x8ab4f8);
                sunLight.intensity = 1.05;
                hemiLight.color.setHex(0x1e3a5f);
                hemiLight.groundColor.setHex(0x050814);
                hemiLight.intensity = 0.45;
                mainFlareEl.color.setHex(0x93c5fd);
                earthWorldRefs.glassMat.emissiveIntensity = 1.45;
                earthWorldRefs.stoneMat.emissiveIntensity = 1.35;
                earthWorldRefs.bridgeLightsMat.color.setRGB(4.5, 3.2, 1.1);
                earthWorldRefs.cloudSpriteMat.color.setHex(0x1e293b);
                earthWorldRefs.cloudSpriteMat.opacity = 0.45;
                bloomPass.strength = 0.65;

                u.uSunColor.value.setHex(0x8ab4f8);
                u.uSkyColor.value.setHex(0x0d1b36);
                u.uDeepColor.value.setHex(0x020814);
                u.uShallowColor.value.setHex(0x061b33);
                u.uFogColor.value.setHex(0x060c1a);
                u.uFogDensity.value = 0.00045;
            } else {
                scene.fog = new THREE.FogExp2(0x9fd4f2, 0.00036);
                sunLight.color.setHex(0xfff5e0);
                sunLight.intensity = 3.4;
                hemiLight.color.setHex(0xbfe3ff);
                hemiLight.groundColor.setHex(0x4a6644);
                hemiLight.intensity = 1.15;
                mainFlareEl.color.setHex(0xfff5e0);
                earthWorldRefs.glassMat.emissiveIntensity = 0.0;
                earthWorldRefs.stoneMat.emissiveIntensity = 0.0;
                earthWorldRefs.bridgeLightsMat.color.setRGB(1.4, 1.15, 0.75);
                earthWorldRefs.cloudSpriteMat.color.setHex(0xffffff);
                earthWorldRefs.cloudSpriteMat.opacity = 0.72;
                bloomPass.strength = 0.35;

                u.uSunColor.value.setHex(0xfff4d6);
                u.uSkyColor.value.setHex(0x8bcbf2);
                u.uDeepColor.value.setHex(0x062d52);
                u.uShallowColor.value.setHex(0x14749c);
                u.uFogColor.value.setHex(0x9fd4f2);
                u.uFogDensity.value = 0.00036;
            }
        };

        const spawnShipAhead = (ship, isInitial = false) => {
            spawnFwd.set(0, 0, -1).applyQuaternion(shipRoot.quaternion);
            spawnRight.set(1, 0, 0).applyQuaternion(shipRoot.quaternion);
            spawnUp.set(0, 1, 0).applyQuaternion(shipRoot.quaternion);

            const role = ship.userData.role;
            ship.userData.hp = ship.userData.maxHp;
            ship.userData.breakTimer = 0;

            if (role === 'MOTHERSHIP') {
                const aheadDist = isInitial ? 520 + Math.random() * 260 : 850 + Math.random() * 450;
                const sideSpread = (Math.random() > 0.5 ? 1 : -1) * (160 + Math.random() * 220);
                const vertSpread = state.isSurfaceMode ? 120 + Math.random() * 80 : (Math.random() - 0.5) * 140;

                ship.position
                    .copy(shipRoot.position)
                    .addScaledVector(spawnFwd, aheadDist)
                    .addScaledVector(spawnRight, sideSpread)
                    .addScaledVector(spawnUp, vertSpread);

                if (state.isSurfaceMode) {
                    const gY = Math.max(0, sampleEarthSurfaceHeight(ship.position.x, ship.position.z));
                    ship.position.y = Math.max(ship.position.y, gY + 190);
                }

                ship.userData.fireCooldown = 1.5 + Math.random() * 1.2;
                const crossSign = sideSpread >= 0 ? -1 : 1;
                const cruiseVec = new THREE.Vector3()
                    .copy(spawnRight).multiplyScalar(crossSign * 0.78)
                    .addScaledVector(spawnFwd, -0.35)
                    .normalize();
                const lookTarget = ship.position.clone().add(cruiseVec);
                spawnMat.lookAt(ship.position, lookTarget, spawnUp);
                ship.quaternion.setFromRotationMatrix(spawnMat);
                return;
            }

            const isHostile = role === 'HOSTILE';
            const aheadDist = isInitial
                ? (isHostile ? 180 + Math.random() * 200 : 140 + Math.random() * 240)
                : (isHostile ? 260 + Math.random() * 200 : 280 + Math.random() * 260);
            const sideSpread = (Math.random() - 0.5) * (isHostile ? 220 : 280);
            const vertSpread = state.isSurfaceMode ? 40 + Math.random() * 90 : (Math.random() - 0.5) * (isHostile ? 110 : 140);

            ship.position
                .copy(shipRoot.position)
                .addScaledVector(spawnFwd, aheadDist)
                .addScaledVector(spawnRight, sideSpread)
                .addScaledVector(spawnUp, vertSpread);

            if (state.isSurfaceMode) {
                const gY = Math.max(0, sampleEarthSurfaceHeight(ship.position.x, ship.position.z));
                ship.position.y = Math.max(ship.position.y, gY + 95);
            }

            ship.userData.fireCooldown = 1.0 + Math.random() * 1.4;

            if (isHostile) {
                ship.userData.aiState = 'ATTACK_RUN';
                spawnMat.lookAt(ship.position, shipRoot.position, spawnUp);
                ship.quaternion.setFromRotationMatrix(spawnMat);
            } else {
                ship.userData.aiState = 'CRUISE';
                const crossSign = sideSpread >= 0 ? -1 : 1;
                ship.userData.cruiseDir
                    .copy(spawnRight).multiplyScalar(crossSign * (0.65 + Math.random() * 0.45))
                    .addScaledVector(spawnFwd, (Math.random() - 0.35) * 0.8)
                    .addScaledVector(spawnUp, state.isSurfaceMode ? 0 : (Math.random() - 0.5) * 0.25)
                    .normalize();
                const lookTarget = ship.position.clone().add(ship.userData.cruiseDir);
                spawnMat.lookAt(ship.position, lookTarget, spawnUp);
                ship.quaternion.setFromRotationMatrix(spawnMat);
            }
        };

        // --- PLASMA BOLTS, MISSILES & EXPLOSIONS ---
        const playerLasers = [];
        const enemyLasers = [];
        const playerMissiles = [];
        const missileTrails = [];
        const laserGeo = new THREE.CylinderGeometry(0.14, 0.14, 11.5, 6).rotateX(Math.PI / 2);
        const capitalLaserGeo = new THREE.CylinderGeometry(0.45, 0.45, 18.0, 8).rotateX(Math.PI / 2);
        const playerLaserMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 3.2, 5.2) });
        const enemyLaserMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(4.5, 0.45, 0.3) });
        const capitalLaserMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(5.0, 1.35, 0.2) });
        const trailGeo = new THREE.SphereGeometry(0.42, 6, 6);

        const explosions = [];
        const debrisGeo = new THREE.DodecahedronGeometry(0.85, 0);
        const shockwaveGeo = new THREE.RingGeometry(4, 9, 40);

        const spawnExplosion = (position, big = false) => {
            audio.playExplosion(big);
            const group = new THREE.Group();
            group.position.copy(position);
            const parts = [];
            const count = big ? 36 : 22;
            for (let i = 0; i < count; i++) {
                const mat = new THREE.MeshBasicMaterial({
                    color: i % 2 === 0 ? new THREE.Color(3.8, 1.3, 0.25) : new THREE.Color(4.2, 3.3, 1.2),
                    transparent: true,
                    opacity: 1,
                });
                const m = new THREE.Mesh(debrisGeo, mat);
                const spread = big ? 150 : 105;
                m.userData.vel = new THREE.Vector3((Math.random() - 0.5) * spread, (Math.random() - 0.5) * spread, (Math.random() - 0.5) * spread);
                group.add(m);
                parts.push(m);
            }
            const flash = new THREE.PointLight(0xff8833, big ? 40 : 24, 220);
            group.add(flash);
            scene.add(group);
            explosions.push({ group, parts, flash, ring: null, life: 1.0, decay: 1.25 });
        };

        const spawnCapitalExplosion = (position) => {
            audio.playCapitalExplosion();
            const group = new THREE.Group();
            group.position.copy(position);
            const parts = [];
            for (let i = 0; i < 85; i++) {
                const mat = new THREE.MeshBasicMaterial({
                    color: i % 3 === 0
                        ? new THREE.Color(4.8, 1.0, 0.2)
                        : i % 3 === 1
                            ? new THREE.Color(4.5, 3.4, 1.1)
                            : new THREE.Color(1.4, 2.8, 4.5),
                    transparent: true,
                    opacity: 1,
                });
                const m = new THREE.Mesh(debrisGeo, mat);
                m.scale.setScalar(1.8 + Math.random() * 3.8);
                const spread = 290;
                m.userData.vel = new THREE.Vector3(
                    (Math.random() - 0.5) * spread,
                    (Math.random() - 0.5) * spread,
                    (Math.random() - 0.5) * spread
                );
                group.add(m);
                parts.push(m);
            }
            const ringMat = new THREE.MeshBasicMaterial({
                color: new THREE.Color(4.5, 2.2, 0.6),
                side: THREE.DoubleSide,
                transparent: true,
                opacity: 0.95,
                blending: THREE.AdditiveBlending,
                depthWrite: false,
            });
            const ring = new THREE.Mesh(shockwaveGeo, ringMat);
            ring.lookAt(camera.position);
            group.add(ring);

            const flash = new THREE.PointLight(0xffaa44, 110, 650);
            group.add(flash);
            scene.add(group);
            explosions.push({ group, parts, flash, ring, life: 1.0, decay: 0.55 });
        };

        const checkBuildingHit = (pos, damage, isBig = false) => {
            if (!state.isSurfaceMode || !earthWorldRefs) return false;
            const list = earthWorldRefs.buildingsData;
            for (let i = 0; i < list.length; i++) {
                const b = list[i];
                if (!b.alive) continue;
                const halfW = b.width * 0.65 + (isBig ? 4 : 1.5);
                const halfD = b.depth * 0.65 + (isBig ? 4 : 1.5);
                if (
                    Math.abs(pos.x - b.x) <= halfW &&
                    Math.abs(pos.z - b.z) <= halfD &&
                    pos.y >= b.y &&
                    pos.y <= b.y + b.height * 1.18 + 4
                ) {
                    b.hp -= damage;
                    if (b.hp <= 0) {
                        b.alive = false;
                        rubbleDummy.position.set(b.x, b.y, b.z);
                        rubbleDummy.rotation.set(0, b.rotY, 0);
                        rubbleDummy.scale.set(b.width * 1.18, 2.4, b.depth * 1.18);
                        rubbleDummy.updateMatrix();

                        const targetInst = b.style === 'glass'
                            ? earthWorldRefs.glassInst
                            : b.style === 'stone'
                                ? earthWorldRefs.stoneInst
                                : earthWorldRefs.cylInst;
                        targetInst.setMatrixAt(b.poolIdx, rubbleDummy.matrix);
                        targetInst.instanceMatrix.needsUpdate = true;

                        rubbleDummy.position.set(0, -500, 0);
                        rubbleDummy.scale.set(0.001, 0.001, 0.001);
                        rubbleDummy.updateMatrix();
                        earthWorldRefs.tiersInst.setMatrixAt(b.idx, rubbleDummy.matrix);
                        earthWorldRefs.spiresInst.setMatrixAt(b.idx, rubbleDummy.matrix);
                        earthWorldRefs.beaconsInst.setMatrixAt(b.idx, rubbleDummy.matrix);
                        earthWorldRefs.tiersInst.instanceMatrix.needsUpdate = true;
                        earthWorldRefs.spiresInst.instanceMatrix.needsUpdate = true;
                        earthWorldRefs.beaconsInst.instanceMatrix.needsUpdate = true;

                        spawnExplosion(new THREE.Vector3(b.x, b.y + b.height * 0.5, b.z), true);
                        state.score += 150;
                        state.buildingsDestroyed += 1;
                    } else {
                        spawnExplosion(pos, false);
                    }
                    return true;
                }
            }
            return false;
        };

        // --- INPUT ---
        const keys = {};
        const mouse = { x: 0, y: 0, down: false, rightQueued: false };

        // --- UNIVERSE LOADER ---
        const loadUniverse = (u, resetShip = false) => {
            spaceLoadId += 1;
            const currentLoadId = spaceLoadId;

            state.isSurfaceMode = Boolean(u.isSurfaceWorld);

            sunDir.set(u.sunDir[0], u.sunDir[1], u.sunDir[2]).normalize();
            sunLight.position.copy(sunDir).multiplyScalar(3600);
            sunLight.color.setHex(u.sunColor);
            sunLight.intensity = u.sunIntensity;
            hemiLight.color.setHex(u.hemiSky);
            hemiLight.groundColor.setHex(u.hemiGround);
            hemiLight.intensity = 1.15;
            mainFlareEl.color.setHex(u.flareTint);

            if (solarSystemMixer) {
                solarSystemMixer.stopAllAction();
                solarSystemMixer = null;
            }
            disposeGroup(universePlanetsGroup);
            if (earthWorldRefs) {
                earthWorldRefs.daySkyTex.dispose();
                earthWorldRefs.nightSkyTex.dispose();
                earthWorldRefs = null;
            }
            disposeGroup(earthSurfaceGroup);

            if (u.isSurfaceWorld) {
                skybox.visible = false;
                starField.visible = false;
                asteroidsGroup.visible = false;
                dustPoints.visible = false;

                earthWorldRefs = buildEarthSurfaceWorld(sunDir);
                earthSurfaceGroup.add(earthWorldRefs.group);
                applyEarthTimeOfDay(state.earthNight);

                shipRoot.position.set(0, 140, 320);
                shipRoot.quaternion.identity();
            } else {
                skybox.visible = true;
                starField.visible = true;
                asteroidsGroup.visible = true;
                dustPoints.visible = true;
                bloomPass.strength = 0.7;
                scene.fog = null;
                hemiLight.intensity = 0.45;

                if (skyboxMat.map) skyboxMat.map.dispose();
                skyboxMat.map = createNebulaSkyboxTexture(u.nebulaBg, u.nebulaColors);
                skyboxMat.needsUpdate = true;
                applyStarColors(u.starTint);

                // Load public/solar_system_animation.glb for space universes
                solarGltfLoader.load(
                    '/solar_system_animation.glb',
                    (gltf) => {
                        if (currentLoadId !== spaceLoadId) return;

                        const solarModel = gltf.scene;
                        const box = new THREE.Box3().setFromObject(solarModel);
                        const size = box.getSize(new THREE.Vector3());
                        const center = box.getCenter(new THREE.Vector3());

                        const maxDim = Math.max(size.x, size.y, size.z) || 1;
                        const scale = 2600 / maxDim;
                        solarModel.scale.setScalar(scale);

                        // Place the animated solar system directly ahead of the player
                        solarModel.position.set(
                            0 - center.x * scale,
                            -40 - center.y * scale,
                            -1100 - center.z * scale
                        );

                        solarModel.traverse((child) => {
                            if (child.isMesh && child.material) {
                                const mats = Array.isArray(child.material) ? child.material : [child.material];
                                mats.forEach((m) => {
                                    m.envMapIntensity = 1.2;
                                });
                            }
                        });

                        universePlanetsGroup.add(solarModel);

                        if (gltf.animations && gltf.animations.length > 0) {
                            solarSystemMixer = new THREE.AnimationMixer(solarModel);
                            gltf.animations.forEach((clip) => {
                                solarSystemMixer.clipAction(clip).play();
                            });
                        }
                    },
                    undefined,
                    (err) => {
                        console.warn('Could not load /solar_system_animation.glb:', err);
                    }
                );

                asteroidMat.color.setHex(u.asteroidColor);
                for (const ast of asteroids) {
                    spawnAsteroidNear(ast, new THREE.Vector3(0, 0, -240));
                }

                if (resetShip) {
                    shipRoot.position.set(0, 0, 0);
                    shipRoot.quaternion.identity();
                }
            }

            if (resetShip) {
                state.lockTarget = null;
                state.lockProgress = 0;
                state.lockConfirmed = false;
                state.shield = 100;
                state.boost = 100;
                state.missiles = state.maxMissiles;

                for (const b of playerLasers) scene.remove(b);
                playerLasers.length = 0;
                for (const b of enemyLasers) scene.remove(b);
                enemyLasers.length = 0;
                for (const m of playerMissiles) scene.remove(m);
                playerMissiles.length = 0;
                for (const tr of missileTrails) {
                    scene.remove(tr.mesh);
                    tr.mesh.material.dispose();
                }
                missileTrails.length = 0;
                for (const ex of explosions) scene.remove(ex.group);
                explosions.length = 0;
            }

            for (const ship of aiShips) {
                scene.remove(ship);
            }
            aiShips.length = 0;

            for (let i = 0; i < u.fleet.motherships; i++) {
                const mothership = buildMothership(`${u.id}-mothership-${i}`, capitalHullTex, i);
                spawnShipAhead(mothership, true);
                scene.add(mothership);
                aiShips.push(mothership);
            }
            for (let i = 0; i < u.fleet.hostiles; i++) {
                const hostile = buildEnemyInterceptor(`${u.id}-hostile-${i}`);
                spawnShipAhead(hostile, true);
                scene.add(hostile);
                aiShips.push(hostile);
            }
            for (let i = 0; i < u.fleet.patrols; i++) {
                const patrol = buildNeutralCruiser(`${u.id}-patrol-${i}`, sharedHullTex);
                spawnShipAhead(patrol, true);
                scene.add(patrol);
                aiShips.push(patrol);
            }
        };

        // Start directly in the EARTH surface universe
        loadUniverse(UNIVERSES[0], false);

        let warpSwapTimeout = null;
        let warpEndTimeout = null;

        jumpToUniverseRef.current = (targetUniverse) => {
            audio.init();
            audio.playHyperspaceJump();
            state.warpTimer = 1.25;
            setWarpOverlay({ active: true, targetName: targetUniverse.name, accent: targetUniverse.accent });

            if (warpSwapTimeout) clearTimeout(warpSwapTimeout);
            if (warpEndTimeout) clearTimeout(warpEndTimeout);

            warpSwapTimeout = setTimeout(() => {
                loadUniverse(targetUniverse, true);
                setCurrentUniverse(targetUniverse);
            }, 460);

            warpEndTimeout = setTimeout(() => {
                setWarpOverlay((prev) => ({ ...prev, active: false }));
            }, 1250);
        };

        const launchMissile = () => {
            if (state.missiles <= 0 || state.missileCooldown > 0) return;
            state.missiles -= 1;
            state.missileCooldown = 0.45;
            state.missileSide *= -1;
            audio.playMissileLaunch();

            const missile = buildMissileMesh();
            const launchOffset = new THREE.Vector3(
                shipVisual.position.x + state.missileSide * 2.4,
                shipVisual.position.y - 0.55,
                shipVisual.position.z - 0.8
            ).applyQuaternion(shipRoot.quaternion);
            missile.position.copy(shipRoot.position).add(launchOffset);
            missile.quaternion.copy(shipRoot.quaternion);

            const target = state.lockConfirmed && state.lockTarget ? state.lockTarget : null;
            missile.userData = {
                target,
                speed: Math.max(360, state.speed + 240),
                life: 5.5,
                trailTimer: 0,
            };
            scene.add(missile);
            playerMissiles.push(missile);
        };

        const onKeyDown = (e) => {
            audio.init();
            if (e.code === 'KeyH') {
                e.preventDefault();
                setShowUniverseMenu((prev) => !prev);
                mouse.down = false;
                return;
            }
            if (e.code === 'Escape' && showUniverseMenuRef.current) {
                setShowUniverseMenu(false);
                return;
            }
            if (showUniverseMenuRef.current) {
                const digitMatch = e.code.match(/^Digit([1-9])$/);
                if (digitMatch) {
                    const idx = parseInt(digitMatch[1], 10) - 1;
                    if (idx >= 0 && idx < UNIVERSES.length) {
                        jumpToUniverseRef.current(UNIVERSES[idx]);
                        setShowUniverseMenu(false);
                    }
                }
                return;
            }

            keys[e.code] = true;
            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
            if (e.code === 'KeyN' && state.isSurfaceMode) {
                applyEarthTimeOfDay(!state.earthNight);
            }
            if (e.code === 'KeyU') setShowHelp((p) => !p);
            if (e.code === 'KeyC') state.cockpitView = !state.cockpitView;
            if (e.code === 'KeyV') state.mouseSteer = !state.mouseSteer;
            if (e.code === 'KeyR') mouse.rightQueued = true;
            if (e.code === 'KeyM') {
                const isMuted = audio.toggleMute();
                setHud((prev) => ({ ...prev, muted: isMuted }));
            }
        };
        const onKeyUp = (e) => { keys[e.code] = false; };

        const onMouseMove = (e) => {
            if (showUniverseMenuRef.current) return;
            const rect = container.getBoundingClientRect();
            if (rect.width === 0 || rect.height === 0) return;
            const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
            const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
            mouse.x = Math.max(-1, Math.min(1, nx));
            mouse.y = Math.max(-1, Math.min(1, ny));
            setMouseCursor({ x: mouse.x, y: mouse.y });
        };
        const onMouseDown = (e) => {
            if (showUniverseMenuRef.current) return;
            audio.init();
            if (e.button === 0) mouse.down = true;
            if (e.button === 2) mouse.rightQueued = true;
        };
        const onMouseUp = (e) => {
            if (e.button === 0) mouse.down = false;
        };
        const onContextMenu = (e) => {
            e.preventDefault();
        };

        window.addEventListener('keydown', onKeyDown);
        window.addEventListener('keyup', onKeyUp);
        container.addEventListener('mousemove', onMouseMove);
        container.addEventListener('mousedown', onMouseDown);
        container.addEventListener('contextmenu', onContextMenu);
        window.addEventListener('mouseup', onMouseUp);

        const onResize = () => {
            if (!container || container.clientWidth === 0 || container.clientHeight === 0) return;
            const w = container.clientWidth, h = container.clientHeight;
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            renderer.setSize(w, h);
            composer.setSize(w, h);
        };
        window.addEventListener('resize', onResize);

        const camQuat = new THREE.Quaternion();
        camera.position.set(0, 144, 335);

        const clock = new THREE.Clock();
        const forward = new THREE.Vector3();
        const camOffset = new THREE.Vector3();
        const camTargetPos = new THREE.Vector3();
        const rotQ = new THREE.Quaternion();
        const aimTarget = new THREE.Vector3();
        const dirToPlayer = new THREE.Vector3();
        const shipFwd = new THREE.Vector3();
        const missileFwd = new THREE.Vector3();
        const camFwd = new THREE.Vector3();
        const projVec = new THREE.Vector3();
        const turretWorldPos = new THREE.Vector3();
        const tempMat = new THREE.Matrix4();
        const targetQ = new THREE.Quaternion();
        const xAxis = new THREE.Vector3(1, 0, 0);
        const yAxis = new THREE.Vector3(0, 1, 0);
        const zAxis = new THREE.Vector3(0, 0, 1);

        let hudTimer = 0;
        let markerTimer = 0;
        let animId;

        const animate = () => {
            animId = requestAnimationFrame(animate);
            const dt = Math.min(clock.getDelta(), 0.05);
            cinemaPass.uniforms.uTime.value += dt;

            if (state.isSurfaceMode && earthWorldRefs) {
                earthWorldRefs.oceanMat.uniforms.uTime.value += dt;
            }

            if (solarSystemMixer) {
                solarSystemMixer.update(dt);
            }

            if (state.warpTimer > 0) {
                state.warpTimer = Math.max(0, state.warpTimer - dt);
            }
            const isWarping = state.warpTimer > 0;
            const menuOpen = showUniverseMenuRef.current;

            // --- 1. FLIGHT CONTROLS (MOUSE + KEYBOARD) ---
            let pitchIn = !menuOpen ? (keys['KeyW'] || keys['ArrowUp'] ? 1 : 0) - (keys['KeyS'] || keys['ArrowDown'] ? 1 : 0) : 0;
            let yawIn = !menuOpen ? (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0) - (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0) : 0;
            const rollIn = !menuOpen ? (keys['KeyQ'] ? 1 : 0) - (keys['KeyE'] ? 1 : 0) : 0;

            if (state.mouseSteer && !menuOpen) {
                const deadzone = 0.06;
                const mx = Math.abs(mouse.x) > deadzone ? (mouse.x - Math.sign(mouse.x) * deadzone) / (1 - deadzone) : 0;
                const my = Math.abs(mouse.y) > deadzone ? (mouse.y - Math.sign(mouse.y) * deadzone) / (1 - deadzone) : 0;
                yawIn -= mx * 1.15;
                pitchIn -= my * 1.15;
            }

            const boosting = !menuOpen && (keys['ShiftLeft'] || keys['ShiftRight']) && state.boost > 2;
            const braking = !menuOpen && (keys['KeyX'] || keys['ControlLeft']);
            const firing = !menuOpen && !isWarping && (keys['Space'] || keys['KeyF'] || mouse.down);

            state.pitchVel += (pitchIn * 1.45 - state.pitchVel) * Math.min(1, dt * 6);
            state.yawVel += (yawIn * 1.35 - state.yawVel) * Math.min(1, dt * 6);
            state.rollVel += (rollIn * 2.1 - state.rollVel) * Math.min(1, dt * 6);

            rotQ.setFromAxisAngle(xAxis, state.pitchVel * dt);
            shipRoot.quaternion.multiply(rotQ);
            rotQ.setFromAxisAngle(yAxis, state.yawVel * dt);
            shipRoot.quaternion.multiply(rotQ);
            rotQ.setFromAxisAngle(zAxis, (state.rollVel + state.yawVel * 0.45) * dt);
            shipRoot.quaternion.multiply(rotQ);
            shipRoot.quaternion.normalize();

            state.recoilKick *= Math.exp(-dt * 18);
            state.recoilRoll *= Math.exp(-dt * 16);
            state.leftFlashTimer = Math.max(0, state.leftFlashTimer - dt);
            state.rightFlashTimer = Math.max(0, state.rightFlashTimer - dt);

            leftMuzzleFlash.visible = state.leftFlashTimer > 0;
            rightMuzzleFlash.visible = state.rightFlashTimer > 0;
            if (leftMuzzleFlash.visible) {
                const s = 0.75 + (state.leftFlashTimer / 0.05) * 0.8;
                leftMuzzleFlash.scale.setScalar(s);
                leftMuzzleFlash.rotation.z = Math.random() * Math.PI;
            }
            if (rightMuzzleFlash.visible) {
                const s = 0.75 + (state.rightFlashTimer / 0.05) * 0.8;
                rightMuzzleFlash.scale.setScalar(s);
                rightMuzzleFlash.rotation.z = Math.random() * Math.PI;
            }
            const flashRatio = Math.max(state.leftFlashTimer, state.rightFlashTimer) / 0.05;
            muzzleLight.intensity = flashRatio * 24;

            const targetOffsetX = -state.yawVel * 3.8;
            const targetOffsetY = state.pitchVel * 2.4;
            const targetOffsetZ = (boosting || isWarping ? -2.8 : braking ? 1.6 : 0) + state.recoilKick * 0.48;
            shipVisual.position.x += (targetOffsetX - shipVisual.position.x) * Math.min(1, dt * 5);
            shipVisual.position.y += (targetOffsetY - shipVisual.position.y) * Math.min(1, dt * 5);
            shipVisual.position.z += (targetOffsetZ - shipVisual.position.z) * Math.min(1, dt * 12);
            shipVisual.rotation.z += (state.yawVel * 0.55 + state.recoilRoll - shipVisual.rotation.z) * Math.min(1, dt * 10);
            shipVisual.rotation.x += (state.pitchVel * 0.28 + state.recoilKick * 0.045 - shipVisual.rotation.x) * Math.min(1, dt * 10);

            if (isWarping) {
                state.targetSpeed = 520;
            } else if (boosting) {
                state.targetSpeed = 275;
                state.boost = Math.max(0, state.boost - 25 * dt);
            } else if (braking) {
                state.targetSpeed = 12;
                state.boost = Math.min(100, state.boost + 18 * dt);
            } else {
                state.targetSpeed = 85;
                state.boost = Math.min(100, state.boost + 12 * dt);
            }
            state.speed += (state.targetSpeed - state.speed) * Math.min(1, dt * 3.5);
            audio.updateEngine(Math.min(1.5, state.speed / 275), boosting || isWarping);
            cinemaPass.uniforms.uAberration.value = isWarping
                ? 0.014
                : boosting
                    ? 0.0042
                    : 0.0014 + state.recoilKick * 0.0012;

            if (state.shieldDelay > 0) state.shieldDelay -= dt;
            else if (state.shield < 100) state.shield = Math.min(100, state.shield + 8 * dt);
            if (state.damageFlashTimer > 0) state.damageFlashTimer -= dt;

            if (state.missileCooldown > 0) state.missileCooldown -= dt;
            if (state.missiles < state.maxMissiles) {
                state.missileRecharge += dt;
                if (state.missileRecharge >= 4.0) {
                    state.missileRecharge = 0;
                    state.missiles += 1;
                }
            }
            if (mouse.rightQueued && !menuOpen && !isWarping) {
                mouse.rightQueued = false;
                launchMissile();
            } else if (menuOpen || isWarping) {
                mouse.rightQueued = false;
            }

            forward.set(0, 0, -1).applyQuaternion(shipRoot.quaternion);
            shipRoot.position.addScaledVector(forward, state.speed * dt);

            if (state.isSurfaceMode) {
                const groundY = Math.max(0, sampleEarthSurfaceHeight(shipRoot.position.x, shipRoot.position.z));
                const minAlt = groundY + 18;
                if (shipRoot.position.y < minAlt) {
                    shipRoot.position.y = minAlt;
                }
                if (shipRoot.position.y > 750) {
                    shipRoot.position.y = 750;
                }
                const limit = 2650;
                if (shipRoot.position.x > limit) shipRoot.position.x = -limit + 40;
                else if (shipRoot.position.x < -limit) shipRoot.position.x = limit - 40;
                if (shipRoot.position.z > limit) shipRoot.position.z = -limit + 40;
                else if (shipRoot.position.z < -limit) shipRoot.position.z = limit - 40;
            } else {
                skybox.position.copy(shipRoot.position);
                starField.position.copy(shipRoot.position);

                const dAttr = dustGeo.attributes.position;
                for (let i = 0; i < dustCount; i++) {
                    let dx = dAttr.getX(i) - shipRoot.position.x;
                    let dy = dAttr.getY(i) - shipRoot.position.y;
                    let dz = dAttr.getZ(i) - shipRoot.position.z;
                    if (dx > 130) dx -= 260; else if (dx < -130) dx += 260;
                    if (dy > 130) dy -= 260; else if (dy < -130) dy += 260;
                    if (dz > 130) dz -= 260; else if (dz < -130) dz += 260;
                    dAttr.setXYZ(i, shipRoot.position.x + dx, shipRoot.position.y + dy, shipRoot.position.z + dz);
                }
                dAttr.needsUpdate = true;
            }

            const plumeScale = (isWarping ? 4.2 : boosting ? 2.5 : 0.85) + Math.random() * 0.35;
            plumes.forEach((p) => p.scale.set(1, 1, plumeScale));
            engineLight.intensity = isWarping ? 20 : boosting ? 12 : 4.5;

            // --- 1B. MISSILE TARGET LOCK-ON SYSTEM ---
            let bestCandidate = null;
            let bestScore = -1;
            for (const ship of aiShips) {
                const isHostileTarget = ship.userData.role === 'HOSTILE' || ship.userData.role === 'MOTHERSHIP';
                if (!isHostileTarget) continue;
                const maxLockRange = ship.userData.role === 'MOTHERSHIP' ? 1200 : 650;
                const dist = ship.position.distanceTo(shipRoot.position);
                if (dist > maxLockRange || dist < 35) continue;
                dirToPlayer.copy(ship.position).sub(shipRoot.position).normalize();
                const align = forward.dot(dirToPlayer);
                const minAlign = ship.userData.role === 'MOTHERSHIP' ? 0.9 : 0.925;
                if (align > minAlign) {
                    const candidateScore = align - dist * 0.0001;
                    if (candidateScore > bestScore) {
                        bestScore = candidateScore;
                        bestCandidate = ship;
                    }
                }
            }

            if (bestCandidate && !menuOpen && !isWarping) {
                if (state.lockTarget !== bestCandidate) {
                    state.lockTarget = bestCandidate;
                    state.lockProgress = 0;
                    state.lockConfirmed = false;
                    state.lockToneTimer = 0;
                }
                state.lockProgress = Math.min(1, state.lockProgress + dt * 1.15);

                if (state.lockProgress >= 1) {
                    if (!state.lockConfirmed) {
                        state.lockConfirmed = true;
                        audio.playLockTone(true, 1);
                    }
                } else {
                    state.lockToneTimer -= dt;
                    if (state.lockToneTimer <= 0) {
                        state.lockToneTimer = 0.22 - state.lockProgress * 0.1;
                        audio.playLockTone(false, state.lockProgress);
                    }
                }
            } else {
                state.lockTarget = null;
                state.lockProgress = 0;
                state.lockConfirmed = false;
                state.lockToneTimer = 0;
            }

            // --- 2. PLAYER HEAVY BLASTERS + MUZZLE FLASH + RECOIL ---
            state.fireCooldown -= dt;
            if (firing && state.fireCooldown <= 0) {
                state.fireCooldown = 0.15;
                state.gunSide *= -1;
                audio.playLaser(false, false, state.gunSide * 0.35);

                if (state.gunSide < 0) state.leftFlashTimer = 0.05;
                else state.rightFlashTimer = 0.05;
                muzzleLight.position.x = state.gunSide * 3.5;
                state.recoilKick = 1.0;
                state.recoilRoll = -state.gunSide * 0.032;

                const bolt = new THREE.Mesh(laserGeo, playerLaserMat);
                const gunOffset = new THREE.Vector3(
                    shipVisual.position.x + state.gunSide * 3.5,
                    shipVisual.position.y - 0.05,
                    shipVisual.position.z - 1.2
                ).applyQuaternion(shipRoot.quaternion);
                bolt.position.copy(shipRoot.position).add(gunOffset);
                bolt.quaternion.copy(shipRoot.quaternion);
                bolt.userData = { vel: forward.clone().multiplyScalar(state.speed + 680), life: 2.2 };
                scene.add(bolt);
                playerLasers.push(bolt);
            }

            for (let i = playerLasers.length - 1; i >= 0; i--) {
                const bolt = playerLasers[i];
                bolt.position.addScaledVector(bolt.userData.vel, dt);
                bolt.userData.life -= dt;
                let hit = false;

                for (const ship of aiShips) {
                    if (bolt.position.distanceTo(ship.position) < ship.userData.hitRadius) {
                        ship.userData.hp -= 1;
                        hit = true;

                        if (ship.userData.role === 'PATROL') {
                            ship.userData.role = 'HOSTILE';
                            ship.userData.aiState = 'ATTACK_RUN';
                            ship.userData.baseSpeed = 120;
                        }

                        if (ship.userData.hp <= 0) {
                            const isMothership = ship.userData.role === 'MOTHERSHIP';
                            if (isMothership) {
                                spawnCapitalExplosion(ship.position);
                                state.score += 2500;
                            } else {
                                spawnExplosion(ship.position, true);
                                state.score += 500;
                            }
                            if (state.lockTarget === ship) {
                                state.lockTarget = null;
                                state.lockProgress = 0;
                                state.lockConfirmed = false;
                            }
                            if (ship.userData.id.includes('-patrol-')) {
                                ship.userData.role = 'PATROL';
                                ship.userData.baseSpeed = 55 + Math.random() * 35;
                            }
                            spawnShipAhead(ship, false);
                            state.kills += 1;
                        } else {
                            spawnExplosion(bolt.position, false);
                        }
                        break;
                    }
                }

                if (!hit && state.isSurfaceMode) {
                    hit = checkBuildingHit(bolt.position, 1, false);
                }

                if (!hit && !state.isSurfaceMode) {
                    for (const ast of asteroids) {
                        if (bolt.position.distanceTo(ast.position) < ast.userData.radius + 4) {
                            spawnExplosion(ast.position, true);
                            spawnAsteroidNear(ast, shipRoot.position.clone().addScaledVector(forward, 560));
                            state.score += 100;
                            hit = true;
                            break;
                        }
                    }
                }

                if (hit || bolt.userData.life <= 0) {
                    scene.remove(bolt);
                    playerLasers.splice(i, 1);
                }
            }

            // --- 2B. HOMING MISSILES & EXHAUST TRAILS ---
            for (let i = playerMissiles.length - 1; i >= 0; i--) {
                const m = playerMissiles[i];
                const md = m.userData;
                md.life -= dt;

                if (md.target && aiShips.includes(md.target)) {
                    tempMat.lookAt(m.position, md.target.position, yAxis);
                    targetQ.setFromRotationMatrix(tempMat);
                    m.quaternion.slerp(targetQ, Math.min(1, dt * 6.5));
                }

                missileFwd.set(0, 0, -1).applyQuaternion(m.quaternion);
                m.position.addScaledVector(missileFwd, md.speed * dt);

                md.trailTimer -= dt;
                if (md.trailTimer <= 0) {
                    md.trailTimer = 0.025;
                    const puff = new THREE.Mesh(
                        trailGeo,
                        new THREE.MeshBasicMaterial({
                            color: new THREE.Color(2.4, 1.1, 0.35),
                            transparent: true,
                            opacity: 0.75,
                            blending: THREE.AdditiveBlending,
                            depthWrite: false,
                        })
                    );
                    puff.position.copy(m.position).addScaledVector(missileFwd, -2.5);
                    scene.add(puff);
                    missileTrails.push({ mesh: puff, life: 0.45 });
                }

                let hit = false;
                for (const ship of aiShips) {
                    if (m.position.distanceTo(ship.position) < ship.userData.hitRadius + 4.5) {
                        const isMothership = ship.userData.role === 'MOTHERSHIP';
                        ship.userData.hp -= 5;
                        hit = true;

                        if (ship.userData.hp <= 0) {
                            if (isMothership) {
                                spawnCapitalExplosion(ship.position);
                                state.score += 3000;
                            } else {
                                spawnExplosion(ship.position, true);
                                state.score += 750;
                            }
                            if (state.lockTarget === ship) {
                                state.lockTarget = null;
                                state.lockProgress = 0;
                                state.lockConfirmed = false;
                            }
                            if (ship.userData.id.includes('-patrol-')) {
                                ship.userData.role = 'PATROL';
                                ship.userData.baseSpeed = 55 + Math.random() * 35;
                            }
                            spawnShipAhead(ship, false);
                            state.kills += 1;
                        } else {
                            spawnExplosion(m.position, true);
                        }
                        break;
                    }
                }

                if (!hit && state.isSurfaceMode) {
                    hit = checkBuildingHit(m.position, 5, true);
                }

                if (hit || md.life <= 0) {
                    scene.remove(m);
                    playerMissiles.splice(i, 1);
                }
            }

            for (let i = missileTrails.length - 1; i >= 0; i--) {
                const tr = missileTrails[i];
                tr.life -= dt;
                tr.mesh.scale.addScalar(dt * 3.2);
                tr.mesh.material.opacity = Math.max(0, tr.life * 1.5);
                if (tr.life <= 0) {
                    scene.remove(tr.mesh);
                    tr.mesh.material.dispose();
                    missileTrails.splice(i, 1);
                }
            }

            // --- 3. AI FLEET BEHAVIOR ---
            for (const ship of aiShips) {
                const ud = ship.userData;
                const distToPlayer = ship.position.distanceTo(shipRoot.position);

                if (ud.role === 'MOTHERSHIP') {
                    if (ud.rotatingArray) {
                        ud.rotatingArray.rotation.z += dt * 0.42;
                    }
                    if (ud.plumes) {
                        const ps = 0.92 + Math.random() * 0.18;
                        ud.plumes.forEach((p) => p.scale.set(1, 1, ps));
                    }

                    if (distToPlayer > 950) {
                        aimTarget.copy(shipRoot.position).add(new THREE.Vector3(160, state.isSurfaceMode ? 140 : 0, -160));
                        tempMat.lookAt(ship.position, aimTarget, yAxis);
                        targetQ.setFromRotationMatrix(tempMat);
                        ship.quaternion.slerp(targetQ, Math.min(1, dt * 0.18));
                    }

                    shipFwd.set(0, 0, -1).applyQuaternion(ship.quaternion);
                    ship.position.addScaledVector(shipFwd, ud.baseSpeed * dt);

                    if (state.isSurfaceMode) {
                        const gY = Math.max(0, sampleEarthSurfaceHeight(ship.position.x, ship.position.z));
                        if (ship.position.y < gY + 180) ship.position.y = gY + 180;
                    }

                    if (distToPlayer > 2200) {
                        spawnShipAhead(ship, false);
                    }

                    if (distToPlayer < 32 && !isWarping) {
                        dirToPlayer.copy(shipRoot.position).sub(ship.position).normalize();
                        shipRoot.position.addScaledVector(dirToPlayer, 36 - distToPlayer);
                        state.shield = Math.max(0, state.shield - 18);
                        state.shieldDelay = 3.0;
                        state.damageFlashTimer = 0.3;
                        audio.playShieldHit();
                    }

                    ud.fireCooldown -= dt;
                    if (!isWarping && distToPlayer < 720 && distToPlayer > 65 && ud.fireCooldown <= 0) {
                        ud.fireCooldown = 0.7 + Math.random() * 0.55;
                        audio.playLaser(true, true);

                        const hpLocal = ud.turretHardpoints[ud.turretIndex % ud.turretHardpoints.length];
                        ud.turretIndex += 1;
                        turretWorldPos.copy(hpLocal).applyQuaternion(ship.quaternion).add(ship.position);

                        dirToPlayer.copy(shipRoot.position).sub(turretWorldPos).normalize();
                        dirToPlayer.x += (Math.random() - 0.5) * 0.05;
                        dirToPlayer.y += (Math.random() - 0.5) * 0.05;
                        dirToPlayer.normalize();

                        const cBolt = new THREE.Mesh(capitalLaserGeo, capitalLaserMat);
                        cBolt.position.copy(turretWorldPos);
                        tempMat.lookAt(turretWorldPos, turretWorldPos.clone().add(dirToPlayer), yAxis);
                        cBolt.quaternion.setFromRotationMatrix(tempMat);
                        cBolt.userData = {
                            vel: dirToPlayer.clone().multiplyScalar(Math.max(410, state.speed + 230)),
                            life: 3.0,
                            damage: 18,
                        };
                        scene.add(cBolt);
                        enemyLasers.push(cBolt);
                    }
                } else if (ud.role === 'PATROL') {
                    shipFwd.set(0, 0, -1).applyQuaternion(ship.quaternion);
                    ship.position.addScaledVector(shipFwd, ud.baseSpeed * dt);

                    if (state.isSurfaceMode) {
                        const gY = Math.max(0, sampleEarthSurfaceHeight(ship.position.x, ship.position.z));
                        if (ship.position.y < gY + 90) ship.position.y = gY + 90;
                    }

                    if (ud.plumes) {
                        const ps = 0.9 + Math.random() * 0.25;
                        ud.plumes.forEach((p) => p.scale.set(1, 1, ps));
                    }

                    if (distToPlayer > 820) {
                        spawnShipAhead(ship, false);
                    }
                } else {
                    if (ud.aiState === 'BREAK_OFF') {
                        ud.breakTimer -= dt;
                        aimTarget
                            .copy(ship.position)
                            .sub(shipRoot.position)
                            .normalize()
                            .multiplyScalar(220)
                            .add(shipRoot.position)
                            .add(ud.strafeOffset);

                        if (ud.breakTimer <= 0 || distToPlayer > 230) {
                            ud.aiState = 'ATTACK_RUN';
                            ud.strafeOffset.set(
                                (Math.random() - 0.5) * 40,
                                (Math.random() - 0.5) * 26,
                                (Math.random() - 0.5) * 30
                            );
                        }
                    } else {
                        aimTarget
                            .copy(shipRoot.position)
                            .addScaledVector(forward, 28)
                            .add(ud.strafeOffset);

                        if (distToPlayer < 65) {
                            ud.aiState = 'BREAK_OFF';
                            ud.breakTimer = 2.4 + Math.random() * 1.2;
                        }
                    }

                    if (state.isSurfaceMode) {
                        const gY = Math.max(0, sampleEarthSurfaceHeight(aimTarget.x, aimTarget.z));
                        if (aimTarget.y < gY + 75) aimTarget.y = gY + 75;
                    }

                    tempMat.lookAt(ship.position, aimTarget, yAxis);
                    targetQ.setFromRotationMatrix(tempMat);
                    ship.quaternion.slerp(targetQ, Math.min(1, dt * 2.8));

                    shipFwd.set(0, 0, -1).applyQuaternion(ship.quaternion);

                    const dynamicSpeed = distToPlayer > 320
                        ? Math.max(ud.baseSpeed, state.speed * 1.22)
                        : Math.max(ud.baseSpeed, state.speed * 0.95);
                    ship.position.addScaledVector(shipFwd, dynamicSpeed * dt);

                    if (state.isSurfaceMode) {
                        const gY = Math.max(0, sampleEarthSurfaceHeight(ship.position.x, ship.position.z));
                        if (ship.position.y < gY + 65) ship.position.y = gY + 65;
                    }

                    if (ud.plume) {
                        ud.plume.scale.set(1, 1, 1.0 + Math.random() * 0.45);
                    }

                    if (distToPlayer > 980) {
                        spawnShipAhead(ship, false);
                    }

                    ud.fireCooldown -= dt;
                    if (!isWarping && ud.aiState === 'ATTACK_RUN' && distToPlayer < 480 && distToPlayer > 55 && ud.fireCooldown <= 0) {
                        dirToPlayer.copy(shipRoot.position).sub(ship.position).normalize();
                        if (shipFwd.dot(dirToPlayer) > 0.82) {
                            ud.fireCooldown = 0.95 + Math.random() * 1.0;
                            audio.playLaser(true);
                            const eBolt = new THREE.Mesh(laserGeo, enemyLaserMat);
                            eBolt.position.copy(ship.position).addScaledVector(shipFwd, 5);
                            eBolt.quaternion.copy(ship.quaternion);
                            dirToPlayer.x += (Math.random() - 0.5) * 0.04;
                            dirToPlayer.y += (Math.random() - 0.5) * 0.04;
                            dirToPlayer.normalize();
                            eBolt.userData = {
                                vel: dirToPlayer.clone().multiplyScalar(Math.max(440, state.speed + 260)),
                                life: 2.3,
                                damage: 12,
                            };
                            scene.add(eBolt);
                            enemyLasers.push(eBolt);
                        }
                    }
                }
            }

            for (let i = enemyLasers.length - 1; i >= 0; i--) {
                const eBolt = enemyLasers[i];
                eBolt.position.addScaledVector(eBolt.userData.vel, dt);
                eBolt.userData.life -= dt;

                if (!isWarping && eBolt.position.distanceTo(shipRoot.position) < 7.2) {
                    state.shield = Math.max(0, state.shield - (eBolt.userData.damage || 12));
                    state.shieldDelay = 3.0;
                    state.damageFlashTimer = 0.25;
                    audio.playShieldHit();
                    if (state.shield <= 0) {
                        spawnExplosion(shipRoot.position, true);
                        state.shield = 100;
                        state.score = Math.max(0, state.score - 250);
                    }
                    scene.remove(eBolt);
                    enemyLasers.splice(i, 1);
                    continue;
                }
                if (eBolt.userData.life <= 0) {
                    scene.remove(eBolt);
                    enemyLasers.splice(i, 1);
                }
            }

            // --- 4. WORLD & EXPLOSIONS ---
            if (!state.isSurfaceMode) {
                for (const ast of asteroids) {
                    ast.rotation.x += ast.userData.rotSpeed.x * dt;
                    ast.rotation.y += ast.userData.rotSpeed.y * dt;
                    if (ast.position.distanceTo(shipRoot.position) > 920) {
                        spawnAsteroidNear(ast, shipRoot.position.clone().addScaledVector(forward, 500));
                    }
                }
            }
            for (let i = explosions.length - 1; i >= 0; i--) {
                const ex = explosions[i];
                ex.life -= dt * (ex.decay || 1.25);
                ex.flash.intensity = Math.max(0, ex.life * (ex.ring ? 110 : 28));
                ex.parts.forEach((m) => {
                    m.position.addScaledVector(m.userData.vel, dt);
                    m.material.opacity = Math.max(0, ex.life);
                });
                if (ex.ring) {
                    ex.ring.scale.addScalar(dt * 18);
                    ex.ring.material.opacity = Math.max(0, ex.life * 0.9);
                    ex.ring.lookAt(camera.position);
                }
                if (ex.life <= 0) {
                    scene.remove(ex.group);
                    explosions.splice(i, 1);
                }
            }

            // --- 5. DYNAMIC FREE-ROAM CHASE CAMERA + RECOIL KICK ---
            const targetFov = isWarping ? 102 : boosting ? 76 : 60;
            camera.fov += (targetFov - camera.fov) * Math.min(1, dt * 6);
            camera.updateProjectionMatrix();

            if (state.cockpitView) {
                shipRoot.visible = false;
                camOffset.set(0, 0.5, -1.2 + state.recoilKick * 0.14).applyQuaternion(shipRoot.quaternion);
                camera.position.copy(shipRoot.position).add(camOffset);
                camera.quaternion.copy(shipRoot.quaternion);

                if (state.recoilKick > 0.02 || state.damageFlashTimer > 0 || isWarping) {
                    const kick = isWarping ? 0.22 : state.damageFlashTimer > 0 ? 0.18 : state.recoilKick * 0.055;
                    camera.position.x += (Math.random() - 0.5) * kick;
                    camera.position.y += (Math.random() - 0.5) * kick;
                }
            } else {
                shipRoot.visible = true;

                camQuat.slerp(shipRoot.quaternion, Math.min(1, dt * 3.4));
                camOffset.set(0, 3.2, 14.5 + state.recoilKick * 0.22).applyQuaternion(camQuat);
                camTargetPos.copy(shipRoot.position).add(camOffset);

                camera.position.lerp(camTargetPos, Math.min(1, dt * 5.2));
                camera.quaternion.copy(camQuat);

                if (boosting || state.damageFlashTimer > 0 || state.recoilKick > 0.04 || isWarping) {
                    const shake = isWarping
                        ? 0.28
                        : state.damageFlashTimer > 0
                            ? 0.25
                            : (boosting ? 0.1 : 0) + state.recoilKick * 0.08;
                    camera.position.x += (Math.random() - 0.5) * shake;
                    camera.position.y += (Math.random() - 0.5) * shake;
                }
            }

            camera.updateMatrixWorld();
            if (container.clientWidth > 0 && container.clientHeight > 0) {
                composer.render();
            }

            // --- 6. PROJECT 3D SHIPS & EARTH COUNTRIES TO 2D HUD MARKERS ---
            markerTimer += dt;
            if (markerTimer > 0.035 && container.clientWidth > 0 && container.clientHeight > 0) {
                markerTimer = 0;
                const w = container.clientWidth;
                const h = container.clientHeight;
                const pad = 34;
                camFwd.set(0, 0, -1).applyQuaternion(camera.quaternion);
                const nextMarkers = [];

                for (const ship of aiShips) {
                    const dist = Math.round(ship.position.distanceTo(shipRoot.position));
                    dirToPlayer.copy(ship.position).sub(camera.position);
                    const inFront = dirToPlayer.dot(camFwd) > 0;

                    projVec.copy(ship.position).project(camera);
                    let nx = projVec.x;
                    let ny = projVec.y;
                    if (!Number.isFinite(nx) || !Number.isFinite(ny)) continue;

                    if (!inFront) {
                        nx = -nx;
                        ny = -ny;
                    }

                    const isMothership = ship.userData.role === 'MOTHERSHIP';
                    const maxVisibleDist = isMothership ? 2000 : 850;
                    const onScreen = inFront && Math.abs(nx) <= 0.96 && Math.abs(ny) <= 0.96;
                    const isLockTarget = state.lockTarget === ship;

                    if (onScreen && dist < maxVisibleDist) {
                        nextMarkers.push({
                            id: ship.userData.id,
                            role: ship.userData.role,
                            label: ship.userData.name || (ship.userData.role === 'HOSTILE' ? 'HOSTILE' : 'PATROL'),
                            hp: ship.userData.hp,
                            maxHp: ship.userData.maxHp,
                            dist,
                            onScreen: true,
                            isLocking: isLockTarget && !state.lockConfirmed,
                            isLocked: isLockTarget && state.lockConfirmed,
                            lockProgress: isLockTarget ? state.lockProgress : 0,
                            x: (nx * 0.5 + 0.5) * w,
                            y: (-ny * 0.5 + 0.5) * h,
                            angle: 0,
                        });
                    } else if (ship.userData.role === 'HOSTILE' || isMothership) {
                        const angle = Math.atan2(-ny, nx);
                        const cos = Math.cos(angle);
                        const sin = Math.sin(angle);
                        const halfW = w / 2 - pad;
                        const halfH = h / 2 - pad;
                        const scale = Math.min(
                            Math.abs(cos) > 0.0001 ? halfW / Math.abs(cos) : 9999,
                            Math.abs(sin) > 0.0001 ? halfH / Math.abs(sin) : 9999
                        );
                        const ax = w / 2 + cos * scale;
                        const ay = h / 2 + sin * scale;
                        if (!Number.isFinite(ax) || !Number.isFinite(ay)) continue;
                        nextMarkers.push({
                            id: ship.userData.id,
                            role: ship.userData.role,
                            hp: ship.userData.hp,
                            maxHp: ship.userData.maxHp,
                            dist,
                            onScreen: false,
                            isLocking: false,
                            isLocked: false,
                            lockProgress: 0,
                            x: ax,
                            y: ay,
                            angle: (angle * 180) / Math.PI,
                        });
                    }
                }
                setShipMarkers(nextMarkers);

                if (state.isSurfaceMode) {
                    const nextCountries = [];
                    for (const c of EARTH_SURFACE_COUNTRIES) {
                        const worldPos = new THREE.Vector3(c.x, 125, c.z);
                        const dist = Math.round(worldPos.distanceTo(shipRoot.position));
                        dirToPlayer.copy(worldPos).sub(camera.position);
                        if (dirToPlayer.dot(camFwd) <= 0) continue;
                        projVec.copy(worldPos).project(camera);
                        if (Math.abs(projVec.x) <= 0.94 && Math.abs(projVec.y) <= 0.94 && dist < 3200) {
                            nextCountries.push({
                                name: c.name,
                                accent: c.accent,
                                dist,
                                x: (projVec.x * 0.5 + 0.5) * w,
                                y: (-projVec.y * 0.5 + 0.5) * h,
                            });
                        }
                    }
                    setCountryMarkers(nextCountries);
                } else {
                    setCountryMarkers([]);
                }
            }

            hudTimer += dt;
            if (hudTimer > 0.08) {
                hudTimer = 0;
                const mothershipsActive = aiShips.filter((s) => s.userData.role === 'MOTHERSHIP').length;
                const hostilesActive = aiShips.filter((s) => s.userData.role === 'HOSTILE').length;
                const patrolsActive = aiShips.filter((s) => s.userData.role === 'PATROL').length;
                const lockStatus = state.lockConfirmed
                    ? 'TARGET LOCKED'
                    : state.lockTarget
                        ? 'ACQUIRING...'
                        : 'NO LOCK';
                setHud((prev) => ({
                    ...prev,
                    speed: Math.round(state.speed * 4),
                    boost: Math.round(state.boost),
                    shield: Math.round(state.shield),
                    missiles: state.missiles,
                    maxMissiles: state.maxMissiles,
                    lockStatus,
                    lockProgress: Math.round(state.lockProgress * 100),
                    score: state.score,
                    kills: state.kills,
                    buildingsDestroyed: state.buildingsDestroyed,
                    hostilesActive,
                    patrolsActive,
                    mothershipsActive,
                    camMode: state.cockpitView ? 'COCKPIT' : 'DYNAMIC CHASE',
                    mouseSteer: state.mouseSteer,
                    shipType: shipLabel,
                    damageFlash: state.damageFlashTimer > 0,
                    altitude: Math.max(0, Math.round(shipRoot.position.y)),
                    earthNight: state.earthNight,
                    coords: {
                        x: Math.round(shipRoot.position.x),
                        y: Math.round(shipRoot.position.y),
                        z: Math.round(shipRoot.position.z),
                    },
                }));
            }
        };

        animate();

        return () => {
            cancelAnimationFrame(animId);
            if (warpSwapTimeout) clearTimeout(warpSwapTimeout);
            if (warpEndTimeout) clearTimeout(warpEndTimeout);
            window.removeEventListener('keydown', onKeyDown);
            window.removeEventListener('keyup', onKeyUp);
            container.removeEventListener('mousemove', onMouseMove);
            container.removeEventListener('mousedown', onMouseDown);
            container.removeEventListener('contextmenu', onContextMenu);
            window.removeEventListener('mouseup', onMouseUp);
            window.removeEventListener('resize', onResize);
            if (solarSystemMixer) {
                solarSystemMixer.stopAllAction();
                solarSystemMixer = null;
            }
            disposeGroup(universePlanetsGroup);
            if (earthWorldRefs) {
                earthWorldRefs.daySkyTex.dispose();
                earthWorldRefs.nightSkyTex.dispose();
            }
            disposeGroup(earthSurfaceGroup);
            audio.dispose();
            envRT.dispose();
            composer.dispose();
            renderer.dispose();
            if (renderer.domElement.parentNode === container) container.removeChild(renderer.domElement);
        };
    }, []);

    return (
        <div
            style={{
                ...styles.container,
                cursor: showUniverseMenu ? 'default' : 'crosshair',
            }}
        >
            <div ref={mountRef} style={styles.canvasMount} />

            {hud.damageFlash && <div style={styles.damageOverlay} />}

            {/* HYPERSPACE WARP OVERLAY */}
            {warpOverlay.active && (
                <div
                    style={{
                        ...styles.warpOverlay,
                        boxShadow: `inset 0 0 180px ${warpOverlay.accent}`,
                    }}
                >
                    <div style={{ ...styles.warpTitle, color: warpOverlay.accent }}>
                        HYPERSPACE JUMP ENGAGED
                    </div>
                    <div style={styles.warpSub}>ENTERING {warpOverlay.targetName}</div>
                </div>
            )}

            {/* EARTH COUNTRY BEACONS */}
            {countryMarkers.length > 0 && (
                <div style={styles.markerLayer}>
                    {countryMarkers.map((c) => (
                        <div
                            key={c.name}
                            style={{
                                ...styles.countryBeacon,
                                left: c.x,
                                top: c.y,
                                borderColor: c.accent,
                            }}
                        >
                            <span style={{ color: c.accent, fontWeight: 'bold' }}>{c.name}</span>
                            <span style={{ color: '#e2e8f0', marginLeft: 6 }}>{c.dist}m</span>
                        </div>
                    ))}
                </div>
            )}

            {/* 3D-to-2D TACTICAL SHIP MARKERS */}
            <div style={styles.markerLayer}>
                {shipMarkers.map((m) => {
                    const isMothership = m.role === 'MOTHERSHIP';
                    const isHostile = m.role === 'HOSTILE';
                    if (m.onScreen) {
                        const baseSize = isMothership ? 64 : 30;
                        const lockedSize = isMothership ? 76 : 42;
                        const bracketColor = m.isLocked
                            ? '#ef4444'
                            : m.isLocking
                                ? '#f59e0b'
                                : isMothership
                                    ? 'rgba(245, 158, 11, 0.95)'
                                    : isHostile
                                        ? 'rgba(248, 113, 113, 0.9)'
                                        : 'rgba(56, 189, 248, 0.7)';
                        return (
                            <div
                                key={m.id}
                                style={{
                                    ...styles.shipBracket,
                                    left: m.x,
                                    top: m.y,
                                    width: m.isLocked ? lockedSize : baseSize,
                                    height: m.isLocked ? lockedSize : baseSize,
                                    borderColor: bracketColor,
                                    borderWidth: m.isLocked || isMothership ? 2 : 1.5,
                                    boxShadow: m.isLocked
                                        ? '0 0 14px rgba(239, 68, 68, 0.85)'
                                        : isMothership
                                            ? '0 0 10px rgba(245, 158, 11, 0.45)'
                                            : 'none',
                                }}
                            >
                                {(m.isLocking || m.isLocked) && (
                                    <div
                                        style={{
                                            ...styles.lockDiamond,
                                            width: isMothership ? 40 : 22,
                                            height: isMothership ? 40 : 22,
                                            borderColor: m.isLocked ? '#ef4444' : '#f59e0b',
                                            transform: `translate(-50%, -50%) rotate(45deg) scale(${m.isLocked ? 1 : 1.7 - m.lockProgress * 0.7})`,
                                        }}
                                    />
                                )}
                                <div
                                    style={{
                                        ...styles.markerTag,
                                        color: m.isLocked
                                            ? '#ef4444'
                                            : m.isLocking
                                                ? '#fbbf24'
                                                : isMothership
                                                    ? '#fbbf24'
                                                    : isHostile
                                                        ? '#f87171'
                                                        : '#38bdf8',
                                    }}
                                >
                                    {m.isLocked
                                        ? `LOCKED [RMB/R] ${m.dist}m`
                                        : m.isLocking
                                            ? `LOCKING ${Math.round(m.lockProgress * 100)}%`
                                            : `${m.label} ${m.dist}m`}
                                </div>
                                {(isHostile || isMothership) && (
                                    <div
                                        style={{
                                            ...styles.hpTrack,
                                            height: isMothership ? 5 : 3,
                                            bottom: isMothership ? -10 : -7,
                                        }}
                                    >
                                        <div
                                            style={{
                                                ...styles.hpFill,
                                                backgroundColor: isMothership ? '#f59e0b' : '#ef4444',
                                                width: `${(m.hp / m.maxHp) * 100}%`,
                                            }}
                                        />
                                    </div>
                                )}
                            </div>
                        );
                    }
                    return (
                        <div
                            key={m.id}
                            style={{
                                ...styles.offscreenArrow,
                                left: m.x,
                                top: m.y,
                                borderTop: isMothership ? '10px solid transparent' : '7px solid transparent',
                                borderBottom: isMothership ? '10px solid transparent' : '7px solid transparent',
                                borderLeft: isMothership
                                    ? '20px solid rgba(245, 158, 11, 0.95)'
                                    : '14px solid rgba(248, 113, 113, 0.9)',
                                filter: isMothership
                                    ? 'drop-shadow(0 0 6px rgba(245, 158, 11, 0.9))'
                                    : 'drop-shadow(0 0 4px rgba(239, 68, 68, 0.8))',
                                transform: `translate(-50%, -50%) rotate(${m.angle}deg)`,
                            }}
                        />
                    );
                })}
            </div>

            {!showUniverseMenu && (
                <>
                    <div
                        style={{
                            ...styles.reticle,
                            borderColor:
                                hud.lockStatus === 'TARGET LOCKED'
                                    ? 'rgba(239, 68, 68, 0.9)'
                                    : hud.lockStatus === 'ACQUIRING...'
                                        ? 'rgba(245, 158, 11, 0.85)'
                                        : 'rgba(56, 189, 248, 0.65)',
                        }}
                    >
                        <div style={styles.reticleDot} />
                    </div>
                    {hud.mouseSteer && (
                        <div
                            style={{
                                ...styles.mousePip,
                                transform: `translate(calc(-50% + ${mouseCursor.x * 110}px), calc(-50% + ${mouseCursor.y * 110}px))`,
                            }}
                        />
                    )}
                </>
            )}

            <div style={styles.hudTopLeft}>
                <div style={styles.hudTitle}>VANGUARD COMBAT // {hud.camMode}</div>
                <div style={styles.hudRow}>
                    <span>UNIVERSE:</span>
                    <span style={{ ...styles.hudValue, color: currentUniverse.accent }}>
                        {currentUniverse.name} (H)
                    </span>
                </div>
                {currentUniverse.isSurfaceWorld && (
                    <>
                        <div style={styles.hudRow}>
                            <span>ALTITUDE:</span>
                            <span style={styles.hudValue}>{hud.altitude} m</span>
                        </div>
                        <div style={styles.hudRow}>
                            <span>TIME OF DAY:</span>
                            <span style={{ ...styles.hudValue, color: hud.earthNight ? '#c084fc' : '#fbbf24' }}>
                                {hud.earthNight ? 'NIGHT (N)' : 'DAY (N)'}
                            </span>
                        </div>
                    </>
                )}
                <div style={styles.hudRow}>
                    <span>HULL:</span>
                    <span style={styles.hudValue}>{hud.shipType}</span>
                </div>
                <div style={styles.hudRow}>
                    <span>STEERING:</span>
                    <span style={styles.hudValue}>{hud.mouseSteer ? 'MOUSE + KEYS (V)' : 'KEYS ONLY (V)'}</span>
                </div>
                <div style={styles.hudRow}>
                    <span>VELOCITY:</span>
                    <span style={styles.hudValue}>{hud.speed} m/s</span>
                </div>
                <div style={styles.hudRow}>
                    <span>MISSILE LOCK:</span>
                    <span
                        style={{
                            ...styles.hudValue,
                            color:
                                hud.lockStatus === 'TARGET LOCKED'
                                    ? '#ef4444'
                                    : hud.lockStatus === 'ACQUIRING...'
                                        ? '#fbbf24'
                                        : '#64748b',
                        }}
                    >
                        {hud.lockStatus}
                    </span>
                </div>

                <div style={styles.barLabel}>PROTON TORPEDOES ({hud.missiles}/{hud.maxMissiles}) [RMB / R]</div>
                <div style={styles.missileRow}>
                    {Array.from({ length: hud.maxMissiles }).map((_, idx) => (
                        <div
                            key={idx}
                            style={{
                                ...styles.missilePip,
                                backgroundColor: idx < hud.missiles ? '#f59e0b' : '#1e293b',
                                boxShadow: idx < hud.missiles ? '0 0 6px rgba(245, 158, 11, 0.7)' : 'none',
                            }}
                        />
                    ))}
                </div>

                <div style={styles.barLabel}>SHIELDS ({hud.shield}%)</div>
                <div style={styles.barTrack}>
                    <div
                        style={{
                            ...styles.barFill,
                            width: `${hud.shield}%`,
                            backgroundColor: hud.shield < 35 ? '#ef4444' : '#34d399',
                        }}
                    />
                </div>

                <div style={styles.barLabel}>ION AFTERBURNER</div>
                <div style={styles.barTrack}>
                    <div style={{ ...styles.barFill, width: `${hud.boost}%`, backgroundColor: '#38bdf8' }} />
                </div>
            </div>

            <div style={styles.hudTopRight}>
                <div style={styles.scoreLabel}>COMBAT SCORE</div>
                <div style={styles.scoreValue}>{hud.score}</div>
                <div style={styles.subStat}>HOSTILES DESTROYED: {hud.kills}</div>
                {currentUniverse.isSurfaceWorld && (
                    <div style={styles.mothershipStat}>BUILDINGS DESTROYED: {hud.buildingsDestroyed}</div>
                )}
                <div style={styles.mothershipStat}>MOTHERSHIPS IN SECTOR: {hud.mothershipsActive}</div>
                <div style={styles.subStat}>ATTACKERS IN SECTOR: {hud.hostilesActive}</div>
                <div style={styles.patrolStat}>PATROL SHIPS NEARBY: {hud.patrolsActive}</div>
                <div style={styles.audioBadge}>{hud.muted ? 'AUDIO: MUTED (M)' : 'AUDIO: ON (M)'}</div>
            </div>

            {/* HYPERSPACE UNIVERSE SELECTOR MODAL (PRESS H) */}
            {showUniverseMenu && (
                <div style={styles.modalBackdrop}>
                    <div style={styles.modalCard}>
                        <div style={styles.modalHeader}>
                            <div>
                                <div style={styles.modalTitle}>HYPERSPACE NAVIGATION // SELECT UNIVERSE</div>
                                <div style={styles.modalSub}>
                                    Click a destination or press keys <b>1–{UNIVERSES.length}</b> to engage jump drive
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowUniverseMenu(false)}
                                style={styles.closeBtn}
                            >
                                CLOSE [H / ESC]
                            </button>
                        </div>

                        <div style={styles.universeGrid}>
                            {UNIVERSES.map((u, idx) => {
                                const isCurrent = u.id === currentUniverse.id;
                                return (
                                    <button
                                        key={u.id}
                                        type="button"
                                        onClick={() => handleSelectUniverse(u)}
                                        style={{
                                            ...styles.universeItem,
                                            borderColor: isCurrent ? u.accent : 'rgba(148, 163, 184, 0.25)',
                                            boxShadow: isCurrent ? `0 0 18px ${u.accent}44` : 'none',
                                        }}
                                    >
                                        <div style={styles.universeItemTop}>
                                            <span style={{ ...styles.universeName, color: u.accent }}>
                                                [{idx + 1}] {u.name}
                                            </span>
                                            <span
                                                style={{
                                                    ...styles.threatBadge,
                                                    color: u.accent,
                                                    borderColor: `${u.accent}66`,
                                                }}
                                            >
                                                {isCurrent ? 'CURRENT' : `THREAT: ${u.threat}`}
                                            </span>
                                        </div>
                                        <div style={styles.universeSector}>{u.sector}</div>
                                        <div style={styles.universeDesc}>{u.description}</div>
                                        <div style={styles.universeFleet}>
                                            Motherships: {u.fleet.motherships} &nbsp;|&nbsp; Hostiles: {u.fleet.hostiles} &nbsp;|&nbsp; Patrols: {u.fleet.patrols}
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}

            {showHelp && (
                <div style={styles.controlsBar}>
                    <span><b>H</b> Universes</span>
                    <span><b>N</b> Day/Night</span>
                    <span><b>Mouse</b> Steer</span>
                    <span><b>LMB / Space</b> Heavy Blaster</span>
                    <span><b>RMB / R</b> Proton Torpedo</span>
                    <span><b>V</b> Toggle Mouse</span>
                    <span><b>W/A/S/D</b> Flight</span>
                    <span><b>Q/E</b> Roll</span>
                    <span><b>Shift</b> Boost</span>
                    <span><b>C</b> Camera</span>
                    <span><b>M</b> Mute</span>
                    <span><b>U</b> Controls</span>
                </div>
            )}
        </div>
    );
}

const styles = {
    container: {
        position: 'relative',
        width: '100%',
        height: '100vh',
        backgroundColor: '#020307',
        overflow: 'hidden',
        fontFamily: 'monospace, Segoe UI, sans-serif',
        userSelect: 'none',
    },
    canvasMount: {
        width: '100%',
        height: '100%',
    },
    damageOverlay: {
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        boxShadow: 'inset 0 0 110px rgba(239, 68, 68, 0.75)',
        backgroundColor: 'rgba(239, 68, 68, 0.12)',
    },
    warpOverlay: {
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        background: 'radial-gradient(circle, rgba(255,255,255,0.22) 0%, rgba(14,165,233,0.18) 45%, rgba(2,6,23,0.82) 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 30,
    },
    warpTitle: {
        fontSize: 28,
        fontWeight: 'bold',
        letterSpacing: 6,
        textShadow: '0 0 24px rgba(255,255,255,0.85)',
    },
    warpSub: {
        marginTop: 10,
        fontSize: 15,
        letterSpacing: 4,
        color: '#e2e8f0',
    },
    markerLayer: {
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        overflow: 'hidden',
    },
    countryBeacon: {
        position: 'absolute',
        transform: 'translate(-50%, -50%)',
        padding: '3px 8px',
        backgroundColor: 'rgba(6, 12, 24, 0.72)',
        border: '1px solid',
        borderRadius: 4,
        fontSize: 10,
        letterSpacing: 1,
        whiteSpace: 'nowrap',
        backdropFilter: 'blur(3px)',
    },
    shipBracket: {
        position: 'absolute',
        transform: 'translate(-50%, -50%)',
        borderStyle: 'solid',
        borderRadius: 4,
        boxSizing: 'border-box',
    },
    lockDiamond: {
        position: 'absolute',
        top: '50%',
        left: '50%',
        width: 22,
        height: 22,
        border: '1.5px solid',
        boxSizing: 'border-box',
    },
    markerTag: {
        position: 'absolute',
        top: -16,
        left: '50%',
        transform: 'translateX(-50%)',
        whiteSpace: 'nowrap',
        fontSize: 10,
        fontWeight: 'bold',
        letterSpacing: 0.6,
        textShadow: '0 1px 4px rgba(0,0,0,0.9)',
    },
    hpTrack: {
        position: 'absolute',
        bottom: -7,
        left: 0,
        width: '100%',
        height: 3,
        backgroundColor: 'rgba(15, 23, 42, 0.85)',
        borderRadius: 2,
        overflow: 'hidden',
    },
    hpFill: {
        height: '100%',
        backgroundColor: '#ef4444',
    },
    offscreenArrow: {
        position: 'absolute',
        width: 0,
        height: 0,
    },
    reticle: {
        position: 'absolute',
        top: '50%',
        left: '50%',
        width: 44,
        height: 44,
        transform: 'translate(-50%, -50%)',
        border: '1.5px solid rgba(56, 189, 248, 0.65)',
        borderRadius: '50%',
        pointerEvents: 'none',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
    },
    reticleDot: {
        width: 4,
        height: 4,
        borderRadius: '50%',
        backgroundColor: '#34d399',
    },
    mousePip: {
        position: 'absolute',
        top: '50%',
        left: '50%',
        width: 12,
        height: 12,
        border: '1.5px solid rgba(52, 211, 153, 0.85)',
        borderRadius: '50%',
        pointerEvents: 'none',
    },
    hudTopLeft: {
        position: 'absolute',
        top: 20,
        left: 20,
        padding: '14px 18px',
        backgroundColor: 'rgba(6, 10, 18, 0.72)',
        border: '1px solid rgba(56, 189, 248, 0.28)',
        borderRadius: 8,
        color: '#e2e8f0',
        minWidth: 265,
        backdropFilter: 'blur(6px)',
    },
    hudTitle: {
        color: '#38bdf8',
        fontWeight: 'bold',
        fontSize: 12,
        letterSpacing: 1.5,
        marginBottom: 8,
    },
    hudRow: {
        display: 'flex',
        justifyContent: 'space-between',
        fontSize: 12,
        marginBottom: 4,
        color: '#94a3b8',
    },
    hudValue: {
        color: '#34d399',
        fontWeight: 'bold',
    },
    barLabel: {
        fontSize: 11,
        color: '#94a3b8',
        marginTop: 8,
        marginBottom: 4,
    },
    missileRow: {
        display: 'flex',
        gap: 6,
    },
    missilePip: {
        flex: 1,
        height: 6,
        borderRadius: 2,
        transition: 'background-color 0.15s ease',
    },
    barTrack: {
        width: '100%',
        height: 6,
        backgroundColor: '#1e293b',
        borderRadius: 3,
        overflow: 'hidden',
    },
    barFill: {
        height: '100%',
        transition: 'width 0.08s linear',
    },
    hudTopRight: {
        position: 'absolute',
        top: 20,
        right: 20,
        padding: '12px 18px',
        backgroundColor: 'rgba(6, 10, 18, 0.72)',
        border: '1px solid rgba(52, 211, 153, 0.28)',
        borderRadius: 8,
        textAlign: 'right',
        backdropFilter: 'blur(6px)',
    },
    scoreLabel: {
        fontSize: 11,
        color: '#94a3b8',
        letterSpacing: 1,
    },
    scoreValue: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#34d399',
    },
    mothershipStat: {
        fontSize: 11,
        color: '#fbbf24',
        marginTop: 2,
        fontWeight: 'bold',
    },
    subStat: {
        fontSize: 11,
        color: '#f87171',
        marginTop: 2,
        fontWeight: 'bold',
    },
    patrolStat: {
        fontSize: 11,
        color: '#38bdf8',
        marginTop: 2,
        fontWeight: 'bold',
    },
    audioBadge: {
        fontSize: 10,
        color: '#94a3b8',
        marginTop: 6,
        letterSpacing: 1,
    },
    modalBackdrop: {
        position: 'absolute',
        inset: 0,
        backgroundColor: 'rgba(2, 6, 16, 0.76)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 25,
        padding: 20,
    },
    modalCard: {
        width: '100%',
        maxWidth: 820,
        backgroundColor: 'rgba(12, 18, 30, 0.94)',
        border: '1px solid rgba(56, 189, 248, 0.42)',
        borderRadius: 12,
        padding: 24,
        boxShadow: '0 24px 60px rgba(0, 0, 0, 0.75)',
        color: '#e2e8f0',
    },
    modalHeader: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        gap: 16,
        marginBottom: 18,
        borderBottom: '1px solid rgba(148, 163, 184, 0.2)',
        paddingBottom: 14,
    },
    modalTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        letterSpacing: 2,
        color: '#38bdf8',
    },
    modalSub: {
        fontSize: 12,
        color: '#94a3b8',
        marginTop: 4,
    },
    closeBtn: {
        backgroundColor: 'rgba(30, 41, 59, 0.9)',
        border: '1px solid rgba(148, 163, 184, 0.35)',
        color: '#e2e8f0',
        padding: '6px 12px',
        borderRadius: 6,
        fontSize: 11,
        fontFamily: 'inherit',
        cursor: 'pointer',
        letterSpacing: 1,
    },
    universeGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(235px, 1fr))',
        gap: 12,
    },
    universeItem: {
        textAlign: 'left',
        backgroundColor: 'rgba(15, 23, 42, 0.85)',
        border: '1px solid rgba(148, 163, 184, 0.25)',
        borderRadius: 8,
        padding: 14,
        cursor: 'pointer',
        fontFamily: 'inherit',
        color: '#e2e8f0',
        transition: 'transform 0.12s ease, border-color 0.15s ease',
    },
    universeItemTop: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 8,
        marginBottom: 4,
    },
    universeName: {
        fontSize: 13,
        fontWeight: 'bold',
        letterSpacing: 1,
    },
    threatBadge: {
        fontSize: 9,
        fontWeight: 'bold',
        padding: '2px 6px',
        borderRadius: 4,
        border: '1px solid',
        letterSpacing: 0.6,
    },
    universeSector: {
        fontSize: 10,
        color: '#94a3b8',
        letterSpacing: 1,
        marginBottom: 6,
    },
    universeDesc: {
        fontSize: 11,
        color: '#cbd5e1',
        lineHeight: 1.4,
        marginBottom: 8,
    },
    universeFleet: {
        fontSize: 10,
        color: '#94a3b8',
        borderTop: '1px solid rgba(148, 163, 184, 0.15)',
        paddingTop: 6,
    },
    controlsBar: {
        position: 'absolute',
        bottom: 20,
        left: '50%',
        transform: 'translateX(-50%)',
        display: 'flex',
        gap: 14,
        flexWrap: 'wrap',
        justifyContent: 'center',
        padding: '10px 20px',
        backgroundColor: 'rgba(6, 10, 18, 0.74)',
        border: '1px solid rgba(148, 163, 184, 0.22)',
        borderRadius: 999,
        color: '#cbd5e1',
        fontSize: 12,
        backdropFilter: 'blur(6px)',
    },
};
