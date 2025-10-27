import {
  CircleDot,
  Waves,
  Sun,
  Grid,
  ShieldAlert,
  Droplet,
  Wind,
  Smile,
  Combine,
  HeartPulse,
  Sparkles,
  Sprout,
  Bot,
  TestTube,
  CalendarDays,
  Moon,
  Leaf,
  MapPin,
  Phone,
  Star,
  Building,
  type LucideIcon,
} from 'lucide-react';

export const getIssueIcon = (issue: string): LucideIcon => {
  const normalizedIssue = issue.toLowerCase().trim();
  const issueMap: Record<string, LucideIcon> = {
    acne: CircleDot,
    pigmentation: Sparkles,
    'dark spots': Sparkles,
    wrinkles: Waves,
    pores: Grid,
    redness: HeartPulse,
    eczema: ShieldAlert,
    tanning: Sun,
  };
  return issueMap[normalizedIssue] || Sprout;
};

export const getSkinTypeIcon = (skinType: string): LucideIcon => {
  const normalizedType = skinType.toLowerCase().trim();
  const typeMap: Record<string, LucideIcon> = {
    oily: Droplet,
    dry: Wind,
    normal: Smile,
    combination: Combine,
    sensitive: ShieldAlert,
  };
  return typeMap[normalizedType] || Sprout;
};

export const routineIcons = {
  morning: CalendarDays,
  night: Moon,
  ingredients: TestTube,
  tips: Leaf,
};

export const clinicIcons = {
  name: Building,
  address: MapPin,
  contact: Phone,
  rating: Star,
};

export const SkinAiLogo = Bot;
