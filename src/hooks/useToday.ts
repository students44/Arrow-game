import { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { dateKey } from '../utils/date';
export function useToday() {
  const [today, setToday] = useState(dateKey);
  useEffect(() => {
    const refresh = () => setToday(dateKey());
    const timer = setInterval(refresh, 30000);
    const listener = AppState.addEventListener('change', refresh);
    return () => {
      clearInterval(timer);
      listener.remove();
    };
  }, []);
  return today;
}
