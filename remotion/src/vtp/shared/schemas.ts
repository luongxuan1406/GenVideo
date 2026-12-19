export type Emotion =
  | 'neutral'
  | 'happy'
  | 'sad'
  | 'worried'
  | 'surprised'
  | 'angry'
  | 'thinking';

export type Pose =
  | 'idle'
  | 'talk'
  | 'point'
  | 'shrug'
  | 'walk-1'
  | 'walk-2'
  | 'sit'
  | 'think';

export type MouthShape = 'closed' | 'small' | 'medium' | 'wide' | 'round';

export type HairStyle =
  | 'short-neat'
  | 'spiky'
  | 'bob'
  | 'long-straight'
  | 'ponytail'
  | 'curly'
  | 'bald-cap'
  | 'bun'
  | 'receding'
  | 'pigtails';

export type FacialHair =
  | 'none'
  | 'stubble'
  | 'mustache'
  | 'goatee'
  | 'full-beard'
  | 'long-beard';

export type Accessory =
  | 'none'
  | 'glasses'
  | 'sunglasses'
  | 'cap'
  | 'non-la'
  | 'bucket-hat'
  | 'headset'
  | 'tie'
  | 'scarf'
  | 'red-scarf'
  | 'bearskin-hat'
  | 'crown'
  | 'top-hat'
  | 'goggles'
  | 'spark-hair';

export type TopStyle =
  | 't-shirt'
  | 'tank-top'
  | 'polo'
  | 'dress-shirt'
  | 'jacket'
  | 'ao-ba-ba'
  | 'ao-dai'
  | 'royal-guard'
  | 'inventor-vest'
  | 'lab-coat'
  | 'royal-cape';

export type CharacterStyle = 'classic' | 'stick-sticker' | 'chibi' | 'flat-minimal';

export type BottomStyle =
  | 'long-pants'
  | 'shorts'
  | 'cargo-shorts'
  | 'skirt'
  | 'long-skirt';

export type FootwearStyle =
  | 'sneakers'
  | 'dep-to-ong'
  | 'flip-flops'
  | 'sandals'
  | 'leather-shoes'
  | 'barefoot';

export type AgeGroup = 'kid' | 'young' | 'adult' | 'middle-aged' | 'senior';

export type Gender = 'male' | 'female';

export type CameraMove =
  | 'static'
  | 'zoom-in'
  | 'zoom-out'
  | 'pan-left'
  | 'pan-right'
  | 'shake'
  | 'drift'
  | 'push-in'
  | 'whip-pan'
  | 'pull-out'
  | 'follow';

export type CameraAngle = 'eye-level' | 'low-angle' | 'high-angle' | 'top-down';

export type ShotSize = 'establishing' | 'wide' | 'medium' | 'close-up';

export type TimeOfDay = 'day' | 'sunset' | 'night';

export type CustomBackgroundStyle =
  | 'room'
  | 'outdoor'
  | 'studio'
  | 'minimal'
  | 'tech'
  | 'nature'
  | 'space';

export interface CustomBackground {
  id?: string;
  label?: string;
  description?: string;
  style: CustomBackgroundStyle;
  skyTop: string;
  skyBottom: string;
  wall: string;
  floor: string;
  accent: string;
  timeOfDay: TimeOfDay;
  subtitle?: string;
  imagePath?: string;
}

export interface Character {
  id: string;
  name: string;
  seed: number;
  rigStyle: CharacterStyle;
  stickerOutline?: boolean;
  gender: Gender;
  ageGroup: AgeGroup;
  voiceId: string;
  parts: {
    hairStyle: HairStyle;
    facialHair: FacialHair;
    accessory: Accessory;
    topStyle: TopStyle;
    bottomStyle: BottomStyle;
    footwearStyle: FootwearStyle;
  };
  palette: {
    skin: string;
    hair: string;
    shirt: string;
    pants: string;
    shoes: string;
    accent: string;
  };
  proportions: {
    heightScale: number;
    headScale: number;
    shoulderScale: number;
  };
}

// Lightweight stubs if any runtime code reads .options
export const HairStyleSchema = { options: ['short-neat', 'spiky', 'bob', 'long-straight', 'ponytail', 'curly', 'bald-cap', 'bun', 'receding', 'pigtails'] as const };
export const FacialHairSchema = { options: ['none', 'stubble', 'mustache', 'goatee', 'full-beard', 'long-beard'] as const };
export const AccessorySchema = { options: ['none', 'glasses', 'sunglasses', 'cap', 'non-la', 'bucket-hat', 'headset', 'tie', 'scarf', 'red-scarf', 'bearskin-hat', 'crown', 'top-hat', 'goggles', 'spark-hair'] as const };
export const TopStyleSchema = { options: ['t-shirt', 'tank-top', 'polo', 'dress-shirt', 'jacket', 'ao-ba-ba', 'ao-dai', 'royal-guard', 'inventor-vest', 'lab-coat', 'royal-cape'] as const };
export const BottomStyleSchema = { options: ['long-pants', 'shorts', 'cargo-shorts', 'skirt', 'long-skirt'] as const };
export const FootwearStyleSchema = { options: ['sneakers', 'dep-to-ong', 'flip-flops', 'sandals', 'leather-shoes', 'barefoot'] as const };
export const AgeGroupSchema = { options: ['kid', 'young', 'adult', 'middle-aged', 'senior'] as const };
export const CharacterSchema = { parse: (v: unknown): Character => v as Character };
