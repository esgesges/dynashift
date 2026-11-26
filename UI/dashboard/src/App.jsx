import React from 'react'
//import { useMqttSimulator } from './hooks/useMqttSimulator'
import { useMqtt } from './hooks/useMqtt'
import { useBle }  from './hooks/useBle'
import { useStore } from './store/useStore'

import TopBar           from './components/TopBar'
import SpeedChart       from './components/SpeedChart'
import PressureChart    from './components/PressureChart'
import SpoilerModel     from './components/SpoilerModel'
import ConnectionStatus from './components/ConnectionStatus'
import Heatmap          from './components/Heatmap'
import ActuatorControl  from './components/ActuatorControl'
import LiveData         from './components/LiveData'
import CtrlPanel        from './components/CtrlPanel'
import DebugOverlay     from './components/DebugOverlay'
import './App.css'

const SECTIONS = ['overview', 'spoilerlive', 'graphs']
const ENC_STEP = 90  // degrees per tab switch

export default function App() {
  //useMqttSimulator()
  useMqtt()
  useBle()

  const [selectedSection, setSelectedSection] = React.useState('overview')
  const encoderValue = useStore(s => s.encoderValue)

  // Track which 90° "slot" we were in last time, switch tab on crossing
  const lastSlotRef = React.useRef(0)
  React.useEffect(() => {
    const slot = Math.floor(encoderValue / ENC_STEP)
    if (slot !== lastSlotRef.current) {
      const direction = slot > lastSlotRef.current ? 1 : -1
      lastSlotRef.current = slot
      setSelectedSection(prev => {
        const idx = SECTIONS.indexOf(prev)
        const next = (idx + direction + SECTIONS.length) % SECTIONS.length
        return SECTIONS[next]
      })
    }
  }, [encoderValue]);

  const overviewContent = (
    <>
      <div className="area-graph1">  <SpeedChart /> </div>
      <div className="area-graph2">  <PressureChart /> </div>
      <div className="area-model">   <SpoilerModel /> </div>
      <div className="area-conn">    <ConnectionStatus /> </div>
      <div className="area-heat">    <Heatmap /> </div>
      <div className="area-actctrl"> <ActuatorControl /> </div>
      <div className="area-data">    <LiveData /> </div>
      <div className="area-ctrl">    <CtrlPanel /> </div>
    </>
  );

  const spoilerLiveContent = (
    <>
      <div className="area-model">   <SpoilerModel /> </div>
      <div className="area-data">    <LiveData /> </div>
    </>
  );

  const graphsContent = (
    <>
      <div className="area-speed">     <SpeedChart /> </div>
      <div className="area-pressure">  <PressureChart /> </div>
      <div className="area-heatmap">   <Heatmap /> </div>
      <div className="area-actuator">  <ActuatorControl /> </div>
    </>
  );

  return (
    <div className="app">
      <TopBar selectedSection={selectedSection} onSectionChange={setSelectedSection} />
      <main className={`grid ${selectedSection}`}>
        {selectedSection === 'overview' && overviewContent}
        {selectedSection === 'spoilerlive' && spoilerLiveContent}
        {selectedSection === 'graphs' && graphsContent}
      </main>
      <DebugOverlay />
    </div>
  );
}