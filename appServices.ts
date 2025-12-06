


import { UserProfile, TestResult, Badge } from '../types';
import { BADGES } from '../constants';

// --- Sound Service ---
class SoundService {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = false;

  constructor() {
    if (typeof window !== 'undefined') {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        this.ctx = new AudioContextClass();
      }
    }
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    return this.isMuted;
  }

  playTone(frequency: number, type: 'sine' | 'square' | 'triangle', duration: number) {
    if (this.isMuted || !this.ctx) return;
    
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, this.ctx.currentTime);
    
    gain.gain.setValueAtTime(0.1, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.00001, this.ctx.currentTime + duration);
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    
    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  playClick() { this.playTone(600, 'sine', 0.1); }
  playSuccess() { 
    if(this.isMuted) return;
    this.playTone(400, 'sine', 0.1);
    setTimeout(() => this.playTone(600, 'sine', 0.1), 100);
    setTimeout(() => this.playTone(1000, 'triangle', 0.3), 200);
  }
  playNotification() {
    if(this.isMuted) return;
    this.playTone(800, 'sine', 0.1);
    setTimeout(() => this.playTone(1200, 'sine', 0.2), 150);
  }
}

export const soundService = new SoundService();

// --- Storage Service ---
const USER_KEY = 'psycho_user_profile';

export const getUserProfile = (): UserProfile | null => {
  if (typeof localStorage === 'undefined') return null;
  const data = localStorage.getItem(USER_KEY);
  return data ? JSON.parse(data) : null;
};

export const saveUserProfile = (profile: UserProfile) => {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(USER_KEY, JSON.stringify(profile));
};

export const createGuestUser = (): UserProfile => {
  return {
    name: 'Guest User',
    results: [],
    badges: [],
    joinDate: new Date().toISOString()
  };
};

export const updateUserResults = (result: TestResult): { profile: UserProfile, newBadges: Badge[] } => {
  let profile = getUserProfile() || createGuestUser();
  
  // Add result
  profile.results.unshift(result);
  
  // Check Badges
  const newBadges: Badge[] = [];
  BADGES.forEach(badge => {
    if (!profile.badges.includes(badge.id) && badge.condition(profile)) {
      profile.badges.push(badge.id);
      newBadges.push(badge);
    }
  });
  
  saveUserProfile(profile);
  return { profile, newBadges };
};
