import {
  isPermissionRequired,
  LocalNetworkPermissionResponse,
  useLocalNetworkPermission,
} from 'expo-local-network';
import { useState } from 'react';
import { Button, Linking, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';

function describe(r: LocalNetworkPermissionResponse) {
  return `${r.status} · granted ${r.granted} · canAskAgain ${r.canAskAgain}`;
}

export default function App() {
  // The hook's get and request also update `permission`.
  const [permission, request, get] = useLocalNetworkPermission({ get: true });
  const [log, setLog] = useState<string[]>([]);

  const add = (line: string) =>
    setLog((lines) => [`${new Date().toLocaleTimeString()}  ${line}`, ...lines].slice(0, 12));

  const run = async (name: string, fn: () => Promise<LocalNetworkPermissionResponse>) => {
    try {
      add(`${name}: ${describe(await fn())}`);
    } catch (e) {
      add(`${name} failed: ${e instanceof Error ? e.message : String(e)}`);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>expo-local-network</Text>
      <Text style={styles.muted}>
        {Platform.OS} {String(Platform.Version)} · isPermissionRequired():{' '}
        {String(isPermissionRequired())}
      </Text>

      <View style={styles.card}>
        <Text style={styles.label}>useLocalNetworkPermission()</Text>
        <Text style={styles.status}>{permission ? describe(permission) : 'loading…'}</Text>
      </View>

      <View style={styles.buttons}>
        <Button title="Check" onPress={() => run('get', get)} />
        <Button title="Request" onPress={() => run('request', request)} />
        <Button title="Open Settings" onPress={() => Linking.openSettings()} />
      </View>

      {log.map((line, i) => (
        <Text key={i} style={styles.log}>
          {line}
        </Text>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 24, paddingTop: 72, gap: 12 },
  title: { fontSize: 24, fontWeight: '700' },
  muted: { color: '#666' },
  card: { padding: 16, borderRadius: 12, backgroundColor: '#f2f2f5', gap: 6 },
  label: { fontWeight: '600' },
  status: { fontSize: 16 },
  buttons: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  log: { fontFamily: Platform.select({ ios: 'Menlo', default: 'monospace' }), fontSize: 12 },
});
