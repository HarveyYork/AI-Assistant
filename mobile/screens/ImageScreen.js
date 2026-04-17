import React, { useState, useContext } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, Alert, ScrollView, ActivityIndicator } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import axios from 'axios';
import ThemeContext from '../ThemeContext';
import { API_BASE } from '../config';

export default function ImageScreen() {
  const { theme } = useContext(ThemeContext);
  const [image, setImage] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);

  const pickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (permissionResult.granted === false) {
      Alert.alert('Permission required', 'Permission to access your photo library is required.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      setImage(result.assets[0]);
      setAnalysis(null);
    }
  };

  const takePhoto = async () => {
    const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
    if (permissionResult.granted === false) {
      Alert.alert('Permission required', 'Permission to access your camera is required.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      setImage(result.assets[0]);
      setAnalysis(null);
    }
  };

  const analyzeImage = async () => {
    if (!image) {
      Alert.alert('Error', 'Please select or take a photo first');
      return;
    }

    setAnalyzing(true);
    const formData = new FormData();
    formData.append('file', {
      uri: image.uri,
      type: 'image/jpeg',
      name: 'image.jpg',
    });

    try {
      const res = await axios.post(`${API_BASE}/image/analyze`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 30000,
      });
      setAnalysis(res.data);
    } catch (error) {
      console.error('Error:', error.message);
      const errorMsg = error.response?.data?.detail || 'Failed to analyze image. Confirm the backend is running.';
      Alert.alert('Analysis Error', errorMsg);
    } finally {
      setAnalyzing(false);
    }
  };

  const clearImage = () => {
    setImage(null);
    setAnalysis(null);
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Text style={[styles.title, { color: theme.colors.text }]}>Image Analysis</Text>
      <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>Analyze images like Google Lens</Text>

      {!image ? (
        <View style={styles.imagePlaceholder}>
          <Text style={[styles.placeholderText, { color: theme.colors.textSecondary }]}>📷 No image selected</Text>
        </View>
      ) : (
        <View style={styles.imageContainer}>
          <Image source={{ uri: image.uri }} style={styles.image} />
          <TouchableOpacity style={styles.clearButton} onPress={clearImage}>
            <Text style={styles.clearButtonText}>✕</Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.buttonsContainer}>
        <TouchableOpacity 
          style={[styles.button, { backgroundColor: '#007AFF', opacity: analyzing ? 0.6 : 1 }]} 
          onPress={pickImage}
          disabled={analyzing}
        >
          <Text style={styles.buttonText}>📁 Gallery</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.button, { backgroundColor: '#34C759', opacity: analyzing ? 0.6 : 1 }]}
          onPress={takePhoto}
          disabled={analyzing}
        >
          <Text style={styles.buttonText}>📷 Camera</Text>
        </TouchableOpacity>
      </View>

      <TouchableOpacity 
        style={[styles.analyzeButton, { opacity: !image || analyzing ? 0.5 : 1 }]}
        onPress={analyzeImage}
        disabled={!image || analyzing}
      >
        {analyzing ? (
          <ActivityIndicator color="white" size="small" />
        ) : (
          <Text style={styles.analyzeButtonText}>Analyze Image</Text>
        )}
      </TouchableOpacity>

      {analysis && (
        <View style={[styles.analysisContainer, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}>
          <Text style={[styles.analysisTitle, { color: theme.colors.text }]}>Analysis Results</Text>

          <View style={styles.analysisItem}>
            <Text style={[styles.analysisLabel, { color: theme.colors.textSecondary }]}>Category</Text>
            <Text style={[styles.analysisValue, { color: theme.colors.text }]}>{analysis.category}</Text>
          </View>

          <View style={styles.analysisItem}>
            <Text style={[styles.analysisLabel, { color: theme.colors.textSecondary }]}>Confidence</Text>
            <View style={styles.confidenceBar}>
              <View style={[styles.confidenceFill, { width: `${analysis.confidence * 100}%` }]} />
            </View>
            <Text style={[styles.analysisValue, { color: theme.colors.text }]}>{(analysis.confidence * 100).toFixed(1)}%</Text>
          </View>

          <View style={styles.analysisItem}>
            <Text style={[styles.analysisLabel, { color: theme.colors.textSecondary }]}>Description</Text>
            <Text style={[styles.analysisDescription, { color: theme.colors.text }]}>{analysis.description}</Text>
          </View>

          {analysis.analysis && (
            <View style={styles.analysisItem}>
              <Text style={[styles.analysisLabel, { color: theme.colors.textSecondary }]}>Detailed Analysis</Text>
              <Text style={[styles.analysisDescription, { color: theme.colors.text }]}>{analysis.analysis}</Text>
            </View>
          )}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 15,
    marginBottom: 20,
    textAlign: 'center',
  },
  imagePlaceholder: {
    height: 240,
    borderRadius: 16,
    borderWidth: 2,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    borderColor: '#ccc',
    backgroundColor: '#f9f9f9',
  },
  placeholderText: {
    fontSize: 16,
  },
  imageContainer: {
    position: 'relative',
    marginBottom: 24,
  },
  image: {
    width: '100%',
    height: 300,
    borderRadius: 16,
    backgroundColor: '#e0e0e0',
  },
  clearButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 36,
    height: 36,
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  clearButtonText: {
    color: 'white',
    fontSize: 20,
    fontWeight: 'bold',
  },
  buttonsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  button: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  analyzeButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 24,
  },
  analyzeButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
  analysisContainer: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
    marginBottom: 20,
  },
  analysisTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  analysisItem: {
    marginBottom: 16,
  },
  analysisLabel: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  analysisValue: {
    fontSize: 16,
    fontWeight: '500',
  },
  analysisDescription: {
    fontSize: 14,
    lineHeight: 20,
  },
  confidenceBar: {
    height: 8,
    backgroundColor: '#e0e0e0',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  confidenceFill: {
    height: '100%',
    backgroundColor: '#34C759',
    borderRadius: 4,
  },
});