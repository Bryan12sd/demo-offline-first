import AsyncStorage from '@react-native-async-storage/async-storage';
import { OfflineEvent } from '../domain/Event';

const KEY = 'OFFLINE_EVENTS';

export const getAllEvents = async (): Promise<OfflineEvent[]> => {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.log('getAllEvents error', e);
    return [];
  }
};

export const saveEvent = async (event: OfflineEvent) => {
  try {
    const events = await getAllEvents();
    events.push(event);
    await AsyncStorage.setItem(KEY, JSON.stringify(events));
  } catch (e) {
    console.log('saveEvent error', e);
  }
};

export const updateEvent = async (updated: OfflineEvent) => {
  try {
    const events = await getAllEvents();
    const newList = events.map(e => (e.id === updated.id ? updated : e));
    await AsyncStorage.setItem(KEY, JSON.stringify(newList));
  } catch (e) {
    console.log('updateEvent error', e);
  }
};
export const deleteEvent = async (id: string) => {
  try {
    const events = await getAllEvents();
    const newList = events.filter(e => e.id !== id);
    await AsyncStorage.setItem(KEY, JSON.stringify(newList));
  } catch (e) {
    console.log('deleteEvent error', e);
  }
};
