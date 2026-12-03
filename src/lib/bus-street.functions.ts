import { createServerFn } from '@tanstack/react-start';
import { z } from 'zod';

export const getBusStreet = createServerFn({ method: 'GET' })
  .inputValidator((input: unknown) => z.object({
    lat: z.number().finite().min(41.4).max(41.9),
    lon: z.number().finite().min(-5.1).max(-4.4),
  }).parse(input))
  .handler(async ({ data }) => {
    const { lookupBusStreet } = await import('./bus-street.server');
    return lookupBusStreet(data.lat, data.lon);
  });