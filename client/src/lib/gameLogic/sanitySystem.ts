import * as THREE from "three";

export interface SanityEffect {
  type: 'hallucination' | 'vision_distortion' | 'audio_distortion' | 'ui_glitch';
  intensity: number; // 0-1
  duration: number; // seconds
  active: boolean;
}

export interface Hallucination {
  id: string;
  type: 'fake_enemy' | 'fake_item' | 'fake_sound' | 'fake_shadow';
  position: THREE.Vector3;
  duration: number;
  active: boolean;
}

export class SanitySystem {
  private sanityThresholds = {
    high: 70,
    medium: 40,
    low: 20,
    critical: 10
  };

  private activeEffects: SanityEffect[] = [];
  private activeHallucinations: Hallucination[] = [];
  private effectCounter = 0;

  getSanityLevel(sanity: number, maxSanity: number): 'high' | 'medium' | 'low' | 'critical' {
    const percentage = (sanity / maxSanity) * 100;
    
    if (percentage >= this.sanityThresholds.high) return 'high';
    if (percentage >= this.sanityThresholds.medium) return 'medium';
    if (percentage >= this.sanityThresholds.low) return 'low';
    return 'critical';
  }

  updateSanityEffects(sanity: number, maxSanity: number, playerPosition: THREE.Vector3): {
    effects: SanityEffect[];
    hallucinations: Hallucination[];
    shouldTriggerNewEffect: boolean;
  } {
    const sanityLevel = this.getSanityLevel(sanity, maxSanity);
    
    // Clean up expired effects
    this.activeEffects = this.activeEffects.filter(effect => effect.active);
    this.activeHallucinations = this.activeHallucinations.filter(hall => hall.active);

    // Determine if we should trigger new effects
    const shouldTriggerNewEffect = this.shouldTriggerEffect(sanityLevel);
    
    if (shouldTriggerNewEffect) {
      this.triggerRandomEffect(sanityLevel, playerPosition);
    }

    return {
      effects: [...this.activeEffects],
      hallucinations: [...this.activeHallucinations],
      shouldTriggerNewEffect
    };
  }

  private shouldTriggerEffect(sanityLevel: 'high' | 'medium' | 'low' | 'critical'): boolean {
    const triggerChances = {
      high: 0.001, // 0.1% chance per frame
      medium: 0.003, // 0.3% chance per frame
      low: 0.006, // 0.6% chance per frame
      critical: 0.01 // 1% chance per frame
    };

    return Math.random() < triggerChances[sanityLevel];
  }

  private triggerRandomEffect(sanityLevel: 'high' | 'medium' | 'low' | 'critical', playerPosition: THREE.Vector3): void {
    const availableEffects = this.getAvailableEffects(sanityLevel);
    const randomEffect = availableEffects[Math.floor(Math.random() * availableEffects.length)];
    
    this.activateEffect(randomEffect, sanityLevel, playerPosition);
  }

  private getAvailableEffects(sanityLevel: 'high' | 'medium' | 'low' | 'critical'): string[] {
    const baseEffects = ['vision_distortion', 'audio_distortion'];
    
    switch (sanityLevel) {
      case 'high':
        return ['audio_distortion'];
      case 'medium':
        return [...baseEffects];
      case 'low':
        return [...baseEffects, 'hallucination', 'ui_glitch'];
      case 'critical':
        return [...baseEffects, 'hallucination', 'ui_glitch'];
    }
  }

  private activateEffect(effectType: string, sanityLevel: 'high' | 'medium' | 'low' | 'critical', playerPosition: THREE.Vector3): void {
    const intensity = this.getEffectIntensity(sanityLevel);
    const duration = this.getEffectDuration(sanityLevel);

    if (effectType === 'hallucination') {
      this.createHallucination(playerPosition, duration);
    } else {
      const effect: SanityEffect = {
        type: effectType as SanityEffect['type'],
        intensity,
        duration,
        active: true
      };

      this.activeEffects.push(effect);

      // Auto-deactivate after duration
      setTimeout(() => {
        effect.active = false;
      }, duration * 1000);
    }
  }

  private getEffectIntensity(sanityLevel: 'high' | 'medium' | 'low' | 'critical'): number {
    const intensityMap = {
      high: 0.2,
      medium: 0.4,
      low: 0.7,
      critical: 1.0
    };
    
    return intensityMap[sanityLevel] * (0.5 + Math.random() * 0.5); // Add some randomness
  }

  private getEffectDuration(sanityLevel: 'high' | 'medium' | 'low' | 'critical'): number {
    const baseDurations = {
      high: 2,
      medium: 4,
      low: 6,
      critical: 8
    };
    
    return baseDurations[sanityLevel] + Math.random() * 3; // 0-3 seconds variation
  }

  private createHallucination(playerPosition: THREE.Vector3, duration: number): void {
    const hallucinationTypes = ['fake_enemy', 'fake_item', 'fake_shadow'] as const;
    const type = hallucinationTypes[Math.floor(Math.random() * hallucinationTypes.length)];
    
    // Create hallucination at random position near player
    const angle = Math.random() * Math.PI * 2;
    const distance = 5 + Math.random() * 10;
    const position = new THREE.Vector3(
      playerPosition.x + Math.cos(angle) * distance,
      playerPosition.y,
      playerPosition.z + Math.sin(angle) * distance
    );

    const hallucination: Hallucination = {
      id: `hallucination_${this.effectCounter++}`,
      type,
      position,
      duration,
      active: true
    };

    this.activeHallucinations.push(hallucination);

    // Auto-deactivate after duration
    setTimeout(() => {
      hallucination.active = false;
    }, duration * 1000);

    console.log(`환상 발생: ${type} at ${position.x.toFixed(1)}, ${position.z.toFixed(1)}`);
  }

  // Methods for UI effects
  getVisionDistortionIntensity(): number {
    const visionEffects = this.activeEffects.filter(e => e.type === 'vision_distortion');
    return visionEffects.reduce((total, effect) => total + effect.intensity, 0);
  }

  getUIGlitchIntensity(): number {
    const glitchEffects = this.activeEffects.filter(e => e.type === 'ui_glitch');
    return glitchEffects.reduce((total, effect) => total + effect.intensity, 0);
  }

  getAudioDistortionIntensity(): number {
    const audioEffects = this.activeEffects.filter(e => e.type === 'audio_distortion');
    return audioEffects.reduce((total, effect) => total + effect.intensity, 0);
  }

  // Trigger specific effects manually
  triggerPanicAttack(playerPosition: THREE.Vector3): void {
    console.log("패닉 어택 발생!");
    
    // Trigger multiple effects at once
    this.activateEffect('vision_distortion', 'critical', playerPosition);
    this.activateEffect('ui_glitch', 'critical', playerPosition);
    this.activateEffect('hallucination', 'critical', playerPosition);
    
    // Multiple hallucinations
    for (let i = 0; i < 3; i++) {
      setTimeout(() => {
        this.createHallucination(playerPosition, 8);
      }, i * 1000);
    }
  }

  clearAllEffects(): void {
    this.activeEffects.forEach(effect => effect.active = false);
    this.activeHallucinations.forEach(hall => hall.active = false);
    this.activeEffects = [];
    this.activeHallucinations = [];
  }
}

export const sanitySystem = new SanitySystem();