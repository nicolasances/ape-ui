import assert from 'node:assert/strict'
import { GET } from '../../../../app/api/health/route'

describe('GET /api/health', () => {

    it('responds 200, so the GKE probes and the load balancer see the app as healthy', async () => {

        const response = await GET()

        assert.equal(response.status, 200)
    })

    it('responds with { status: "ok" }', async () => {

        const response = await GET()

        assert.deepEqual(await response.json(), { status: 'ok' })
    })
})
