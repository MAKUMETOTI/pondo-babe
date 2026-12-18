import config from '@payload-config'
import { createLocalReq, getPayload } from 'payload'

import { seed } from '@/endpoints/seed'

/** `npm run seed`: loads the PondoBabe catalogue. Clears products, orders and pages first. */
const payload = await getPayload({ config })
const req = await createLocalReq({ context: { disableRevalidate: true } }, payload)
await seed({ payload, req })
process.exit(0)
