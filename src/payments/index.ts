import type { PaymentAdapter } from '@payloadcms/plugin-ecommerce/types'

import { payfastAdapter } from './payfast'
import { paypalAdapter } from './paypal'
import { ozowAdapter } from './ozow'
import { yocoAdapter } from './yoco'

/** Server-side payment methods, in the order shoppers see them. */
export const paymentMethods: PaymentAdapter[] = [payfastAdapter(), yocoAdapter(), ozowAdapter(), paypalAdapter()]
