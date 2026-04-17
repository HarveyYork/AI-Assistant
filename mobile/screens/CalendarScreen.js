import React, { useState, useEffect, useContext } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, FlatList, Alert, Modal, ScrollView } from 'react-native';
import axios from 'axios';
import ThemeContext from '../ThemeContext';
import { API_BASE } from '../config';

export default function CalendarScreen() {
  const { theme } = useContext(ThemeContext);
  const [requestText, setRequestText] = useState('');
  const [events, setEvents] = useState([]);
  const [editingEvent, setEditingEvent] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [isManualMode, setIsManualMode] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    startTime: new Date().toISOString().slice(0, 16),
    endTime: new Date(Date.now() + 3600000).toISOString().slice(0, 16),
  });
  const [countdowns, setCountdowns] = useState({});

  useEffect(() => {
    fetchEvents();
    const timer = setInterval(updateCountdowns, 1000);
    return () => clearInterval(timer);
  }, [events]);

  const updateCountdowns = () => {
    const newCountdowns = {};
    const now = new Date();
    
    events.forEach(event => {
      const eventTime = new Date(event.start_time);
      const diff = eventTime - now;
      
      if (diff > 0) {
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        
        newCountdowns[event.id] = {
          display: `${days}d ${hours}h ${minutes}m ${seconds}s`,
          isUrgent: diff < 3600000,
          isPassed: false,
        };
      } else {
        newCountdowns[event.id] = {
          display: 'Event started',
          isUrgent: false,
          isPassed: true,
        };
      }
    });
    
    setCountdowns(newCountdowns);
  };

  const fetchEvents = async () => {
    try {
      const res = await axios.get(`${API_BASE}/calendar/events`);
      setEvents(res.data || []);
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Cannot load calendar events. Make sure the backend is running.');
    }
  };

  const scheduleEvent = async () => {
    if (!requestText.trim()) {
      Alert.alert('Error', 'Please enter event details');
      return;
    }

    try {
      const res = await axios.post(`${API_BASE}/calendar/schedule`, {
        request_text: requestText,
      });

      Alert.alert('Success', `Event scheduled: ${res.data.title}`);
      setRequestText('');
      fetchEvents();
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Failed to schedule event.');
    }
  };

  const addManualEvent = async () => {
    if (!formData.title.trim()) {
      Alert.alert('Error', 'Please enter event title');
      return;
    }

    try {
      const startTime = new Date(formData.startTime);
      const endTime = new Date(formData.endTime);

      if (editingEvent) {
        // Update event
        await axios.put(`${API_BASE}/calendar/events/${editingEvent.id}`, {
          title: formData.title,
          description: formData.description,
          start_time: startTime.toISOString(),
          end_time: endTime.toISOString(),
        });
        Alert.alert('Success', 'Event updated successfully');
      } else {
        // Create event
        await axios.post(`${API_BASE}/calendar/events`, {
          title: formData.title,
          description: formData.description,
          start_time: startTime.toISOString(),
          end_time: endTime.toISOString(),
        });
        Alert.alert('Success', 'Event created successfully');
      }

      setFormData({ title: '', description: '', startTime: new Date().toISOString().slice(0, 16), endTime: new Date(Date.now() + 3600000).toISOString().slice(0, 16) });
      setEditingEvent(null);
      setShowAddModal(false);
      setIsManualMode(false);
      fetchEvents();
    } catch (error) {
      console.error(error);
      Alert.alert('Error', editingEvent ? 'Failed to update event.' : 'Failed to create event.');
    }
  };

  const editEvent = (event) => {
    setEditingEvent(event);
    setFormData({
      title: event.title,
      description: event.description,
      startTime: new Date(event.start_time).toISOString().slice(0, 16),
      endTime: new Date(event.end_time).toISOString().slice(0, 16),
    });
    setIsManualMode(true);
    setShowAddModal(true);
  };

  const deleteEvent = (eventId) => {
    Alert.alert('Delete Event', 'Are you sure you want to delete this event?', [
      { text: 'Cancel', onPress: () => {} },
      {
        text: 'Delete',
        onPress: async () => {
          try {
            await axios.delete(`${API_BASE}/calendar/events/${eventId}`);
            Alert.alert('Success', 'Event deleted successfully');
            fetchEvents();
          } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Failed to delete event.');
          }
        },
      },
    ]);
  };

  const closeModal = () => {
    setShowAddModal(false);
    setEditingEvent(null);
    setIsManualMode(false);
    setRequestText('');
    setFormData({ title: '', description: '', startTime: new Date().toISOString().slice(0, 16), endTime: new Date(Date.now() + 3600000).toISOString().slice(0, 16) });
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Text style={[styles.title, { color: theme.colors.text }]}>📅 Calendar</Text>
      <Text style={[styles.subtitle, { color: theme.colors.textSecondary }]}>Manage your events and tasks</Text>

      <TouchableOpacity style={styles.addButton} onPress={() => setShowAddModal(true)}>
        <Text style={styles.addButtonText}>+ Add Event</Text>
      </TouchableOpacity>

      <Text style={[styles.sectionTitle, { color: theme.colors.text }]}>Upcoming Events</Text>
      <FlatList
        data={events}
        keyExtractor={(item) => item.id.toString()}
        ListEmptyComponent={<Text style={[styles.emptyText, { color: theme.colors.textSecondary }]}>No scheduled events yet.</Text>}
        renderItem={({ item }) => {
          const countdown = countdowns[item.id];
          const isUrgent = countdown?.isUrgent;
          const isPassed = countdown?.isPassed;
          
          return (
            <View style={[
              styles.eventItem, 
              { 
                backgroundColor: theme.colors.surface, 
                borderColor: isUrgent ? '#FF3B30' : theme.colors.border,
                borderWidth: isUrgent ? 2 : 1,
              }
            ]}>
              {isUrgent && !isPassed && (
                <View style={styles.notificationBadge}>
                  <Text style={styles.badgeText}>🔔 URGENT</Text>
                </View>
              )}
              
              <View style={styles.eventHeader}>
                <Text style={[styles.eventTitle, { color: theme.colors.text }]}>{item.title}</Text>
                {isUrgent && !isPassed && <Text style={styles.urgentIndicator}>⚠️</Text>}
              </View>
              
              <Text style={[styles.eventDetail, { color: theme.colors.textSecondary }]}>{item.description}</Text>
              
              <View style={styles.timeContainer}>
                <Text style={[styles.eventDate, { color: theme.colors.textSecondary }]}>
                  📅 {new Date(item.start_time).toLocaleDateString()}
                </Text>
                <Text style={[styles.eventDate, { color: theme.colors.textSecondary }]}>
                  🕐 {new Date(item.start_time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                </Text>
              </View>
              
              {countdown && (
                <View style={[
                  styles.countdownBox,
                  { 
                    backgroundColor: isUrgent ? 'rgba(255, 59, 48, 0.1)' : 'rgba(0, 0, 0, 0.05)',
                    borderColor: isUrgent ? '#FF3B30' : theme.colors.border,
                  }
                ]}>
                  <Text style={[
                    styles.countdownText,
                    { color: isUrgent ? '#FF3B30' : theme.colors.textSecondary }
                  ]}>
                    ⏱️ {countdown.display}
                  </Text>
                </View>
              )}
              
              <View style={styles.eventActions}>
                <TouchableOpacity 
                  style={[styles.actionButton, styles.editButton]}
                  onPress={() => editEvent(item)}
                >
                  <Text style={styles.actionButtonText}>✏️ Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={[styles.actionButton, styles.deleteButton]}
                  onPress={() => deleteEvent(item.id)}
                >
                  <Text style={styles.actionButtonText}>🗑️ Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          );
        }}
      />

      <Modal visible={showAddModal} transparent animationType="slide">
        <View style={[styles.modalContainer, { backgroundColor: theme.colors.background }]}>
          <TouchableOpacity style={styles.closeButton} onPress={closeModal}>
            <Text style={[styles.closeButtonText, { color: theme.colors.text }]}>✕ Close</Text>
          </TouchableOpacity>

          <ScrollView style={styles.modalContent}>
            <Text style={[styles.modalTitle, { color: theme.colors.text }]}>
              {editingEvent ? '✏️ Edit Event' : '➕ Add Event'}
            </Text>

            <View style={styles.tabButtons}>
              <TouchableOpacity 
                style={[styles.tabButton, !isManualMode && styles.tabButtonActive]}
                onPress={() => setIsManualMode(false)}
              >
                <Text style={[styles.tabButtonText, !isManualMode && styles.tabButtonTextActive]}>Quick Add</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.tabButton, isManualMode && styles.tabButtonActive]}
                onPress={() => setIsManualMode(true)}
              >
                <Text style={[styles.tabButtonText, isManualMode && styles.tabButtonTextActive]}>Manual</Text>
              </TouchableOpacity>
            </View>

            {!isManualMode ? (
              <>
                <TextInput
                  style={[styles.input, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border, color: theme.colors.text }]}
                  placeholder="e.g., Meeting with John tomorrow at 3pm"
                  placeholderTextColor={theme.colors.textSecondary}
                  value={requestText}
                  onChangeText={setRequestText}
                  multiline
                />
                <TouchableOpacity style={styles.submitButton} onPress={scheduleEvent}>
                  <Text style={styles.submitButtonText}>Schedule Event</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <TextInput
                  style={[styles.input, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border, color: theme.colors.text }]}
                  placeholder="Event Title"
                  placeholderTextColor={theme.colors.textSecondary}
                  value={formData.title}
                  onChangeText={(text) => setFormData({...formData, title: text})}
                />
                <TextInput
                  style={[styles.input, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border, color: theme.colors.text }]}
                  placeholder="Description"
                  placeholderTextColor={theme.colors.textSecondary}
                  value={formData.description}
                  onChangeText={(text) => setFormData({...formData, description: text})}
                  multiline
                />
                <Text style={[styles.label, { color: theme.colors.text }]}>Start Time (YYYY-MM-DDTHH:mm)</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border, color: theme.colors.text }]}
                  placeholder="2024-12-25T14:30"
                  placeholderTextColor={theme.colors.textSecondary}
                  value={formData.startTime}
                  onChangeText={(text) => setFormData({...formData, startTime: text})}
                />
                <Text style={[styles.label, { color: theme.colors.text }]}>End Time (YYYY-MM-DDTHH:mm)</Text>
                <TextInput
                  style={[styles.input, { backgroundColor: theme.colors.surface, borderColor: theme.colors.border, color: theme.colors.text }]}
                  placeholder="2024-12-25T15:30"
                  placeholderTextColor={theme.colors.textSecondary}
                  value={formData.endTime}
                  onChangeText={(text) => setFormData({...formData, endTime: text})}
                />
                <TouchableOpacity style={styles.submitButton} onPress={addManualEvent}>
                  <Text style={styles.submitButtonText}>{editingEvent ? 'Update Event' : 'Create Event'}</Text>
                </TouchableOpacity>
              </>
            )}
          </ScrollView>
        </View>
      </Modal>
    </View>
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
    marginBottom: 16,
    textAlign: 'center',
  },
  addButton: {
    backgroundColor: '#34C759',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 20,
  },
  addButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 16,
  },
  eventItem: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    position: 'relative',
  },
  notificationBadge: {
    position: 'absolute',
    top: -12,
    right: 12,
    backgroundColor: '#FF3B30',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    zIndex: 10,
  },
  badgeText: {
    color: 'white',
    fontSize: 10,
    fontWeight: 'bold',
  },
  eventHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  eventTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  urgentIndicator: {
    fontSize: 18,
  },
  eventDetail: {
    fontSize: 14,
    marginBottom: 8,
  },
  eventDate: {
    fontSize: 12,
    marginBottom: 4,
  },
  eventActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  editButton: {
    backgroundColor: '#007AFF',
  },
  deleteButton: {
    backgroundColor: '#FF3B30',
  },
  actionButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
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
    marginBottom: 16,
  },
  tabButtons: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
  },
  tabButtonActive: {
    backgroundColor: '#007AFF',
  },
  tabButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  tabButtonTextActive: {
    color: 'white',
  },
  input: {
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 8,
    marginBottom: 12,
    minHeight: 50,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
    marginBottom: 6,
  },
  submitButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  submitButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  timeContainer: {
    marginBottom: 10,
  },
  countdownBox: {
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 12,
  },
  countdownText: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
});
