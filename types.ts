
export interface GameAssets {
  birdImageSrc: string | null;
  bgmSrc: string | null;
  gameOverSoundSrc: string | null;
}

export enum GameState {
  LANDING = 'LANDING',
  HOME = 'HOME',
  ABOUT = 'ABOUT',
  PRIVACY = 'PRIVACY',
  CONTACT = 'CONTACT',
  TERMS = 'TERMS',
  DISCLAIMER = 'DISCLAIMER',
  UPLOAD = 'UPLOAD',
  READY = 'READY',
  PLAYING = 'PLAYING',
  GAME_OVER = 'GAME_OVER',
}

export interface PipeData {
  x: number;
  topHeight: number;
  passed: boolean;
}