import {
  View,
  Text,
  useColorScheme,
  StyleProp,
  TextStyle,
  TextInputProps,
  TextInput,
} from "react-native";
import { Colors } from "@/constants/Colors";

type ThemedTextInputProps = TextInputProps & {
  style?: StyleProp<TextStyle>;
};

const ThemedTextInput = ({ style, ...props }: ThemedTextInputProps) => {
  const colorScheme = useColorScheme();
  const scheme = colorScheme === "dark" ? "dark" : "light";
  const theme = Colors[scheme];

  return (
    <TextInput
      style={[
        {
          backgroundColor: theme.uiBackground,
          color: theme.text,
          padding: 20,
          borderRadius: 6,
        },
        style,
      ]}
      {...props}
    />
  );
};

export default ThemedTextInput;
