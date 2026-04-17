import React, { useContext } from 'react';
import { View, Text, Switch, StyleSheet } from 'react-native';
import ThemeContext from '../ThemeContext';
import { API_BASE } from '../config';

export default function SettingsScreen() {
  const { darkMode, setDarkMode, theme } = useContext(ThemeContext);
  const [notifications, setNotifications] = React.useState(true);

  const themeStyles = getThemeStyles(theme.colors, darkMode);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Text style={[styles.title, { color: theme.colors.text }]}>Settings</Text>
      <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>Backend endpoint:</Text>
      <Text style={[styles.hostText, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border, color: theme.colors.text }]}>{API_BASE}</Text>
      <View style={[styles.settingRow, { borderBottomColor: theme.colors.border }]}>
        <Text style={[styles.settingLabel, { color: theme.colors.text }]}>Dark Mode</Text>
        <Switch value={darkMode} onValueChange={setDarkMode} />
      </View>
      <View style={[styles.settingRow, { borderBottomColor: theme.colors.border }]}>
        <Text style={[styles.settingLabel, { color: theme.colors.text }]}>Notifications</Text>
        <Switch value={notifications} onValueChange={setNotifications} />
      </View>
      <Text style={[styles.description, { color: theme.colors.textSecondary }]}>
        If your device cannot connect, use the backend host shown above. For Android emulator use 10.0.2.2 and for iOS simulator use 127.0.0.1.
      </Text>
    </View>
  );
}

const getThemeStyles = (colors, darkMode) => ({
  container: {
    backgroundColor: colors.background,
  },
  text: {
    color: colors.text,
  },
  secondaryText: {
    color: colors.textSecondary,
  },
});

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 16,
    marginBottom: 8,
  },
  hostText: {
    padding: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 20,
  },
  settingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  settingLabel: {
    fontSize: 16,
  },
  description: {
    marginTop: 22,
    fontSize: 14,
    lineHeight: 20,
  },
});
