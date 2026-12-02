import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { mapWithConcurrency } from './concurrency'

describe('mapWithConcurrency', () => {
  it('preserves input order regardless of task completion order', async () => {
    const items = [40, 5, 25, 10]
    const results = await mapWithConcurrency(items, 2, async (ms, index) => {
      await new Promise((resolve) => setTimeout(resolve, ms))
      return `${index}:${ms}`
    })
    assert.deepEqual(results, ['0:40', '1:5', '2:25', '3:10'])
  })

  it('never exceeds the configured concurrency limit', async () => {
    let active = 0
    let maxActive = 0
    const items = [1, 2, 3, 4, 5, 6, 7]

    await mapWithConcurrency(items, 3, async (item) => {
      active += 1
      maxActive = Math.max(maxActive, active)
      await new Promise((resolve) => setTimeout(resolve, 10))
      active -= 1
      return item * 2
    })

    assert.equal(maxActive, 3)
  })

  it('handles empty inputs, limit < 1, and limit > items.length', async () => {
    assert.deepEqual(await mapWithConcurrency([], 5, async (x) => x), [])

    const single = await mapWithConcurrency([1, 2, 3], 0, async (x) => x + 1)
    assert.deepEqual(single, [2, 3, 4])

    const wide = await mapWithConcurrency([10, 20], 10, async (x) => x * 2)
    assert.deepEqual(wide, [20, 40])
  })

  it('propagates errors thrown by worker callbacks', async () => {
    await assert.rejects(
      () =>
        mapWithConcurrency([1, 2, 3], 2, async (x) => {
          if (x === 2) throw new Error('worker failed')
          return x
        }),
      /worker failed/
    )
  })
})
