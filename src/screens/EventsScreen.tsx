import React, { useCallback, useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  Button,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { OfflineEvent } from '../domain/Event';
import { getAllEvents, deleteEvent } from '../storage/eventRepository';
import { syncPendingEvents } from '../domain/syncService';
import NetInfo from '@react-native-community/netinfo';
export default function EventsScreen() {
  const [events, setEvents] = useState<OfflineEvent[]>([]);
  const [syncing, setSyncing] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [isOnline, setIsOnline] = useState(true);
  const [filter, setFilter] = useState<'ALL' | 'PENDING' | 'SYNCED' | 'FAILED'>(
    'ALL',
  );

  const load = async () => {
    const data = await getAllEvents();

    const ordered = data.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );

    const filtered =
      filter === 'ALL' ? ordered : ordered.filter(e => e.status === filter);

    setEvents(filtered);
  };

  useFocusEffect(
    useCallback(() => {
      load();
    }, [filter]),
  );

  const onSync = async () => {
    if (syncing) return;

    setSyncing(true);

    const result = await syncPendingEvents();

    setSyncing(false);

    if (result?.skipped) {
      Alert.alert('Sin conexión', 'No hay internet para sincronizar');
      return;
    }

    await load();
  };

  const onDelete = async (id: string) => {
    await deleteEvent(id);
    await load();
  };
  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsOnline(!!state.isConnected);
    });

    return () => unsubscribe();
  }, []);
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING':
        return '#f59e0b'; // naranja
      case 'SYNCED':
        return '#16a34a'; // verde
      case 'FAILED':
        return '#dc2626'; // rojo
      default:
        return '#000';
    }
  };
  const renderItem = ({ item }: { item: OfflineEvent }) => {
    return (
      <View style={styles.card}>
        <Text style={styles.type}>{item.payload.type}</Text>
        {item.payload.amount !== undefined && (
          <Text>Monto: {item.payload.amount}</Text>
        )}
        <Text>Nota: {item.payload.note}</Text>
        <View style={{flexDirection:'row',alignItems:'center'}}>
          <Text style={{marginTop:4,fontSize:15}}>Estado: </Text>
          <View
            style={[
              styles.badge,
              { backgroundColor: getStatusColor(item.status) },
            ]}
          >
            <Text style={styles.badgeText}>{item.status}</Text>
          </View>
        </View>
        <Text style={styles.date}>
          {new Date(item.createdAt).toLocaleString()}
        </Text>
        <TouchableOpacity
          style={{
            width: '25%',
            height: 35,
            backgroundColor: '#FF746C',
            justifyContent: 'center',
            alignItems: 'center',
            borderRadius: 5,
            marginTop: 5,
          }}
          onPress={() =>
            Alert.alert('Confirmar', '¿Eliminar este evento?', [
              { text: 'Cancelar' },
              { text: 'Eliminar', onPress: () => onDelete(item.id) },
            ])
          }
        >
          <Text style={styles.textBtn}>Eliminar</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.connectionRow}>
        <View
          style={[
            styles.dot,
            { backgroundColor: isOnline ? '#28a745' : '#dc3545' },
          ]}
        />
        <Text style={styles.connectionText}>
          {isOnline ? 'Tu estás Online' : 'Tu estás Offline'}
        </Text>
      </View>
      {syncing && (
        <Text style={{ marginBottom: 8, marginTop: 10, fontSize: 25 }}>
          Sincronizando...
        </Text>
      )}

      <View style={{ flexDirection: 'row', gap: 8 }}>
        <TouchableOpacity
          style={[styles.btn, !isOnline && { backgroundColor: '#999' }]}
          onPress={onSync}
          disabled={!isOnline}
        >
          <Text style={styles.textBtn}>Sincronizar</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.filters}>
        {(['ALL', 'PENDING', 'SYNCED', 'FAILED'] as const).map(f => {
          const active = filter === f;

          return (
            <TouchableOpacity
              key={f}
              style={[styles.filterBtn, active && styles.filterBtnActive]}
              onPress={() => setFilter(f)}
            >
              <Text
                style={[styles.filterText, active && styles.filterTextActive]}
              >
                {f}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <FlatList
        data={events}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        ListEmptyComponent={<Text>No hay eventos</Text>}
        refreshing={refreshing}
        onRefresh={onRefresh}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  card: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 12,
    marginTop: 12,
    borderRadius: 5,
    backgroundColor: '#ffff',
  },
  type: { fontWeight: '700' },
  status: { marginTop: 4 },
  date: { fontSize: 12, color: '#005187' },

  btn: {
    width: '25%',
    height: 35,
    backgroundColor: '#005187',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 5,
  },
  textBtn: {
    color: '#ffff',
  },
  filterBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: '#999',
  },
  filterBtnActive: {
    backgroundColor: '#005187',
    borderColor: '#005187',
  },
  filterText: {
    fontSize: 12,
    color: '#333',
  },
  filterTextActive: {
    color: '#fff',
    fontWeight: '600',
  },
  filters: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 8,
  },
  connectionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 6,
  },
  connectionText: {
    fontSize: 18,
    color: '#333',
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 5,
    alignSelf: 'flex-start',
    marginTop: 6,
  },
  badgeText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 12,
  },
});
