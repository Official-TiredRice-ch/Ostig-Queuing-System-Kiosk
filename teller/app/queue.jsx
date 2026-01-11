import { View, Text } from "react-native";

export default function Queue() {
  return (
    <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
      <Text style={{ fontSize: 24 }}>Your Queue Number</Text>
      <Text style={{ fontSize: 40 }}>A-001</Text>
    </View>
  );
}
