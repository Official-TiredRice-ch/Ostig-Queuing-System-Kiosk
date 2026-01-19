import { StatusBar } from 'expo-status-bar';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Dimensions,
  ScrollView,
  SafeAreaView,
  Animated,
} from 'react-native';
import { useEffect, useRef, useState } from 'react';
import { router } from 'expo-router';
import ServerStatus from '../components/ServerStatus';
import ManualServerInput from '../components/ManualServerInput';
import ConnectionDebug from '../components/ConnectionDebug'; 

const { width, height } = Dimensions.get('window');

export default function App() {
  const [dateTime, setDateTime] = useState(new Date());

  const lineAnim = useRef(new Animated.Value(0)).current;
  const circleAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const timer = setInterval(() => setDateTime(new Date()), 1000);

    Animated.loop(
      Animated.timing(lineAnim, {
        toValue: 1,
        duration: 4000,
        useNativeDriver: true,
      })
    ).start();

    Animated.loop(
      Animated.timing(circleAnim, {
        toValue: 1,
        duration: 6000,
        useNativeDriver: true,
      })
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 1200,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0,
          duration: 1200,
          useNativeDriver: true,
        }),
      ])
    ).start();

    return () => clearInterval(timer);
  }, []);

  const lineMove = lineAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-width, width],
  });

  const rotate = circleAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const pulse = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.15],
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />

      {/* ✅ ANIMATED BACKGROUND (VISIBLE NOW) */}
      <View style={styles.background}>
        <Animated.View
          style={[
            styles.line,
            { transform: [{ translateX: lineMove }] },
          ]}
        />
        <Animated.View
          style={[
            styles.line2,
            { transform: [{ translateX: Animated.multiply(lineMove, -1) }] },
          ]}
        />
        <Animated.View
          style={[
            styles.circle,
            { transform: [{ rotate }] },
          ]}
        />
        <Animated.View
          style={[
            styles.pulse,
            { transform: [{ scale: pulse }] },
          ]}
        />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.dateText}>
            {dateTime.toLocaleDateString()} {dateTime.toLocaleTimeString()}
          </Text>
        </View>

        <Text style={styles.title}>Please select your queue type</Text>
        
        {/* Server Status */}
        <ServerStatus />
        
        {/* Manual Server Input */}
        <ManualServerInput />
        
        {/* Debug Component */}
        <ConnectionDebug />


        <View style={styles.buttons}>
          <TouchableOpacity
            style={[styles.button, styles.regular]}
            onPress={() => router.push('/Regular/Rdashboard')}
          >
            <Text style={styles.buttonText}>Regular</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.button, styles.priority]}
            onPress={() => router.push('/Priority/Pdashboard')}
          >
            <Text style={styles.buttonText}>Priority</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.info}>
          Take a ticket and wait for your number
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#0a3696',
  },

  container: {
    flex: 1,
    backgroundColor: '#0a3696',
  },

  background: {
    ...StyleSheet.absoluteFillObject,
  },

  line: {
    position: 'absolute',
    width: 3,
    height: '60%',
    backgroundColor: 'rgba(255,255,255,0.15)',
    top: '20%',
  },

  line2: {
    position: 'absolute',
    width: 2,
    height: '40%',
    backgroundColor: 'rgba(255,255,255,0.12)',
    top: '30%',
    right: 0,
  },

  circle: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.2)',
    top: '15%',
    right: '10%',
  },

  pulse: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.1)',
    bottom: '25%',
    left: '15%',
  },

  content: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },

  header: {
    alignItems: 'center',
    marginBottom: 40,
  },

  dateText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },

  title: {
    color: '#fff',
    fontSize: 22,
    textAlign: 'center',
    marginBottom: 40,
  },

  buttons: {
    flexDirection: 'row',
    marginBottom: 40,
  },

  button: {
    flex: 1,
    paddingVertical: 35,
    borderRadius: 20,
    alignItems: 'center',
    marginHorizontal: 8,
  },

  regular: {
    backgroundColor: 'rgba(0,102,204,0.85)',
  },

  priority: {
    backgroundColor: 'rgba(255,51,51,0.85)',
  },

  buttonText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '800',
  },

  info: {
    color: '#fff',
    textAlign: 'center',
    fontSize: 16,
  },
});
