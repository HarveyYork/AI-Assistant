import React, { useState, useEffect, useContext } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, FlatList, Alert, Modal, ScrollView } from 'react-native';
import axios from 'axios';
import ThemeContext from '../ThemeContext';
import { API_BASE } from '../config';

export default function NewsScreen() {
  const { theme } = useContext(ThemeContext);
  const [news, setNews] = useState([]);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchNews();
  }, []);

  const fetchNews = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/news/feed`, { params: { max_results: 15 } });
      if (res.data && Array.isArray(res.data)) {
        setNews(res.data);
      } else {
        setNews([]);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to fetch news. Confirm the backend is running.');
      console.error(error);
      setNews([]);
    } finally {
      setLoading(false);
    }
  };

  const formatPublished = (dateValue) => {
    try {
      const date = new Date(dateValue);
      return date.toLocaleString();
    } catch {
      return dateValue;
    }
  };

  const openArticle = (article) => {
    setSelectedArticle(article);
  };

  const closeModal = () => {
    setSelectedArticle(null);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Text style={[styles.title, { color: theme.colors.text }]}>News Feed</Text>
      <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>Latest curated headlines</Text>
      <TouchableOpacity style={[styles.button, { opacity: loading ? 0.6 : 1 }]} onPress={fetchNews} disabled={loading}>
        <Text style={styles.buttonText}>{loading ? 'Loading...' : 'Refresh News'}</Text>
      </TouchableOpacity>
      <FlatList
        data={news}
        keyExtractor={(item) => item.id.toString()}
        ListEmptyComponent={<Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>No news available yet.</Text>}
        renderItem={({ item }) => (
          <TouchableOpacity 
            style={[styles.newsItem, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border }]}
            onPress={() => openArticle(item)}
          >
            <Text style={[styles.newsTitle, { color: theme.colors.text }]}>{item.title}</Text>
            <Text style={[styles.newsSummary, { color: theme.colors.textSecondary }]} numberOfLines={3}>
              {item.summary || 'No summary available'}
            </Text>
            <View style={styles.newsFooter}>
              <Text style={[styles.newsSource, { color: theme.colors.textSecondary }]}>{item.source}</Text>
              <Text style={[styles.newsDate, { color: theme.colors.textSecondary }]}>{formatPublished(item.published)}</Text>
            </View>
          </TouchableOpacity>
        )}
      />

      {selectedArticle && (
        <Modal visible={!!selectedArticle} transparent animationType="slide">
          <View style={[styles.modalContainer, { backgroundColor: theme.colors.background }]}>
            <TouchableOpacity style={styles.closeButton} onPress={closeModal}>
              <Text style={[styles.closeButtonText, { color: theme.colors.text }]}>✕ Close</Text>
            </TouchableOpacity>
            <ScrollView style={styles.modalContent}>
              <Text style={[styles.modalTitle, { color: theme.colors.text }]}>{selectedArticle.title}</Text>
              <Text style={[styles.modalSource, { color: theme.colors.textSecondary }]}>Source: {selectedArticle.source}</Text>
              <Text style={[styles.modalDate, { color: theme.colors.textSecondary }]}>{formatPublished(selectedArticle.published)}</Text>
              <View style={[styles.divider, { backgroundColor: theme.colors.border }]} />
              <Text style={[styles.modalSummary, { color: theme.colors.text }]}>{selectedArticle.summary}</Text>
              {selectedArticle.url && (
                <TouchableOpacity style={styles.readMoreButton} onPress={() => Alert.alert('Link', selectedArticle.url)}>
                  <Text style={styles.readMoreText}>Open Full Article</Text>
                </TouchableOpacity>
              )}
            </ScrollView>
          </View>
        </Modal>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 15,
    marginBottom: 20,
    textAlign: 'center',
  },
  button: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 18,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  newsItem: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  newsTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8,
  },
  newsSummary: {
    fontSize: 13,
    marginBottom: 10,
    lineHeight: 20,
  },
  newsFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  newsSource: {
    fontSize: 12,
    fontWeight: '600',
  },
  newsDate: {
    fontSize: 11,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
  },
  modalContainer: {
    flex: 1,
    paddingTop: 40,
  },
  closeButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
  },
  closeButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  modalContent: {
    padding: 20,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  modalSource: {
    fontSize: 14,
    marginBottom: 6,
  },
  modalDate: {
    fontSize: 12,
    marginBottom: 16,
  },
  divider: {
    height: 1,
    marginVertical: 16,
  },
  modalSummary: {
    fontSize: 15,
    lineHeight: 24,
    marginBottom: 20,
  },
  readMoreButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 10,
  },
  readMoreText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});
