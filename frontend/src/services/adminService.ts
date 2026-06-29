import { repository } from './mockRepository'
import type { AdminReview } from '../types'
export const adminService = { reviews: repository.adminReviews.list, updateReview: async (id: string, status: AdminReview['status']) => { const items = await repository.adminReviews.list(); return repository.adminReviews.save(items.map(item => item.id === id ? { ...item, status } : item)) } }