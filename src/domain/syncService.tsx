import NetInfo from '@react-native-community/netinfo';
import { getAllEvents, updateEvent } from '../storage/eventRepository';
import { fakeServerSend } from './fakeServer';

export const syncPendingEvents = async () => {
  const net = await NetInfo.fetch();

  if (!net.isConnected) {
    console.log('No internet, cancel sync');
    return { synced: 0, skipped: true };
  }

  const events = await getAllEvents();
  const pending = events.filter(
    e => e.status === 'PENDING' || e.status === 'FAILED'
  );

  let syncedCount = 0;

  for (const event of pending) {
    try {
      await fakeServerSend(event.id);

      await updateEvent({
        ...event,
        status: 'SYNCED',
      });

      syncedCount++;
    } catch (e) {
      console.log('sync failed for', event.id);

      await updateEvent({
        ...event,
        status: 'FAILED',
      });
    }
  }

  return { synced: syncedCount, skipped: false };
};
