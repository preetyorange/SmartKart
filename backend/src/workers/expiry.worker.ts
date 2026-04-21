import { Worker } from 'bullmq';
import { connection } from '../config/bullmq';
import { ReservationService } from '../services/reservation.service';

export const setupWorker = () => {
  const worker = new Worker(
    'reservation-expiry',
    async (job) => {
      if (job.name === 'expire-reservation') {
        const { userId, productId, quantity } = job.data;
        await ReservationService.restoreStockOnExpiry(userId, productId, quantity);
      }
    },
    { connection }
  );

  worker.on('completed', (job) => {
    console.log(`Job ${job.id} completed: reservation expired`);
  });

  worker.on('failed', (job, err) => {
    console.error(`Job ${job?.id} failed: ${err.message}`);
  });

  return worker;
};
