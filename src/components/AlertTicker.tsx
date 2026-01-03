import { useRef, useEffect, useState } from 'react';
import type { Message } from '../types';
import './AlertTicker.css';

interface Props {
    messages: Message[];
}

export const AlertTicker = ({ messages }: Props) => {
    const contentRef = useRef<HTMLDivElement>(null);
    const [duration, setDuration] = useState(20); // Default fallback

    // Deduplicate messages based on text/code
    const uniqueMessages = Array.from(new Map(messages.map(m => [m.text, m])).values());

    useEffect(() => {
        if (contentRef.current) {
            const width = contentRef.current.scrollWidth;
            // Target speed: 50 pixels per second
            // Duration = Distance / Speed
            // Distance is roughly width + container padding (which is 100% of container)
            // But for simply translating -100%, the distance travelled is the WIDTH of the element.
            // So Duration = width / 50.

            // Let's assume a container width of ~800px.
            // If content is small (400px), it travels 400px.
            // If content is large (2000px), it travels 2000px.

            const pixelsPerSecond = 50;
            const calcDuration = width / pixelsPerSecond;

            // Ensure minimum duration so it doesn't zip through if empty-ish
            setDuration(Math.max(10, calcDuration));
        }
    }, [uniqueMessages]);

    if (messages.length === 0) return null;

    return (
        <div className="alert-ticker-container">
            <div className="ticker-label">⚠️ ALERTS</div>
            <div className="ticker-wrapper">
                <div
                    className="ticker-content"
                    ref={contentRef}
                    style={{ animationDuration: `${duration}s` }}
                >
                    {uniqueMessages.map((msg, idx) => (
                        <span key={idx} className="ticker-item">
                            <strong>{msg.short}</strong>: {msg.text}
                        </span>
                    ))}
                </div>
            </div>
        </div>
    );
};
