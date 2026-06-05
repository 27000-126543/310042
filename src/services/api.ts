const BASE_URL = 'http://localhost:3001/api'

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${url}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  const data = await res.json()
  if (!data.success) throw new Error(data.error || '请求失败')
  return data.data
}

export const api = {
  login: (phone: string, role: string) =>
    request<any>('/auth/login', { method: 'POST', body: JSON.stringify({ phone, role }) }),

  getBuildings: () =>
    request<any[]>('/buildings'),
  getRooms: () =>
    request<any[]>('/rooms'),
  getRepairWorkers: () =>
    request<any[]>('/workers'),

  getResidents: (buildingId?: string) =>
    request<any[]>(`/residents${buildingId ? `?building_id=${buildingId}` : ''}`),
  getResident: (id: string) =>
    request<any>(`/residents/${id}`),
  updateResident: (id: string, data: any) =>
    request<any>(`/residents/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  bindRoom: (data: { resident_id: string; building_id: string; unit_id: string; room_id: string }) =>
    request<any>('/residents/bind-room', { method: 'POST', body: JSON.stringify(data) }),
  calculatePropertyFee: (area: number, residentCount: number) =>
    request<any[]>('/residents/property-fee', { method: 'POST', body: JSON.stringify({ area, residentCount }) }),

  getRepairs: (filters?: { status?: string; building_id?: string }) => {
    const params = new URLSearchParams()
    if (filters?.status) params.set('status', filters.status)
    if (filters?.building_id) params.set('building_id', filters.building_id)
    const qs = params.toString()
    return request<any[]>(`/repairs${qs ? `?${qs}` : ''}`)
  },
  getRepair: (id: string) =>
    request<any>(`/repairs/${id}`),
  createRepair: (data: any) =>
    request<any>('/repairs', { method: 'POST', body: JSON.stringify(data) }),
  updateRepair: (id: string, data: any) =>
    request<any>(`/repairs/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  completeRepair: (id: string) =>
    request<any>(`/repairs/${id}/complete`, { method: 'PUT' }),
  rateRepair: (id: string, rating: number, ratingComment: string) =>
    request<any>(`/repairs/${id}/rate`, { method: 'PUT', body: JSON.stringify({ rating, rating_comment: ratingComment }) }),

  getVisitors: (filters?: { resident_id?: string; status?: string }) => {
    const params = new URLSearchParams()
    if (filters?.resident_id) params.set('resident_id', filters.resident_id)
    if (filters?.status) params.set('status', filters.status)
    const qs = params.toString()
    return request<any[]>(`/visitors${qs ? `?${qs}` : ''}`)
  },
  getVisitor: (id: string) =>
    request<any>(`/visitors/${id}`),
  createVisitor: (data: any) =>
    request<any>('/visitors', { method: 'POST', body: JSON.stringify(data) }),
  arriveVisitor: (id: string) =>
    request<any>(`/visitors/${id}/arrive`, { method: 'PUT' }),
  checkVisitorQr: (id: string) =>
    request<any>(`/visitors/${id}/check`),

  getExpresses: (status?: string) =>
    request<any[]>(`/expresses${status ? `?status=${status}` : ''}`),
  getExpress: (id: string) =>
    request<any>(`/expresses/${id}`),
  createExpress: (data: any) =>
    request<any>('/expresses', { method: 'POST', body: JSON.stringify(data) }),
  collectExpress: (id: string) =>
    request<any>(`/expresses/${id}/collect`, { method: 'PUT' }),
  checkOverdue: () =>
    request<any[]>('/expresses/check-overdue', { method: 'POST' }),

  getParkingSpots: (buildingId?: string) =>
    request<any[]>(`/parking/spots${buildingId ? `?building_id=${buildingId}` : ''}`),
  getParkingShares: (status?: string) =>
    request<any[]>(`/parking/shares${status ? `?status=${status}` : ''}`),
  createParkingShare: (data: any) =>
    request<any>('/parking/shares', { method: 'POST', body: JSON.stringify(data) }),
  rentParkingShare: (id: string, renterId: string) =>
    request<any>(`/parking/shares/${id}/rent`, { method: 'PUT', body: JSON.stringify({ renter_id: renterId }) }),
  getExpiringShares: () =>
    request<any[]>('/parking/shares/expiring'),

  getMutualAid: (status?: string) =>
    request<any[]>(`/mutual-aid${status ? `?status=${status}` : ''}`),
  createMutualAid: (data: any) =>
    request<any>('/mutual-aid', { method: 'POST', body: JSON.stringify(data) }),
  acceptMutualAid: (id: string, acceptorId: string) =>
    request<any>(`/mutual-aid/${id}/accept`, { method: 'PUT', body: JSON.stringify({ acceptor_id: acceptorId }) }),
  completeMutualAid: (id: string) =>
    request<any>(`/mutual-aid/${id}/complete`, { method: 'PUT' }),
  getMutualAidRecommend: (id: string) =>
    request<any[]>(`/mutual-aid/${id}/recommend`),

  getActivities: (status?: string) =>
    request<any[]>(`/activities${status ? `?status=${status}` : ''}`),
  getActivity: (id: string) =>
    request<any>(`/activities/${id}`),
  createActivity: (data: any) =>
    request<any>('/activities', { method: 'POST', body: JSON.stringify(data) }),
  registerActivity: (id: string) =>
    request<any>(`/activities/${id}/register`, { method: 'POST' }),
  cancelRegisterActivity: (id: string) =>
    request<any>(`/activities/${id}/cancel-register`, { method: 'POST' }),
  checkinActivity: (id: string) =>
    request<any>(`/activities/${id}/checkin`, { method: 'POST' }),
  rateActivity: (id: string, rating: number, comment: string) =>
    request<any>(`/activities/${id}/rate`, { method: 'POST', body: JSON.stringify({ rating, comment }) }),

  getDashboardStats: (buildingId?: string) =>
    request<any>(`/dashboard/stats${buildingId ? `?building_id=${buildingId}` : ''}`),
}
