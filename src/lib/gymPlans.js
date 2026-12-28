/* plans.ts, in the order of the public grid. `site` is the one line that
   differs; everything else is the same in every plan. */
export const plans = [
  { name: 'Starter', price: 149, limit: 250, members: 'Up to 250 active members', site: 'One location' },
  { name: 'Studio', price: 249, limit: 1000, members: 'Up to 1,000 active members', site: 'One location', popular: true },
  { name: 'Pro', price: 399, limit: Infinity, members: 'Unlimited members', site: 'Several locations, one head-office view', perSite: true },
]
