import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import * as Speech from 'expo-speech';

export default function TTSTest() {
  const [testing, setTesting] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);

  const addLog = (message: string) => {
    console.log(message);
    setLogs(prev => [...prev, message]);
  };

  const testTTS = async () => {
    setTesting(true);
    setLogs([]);
    
    try {
      addLog('🔍 Starting TTS test...');
      
      // Test 1: Check if Speech module exists
      addLog(`📱 Speech module: ${Speech ? 'Available' : 'Not available'}`);
      
      // Test 2: Try to get available voices with timeout
      addLog('🔍 Checking available voices...');
      try {
        const voicesPromise = Speech.getAvailableVoicesAsync();
        const timeoutPromise = new Promise((_, reject) => 
          setTimeout(() => reject(new Error('Timeout')), 5000)
        );
        
        const voices = await Promise.race([voicesPromise, timeoutPromise]) as any[];
        addLog(`📱 Available voices: ${voices.length}`);
        if (voices.length > 0) {
          voices.slice(0, 5).forEach(voice => {
            addLog(`  - ${voice.name} (${voice.language})`);
          });
        } else {
          addLog('⚠️ No voices found!');
        }
      } catch (voiceError) {
        addLog(`⚠️ Could not get voices: ${voiceError}`);
        addLog('📱 Continuing with test anyway...');
      }
      
      // Test 3: Try simple speech
      addLog('🎤 Testing speech with simple message...');
      let speechStarted = false;
      let speechCompleted = false;
      
      const timeout = setTimeout(() => {
        if (!speechStarted) {
          addLog('⏰ Timeout: Speech did not start after 5 seconds');
          setTesting(false);
          Alert.alert('Timeout', 'Speech did not start. TTS may not be working.');
        }
      }, 5000);
      
      Speech.speak('Test one two three', {
        language: 'en-US',
        pitch: 1.0,
        rate: 1.0,
        volume: 1.0,
        onStart: () => {
          speechStarted = true;
          clearTimeout(timeout);
          addLog('✅ Speech started!');
        },
        onDone: () => {
          speechCompleted = true;
          addLog('✅ Speech completed!');
          setTesting(false);
          Alert.alert('Success!', 'TTS is working! You should have heard "Test one two three"');
        },
        onStopped: () => {
          addLog('⏹️ Speech stopped');
          setTesting(false);
        },
        onError: (error) => {
          clearTimeout(timeout);
          addLog(`❌ Speech error: ${JSON.stringify(error)}`);
          setTesting(false);
          Alert.alert('Error', 'TTS failed. Check logs.');
        },
      });
      
      addLog('🎤 Speech.speak() called');
      
    } catch (error) {
      addLog(`💥 Error: ${error}`);
      setTesting(false);
      Alert.alert('Error', String(error));
    }
  };

  const testSimple = () => {
    setLogs([]);
    addLog('🎤 Simple test: Speaking now...');
    
    Speech.speak('Hello from TV', {
      language: 'en-US',
      onStart: () => addLog('✅ Started!'),
      onDone: () => addLog('✅ Done!'),
      onError: (e) => addLog(`❌ Error: ${JSON.stringify(e)}`),
    });
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>TTS Test Panel</Text>
      
      <TouchableOpacity 
        style={[styles.button, testing && styles.buttonDisabled]} 
        onPress={testTTS}
        disabled={testing}
      >
        <Text style={styles.buttonText}>
          {testing ? 'Testing...' : 'Test TTS (Full)'}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity 
        style={styles.button} 
        onPress={testSimple}
      >
        <Text style={styles.buttonText}>
          Test TTS (Simple)
        </Text>
      </TouchableOpacity>

      <View style={styles.logsContainer}>
        <Text style={styles.logsTitle}>Logs:</Text>
        {logs.map((log, index) => (
          <Text key={index} style={styles.logText}>{log}</Text>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 20,
    right: 20,
    backgroundColor: 'rgba(0,0,0,0.8)',
    padding: 20,
    borderRadius: 10,
    width: 400,
    maxHeight: 600,
    zIndex: 9999,
  },
  title: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  button: {
    backgroundColor: '#4fc3f7',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
  },
  buttonDisabled: {
    backgroundColor: '#666',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  logsContainer: {
    marginTop: 10,
    maxHeight: 400,
  },
  logsTitle: {
    color: '#4fc3f7',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  logText: {
    color: '#fff',
    fontSize: 12,
    marginBottom: 3,
    fontFamily: 'monospace',
  },
});
