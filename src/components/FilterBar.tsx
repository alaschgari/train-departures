import './FilterBar.css';

interface Props {
    filterText: string;
    onFilterTextChange: (text: string) => void;

    sortBy: 'time' | 'delay' | 'line';
    onSortChange: (sort: 'time' | 'delay' | 'line') => void;
    groupBy: 'none' | 'destination' | 'line';
    onGroupByChange: (group: 'none' | 'destination' | 'line') => void;
}

export const FilterBar = ({
    filterText,
    onFilterTextChange,

    sortBy,
    onSortChange,
    groupBy,
    onGroupByChange
}: Props) => {
    return (
        <div className="filter-bar">
            <div className="filter-group">
                <input
                    type="text"
                    placeholder="Filter by Line or Destination..."
                    className="filter-input"
                    value={filterText}
                    onChange={(e) => onFilterTextChange(e.target.value)}
                />
            </div>

            <div className="filter-controls">


                <div className="control-group">
                    <label>Group:</label>
                    <select
                        value={groupBy}
                        onChange={(e) => onGroupByChange(e.target.value as any)}
                        className="control-select"
                    >
                        <option value="none">None</option>
                        <option value="destination">Destination</option>
                        <option value="line">Line</option>
                    </select>
                </div>

                <div className="control-group">
                    <label>Sort:</label>
                    <select
                        value={sortBy}
                        onChange={(e) => onSortChange(e.target.value as any)}
                        className="control-select"
                    >
                        <option value="time">Time</option>
                        <option value="delay">Delay</option>
                        <option value="line">Line</option>
                    </select>
                </div>
            </div>
        </div>
    );
};
