import { useRef, useState, useEffect } from 'react';
import type { Cat, CatType } from '../shared/api';

type Props = {
    cat: Cat;
    areaWidth: number;
    areaHeight: number;
};

const CAT_SPRITES: Record<CatType, string> = {
    'Penguin': '/snoo.png',
    'TortoiseShell': '/snoo.png',
    'Black': '/snoo.png',
    'Orange': '/orange_cat.png',
    'Siamese': '/snoo.png',
}
const CAT_SIZE = 64;
const SPEED = 60;

const randomBetween = (min: number, max: number) =>
    min + Math.random() * (max - min);

export const WanderingCat = ({ cat, areaWidth, areaHeight }: Props) => {
    const [pos, setPos] = useState({ x: 100, y: 150 });
    const [travelSeconds, setTravelSeconds] = useState(2);
    const [facingLeft, setFacingLeft] = useState(true);
    const posRef = useRef(pos);

    useEffect(() => {
            let timeoutId: number;
    
            const wander = () => {
                const next = {
                    x: randomBetween(0, areaWidth - CAT_SIZE),
                    y: randomBetween(0, areaHeight - CAT_SIZE)
                }
                setFacingLeft(next.x < posRef.current.x);
                let distance = Math.hypot(next.x - posRef.current.y, next.y, posRef.current.y);
                let seconds = distance / SPEED
                setTravelSeconds(seconds)
                setPos(next)
                posRef.current = next;
                timeoutId = window.setTimeout(wander, 1000 + randomBetween(3000, 6000));
            };
            timeoutId = window.setTimeout(wander, 1000);
    
            return () => window.clearTimeout(timeoutId);
        }, []);

        return (
            <div style={{ position: 'absolute', left: 0, top: 0,
                    transform: `translate(${pos.x}px, ${pos.y}px)`,
                    transition: `transform ${travelSeconds}s linear`,
                }}>
                <img src={CAT_SPRITES[cat.type]} alt="cat" width={CAT_SIZE}
                    style={{ transform: facingLeft ? 'scaleX(-1)' : 'none'
                    }}
                />
            </div>
        )
};