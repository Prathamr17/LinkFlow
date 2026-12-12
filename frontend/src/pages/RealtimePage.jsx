import { useEffect, useRef, useState } from 'react';
import { Radio, Send, Play, Square, Wifi, WifiOff } from 'lucide-react';
import DashboardLayout from '../components/DashboardLayout';

export default function RealtimePage() {
  const [wsConnected, setWsConnected] = useState(false);
  const [wsMessages, setWsMessages] = useState([]);
  const [wsInput, setWsInput] = useState('Ping from LinkFlow UI');
  const wsRef = useRef(null);

  const [sseEvents, setSseEvents] = useState([]);
  const [sseActive, setSseActive] = useState(false);
  const sseRef = useRef(null);

  const connectWs = () => {
    if (wsRef.current) wsRef.current.close();
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const base = import.meta.env.VITE_API_BASE_URL
      ? import.meta.env.VITE_API_BASE_URL.replace(/^http/, 'ws')
      : `${protocol}//${window.location.host}`;
    const socket = new WebSocket(`${base}/api/v1/realtime/ws`);

    socket.onopen = () => setWsConnected(true);
    socket.onclose = () => setWsConnected(false);
    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        setWsMessages((prev) => [data, ...prev]);
      } catch {
        setWsMessages((prev) => [{ message: event.data }, ...prev]);
      }
    };
    wsRef.current = socket;
  };

  const sendWsMessage = (e) => {
    e.preventDefault();
    if (wsRef.current?.readyState === WebSocket.OPEN && wsInput.trim()) {
      wsRef.current.send(wsInput.trim());
    }
  };

  const startSse = () => {
    if (sseRef.current) sseRef.current.close();
    setSseEvents([]);
    setSseActive(true);
    const source = new EventSource('/api/v1/realtime/events');
    source.addEventListener('linkflow.update', (event) => {
      const parsed = JSON.parse(event.data);
      setSseEvents((prev) => [...prev, parsed]);
      if (parsed.count >= 5) {
        source.close();
        setSseActive(false);
      }
    });
    source.onerror = () => {
      source.close();
      setSseActive(false);
    };
    sseRef.current = source;
  };

  useEffect(() => {
    return () => {
      wsRef.current?.close();
      sseRef.current?.close();
    };
  }, []);

  return (
    <DashboardLayout
      title="Realtime Stream"
      subtitle="Test WebSocket and Server-Sent Events (SSE) with FastAPI"
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* WebSocket Card */}
        <div className="bg-white rounded-2xl p-6 border border-[#D6D6D6]/60 shadow-xs flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-[#101010]">WebSocket Echo</h2>
              <p className="text-xs text-[#383838]">
                <code className="text-[#1463FF]">/api/v1/realtime/ws</code>
              </p>
            </div>
            <button
              type="button"
              onClick={wsConnected ? () => wsRef.current?.close() : connectWs}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                wsConnected
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-[#1463FF] text-white hover:bg-[#1152D4]'
              }`}
            >
              {wsConnected ? (
                <>
                  <Wifi className="w-3.5 h-3.5" />
                  Connected (Disconnect)
                </>
              ) : (
                <>
                  <WifiOff className="w-3.5 h-3.5" />
                  Connect
                </>
              )}
            </button>
          </div>

          <form onSubmit={sendWsMessage} className="flex gap-2 mb-4">
            <input
              type="text"
              value={wsInput}
              onChange={(e) => setWsInput(e.target.value)}
              disabled={!wsConnected}
              className="flex-1 px-3.5 py-2 rounded-xl border border-[#D6D6D6] bg-[#F4F7FE]/50 text-sm disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={!wsConnected}
              className="inline-flex items-center gap-1.5 bg-[#1463FF] hover:bg-[#1152D4] disabled:opacity-50 text-white text-sm font-semibold px-4 py-2 rounded-xl cursor-pointer"
            >
              <Send className="w-4 h-4" />
              Send
            </button>
          </form>

          <div className="flex-1 min-h-[180px] max-h-64 overflow-y-auto rounded-xl bg-[#F4F7FE] p-3 space-y-2">
            {wsMessages.length === 0 ? (
              <p className="text-xs text-[#383838] text-center py-8">
                Connect and send a message to see live WebSocket responses.
              </p>
            ) : (
              wsMessages.map((msg, idx) => (
                <div key={idx} className="bg-white p-2.5 rounded-lg border border-[#B1CBFF]/40 text-xs">
                  <p className="font-semibold text-[#101010]">{msg.message}</p>
                  {msg.timestamp && <p className="text-[#383838] mt-0.5">{msg.timestamp}</p>}
                </div>
              ))
            )}
          </div>
        </div>

        {/* SSE Card */}
        <div className="bg-white rounded-2xl p-6 border border-[#D6D6D6]/60 shadow-xs flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-[#101010]">Server-Sent Events</h2>
              <p className="text-xs text-[#383838]">
                <code className="text-[#1463FF]">/api/v1/realtime/events</code>
              </p>
            </div>
            <button
              type="button"
              onClick={sseActive ? () => { sseRef.current?.close(); setSseActive(false); } : startSse}
              className="inline-flex items-center gap-1.5 bg-[#1463FF] hover:bg-[#1152D4] text-white text-xs font-semibold px-3.5 py-1.5 rounded-xl cursor-pointer"
            >
              {sseActive ? (
                <>
                  <Square className="w-3.5 h-3.5" />
                  Stop Stream
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  Start Stream
                </>
              )}
            </button>
          </div>

          <div className="flex-1 min-h-[220px] max-h-72 overflow-y-auto rounded-xl bg-[#F4F7FE] p-3 space-y-2">
            {sseEvents.length === 0 ? (
              <div className="text-center py-10 text-xs text-[#383838]">
                <Radio className="w-6 h-6 text-[#B1CBFF] mx-auto mb-2" />
                Click &quot;Start Stream&quot; to receive 5 live SSE events from FastAPI.
              </div>
            ) : (
              sseEvents.map((ev) => (
                <div key={ev.count} className="bg-white p-2.5 rounded-lg border border-[#B1CBFF]/40 text-xs flex items-center justify-between">
                  <span className="font-semibold text-[#1463FF]">
                    #{ev.count} — {ev.event}
                  </span>
                  <span className="text-[#383838] font-mono">{ev.timestamp}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
