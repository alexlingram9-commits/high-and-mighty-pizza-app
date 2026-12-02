import Svg, { Circle, Path } from "react-native-svg";

/** Open pizza box: two lid flaps up, the carton below, a pie inside. */
export function PizzaBoxIcon({ color, size = 24 }: { color: string; size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d="M1 11 L5 2 L9 11 Z" fill={color} />
      <Path d="M15 11 L19 2 L23 11 Z" fill={color} />
      <Path
        d="M2 10 H22 V21.2 H2 Z"
        stroke={color}
        strokeWidth={1.8}
        strokeLinejoin="round"
      />
      <Circle cx="12" cy="15.7" r="3.1" fill={color} />
    </Svg>
  );
}
