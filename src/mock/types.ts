export interface Building {
  id: string
  name: string
  units: number
  floors: number
}

export interface Room {
  id: string
  buildingId: string
  unitId: string
  number: string
  area: number
  residentCount: number
}

export type ResidentRole = 'resident' | 'building_leader' | 'property_manager'

export interface Resident {
  id: string
  name: string
  phone: string
  role: ResidentRole
  buildingId: string
  unitId: string
  roomId: string
  avatar: string
  points: number
}

export interface RepairWorker {
  id: string
  name: string
  phone: string
  specialty: string
  rating: number
  completedJobs: number
  avatar: string
  location: { lat: number; lng: number }
}

export type RepairType = 'plumbing' | 'electrical' | 'door' | 'elevator' | 'other'
export type RepairStatus = 'pending' | 'assigned' | 'in_progress' | 'completed'

export interface RepairOrder {
  id: string
  residentId: string
  type: RepairType
  description: string
  images: string[]
  status: RepairStatus
  workerId: string
  workerLocation: { lat: number; lng: number }
  createdAt: string
  assignedAt: string
  completedAt: string
  rating: number
  ratingComment: string
}

export type VisitorStatus = 'pending' | 'arrived' | 'expired'

export interface VisitorAppointment {
  id: string
  residentId: string
  visitorName: string
  visitorPhone: string
  purpose: string
  qrCode: string
  validUntil: string
  status: VisitorStatus
}

export type ExpressStatus = 'deposited' | 'collected' | 'overdue'

export interface Express {
  id: string
  residentId: string
  courierName: string
  courierPhone: string
  trackingNo: string
  lockerCode: string
  depositedAt: string
  collectedAt: string | null
  status: ExpressStatus
}

export type ParkingSpotStatus = 'available' | 'occupied' | 'shared'

export interface ParkingSpot {
  id: string
  number: string
  buildingId: string
  floor: number
  status: ParkingSpotStatus
  ownerId: string | null
}

export type ParkingShareStatus = 'available' | 'rented' | 'expired'

export interface ParkingShare {
  id: string
  ownerId: string
  parkingSpotId: string
  availableFrom: string
  availableTo: string
  price: number
  renterId: string | null
  status: ParkingShareStatus
}

export type MutualAidStatus = 'open' | 'accepted' | 'completed'

export interface MutualAidRequest {
  id: string
  publisherId: string
  title: string
  description: string
  location: string
  points: number
  distance: number
  status: MutualAidStatus
  acceptorId: string | null
}

export type ActivityStatus = 'upcoming' | 'ongoing' | 'ended'

export interface Activity {
  id: string
  title: string
  description: string
  organizerId: string
  location: string
  startTime: string
  endTime: string
  maxParticipants: number
  currentParticipants: number
  status: ActivityStatus
}

export interface PropertyFeePlan {
  id: string
  name: string
  pricePerSqm: number
  monthlyTotal: number
  description: string
  recommended: boolean
}
