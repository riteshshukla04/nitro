import { describe, expect, it } from 'react-native-harness'
import { NitroModules } from 'react-native-nitro-modules'
import { HybridBenchmarkObjectCpp } from 'react-native-nitro-test'
import { createWorkletRuntime, runOnRuntimeSync } from 'react-native-worklets'

type Outcome = { ok: true; byteLength: number } | { ok: false; error: string }

const boxed = NitroModules.box(HybridBenchmarkObjectCpp)
const runtime = createWorkletRuntime({ name: 'nitro-arraybuffer-repro' })

describe('react-native-worklets runtime', () => {
  it('calls a synchronous method that takes numbers', () => {
    const sum = runOnRuntimeSync(runtime, () => {
      'worklet'
      return boxed.unbox().addNumbers(5, 3)
    })
    expect(sum).toBe(8)
  })

  it('calls a synchronous method that takes an ArrayBuffer', () => {
    const outcome = runOnRuntimeSync(runtime, (): Outcome => {
      'worklet'
      try {
        const copy = boxed.unbox().copyBuffer(new ArrayBuffer(8))
        return { ok: true, byteLength: copy.byteLength }
      } catch (error) {
        return { ok: false, error: String(error) }
      }
    })
    expect(outcome).toEqual({ ok: true, byteLength: 8 })
  })
})
