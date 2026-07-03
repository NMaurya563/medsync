import { describe, expect, it } from 'vitest'
import { medicationService } from '../src/services/medicationService'
import { marketplaceService } from '../src/services/marketplaceService'
import { sellerService } from '../src/services/sellerService'
import { healthPassportService } from '../src/services/healthPassportService'

describe('mock feature services', () => {
  it('updates medication status', async () => { const result = await medicationService.updateStatus('med-2', 'taken'); expect(result.find(item => item.id === 'med-2')?.status).toBe('taken') })
  it('updates cart quantity and total', async () => { await marketplaceService.addToCart('p1'); await marketplaceService.setQuantity('p1', 3); const cart = await marketplaceService.cart(); expect(cart[0].quantity).toBe(3); expect(cart[0].product.price * cart[0].quantity).toBe(252) })
  it('updates seller order status', async () => { const result = await sellerService.updateOrderStatus('MS-24090', 'Delivered'); expect(result.find(item => item.id === 'MS-24090')?.status).toBe('Delivered') })
  it('toggles temporary passport sharing', async () => { const passport = await healthPassportService.get(); const shared = healthPassportService.save({ ...passport, temporaryShare: true, shareExpiresAt: '24 hours from now' }); expect(shared.temporaryShare).toBe(true); expect((await healthPassportService.get()).shareExpiresAt).toBe('24 hours from now') })
})