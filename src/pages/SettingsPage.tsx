import React, { useState, useEffect } from 'react';
import { api } from '../api/tauri';

const SettingsPage: React.FC = () => {
  const [defaultPaths, setDefaultPaths] = useState<string[]>([]);
  const [customPaths, setCustomPaths] = useState<string[]>([]);
  const [newPath, setNewPath] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    loadPaths();
  }, []);

  const loadPaths = async () => {
    try {
      setLoading(true);
      const [defaults, customs] = await Promise.all([
        api.getScanPaths(),
        api.getCustomScanPaths(),
      ]);
      setDefaultPaths(defaults);
      setCustomPaths(customs);
      setError(null);
    } catch (err) {
      setError(`Failed to load paths: ${err}`);
    } finally {
      setLoading(false);
    }
  };

  const handleAddPath = async () => {
    if (!newPath.trim()) {
      setError('Please enter a path');
      return;
    }

    try {
      await api.addCustomScanPath(newPath.trim());
      setNewPath('');
      setSuccess('Path added successfully');
      setError(null);
      await loadPaths();
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(`Failed to add path: ${err}`);
      setSuccess(null);
    }
  };

  const handleRemovePath = async (path: string) => {
    try {
      await api.removeCustomScanPath(path);
      setSuccess('Path removed successfully');
      setError(null);
      await loadPaths();
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(`Failed to remove path: ${err}`);
      setSuccess(null);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleAddPath();
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="text-gray-400">Loading...</div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-white mb-6">Settings</h1>

      {/* Status Messages */}
      {error && (
        <div className="mb-4 p-3 bg-red-500/20 border border-red-500/50 rounded text-red-400">
          {error}
        </div>
      )}
      {success && (
        <div className="mb-4 p-3 bg-green-500/20 border border-green-500/50 rounded text-green-400">
          {success}
        </div>
      )}

      {/* Add Custom Path */}
      <div className="bg-gray-800 rounded-lg p-6 mb-6">
        <h2 className="text-lg font-semibold text-white mb-4">Add Custom Scan Path</h2>
        <p className="text-gray-400 text-sm mb-4">
          Add additional directories to scan for skills. The directory should contain SKILL.md files.
        </p>
        <div className="flex gap-3">
          <input
            type="text"
            value={newPath}
            onChange={(e) => setNewPath(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Enter path (e.g., C:\Users\you\custom-skills)"
            className="flex-1 px-4 py-2 bg-gray-700 border border-gray-600 rounded text-white placeholder-gray-400 focus:outline-none focus:border-blue-500"
          />
          <button
            onClick={handleAddPath}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors"
          >
            Add Path
          </button>
        </div>
      </div>

      {/* Custom Paths */}
      <div className="bg-gray-800 rounded-lg p-6 mb-6">
        <h2 className="text-lg font-semibold text-white mb-4">
          Custom Scan Paths ({customPaths.length})
        </h2>
        {customPaths.length === 0 ? (
          <p className="text-gray-400 text-sm">No custom paths configured.</p>
        ) : (
          <div className="space-y-2">
            {customPaths.map((path, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 bg-gray-700 rounded"
              >
                <span className="text-gray-200 font-mono text-sm">{path}</span>
                <button
                  onClick={() => handleRemovePath(path)}
                  className="px-3 py-1 text-red-400 hover:text-red-300 hover:bg-red-500/20 rounded transition-colors"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Default Paths */}
      <div className="bg-gray-800 rounded-lg p-6">
        <h2 className="text-lg font-semibold text-white mb-4">
          Default Scan Paths ({defaultPaths.length})
        </h2>
        <p className="text-gray-400 text-sm mb-4">
          These are the built-in scan paths for supported AI platforms.
        </p>
        <div className="space-y-2">
          {defaultPaths.map((path, index) => (
            <div
              key={index}
              className="flex items-center p-3 bg-gray-700 rounded"
            >
              <span className="text-gray-200 font-mono text-sm">{path}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;
