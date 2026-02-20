/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { History, Clipboard, Settings } from 'lucide-react';

interface LogEntry {
  id: string;
  systemName: string;
  workNotes: string;
  date: string;
}

interface SystemReminder {
  name: string;
  daysSinceLastEntry: number;
  status: 'OVERDUE' | 'DUE' | 'OK';
}

export default function App() {
  const [systemName, setSystemName] = useState('');
  const [workNotes, setWorkNotes] = useState('');
  const [manualDate, setManualDate] = useState('');
  const [logEntries, setLogEntries] = useState<LogEntry[]>([]);
  const [reminders, setReminders] = useState<SystemReminder[]>([]);

  useEffect(() => {
    const storedLogs = localStorage.getItem('electricalLog');
    if (storedLogs) {
      setLogEntries(JSON.parse(storedLogs));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('electricalLog', JSON.stringify(logEntries));
    updateReminders(logEntries);
  }, [logEntries]);

  const updateReminders = (entries: LogEntry[]) => {
    const systems = Array.from(new Set(entries.map(entry => entry.systemName)));
    const newReminders: SystemReminder[] = systems.map(system => {
      const systemEntries = entries.filter(entry => entry.systemName === system);
      const lastEntryDate = new Date(Math.max(...systemEntries.map(entry => new Date(entry.date).getTime())));
      const daysSinceLastEntry = Math.floor((Date.now() - lastEntryDate.getTime()) / (1000 * 60 * 60 * 24));

      let status: 'OVERDUE' | 'DUE' | 'OK' = 'OK';
      if (daysSinceLastEntry > 30) {
        status = 'OVERDUE';
      } else if (daysSinceLastEntry > 20) {
        status = 'DUE';
      }
      return { name: system, daysSinceLastEntry, status };
    });
    setReminders(newReminders);
  };

  const handleSave = () => {
    if (systemName.trim() === '' || workNotes.trim() === '') return;

    const newEntry: LogEntry = {
      id: Date.now().toString(),
      systemName,
      workNotes,
      date: manualDate || new Date().toISOString().split('T')[0],
    };
    setLogEntries(prev => [newEntry, ...prev]);
    setSystemName('');
    setWorkNotes('');
    setManualDate('');
  };

  const handleCopyReport = () => {
    const report = logEntries
      .map(entry => `Date: ${entry.date}\nSystem: ${entry.systemName}\nNotes: ${entry.workNotes}`)
      .join('\n\n');
    navigator.clipboard.writeText(report);
    alert('Report copied to clipboard!');
  };

  return (
    <div className="min-h-screen bg-[#020617] text-gray-100 p-4 font-sans">
      <h1 className="text-3xl font-bold text-center mb-6 text-emerald-400">Smart Ship Electrical Log</h1>

      {/* Smart Reminder Dashboard */}
      <div className="bg-[#1e293b] rounded-2xl shadow-md p-4 mb-6">
        <h2 className="text-xl font-semibold mb-3 flex items-center gap-2"><Settings className="w-5 h-5" /> Smart Reminders</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {reminders.length === 0 ? (
            <p className="text-gray-400">No systems logged yet. Add an entry to see reminders.</p>
          ) : (
            reminders.map(reminder => (
              <div key={reminder.name} className="flex items-center justify-between bg-gray-700/30 rounded-lg p-3">
                <span className="font-medium">{reminder.name}</span>
                <span
                  className={`px-2 py-1 rounded-full text-xs font-bold
                    ${reminder.status === 'OVERDUE' ? 'bg-red-600' : ''}
                    ${reminder.status === 'DUE' ? 'bg-orange-500' : ''}
                    ${reminder.status === 'OK' ? 'bg-green-600' : ''}`}
                >
                  {reminder.status} ({reminder.daysSinceLastEntry} days)
                </span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Entry Form */}
      <div className="bg-[#1e293b] rounded-2xl shadow-md p-4 mb-6">
        <h2 className="text-xl font-semibold mb-3 flex items-center gap-2"><History className="w-5 h-5" /> New Log Entry</h2>
        <div className="space-y-4">
          <input
            type="text"
            id="systemName"
            placeholder="System Name (e.g., Gen 1, Emergency Fire Pump)"
            className="w-full p-3 rounded-xl bg-gray-700/50 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            value={systemName}
            onChange={(e) => setSystemName(e.target.value)}
          />
          <textarea
            id="workNotes"
            placeholder="Work Notes (e.g., Replaced fuse, Checked voltage)"
            rows={4}
            className="w-full p-3 rounded-xl bg-gray-700/50 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            value={workNotes}
            onChange={(e) => setWorkNotes(e.target.value)}
          ></textarea>
          <input
            type="date"
            id="manualDate"
            className="w-full p-3 rounded-xl bg-gray-700/50 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            value={manualDate}
            onChange={(e) => setManualDate(e.target.value)}
          />
          <button
            onClick={handleSave}
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl transition duration-200"
          >
            Save Log Entry
          </button>
        </div>
      </div>

      {/* Report Tool */}
      <div className="bg-[#1e293b] rounded-2xl shadow-md p-4 mb-6">
        <h2 className="text-xl font-semibold mb-3 flex items-center gap-2"><Clipboard className="w-5 h-5" /> Report Tool</h2>
        <button
          onClick={handleCopyReport}
          className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl transition duration-200"
        >
          Copy Report to Clipboard
        </button>
      </div>

      {/* Timeline */}
      <div className="bg-[#1e293b] rounded-2xl shadow-md p-4">
        <h2 className="text-xl font-semibold mb-3 flex items-center gap-2"><History className="w-5 h-5" /> Work History</h2>
        {logEntries.length === 0 ? (
          <p className="text-gray-400">No log entries yet. Your history will appear here.</p>
        ) : (
          <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
            {logEntries.map(entry => (
              <div key={entry.id} className="bg-gray-700/30 rounded-lg p-3 border border-gray-600">
                <p className="text-sm text-gray-400">{entry.date}</p>
                <p className="font-medium text-lg text-emerald-300">{entry.systemName}</p>
                <p className="text-gray-300">{entry.workNotes}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
