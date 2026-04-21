import {
  Text,
  TextProps,
  TextStyle,
  StyleProp,
  useColorScheme,
} from "react-native";
import { Colors } from "@/constants/Colors";

type ThemedTextProps = TextProps & {
  title?: boolean;
  style?: StyleProp<TextStyle>;
};

const ThemedText = ({ style, title = false, ...props }: ThemedTextProps) => {
  const colorScheme = useColorScheme();
  const scheme = colorScheme === "dark" ? "dark" : "light";
  const theme = Colors[scheme];

  const textColor = title ? theme.title : theme.text;

  return <Text style={[{ color: textColor }, style]} {...props} />;
};

export default ThemedText;
