import { router } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";

import { supervisorLogin } from "../../api/authApi";
import { COLORS, getBreakpoints } from "../../constants/colors";
import { notify } from "../../utility/feedback";
import { saveLoginData } from "../../utility/secureStorage";
import Icon from "../common/Icon";
import { makeStyles } from "./Login.styles";

const logo = require("../../../assets/images/logo.png");

export const SUPERVISOR_HOME = "/supervisor/stock";

export default function Login() {
  const [phoneNumber, setPhoneNumber] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const { width } = useWindowDimensions();
  const styles = makeStyles(getBreakpoints(width));

  const handleLogin = async () => {
    if (!phoneNumber.trim() || !password.trim()) {
      notify("Validation", "Please enter Mobile Number and Password.");
      return;
    }

    if (phoneNumber.length !== 10) {
      notify("Validation", "Mobile Number must be 10 digits.");
      return;
    }

    try {
      setLoading(true);

      const response = await supervisorLogin(phoneNumber, password);

      if (response?.status !== "SUCCESS" || !response.payload) {
        notify("Login Failed", response?.message || "Invalid credentials.");
        return;
      }

      await saveLoginData(response.payload);

      router.replace(SUPERVISOR_HOME);
    } catch (error) {
      notify("Login Failed", error.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.card}>
          <Image source={logo} style={styles.logo} resizeMode="contain" />

          <Text style={styles.title}>Warehouse</Text>
          <Text style={styles.subtitle}>Supervisor sign in</Text>

          <View style={styles.inputWrap}>
            <Icon name="phone" size={styles.iconSize} color={COLORS.placeholder} />
            <TextInput
              style={styles.input}
              placeholder="Mobile Number"
              placeholderTextColor={COLORS.placeholder}
              value={phoneNumber}
              onChangeText={(value) => setPhoneNumber(value.replace(/\D/g, ""))}
              keyboardType="phone-pad"
              maxLength={10}
              autoComplete="tel"
              textContentType="telephoneNumber"
            />
          </View>

          <View style={styles.inputWrap}>
            <Icon name="lock" size={styles.iconSize} color={COLORS.placeholder} />
            <TextInput
              style={styles.input}
              placeholder="Password"
              placeholderTextColor={COLORS.placeholder}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoComplete="current-password"
              textContentType="password"
              returnKeyType="go"
              onSubmitEditing={handleLogin}
            />
            <TouchableOpacity
              onPress={() => setShowPassword((s) => !s)}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={showPassword ? "Hide password" : "Show password"}
            >
              <Icon
                name={showPassword ? "eye" : "eyeOff"}
                size={styles.iconSize}
                color={COLORS.placeholder}
              />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.button}
            onPress={handleLogin}
            disabled={loading}
            activeOpacity={0.85}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>LOGIN</Text>
            )}
          </TouchableOpacity>

          <Text style={styles.footer}>
            © {new Date().getFullYear()} Balaji Blossoms
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
