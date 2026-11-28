import React, { useState } from 'react'
import { Heart, Footprints, Activity, Clock, BatteryMedium, Radio, Bluetooth, Watch, Play, Square } from 'lucide-react'
import { Card, CardHeader } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { useSafety } from '../context/SafetyContext'
import { isBluetoothWearableSupported } from '../services/wearableService'

export default function WearableMonitor() {
  const {
    wearable, minutesInactive, connectBand, connectBluetoothBand, disconnectBandNow,
    simulateMovement, simulateNoMovement, simulateInactivity, simulateHeartRate, simulateBattery,
  } = useSafety()
  const [connecting, setConnecting] = useState(false)
  const [bluetoothNote, setBluetoothNote] = useState<string | null>(null)

  const connected = wearable.connected
  const bluetoothSupported = isBluetoothWearableSupported()

  const handleBluetoothConnect = async () => {
    setConnecting(true)
    setBluetoothNote(null)
    const result = await connectBluetoothBand()
    setConnecting(false)
    if (!result.ok) {
      setBluetoothNote(result.message || 'Bluetooth wearable connection is not supported in this browser.')
    } else if (result.message) {
      setBluetoothNote(result.message)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-cmc-ink">Wearable Monitor</h1>
        <p className="text-cmc-ink/55 mt-1">Device activity data used for inactivity detection.</p>
      </div>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${connected ? 'bg-cmc-green-light/40 text-cmc-green' : 'bg-cmc-sand text-cmc-ink/40'}`}>
              <Radio size={22} />
            </div>
            <div>
              <p className="font-semibold text-cmc-ink">{connected ? wearable.deviceName : 'No Device Connected'}</p>
              <p className="text-xs text-cmc-ink/50">
                {connected ? (wearable.source === 'demo' ? 'Simulated wearable data for demonstration' : 'Live Bluetooth connection') : 'Connect a device to begin monitoring'}
              </p>
            </div>
          </div>
          <div className="flex gap-2 flex-wrap">
            {!connected ? (
              <>
                <Button icon={<Watch size={16} />} onClick={connectBand}>Use CMC Demo Wearable</Button>
                <Button variant="ghost" icon={<Bluetooth size={16} />} onClick={handleBluetoothConnect} disabled={connecting}>
                  {connecting ? 'Connecting…' : 'Connect Bluetooth Device'}
                </Button>
              </>
            ) : (
              <Button variant="ghost" onClick={disconnectBandNow}>Disconnect</Button>
            )}
          </div>
        </div>
        {!bluetoothSupported && (
          <p className="text-xs text-cmc-amber mt-3">Bluetooth wearable connection is not supported in this browser. Use the CMC Demo Wearable instead.</p>
        )}
        {bluetoothNote && <p className="text-xs text-cmc-ink/50 mt-3">{bluetoothNote}</p>}
      </Card>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <Metric icon={Heart} label="Heart Rate" value={connected && wearable.heartRate !== null ? `${wearable.heartRate} bpm` : 'Not available'} />
        <Metric icon={Footprints} label="Steps" value={connected && wearable.steps !== null ? String(wearable.steps) : 'Not available'} />
        <Metric icon={Activity} label="Movement" value={connected ? wearable.movementState : '—'} />
        <Metric icon={Clock} label="Last Movement" value={connected ? `${minutesInactive} min ago` : '—'} />
        <Metric icon={BatteryMedium} label="Battery" value={connected && wearable.battery !== null ? `${wearable.battery}%` : 'Not available'} />
        <Metric icon={Radio} label="Connection" value={connected ? 'Connected' : 'Disconnected'} />
      </div>

      {connected && wearable.source === 'bluetooth' && (wearable.availableServices?.length || wearable.unavailableNote) && (
        <Card>
          <CardHeader title="Bluetooth Device Details" />
          {wearable.availableServices && wearable.availableServices.length > 0 && (
            <p className="text-sm text-cmc-ink/60 mb-1">Available services: {wearable.availableServices.join(', ')}</p>
          )}
          {wearable.availableCharacteristics && wearable.availableCharacteristics.length > 0 && (
            <p className="text-sm text-cmc-ink/60 mb-1">Available characteristics: {wearable.availableCharacteristics.join(', ')}</p>
          )}
          {wearable.unavailableNote && <p className="text-xs text-cmc-amber mt-2">{wearable.unavailableNote}</p>}
        </Card>
      )}

      <Card>
        <CardHeader title="Demo Controls" subtitle="Simulate wearable events without physical hardware." />
        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" icon={<Play size={16} />} onClick={simulateMovement} disabled={!connected}>Simulate Movement</Button>
          <Button variant="ghost" icon={<Square size={16} />} onClick={simulateNoMovement} disabled={!connected}>Simulate No Movement</Button>
          <Button variant="ghost" onClick={() => simulateInactivity(30)} disabled={!connected}>Simulate 30 Min Inactivity</Button>
          <Button variant="ghost" onClick={() => simulateInactivity(60)} disabled={!connected}>Simulate 60 Min Inactivity</Button>
          <Button variant="ghost" onClick={simulateHeartRate} disabled={!connected}>Simulate Heart Rate</Button>
          <Button variant="ghost" onClick={simulateBattery} disabled={!connected}>Simulate Battery Drain</Button>
        </div>
        {!connected && <p className="text-xs text-cmc-ink/40 mt-3">Connect a device first to use these controls.</p>}
      </Card>

      <Card>
        <CardHeader title="Wearable Architecture" icon={<Bluetooth size={18} />} subtitle="How CMC connects to devices." />
        <p className="text-sm text-cmc-ink/60">
          CMC reads wearable data through a common adapter interface. The <strong>CMC Demo Wearable</strong> simulates
          this data for demonstration. A real <strong>Bluetooth wearable</strong> is read through the Web Bluetooth
          API — CMC only reports data a device actually exposes (for example battery or heart rate, where supported)
          and never fabricates a reading. Movement and step data from third-party bands generally requires a
          CMC-compatible Wearable Bridge; this prototype defines the interface for that but does not claim any
          specific commercial smartwatch is connected.
        </p>
      </Card>
    </div>
  )
}

function Metric({ icon: Icon, label, value }: { icon: any; label: string; value: string }) {
  return (
    <Card className="text-center">
      <div className="w-10 h-10 rounded-full bg-cmc-cream flex items-center justify-center text-cmc-blue mx-auto mb-2"><Icon size={18} /></div>
      <div className="font-bold text-cmc-ink">{value}</div>
      <div className="text-xs text-cmc-ink/50 mt-0.5">{label}</div>
    </Card>
  )
}
