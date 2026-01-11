import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { useEffect, useState } from 'react';

export default function App() {
  const [dateTime, setDateTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setDateTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formattedDateTime = dateTime.toLocaleString();

  return (
    <View style={styles.container}>

      {/* Date & Time (Top Right) */}
      <Text style={styles.dateTimeText}>
        {formattedDateTime}
      </Text>

      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={[styles.button, styles.leftButton]}
          onPress={() => console.log('Regular pressed')}
        >
          <Text style={styles.buttonText}>Regular</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.rightButton]}
          onPress={() => console.log('Priority pressed')}
        >
          <Text style={styles.buttonText}>Priority</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.noteText}>
        Please get your queues ticket here
      </Text>

      <StatusBar style="auto" />
    </View>
  );
}



const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    justifyContent: 'center',
  },

  dateTimeText: {
    position: 'absolute',
    top: 40,
    right: 20,
    fontSize: 14,
    color: '#555',
    fontWeight: '500',
  },

  buttonRow: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  button: {
    flex: 0.48,
    height: 90,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },

  leftButton: {
    backgroundColor: '#007AFF',
  },

  rightButton: {
    backgroundColor: '#34C759',
  },

  buttonText: {
    color: '#fff',
    fontWeight: '600',
  },

  noteText: {
    marginTop: 16,
    textAlign: 'center',
    color: '#000000ff',
    fontSize: 20,
    fontWeight: 'bold',
  },
});
