import type { WearableData } from '../types'
import { isAccelerometerSupported, requestMotionPermission, startMotionTracking, stopMotionTracking } from './accelerometerService'

// ==========================================================
// CMC Wearable & Sensor Adapter Architecture
// ----------------------------------------------------------
// All adapters below produce the exact same WearableData shape,
// so the rest of the app (SafetyContext, dashboards) never needs
// to know whether the reading came from the CMC Demo Wearable,
// the Phone Accelerometer, or a real Bluetooth device.
// ==========================================================

export interface WearableAdapter {
  readonly source: WearableData['source']
  connect(): Promise<WearableData>
  disconnect(): void
}

function baseline(source: WearableData['source'], deviceName: string): WearableData {
  const now = Date.now()
  return {
    deviceName,
    connected: false,
    source,
    heartRate: null,
    steps: null,
    movementState: 'Unknown',
    battery: null,
    lastMovement: now,
    timestamp: now,
  }
}

// ----------------------------------------------------------
// Demo Wearable Adapter
// ----------------------------------------------------------
export class DemoWearableAdapter implements WearableAdapter {
  readonly source = 'demo' as const

  async connect(): Promise<WearableData> {
    const now = Date.now()
    return {
      deviceName: 'CMC Demo Wearable',
      connected: true,
      source: 'demo',
      heartRate: 76 + Math.floor(Math.random() * 6),
      steps: 3800 + Math.floor(Math.random() * 200),
      movementState: 'Active',
      battery: 82,
      lastMovement: now,
      timestamp: now,
    }
  }

  disconnect(): void {
    // Nothing to tear down for the demo adapter
  }
}

// ----------------------------------------------------------
// Phone Accelerometer Adapter (Zero Hardware Fallback)
// ----------------------------------------------------------
export class AccelerometerAdapter implements WearableAdapter {
  readonly source = 'accelerometer' as const

  async connect(): Promise<WearableData> {
    if (!isAccelerometerSupported()) {
      throw new Error('Device motion sensors are not supported in this browser.')
    }
    await requestMotionPermission()
    startMotionTracking()
    const now = Date.now()
    return {
      deviceName: 'Smartphone Motion Sensor',
      connected: true,
      source: 'accelerometer',
      heartRate: null,
      steps: null,
      movementState: 'Active',
      battery: null,
      lastMovement: now,
      timestamp: now,
      unavailableNote: 'Monitoring physical phone motion. Heart rate requires a BLE smartband.',
    }
  }

  disconnect(): void {
    stopMotionTracking()
  }
}

// ----------------------------------------------------------
// Bluetooth Wearable Adapter (Web Bluetooth)
// ----------------------------------------------------------
export const CMC_BLE_SERVICE = {
  serviceUuid: '0000cmc0-0000-1000-8000-00805f9b34fb',
  characteristics: {
    heartRate: '0000cmc1-0000-1000-8000-00805f9b34fb',
    steps: '0000cmc2-0000-1000-8000-00805f9b34fb',
    movementState: '0000cmc3-0000-1000-8000-00805f9b34fb',
    battery: '0000cmc4-0000-1000-8000-00805f9b34fb',
  },
}

export function isBluetoothSupported(): boolean {
  return typeof navigator !== 'undefined' && 'bluetooth' in navigator
}

export class BluetoothWearableAdapter implements WearableAdapter {
  readonly source = 'bluetooth' as const
  private device: any = null

  async connect(): Promise<WearableData> {
    if (!isBluetoothSupported()) {
      throw new Error('Bluetooth wearable connection is not supported in this browser.')
    }
    // @ts-expect-error — Web Bluetooth types are not present in every TS DOM lib
    this.device = await navigator.bluetooth.requestDevice({
      filters: [{ services: ['battery_service'] }, { services: ['heart_rate'] }],
      optionalServices: [
        'battery_service',
        'heart_rate',
        CMC_BLE_SERVICE.serviceUuid,
      ],
    })

    const data: WearableData = {
      ...baseline('bluetooth', this.device.name || 'Bluetooth Wearable'),
      connected: true,
      availableServices: [],
      availableCharacteristics: [],
    }

    try {
      const server = await this.device.gatt?.connect()
      if (!server) return data

      // Battery Service
      try {
        const batteryService = await server.getPrimaryService('battery_service')
        data.availableServices!.push('Battery Service')
        const batteryChar = await batteryService.getCharacteristic('battery_level')
        const batteryValue = await batteryChar.readValue()
        data.battery = batteryValue.getUint8(0)
        data.availableCharacteristics!.push('Battery Level')
      } catch {
        data.unavailableNote = 'Battery level not available from this device.'
      }

      // Heart Rate Service
      try {
        const hrService = await server.getPrimaryService('heart_rate')
        data.availableServices!.push('Heart Rate Service')
        const hrChar = await hrService.getCharacteristic('heart_rate_measurement')
        await hrChar.startNotifications()
        data.availableCharacteristics!.push('Heart Rate Measurement')
      } catch {
        // Heart rate optional
      }

      if (data.steps === null) {
        data.unavailableNote = [data.unavailableNote, 'Steps and movement state are not available from this device.']
          .filter(Boolean)
          .join(' ')
      }
    } catch {
      data.unavailableNote = 'Connected, but this device did not expose any readable CMC-compatible services.'
    }

    return data
  }

  disconnect(): void {
    try {
      this.device?.gatt?.disconnect()
    } catch {
      /* noop */
    }
    this.device = null
  }
}
