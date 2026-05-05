import React, { useEffect, useRef } from 'react';
import {
  TouchableOpacity,
  View,
  Text,
  StyleSheet,
  Animated,
} from 'react-native';
import { ProcessingStatus } from '../types';
import { Colors, Spacing, Radius, FontSize } from '../constants/theme';

interface Props {
  status: ProcessingStatus;
  duration: number;
  onStart: () => void;
  onStop: () => void;
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function RecordButton({ status, duration, onStart, onStop }: Props) {
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (status === 'recording') {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.15,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
          }),
        ]),
      ).start();
    } else {
      pulseAnim.stopAnimation();
      pulseAnim.setValue(1);
    }
  }, [status, pulseAnim]);

  if (status === 'recording') {
    return (
      <View style={styles.container}>
        <Animated.View style={[styles.pulse, { transform: [{ scale: pulseAnim }] }]} />
        <TouchableOpacity style={[styles.button, styles.stopButton]} onPress={onStop}>
          <View style={styles.stopIcon} />
        </TouchableOpacity>
        <Text style={styles.timer}>{formatDuration(duration)}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <TouchableOpacity
        style={[styles.button, styles.recordButton]}
        onPress={onStart}
        disabled={status !== 'idle'}
      >
        <View style={styles.micIcon} />
      </TouchableOpacity>
      <Text style={styles.label}>タップして録音</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xl,
  },
  button: {
    width: 80,
    height: 80,
    borderRadius: Radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  recordButton: {
    backgroundColor: Colors.blue,
  },
  stopButton: {
    backgroundColor: Colors.red,
  },
  pulse: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: Radius.full,
    backgroundColor: Colors.red,
    opacity: 0.3,
  },
  micIcon: {
    width: 20,
    height: 26,
    borderRadius: 10,
    backgroundColor: 'white',
  },
  stopIcon: {
    width: 20,
    height: 20,
    borderRadius: 3,
    backgroundColor: 'white',
  },
  timer: {
    marginTop: Spacing.md,
    fontSize: FontSize.xl,
    color: Colors.text,
    fontVariant: ['tabular-nums'],
  },
  label: {
    marginTop: Spacing.md,
    fontSize: FontSize.sm,
    color: Colors.textMid,
  },
});
