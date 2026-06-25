import { SymbolView } from 'expo-symbols';

type Props = {
  name: string;
  size?: number;
  tintColor?: string;
  resizeMode?: string;
  style?: any;
};

export default function SymbolIcon({ name, size = 20, tintColor, resizeMode, style }: Props) {
  return (
    <SymbolView
      name={name as any}
      size={size}
      tintColor={tintColor}
      resizeMode={resizeMode as any}
      style={style}
    />
  );
}
