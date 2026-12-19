import test from 'node:test'
import assert from 'node:assert/strict'
import { getEffectiveUnitPrice } from '../src/lib/pricing.js'
import { buildProductWhatsAppMessage, buildCartWhatsAppMessage, resolvePublicUrl } from '../src/lib/whatsapp.js'

test('getEffectiveUnitPrice applies percentage discount and range min price', () => {
  assert.equal(getEffectiveUnitPrice({ price: 1000, discountPercent: 20 }), 800)
  assert.equal(getEffectiveUnitPrice({ priceType: 'range', priceMin: 3200, priceMax: 4500, price: 3200 }), 3200)
  assert.equal(getEffectiveUnitPrice({ price: 1500 }), 1500)
})

test('WhatsApp helpers resolve relative URLs and include product picture', () => {
  assert.equal(
    resolvePublicUrl('/products/kente.png', 'https://example.com'),
    'https://example.com/products/kente.png'
  )

  const productMsg = buildProductWhatsAppMessage({
    product: { id: 'cms_1', slug: 'royal-stole', name: 'Royal Stole', price: 1200, image: 'https://cdn.test/img.jpg' },
    size: 'M',
    qty: 2,
  })
  assert.match(productMsg, /Picture: https:\/\/cdn\.test\/img\.jpg/)
  assert.match(productMsg, /Pay on Delivery/)

  const cartMsg = buildCartWhatsAppMessage({
    items: [{ name: 'Royal Stole', size: 'M', qty: 1, price: 1200, image: '/img.jpg' }],
    subtotal: 1200,
    shippingCost: 0,
    total: 1200,
  })
  assert.match(cartMsg, /Picture: https:\/\/dentaahs-heritage\.vercel\.app\/img\.jpg/)
  assert.match(cartMsg, /Total Due on Delivery/)
})
