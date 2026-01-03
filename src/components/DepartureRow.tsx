import type { Departure } from '../types';
import './DepartureRow.css';

interface Props {
    departure: Departure;
}

export const DepartureRow = ({ departure }: Props) => {
    const { time, scheduledTime, train, destination, platform, delay, isCancelled } = departure;

    // Time formatting
    const formatTime = (ts: number) => {
        return new Date(ts * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const actualTime = formatTime(time);
    const schedTime = formatTime(scheduledTime);
    const isDelayed = delay !== null && delay > 0;

    // Platform logic
    const displayPlatform = platform || departure.scheduledPlatform;

    return (
        <div className={`departure-row ${isCancelled ? 'cancelled' : ''}`}>
            <div className="departure-time">
                <span className="actual-time">{actualTime}</span>
                {isDelayed && <span className="sched-time">{schedTime}</span>}
            </div>

            <div className="departure-info">
                <div className="train-line">{train}</div>
                <div className="destination">{destination}</div>
            </div>

            <div className="departure-status">
                {isCancelled ? (
                    <span className="status-cancelled">Cancelled</span>
                ) : (
                    displayPlatform && (
                        <div className="platform-info">
                            <span className="label">Pl.</span>
                            <span className="value">{displayPlatform}</span>
                        </div>
                    )
                )}

                {isDelayed && !isCancelled && (
                    <span className="delay-badge">+{delay}</span>
                )}
            </div>
        </div>
    );
};
