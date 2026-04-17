import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';
import { ThemeProvider } from './ThemeContext';
import HomeScreen from './screens/HomeScreen';
import ChatScreen from './screens/VoiceScreen';
import CalendarScreen from './screens/CalendarScreen';
import ImageScreen from './screens/ImageScreen';
import NewsScreen from './screens/NewsScreen';
import SettingsScreen from './screens/SettingsScreen';

const Stack = createStackNavigator();


export default function App() {
  return (
    <ThemeProvider>
      <NavigationContainer>
        <Stack.Navigator 
          initialRouteName="Home"
          screenOptions={{
            headerShown: false,
          }}
        >
          <Stack.Screen name="Home" component={HomeScreen} />
          <Stack.Screen 
            name="Chat" 
            component={ChatScreen} 
            options={{ title: 'AI Chat' }} 
          />
          <Stack.Screen name="Calendar" component={CalendarScreen} />
          <Stack.Screen name="Image" component={ImageScreen} />
          <Stack.Screen name="News" component={NewsScreen} />
          <Stack.Screen name="Settings" component={SettingsScreen} />
        </Stack.Navigator>
        <StatusBar style="auto" />
      </NavigationContainer>
    </ThemeProvider>
  );
}