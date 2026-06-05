import { create } from 'zustand'
import { api } from '@/services/api'
import type {
  Resident,
  RepairOrder,
  VisitorAppointment,
  Express,
  ParkingShare,
  MutualAidRequest,
  Activity,
  PropertyFeePlan,
  ParkingSpot,
  Building,
  Room,
  RepairWorker,
} from '@/mock/types'

function toCamelCase(str: string): string {
  return str.replace(/_([a-z])/g, (_, c) => c.toUpperCase())
}

function transformKeys<T>(obj: any): T {
  if (Array.isArray(obj)) return obj.map((item) => transformKeys<any>(item)) as T
  if (obj !== null && typeof obj === 'object') {
    const result: Record<string, any> = {}
    for (const key of Object.keys(obj)) {
      result[toCamelCase(key)] = transformKeys(obj[key])
    }
    return result as T
  }
  return obj as T
}

interface AppState {
  currentUser: Resident | null
  selectedBuilding: string
  login: (phone: string, role: string) => Promise<boolean>
  logout: () => void
  setSelectedBuilding: (id: string) => void

  buildings: Building[]
  rooms: Room[]
  repairWorkers: RepairWorker[]
  parkingSpots: ParkingSpot[]

  repairOrders: RepairOrder[]
  repairOrdersLoading: boolean
  fetchRepairOrders: (filters?: any) => Promise<void>
  createRepairOrder: (data: any) => Promise<RepairOrder>
  rateRepairOrder: (id: string, rating: number, comment: string) => Promise<void>
  completeRepairOrder: (id: string) => Promise<void>

  visitorAppointments: VisitorAppointment[]
  visitorAppointmentsLoading: boolean
  fetchVisitorAppointments: (filters?: any) => Promise<void>
  createVisitorAppointment: (data: any) => Promise<VisitorAppointment>

  expresses: Express[]
  expressesLoading: boolean
  fetchExpresses: (status?: string) => Promise<void>
  createExpress: (data: any) => Promise<Express>
  collectExpress: (id: string) => Promise<void>
  checkOverdueExpress: () => Promise<void>

  parkingShares: ParkingShare[]
  parkingSharesLoading: boolean
  fetchParkingShares: (status?: string) => Promise<void>
  createParkingShare: (data: any) => Promise<ParkingShare>
  rentParkingShare: (id: string, renterId: string) => Promise<void>

  mutualAidRequests: MutualAidRequest[]
  mutualAidLoading: boolean
  fetchMutualAidRequests: (status?: string) => Promise<void>
  createMutualAidRequest: (data: any) => Promise<MutualAidRequest>
  acceptMutualAidRequest: (id: string, acceptorId: string) => Promise<void>
  completeMutualAidRequest: (id: string) => Promise<void>

  activities: Activity[]
  activitiesLoading: boolean
  fetchActivities: (status?: string) => Promise<void>
  createActivity: (data: any) => Promise<Activity>
  registerActivity: (id: string) => Promise<void>
  cancelRegisterActivity: (id: string) => Promise<void>

  propertyFeePlans: PropertyFeePlan[]
  calculatePropertyFee: (area: number, residentCount: number) => Promise<void>

  dashboardStats: any
  dashboardLoading: boolean
  fetchDashboardStats: (buildingId?: string) => Promise<void>

  fetchInitialData: () => Promise<void>
}

