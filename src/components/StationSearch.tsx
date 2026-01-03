import { useState, useEffect, useRef } from 'react';
import './StationSearch.css';

interface Station {
    id: string;
    name: string;
}

interface Props {
    initialValue: string;
    onStationSelect: (stationName: string) => void;
}

export const StationSearch = ({ initialValue, onStationSelect }: Props) => {
    const [query, setQuery] = useState(initialValue);
    const [suggestions, setSuggestions] = useState<Station[]>([]);
    const [isOpen, setIsOpen] = useState(false);
    const wrapperRef = useRef<HTMLDivElement>(null);

    // Track if the current update should trigger a search
    // Infinite loops or auto-opens happen when query update triggers effect -> fetch -> setIsOpen(true)
    // We want to skip this if:
    // 1. It's the initial mount.
    // 2. The user just selected a station.
    const shouldSearchRef = useRef(false);

    // Debounce search
    useEffect(() => {
        // Skip if we shouldn't search (e.g. initial load or just selected)
        if (!shouldSearchRef.current) {
            // Reset to true for next typing interaction? 
            // No, we only set it to true onChange.
            return;
        }

        const delayDebounceFn = setTimeout(async () => {
            if (query.trim().length < 2) {
                setSuggestions([]);
                return;
            }

            try {
                // Only open if we are still focused? Or just if we have results.
                const response = await fetch(`https://v6.vbb.transport.rest/locations?query=${encodeURIComponent(query)}&results=8`);
                const data = await response.json();
                const stations = data
                    .filter((item: any) => item.type === 'stop')
                    .map((item: any) => ({
                        id: item.id,
                        name: item.name
                    }));

                setSuggestions(stations);
                if (stations.length > 0) {
                    setIsOpen(true);
                }
            } catch (error) {
                console.error("Error searching stations:", error);
            }
        }, 300);

        return () => clearTimeout(delayDebounceFn);
    }, [query]);

    // Close on click outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [wrapperRef]);

    const handleSelect = (stationName: string) => {
        shouldSearchRef.current = false; // Prevent search effect
        setQuery(stationName);
        setSuggestions([]);
        setIsOpen(false);
        onStationSelect(stationName);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsOpen(false);
        onStationSelect(query);
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        shouldSearchRef.current = true; // User is typing, allow search
        setQuery(e.target.value);
    };

    const handleInputClick = () => {
        // "Wenn ich auf den Stationsnamen drücke"
        // If suggestions exist, open them. 
        // If we want to allow re-searching what is already there:
        if (suggestions.length > 0) {
            setIsOpen(true);
        } else if (query.length >= 2) {
            // Trigger a search manually if they click and nothing is there? 
            // Or just rely on typing. 
            // Let's rely on standard "show if we have them" for now.
            shouldSearchRef.current = true; // Force a re-search on click if they want to see results for current text?
            // Actually, let's keep it simple. Only typing triggers search. 
            // Click opens if we have suggestions.
        }
    };

    return (
        <div className="station-search-wrapper" ref={wrapperRef}>
            <form onSubmit={handleSubmit}>
                <input
                    type="text"
                    className="station-input"
                    value={query}
                    onChange={handleInputChange}
                    onClick={handleInputClick}
                    placeholder="Search Station..."
                    autoComplete="off"
                />
            </form>

            {isOpen && suggestions.length > 0 && (
                <ul className="suggestions-list">
                    {suggestions.map((station) => (
                        <li
                            key={station.id}
                            onClick={() => handleSelect(station.name)}
                        >
                            {station.name}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};
