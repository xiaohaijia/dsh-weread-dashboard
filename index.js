/** Host half of the WeRead dashboard bundle: data access, caching and HTTP routes. */
import { createDashboardService } from './lib/service.js'

export const name = 'weread-dashboard'
export const inject = ['webServer']

export function apply(ctx, config) {
  const service = createDashboardService(ctx, config ?? {})
  ctx.effect(() => ctx.webServer.register({
    kind: 'prefix',
    path: '/weread-dashboard/api',
    handler: (req, res) => service.handle(req, res),
  }))
}
