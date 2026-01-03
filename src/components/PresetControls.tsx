import { useState, useEffect } from 'react';
import './PresetControls.css';

export interface DashboardState {
    stationName: string;
    filterText: string;

    sortBy: 'time' | 'delay' | 'line';
    groupBy: 'none' | 'destination' | 'line';
}

interface Props {
    currentState: DashboardState;
    onLoad: (state: DashboardState) => void;
}

interface Preset {
    id: string;
    name: string;
    state: DashboardState;
}

export const PresetControls = ({ currentState, onLoad }: Props) => {
    const [presets, setPresets] = useState<Preset[]>([]);
    const [isExpanded, setIsExpanded] = useState(false);
    const [newPresetName, setNewPresetName] = useState('');

    // Load from local storage on mount
    useEffect(() => {
        const saved = localStorage.getItem('vbb_presets');
        if (saved) {
            try {
                setPresets(JSON.parse(saved));
            } catch (e) {
                console.error('Failed to parse presets', e);
            }
        }
    }, []);

    // Auto-suggest name on expand
    useEffect(() => {
        if (isExpanded) {
            let suggestedName = currentState.stationName;
            if (currentState.filterText) {
                suggestedName += ` - ${currentState.filterText}`;
            }
            if (currentState.groupBy !== 'none') {
                suggestedName += ` (${currentState.groupBy})`;
            }
            setNewPresetName(suggestedName);
        }
    }, [isExpanded, currentState]);

    const saveToLocalStorage = (newPresets: Preset[]) => {
        localStorage.setItem('vbb_presets', JSON.stringify(newPresets));
        setPresets(newPresets);
    };

    const handleSave = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newPresetName.trim()) return;

        const newPreset: Preset = {
            id: Date.now().toString(),
            name: newPresetName.trim(),
            state: currentState,
        };

        saveToLocalStorage([...presets, newPreset]);
        setNewPresetName('');
    };

    const handleDelete = (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        if (confirm('Delete this preset?')) {
            saveToLocalStorage(presets.filter(p => p.id !== id));
        }
    };

    return (
        <div className="preset-controls">
            <div
                className="preset-header"
                onClick={() => setIsExpanded(!isExpanded)}
            >
                <div className="preset-title">
                    <span>💾 Saved Views ({presets.length})</span>
                    <span className={`arrow ${isExpanded ? 'up' : 'down'}`}>▼</span>
                </div>
            </div>

            {isExpanded && (
                <div className="preset-body">
                    <div className="preset-list">
                        {presets.length === 0 && <span className="no-presets">No saved presets.</span>}
                        {presets.map(preset => (
                            <div
                                key={preset.id}
                                className="preset-item"
                                onClick={() => onLoad(preset.state)}
                                title={`Load "${preset.name}"`}
                            >
                                <div className="preset-info">
                                    <span className="preset-name">{preset.name}</span>
                                    <span className="preset-details">
                                        {preset.state.stationName} • {preset.state.groupBy}
                                    </span>
                                </div>
                                <button
                                    className="delete-btn"
                                    onClick={(e) => handleDelete(preset.id, e)}
                                >
                                    ✕
                                </button>
                            </div>
                        ))}
                    </div>

                    <form onSubmit={handleSave} className="preset-form">
                        <input
                            type="text"
                            placeholder="Preset Name (e.g. 'Home Morning')"
                            value={newPresetName}
                            onChange={(e) => setNewPresetName(e.target.value)}
                            className="preset-input"
                        />
                        <button type="submit" className="save-btn" disabled={!newPresetName.trim()}>
                            Save Current
                        </button>
                    </form>
                </div>
            )}
        </div>
    );
};
