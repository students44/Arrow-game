export const light = {
  bg: '#F8FAFC',
  surface: '#FFFFFF',
  ink: '#111827',
  muted: '#606D86',
  primary: '#6366F1',
  accent: '#504BD8',
  deep: '#4A40CD',
  tint: '#EBECFF',
  line: '#E4E8F1',
  success: '#22C55E',
  error: '#EF4444',
  coin: '#F59E0B',
  warm: '#FFF3D8',
  soft: '#EEF1FF',
};
export const dark = {
  ...light,
  bg: '#0F172A',
  surface: '#1E293B',
  ink: '#F8FAFC',
  muted: '#ACBAD2',
  primary: '#818CF8',
  accent: '#B2B6FF',
  deep: '#5047D7',
  tint: '#313761',
  line: '#33435D',
  warm: '#483724',
  soft: '#192244',
};
export type Palette = typeof light;
export const tiers = ['Easy', 'Medium', 'Hard', 'Expert'];
export const tier = (n: number) => (n <= 20 ? 0 : n <= 45 ? 1 : n <= 75 ? 2 : 3);
