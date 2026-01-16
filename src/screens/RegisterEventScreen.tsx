import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  Button,
  StyleSheet,
  Alert,
  TouchableOpacity,
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import uuid from 'react-native-uuid';
import { saveEvent } from '../storage/eventRepository';
import { OfflineEvent, EventType } from '../domain/Event';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigator/AppNavigator';
import NetInfo from '@react-native-community/netinfo';
type Props = NativeStackScreenProps<RootStackParamList, 'Register'>;

export default function RegisterEventScreen({ navigation }: Props) {
  const [type, setType] = useState<EventType>('PAYMENT');
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      setIsOnline(!!state.isConnected);
    });

    return () => unsubscribe();
  }, []);

  const onSave = async () => {
    if (!note.trim()) {
      Alert.alert('Error', 'La nota es obligatoria');
      return;
    }

    if (type === 'PAYMENT' && !amount) {
      Alert.alert('Error', 'Monto requerido para PAYMENT');
      return;
    }

    const event: OfflineEvent = {
      id: uuid.v4().toString(),
      createdAt: new Date().toISOString(),
      status: 'PENDING',
      payload: {
        type,
        amount: amount ? Number(amount) : undefined,
        note,
      },
    };

    await saveEvent(event);

    setAmount('');
    setNote('');

    Alert.alert('Guardado', 'Evento guardado');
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

      <Text style={styles.label}>Tipo</Text>

      <View style={{ borderColor: '#ccc', borderWidth: 1, borderRadius: 4 }}>
        <Picker selectedValue={type} onValueChange={v => setType(v)}>
          <Picker.Item label="PAYMENT" value="PAYMENT" />
          <Picker.Item label="VISIT" value="VISIT" />
          <Picker.Item label="REWARD" value="REWARD" />
        </Picker>
      </View>

      <Text style={styles.label}>Monto</Text>
      <TextInput
        style={styles.input}
        keyboardType="numeric"
        value={amount}
        onChangeText={setAmount}
        placeholder="Opcional"
      />

      <Text style={styles.label}>Nota</Text>
      <TextInput
        style={styles.input}
        value={note}
        onChangeText={setNote}
        placeholder="Nota"
      />

      <View style={{ marginTop: 40 }}>
        <TouchableOpacity style={styles.btn} onPress={onSave}>
          <Text style={styles.textBtn}>{isOnline ? 'Guardar Online' : 'Guardar Offline'}</Text>
        </TouchableOpacity>
      </View>

      <View style={{ marginTop: 25 }}>
        <TouchableOpacity
          style={styles.btn}
          onPress={() => navigation.navigate('Events')}
        >
          <Text style={styles.textBtn}>Ir a eventos</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, justifyContent: 'center' },
  label: { marginTop: 12, fontWeight: '600', color: '#000' },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 8,
    marginTop: 4,
    borderRadius: 5,
    color: '#000',
  },
  btn: {
    width: '65%',
    height: 45,
    backgroundColor: '#005187',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 5,
    alignSelf: 'center',
  },
  textBtn: {
    color: '#ffff',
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

});
