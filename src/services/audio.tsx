import { useEffect } from 'react';
import { useAudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';
import { useGame } from '../store/game';

// Expo's player exposes imperative native setters for playback options.
function configureMusic(player: ReturnType<typeof useAudioPlayer>, enabled: boolean) {
  player.loop = true;
  player.volume = 0.22;
  if (enabled) player.play();
  else player.pause();
}

export function Soundtrack() {
  const settings = useGame((s) => s.profile.settings);
  const music = useAudioPlayer(require('../../assets/sounds/music.wav'));
  const clear = useAudioPlayer(require('../../assets/sounds/clear.wav'));
  const blocked = useAudioPlayer(require('../../assets/sounds/blocked.wav'));
  useEffect(() => {
    configureMusic(music, settings.music);
  }, [music, settings.music]);
  useEffect(
    () =>
      useGame.subscribe((s, previous) => {
        if (!s.motion || s.motion === previous.motion) return;
        const fail = s.motion.blocked;
        if (s.profile.settings.sound) {
          const player = fail ? blocked : clear;
          void player
            .seekTo(0)
            .then(() => player.play())
            .catch(() => {});
        }
        if (s.profile.settings.vibration)
          void Haptics.notificationAsync(
            fail
              ? Haptics.NotificationFeedbackType.Warning
              : Haptics.NotificationFeedbackType.Success,
          ).catch(() => {});
      }),
    [clear, blocked],
  );
  return null;
}
