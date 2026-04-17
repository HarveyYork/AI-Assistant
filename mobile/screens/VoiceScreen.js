import React, { useState, useContext, useRef, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import axios from 'axios';
import ThemeContext from '../ThemeContext';
import { API_BASE } from '../config';

export default function VoiceScreen() {
  const { theme } = useContext(ThemeContext);
  const [message, setMessage] = useState('');
  const [conversation, setConversation] = useState([
    { role: 'assistant', text: 'Hi! I\'m your AI Chat Assistant. How can I help you today?' }
  ]);
  const [loading, setLoading] = useState(false);
  const scrollViewRef = useRef(null);

  useEffect(() => {
    scrollViewRef.current?.scrollToEnd({ animated: true });
  }, [conversation]);

  const sendMessage = async () => {
    const trimmed = message.trim();
    if (!trimmed) {
      Alert.alert('Error', 'Please enter a message');
      return;
    }

    setConversation(prev => [...prev, { role: 'user', text: trimmed }]);
    setMessage('');
    setLoading(true);

    try {
      const res = await axios.post(`${API_BASE}/voice/respond`, { message: trimmed }, { timeout: 30000 });
      const responseText = res.data.response || 'No response received';
      setConversation(prev => [...prev, { role: 'assistant', text: responseText }]);
    } catch (error) {
      console.error('Error:', error.message);
      const errorMessage = error.response?.data?.detail || 'Failed to get response. Make sure the backend is running on port 8001.';
      setConversation(prev => [...prev, { role: 'assistant', text: `⚠️ ${errorMessage}` }]);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    Alert.alert('Clear Chat', 'Are you sure you want to clear the conversation?', [
      { text: 'Cancel', onPress: () => {} },
      { text: 'Clear', onPress: () => setConversation([{ role: 'assistant', text: 'Hi! I\'m your AI Chat Assistant. How can I help you today?' }]) },
    ]);
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: theme.colors.text }]}>AI Chat Assistant</Text>
        <TouchableOpacity onPress={clearChat} style={styles.clearButton}>
          <Text style={[styles.clearButtonText, { color: theme.colors.textSecondary }]}>Clear</Text>
        </TouchableOpacity>
      </View>

      <ScrollView 
        ref={scrollViewRef}
        style={styles.chatContainer}
        contentContainerStyle={styles.chatContent}
        showsVerticalScrollIndicator={false}
      >
        {conversation.map((item, index) => (
          <View 
            key={index} 
            style={[
              styles.chatBubbleWrapper,
              item.role === 'user' ? styles.userWrapper : styles.assistantWrapper
            ]}
          >
            <View 
              style={[
                styles.chatBubble,
                item.role === 'user' 
                  ? [styles.userBubble, { backgroundColor: '#007AFF' }]
                  : [styles.assistantBubble, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]
              ]}
            >
              <Text 
                style={[
                  styles.chatText,
                  { color: item.role === 'user' ? 'white' : theme.colors.text }
                ]}
              >
                {item.text}
              </Text>
            </View>
          </View>
        ))}
        {loading && (
          <View style={[styles.chatBubbleWrapper, styles.assistantWrapper]}>
            <View style={[styles.chatBubble, styles.assistantBubble, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
              <Text style={[styles.typingText, { color: theme.colors.textSecondary }]}>Assistant is typing...</Text>
            </View>
          </View>
        )}
      </ScrollView>

      <View style={[styles.inputContainer, { backgroundColor: theme.colors.background, borderTopColor: theme.colors.border }]}>
        <TextInput
          style={[
            styles.input,
            { 
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              color: theme.colors.text,
              placeholderTextColor: theme.colors.textSecondary
            }
          ]}
          placeholder="Type your message here..."
          placeholderTextColor={theme.colors.textSecondary}
          value={message}
          onChangeText={setMessage}
          multiline
          maxHeight={100}
          editable={!loading}
        />
        <TouchableOpacity 
          style={[styles.button, { opacity: loading ? 0.6 : 1 }]}
          onPress={sendMessage} 
          disabled={loading}
        >
          <Text style={styles.buttonText}>{loading ? '...' : '↑'}</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  clearButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  clearButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  chatContainer: {
    flex: 1,
  },
  chatContent: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  chatBubbleWrapper: {
    marginBottom: 12,
    flexDirection: 'row',
  },
  userWrapper: {
    justifyContent: 'flex-end',
  },
  assistantWrapper: {
    justifyContent: 'flex-start',
  },
  chatBubble: {
    maxWidth: '80%',
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  userBubble: {
    borderBottomRightRadius: 4,
  },
  assistantBubble: {
    borderBottomLeftRadius: 4,
    borderWidth: 1,
  },
  chatText: {
    fontSize: 15,
    lineHeight: 20,
  },
  typingText: {
    fontSize: 14,
    fontStyle: 'italic',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderTopWidth: 1,
    gap: 8,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 24,
    maxHeight: 100,
  },
  button: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#007AFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 20,
    fontWeight: '600',
  },
});