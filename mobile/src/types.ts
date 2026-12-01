export type UserRole = 'guest' | 'admin';

export interface User {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface Room {
  _id: string;
  roomNumber: string;
  roomType: 'Single' | 'Double' | 'Twin' | 'Family' | 'Suite';
  pricePerNight: number;
  capacity: number;
  description: string;
  amenities: string[];
  imageUrl: string;
  isActive: boolean;
}

export interface Reservation {
  _id: string;
  guest?: Pick<User, '_id' | 'name' | 'email'>;
  room: Pick<Room, '_id' | 'roomNumber' | 'roomType' | 'imageUrl' | 'pricePerNight'>;
  checkIn: string;
  checkOut: string;
  guestCount: number;
  status: 'pending' | 'approved' | 'rejected' | 'cancelled';
  totalPrice: number;
  specialRequests: string;
}
