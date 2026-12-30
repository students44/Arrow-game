import { render, fireEvent } from '@testing-library/react-native';
import { Button } from '../src/components/UI';
jest.mock('@expo/vector-icons/Ionicons', () => 'Icon');
jest.mock('expo-router', () => ({ router: {} }));
jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);
// React Native's first render may load native mocks on a cold Windows cache.
jest.setTimeout(60000);
test('button supports accessible presses and disabled state', async () => {
  const onPress = jest.fn();
  const ui = await render(<Button label="Next level" onPress={onPress} />);
  await fireEvent.press(ui.getByRole('button', { name: 'Next level' }));
  await ui.rerender(<Button label="Next level" onPress={onPress} disabled />);
  await fireEvent.press(ui.getByRole('button', { name: 'Next level' }));
  expect(onPress).toHaveBeenCalledTimes(1);
});
