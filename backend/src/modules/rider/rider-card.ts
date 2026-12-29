import { prisma } from '../../config/prisma.js';

// Adds "who is carrying this" to orders. The phone is shared only while on the way.
export async function withRider<T extends { riderId: string | null; status: string }>(
  orders: T[],
) {
  const ids = orders.flatMap((order) => order.riderId ?? []);
  const riders = await prisma.riderProfile.findMany({
    where: { userId: { in: ids } },
    select: {
      userId: true,
      phone: true,
      plateNumber: true,
      photoUrl: true,
      user: { select: { name: true } },
    },
  });
  return orders.map(({ riderId, ...order }) => {
    const found = riders.find((rider) => rider.userId === riderId);
    return {
      ...order,
      rider: found
        ? {
            name: found.user.name,
            plateNumber: found.plateNumber,
            photoUrl: found.photoUrl,
            phone: order.status === 'DELIVERING' ? found.phone : null,
          }
        : null,
    };
  });
}
