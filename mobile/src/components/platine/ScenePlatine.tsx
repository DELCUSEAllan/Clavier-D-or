// Ces propriétés appartiennent à React Three Fiber, pas au DOM HTML.
/* eslint react/no-unknown-property: ["warn", {"ignore": ["geometry", "shininess", "specular", "attach", "args", "intensity", "position", "rotation"]}] */

import {useMemo} from 'react';
import {BufferGeometry, Float32BufferAttribute} from 'three';
import {Canvas} from './Toile';

type Piece = {
    nom: string;
    sommets: number[];
    indices: number[];
};

// Le JSON provient du modèle Blender. Les cinq matériaux sont regroupés
// pour éviter de redessiner chaque touche et chaque lettre séparément.
const pieces: Piece[] = require('../../../assets/trophees/platine.json');

const couleurs: Record<string, string> = {
    'Platine satiné': '#b8bcc5',
    'Or champagne': '#e7aa50',
    'Or brossé • touches': '#edb75d',
    'Émail nuit': '#111c30',
    'Gravure': '#170f07',
};

function creerGeometrie(piece: Piece) {
    const positions = [];
    const normales = [];

    // Chaque sommet contient sa position XYZ puis la direction de sa surface.
    // Les valeurs ont été multipliées par 1000 pour alléger le fichier.
    const valeurs = piece.sommets;
    for (let i = 0; i < valeurs.length; i += 6) {
        positions.push(valeurs[i] / 1000, valeurs[i+1] / 1000, valeurs[i+2] / 1000);
        normales.push(valeurs[i+3] / 1000, valeurs[i+4] / 1000, valeurs[i+5] / 1000);
    }

    const geometrie = new BufferGeometry();
    geometrie.setAttribute('position', new Float32BufferAttribute(positions, 3));
    geometrie.setAttribute('normal', new Float32BufferAttribute(normales, 3));
    geometrie.setIndex(piece.indices);
    return geometrie;
}

function ElementTrophee({piece}: {piece: Piece}) {
    const geometrie = useMemo(
        () => creerGeometrie(piece),
        [piece],
    );

    const gravure = piece.nom === 'Gravure';
    const socle = piece.nom === 'Émail nuit';

    return (
        <mesh geometry={geometrie}>
            {socle ? (
                // Le socle reste sombre, indépendamment de l'éclairage,
                // pour conserver la lisibilité des 55 000 points.
                <meshBasicMaterial
                    color="#101B30"
                />
            ) : (
                // Les autres éléments conservent leurs reflets métalliques.
                <meshPhongMaterial
                    color={couleurs[piece.nom]}
                    shininess={65}
                    specular={gravure ? '#000000' : '#eeeeee'}
                />
            )}
        </mesh>
    );
}

export default function ScenePlatine({angle}: {angle: number}) {
    return (
        <Canvas
            frameloop="demand"
            dpr={[1, 2]}
            camera={{position: [0, 0, 24], fov: 31}}
        >
            {/* Les lumières restent fixes : seul le trophée tourne. */}
            <color attach="background" args={['#040d1d']} />
            <ambientLight intensity={0.85} />
            <directionalLight position={[-5, 6, 6]} intensity={1.8} />
            <directionalLight position={[6, 2, -4]} color="#87caff" intensity={2} />
            <directionalLight position={[1, -3, 5]} intensity={0.65} />
            <group rotation={[0.085, 0, 0]}>
                <group rotation={[0, angle, 0]}>
                    {pieces.map(piece => <ElementTrophee key={piece.nom} piece={piece} />)}
                </group>
            </group>
        </Canvas>
    );
}