export const useStore = create<AppState>((set, get) => ({
  currentUser: null,
  selectedBuilding: '',

  login: async (phone, role) => {
    try {
      const user = await api.login(phone, role)
      const transformed = transformKeys<Resident>(user)
      set({ currentUser: transformed, selectedBuilding: transformed.buildingId })
      await get().fetchInitialData()
      return true
    } catch {
      return false
    }
  },

  logout: () => {
    set({ currentUser: null, selectedBuilding: '' })
  },

  setSelectedBuilding: (id) => {
    set({ selectedBuilding: id })
  },

  buildings: [],
  rooms: [],
  repairWorkers: [],
  parkingSpots: [],

  repairOrders: [],
  repairOrdersLoading: false,
  fetchRepairOrders: async (filters?) => {
    set({ repairOrdersLoading: true })
    try {
      const data = await api.getRepairs(filters)
      set({ repairOrders: transformKeys<RepairOrder[]>(data), repairOrdersLoading: false })
    } catch {
      set({ repairOrdersLoading: false })
    }
  },
  createRepairOrder: async (data) => {
    const result = await api.createRepair(data)
    const transformed = transformKeys<RepairOrder>(result)
    await get().fetchRepairOrders()
    return transformed
  },
  rateRepairOrder: async (id, rating, comment) => {
    await api.rateRepair(id, rating, comment)
    await get().fetchRepairOrders()
  },
  completeRepairOrder: async (id) => {
    await api.completeRepair(id)
    await get().fetchRepairOrders()
  },

  visitorAppointments: [],
  visitorAppointmentsLoading: false,
  fetchVisitorAppointments: async (filters?) => {
    set({ visitorAppointmentsLoading: true })
    try {
      const data = await api.getVisitors(filters)
      set({ visitorAppointments: transformKeys<VisitorAppointment[]>(data), visitorAppointmentsLoading: false })
    } catch {
      set({ visitorAppointmentsLoading: false })
    }
  },
  createVisitorAppointment: async (data) => {
    const result = await api.createVisitor(data)
    const transformed = transformKeys<VisitorAppointment>(result)
    await get().fetchVisitorAppointments()
    return transformed
  },

  expresses: [],
  expressesLoading: false,
  fetchExpresses: async (status?) => {
    set({ expressesLoading: true })
    try {
      const data = await api.getExpresses(status)
      set({ expresses: transformKeys<Express[]>(data), expressesLoading: false })
    } catch {
      set({ expressesLoading: false })
    }
  },
  createExpress: async (data) => {
    const result = await api.createExpress(data)
    const transformed = transformKeys<Express>(result)
    await get().fetchExpresses()
    return transformed
  },
  collectExpress: async (id) => {
    await api.collectExpress(id)
    await get().fetchExpresses()
  },
  checkOverdueExpress: async () => {
    try {
      await api.checkOverdue()
      await get().fetchExpresses()
    } catch {}
  },

  parkingShares: [],
  parkingSharesLoading: false,
  fetchParkingShares: async (status?) => {
    set({ parkingSharesLoading: true })
    try {
      const data = await api.getParkingShares(status)
      set({ parkingShares: transformKeys<ParkingShare[]>(data), parkingSharesLoading: false })
    } catch {
      set({ parkingSharesLoading: false })
    }
  },
  createParkingShare: async (data) => {
    const result = await api.createParkingShare(data)
    const transformed = transformKeys<ParkingShare>(result)
    await get().fetchParkingShares()
    return transformed
  },
  rentParkingShare: async (id, renterId) => {
    await api.rentParkingShare(id, renterId)
    await get().fetchParkingShares()
  },

  mutualAidRequests: [],
  mutualAidLoading: false,
  fetchMutualAidRequests: async (status?) => {
    set({ mutualAidLoading: true })
    try {
      const data = await api.getMutualAid(status)
      set({ mutualAidRequests: transformKeys<MutualAidRequest[]>(data), mutualAidLoading: false })
    } catch {
      set({ mutualAidLoading: false })
    }
  },
  createMutualAidRequest: async (data) => {
    const result = await api.createMutualAid(data)
    const transformed = transformKeys<MutualAidRequest>(result)
    await get().fetchMutualAidRequests()
    return transformed
  },
  acceptMutualAidRequest: async (id, acceptorId) => {
    await api.acceptMutualAid(id, acceptorId)
    await get().fetchMutualAidRequests()
  },
  completeMutualAidRequest: async (id) => {
    await api.completeMutualAid(id)
    await get().fetchMutualAidRequests()
  },

  activities: [],
  activitiesLoading: false,
  fetchActivities: async (status?) => {
    set({ activitiesLoading: true })
    try {
      const data = await api.getActivities(status)
      set({ activities: transformKeys<Activity[]>(data), activitiesLoading: false })
    } catch {
      set({ activitiesLoading: false })
    }
  },
  createActivity: async (data) => {
    const result = await api.createActivity(data)
    const transformed = transformKeys<Activity>(result)
    await get().fetchActivities()
    return transformed
  },
  registerActivity: async (id) => {
    await api.registerActivity(id)
    await get().fetchActivities()
  },
  cancelRegisterActivity: async (id) => {
    await api.cancelRegisterActivity(id)
    await get().fetchActivities()
  },

  propertyFeePlans: [],
  calculatePropertyFee: async (area, residentCount) => {
    try {
      const data = await api.calculatePropertyFee(area, residentCount)
      set({ propertyFeePlans: transformKeys<PropertyFeePlan[]>(data) })
    } catch {}
  },

  dashboardStats: null,
  dashboardLoading: false,
  fetchDashboardStats: async (buildingId?) => {
    set({ dashboardLoading: true })
    try {
      const data = await api.getDashboardStats(buildingId)
      set({ dashboardStats: transformKeys<any>(data), dashboardLoading: false })
    } catch {
      set({ dashboardLoading: false })
    }
  },

  fetchInitialData: async () => {
    try {
      const [buildings, rooms, workers, spots] = await Promise.allSettled([
        api.getBuildings(),
        api.getRooms(),
        api.getRepairWorkers(),
        api.getParkingSpots(),
      ])
      set({
        buildings: buildings.status === 'fulfilled' ? transformKeys<Building[]>(buildings.value) : [],
        rooms: rooms.status === 'fulfilled' ? transformKeys<Room[]>(rooms.value) : [],
        repairWorkers: workers.status === 'fulfilled' ? transformKeys<RepairWorker[]>(workers.value) : [],
        parkingSpots: spots.status === 'fulfilled' ? transformKeys<ParkingSpot[]>(spots.value) : [],
      })
    } catch {}
  },
}))
