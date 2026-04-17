import React, { useContext } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import ThemeContext from '../ThemeContext';

export default function HomeScreen({ navigation }) {
  const { theme } = useContext(ThemeContext);

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]} contentContainerStyle={styles.content}>
      <Text style={[styles.title, { color: theme.colors.text }]}>AI Assistant</Text>
      <View style={styles.mainPanel}>
        <View style={[styles.sidePanel, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
          <Text style={[styles.panelTitle, { color: theme.colors.text }]}>Main Features</Text>
          <TouchableOpacity style={[styles.panelButton, styles.chatButton]} onPress={() => navigation.navigate('Chat')}>
            <Text style={styles.buttonText}>💬 Chat Assistant</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.panelButton, styles.calendarButton]} onPress={() => navigation.navigate('Calendar')}>
            <Text style={styles.buttonText}>📅 Calendar</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.panelButton, styles.imageButton]} onPress={() => navigation.navigate('Image')}>
            <Text style={styles.buttonText}>🖼️ Image Analysis</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.panelButton, styles.newsButton]} onPress={() => navigation.navigate('News')}>
            <Text style={styles.buttonText}>📰 News Feed</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.panelButton, styles.settingsButton]} onPress={() => navigation.navigate('Settings')}>
            <Text style={styles.buttonText}>⚙️ Settings</Text>
          </TouchableOpacity>
        </View>
        <View style={[styles.infoPanel, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
          <Text style={[styles.panelTitle, { color: theme.colors.text }]}>About This App</Text>
          <Text style={[styles.infoText, { color: theme.colors.text }]}>
            Welcome to your AI Assistant! Use the chat screen for a conversational experience. Access calendar scheduling, image analysis, and news feeds from the side panel.
          </Text>
          <Text style={[styles.infoText, { color: theme.colors.text }]}>
            This interface works like a standard assistant with quick access to all major features and settings.
          </Text>
          <Text style={[styles.infoText, { color: theme.colors.textSecondary, fontSize: 12 }]}>
            💡 Tip: Go to Settings to customize your experience and toggle dark mode.
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  mainPanel: {
    flex: 1,
    marginBottom: 20,
  },
  sidePanel: {
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 4,
  },
  infoPanel: {
    borderRadius: 16,
    padding: 20,
    marginTop: 20,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 4,
  },
  panelTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 16,
  },
  panelButton: {
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 12,
    marginBottom: 12,
  },
  chatButton: {
    backgroundColor: '#007AFF',
  },
  calendarButton: {
    backgroundColor: '#34C759',
  },
  imageButton: {
    backgroundColor: '#FF9500',
  },
  newsButton: {
    backgroundColor: '#FF3B30',
  },
  settingsButton: {
    backgroundColor: '#5856D6',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
  },
  infoText: {
    fontSize: 15,
    lineHeight: 24,
    marginBottom: 12,
  },
});