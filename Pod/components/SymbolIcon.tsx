import { Text } from 'react-native';

const EMOJI: Record<string, string> = {
  'house.fill': '🏠',
  'magnifyingglass': '🔍',
  'plus': '+',
  'person.fill': '👤',
  'leaf.fill': '🌿',
  'message.fill': '💬',
  'gearshape.fill': '⚙️',
  'flame.fill': '🔥',
  'books.vertical.fill': '📚',
  'figure.run': '🏃',
  'book.fill': '📖',
  'laptopcomputer': '💻',
  'music.note': '🎵',
  'figure.mind.and.body': '🧘',
  'drop.fill': '💧',
  'fork.knife': '🍴',
  'pencil': '✏️',
  'target': '🎯',
  'figure.strengthtraining.traditional': '💪',
  'paintbrush.fill': '🎨',
  'moon.fill': '🌙',
};

type Props = {
  name: string;
  size?: number;
  tintColor?: string;
  resizeMode?: string;
  style?: any;
};

export default function SymbolIcon({ name, size = 20, style }: Props) {
  return (
    <Text style={[{ fontSize: size * 0.85, textAlign: 'center' as const, lineHeight: size * 1.1 }, style]}>
      {EMOJI[name] || '●'}
    </Text>
  );
}
