import type { WearableData } from '../types'
import { readItem, writeItem } from '../utils/storage'
import {
  DemoWearableAdapter,
  BluetoothWearableAdapter,
  AccelerometerAdapter,
  isBluetoothSupported,
} from './wearableAdapters'
import { isAccelerometerSupported, startMotionTracking, stopMotionTracking } from './accelerometerService'

const KEY = 'wearable_data'

const DEFAULT_WEARABLE: WearableData = {
  deviceName: 'No device',
  connected: false,
  source: 'demo',
  heartRate: null,
  steps: null,
  movementState: 'Unknown',
  battery: null,
  lastMovement: Date.now(),
  timestamp: Date.now(),
}

const demoAdapter = new DemoWearableAdapter()
const bluetoothAdapter = new BluetoothWearableAdapter()
const accelerometerAdapter = new AccelerometerAdapter()

export function getWearableData(): WearableData {
  return readItem<WearableData>(KEY, DEFAULT_WEARABLE)
}

export function saveWearableData(data: WearableData): void {
  writeItem(KEY, data)
}

/** CMC Demo Wearable — fully simulated, needs no hardware. */
export async function connectDemoBand(): Promise<WearableData> {
  disconnectBand()
  const data = await demoAdapter.connect()
  saveWearableData(data)
  return data
}

/** Phone Accelerometer — detects motion from phone sensors. */
export async function connectPhoneMotionSensor(): Promise<WearableData> {
  disconnectBand()
  const data = await accelerometerAdapter.connect()
  saveWearableData(data)

  // Attach motion listener to update last movement automatically
  startMotionTracking((timestamp) => {
    const current = getWearableData()
    if (current.source === 'accelerometer' && current.connected) {
      saveWearableData({
        ...current,
        movementState: 'Active',
        lastMovement: timestamp,
        timestamp,
      })
    }
  })

  return data
}

export function isMotionSensorSupported(): boolean {
  return isAccelerometerSupported()
}

/** Real Bluetooth wearable via the Web Bluetooth API. */
export async function connectRealBand(): Promise<WearableData> {
  disconnectBand()
  const data = await bluetoothAdapter.connect()
  saveWearableData(data)
  return data
}

export function isBluetoothWearableSupported(): boolean {
  return isBluetoothSupported()
}

export function disconnectBand(): WearableData {
  bluetoothAdapter.disconnect()
  demoAdapter.disconnect()
  accelerometerAdapter.disconnect()
  stopMotionTracking()
  const data: WearableData = {
    ...getWearableData(),
    connected: false,
    movementState: 'Unknown',
  }
  saveWearableData(data)
  return data
}

export function simulateMovement(): WearableData {
  const current = getWearableData()
  const now = Date.now()
  const data: WearableData = {
    ...current,
    heartRate: current.heartRate !== null ? 74 + Math.floor(Math.random() * 15) : null,
    steps: current.steps !== null ? current.steps + 20 + Math.floor(Math.random() * 40) : null,
    movementState: 'Active',
    lastMovement: now,
    timestamp: now,
  }
  saveWearableData(data)
  return data
}

export function simulateNoMovement(): WearableData {
  const current = getWearableData()
  const data: WearableData = { ...current, movementState: 'Idle', timestamp: Date.now() }
  saveWearableData(data)
  return data
}

export function simulateInactivity(minutes: number): WearableData {
  const current = getWearableData()
  const data: WearableData = {
    ...current,
    movementState: 'Idle',
    lastMovement: Date.now() - minutes * 60 * 1000,
    timestamp: Date.now(),
  }
  saveWearableData(data)
  return data
}

export function simulateHeartRate(): WearableData {
  const current = getWearableData()
  const data: WearableData = {
    ...current,
    heartRate: 70 + Math.floor(Math.random() * 20),
    timestamp: Date.now(),
  }
  saveWearableData(data)
  return data
}

export function simulateBattery(): WearableData {
  const current = getWearableData()
  const data: WearableData = {
    ...current,
    battery: Math.max(5, (current.battery ?? 80) - 10),
    timestamp: Date.now(),
  }
  saveWearableData(data)
  return data
}

export function minutesSinceLastMovement(): number {
  const data = getWearableData()
  const diffMs = Date.now() - data.lastMovement
  return Math.max(0, Math.floor(diffMs / (60 * 1000)))
}

export function resetWearable(): WearableData {
  disconnectBand()
  saveWearableData(DEFAULT_WEARABLE)
  return DEFAULT_WEARABLE
}
