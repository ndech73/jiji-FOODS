import '../../features/rider/rider-card.css';

export interface OrderRider {
  name: string;
  phone: string | null;
  plateNumber: string | null;
  photoUrl: string | null;
}

// What customers and sellers see, so they can recognise the rider
export function DeliveryRider({ rider }: { rider: OrderRider | null }) {
  if (!rider) return null;
  return (
    <div className="delivery-rider">
      {rider.photoUrl ? (
        <img src={rider.photoUrl} alt={`Rider ${rider.name}`} />
      ) : (
        <span className="rider-card__blank">{rider.name.charAt(0).toUpperCase()}</span>
      )}
      <span>
        <small>Your rider</small>
        <b>{rider.name}</b>
        <small>{rider.plateNumber ?? 'No number plate'}</small>
      </span>
      {rider.phone && <a href={`tel:${rider.phone}`}>Call</a>}
    </div>
  );
}
