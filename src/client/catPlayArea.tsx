import { useEffect, useState } from 'react';

const AREA_W = 480;
const AREA_H = 320;
const CAT_SIZE = 64;

const randomBetween = (min: number, max: number) =>
    min + Math.random() * (max - min);

export const CatPlayArea = () => {
    const [pos, setPos] = useState({ x: 100, y: 150 });

    useEffect(() => {
        let timeoutId: number;

        const wander = () => {
            const next = {
                x: randomBetween(0, AREA_W - CAT_SIZE),
                y: randomBetween(0, AREA_H - CAT_SIZE)
            }
            console.log('wander ->', next);
            setPos(next)
            timeoutId = window.setTimeout(wander, randomBetween(3000, 6000));
        };

        timeoutId = window.setTimeout(wander, 1000);

        return () => window.clearTimeout(timeoutId);
    }, []);

    return (
        <div
          style = {{
            position: 'relative',
            width: '100%',
            maxWidth: 480,
            height: 320,
            border: '2px solid #888',
            overflow: 'hidden',
          }}
        >
            <img
              src="/orange_cat.png"
              alt="cat"
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                width: CAT_SIZE,
                transform: `translate(${pos.x}px, ${pos.y}px)`,
                transition: 'transform 2s linear',
              }}
              />
        </div>
    );
};