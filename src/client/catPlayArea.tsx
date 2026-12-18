import { Cat } from '../shared/api';
import { WanderingCat } from './movingCats';

const AREA_W = 480;
const AREA_H = 320;

type Props ={
    cats: Cat[];
}
export const CatPlayArea = ({ cats }: Props) => {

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
            {cats.map((cat) => (
                <WanderingCat
                    key={cat.id}
                    cat={cat}
                    areaWidth={AREA_W}
                    areaHeight={AREA_H}
                />
            ))}
        </div>
    );
};