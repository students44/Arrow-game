import { useColorScheme } from 'react-native';
import { light, dark } from '../constants/theme';
import { useGame } from '../store/game';
export function useTheme() {
  const system = useColorScheme();
  const theme = useGame((s) => s.profile.settings.theme);
  return (theme === 'system' ? system : theme) === 'dark' ? dark : light;
}
