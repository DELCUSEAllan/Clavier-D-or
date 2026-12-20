@php
    // Garder les ailes et la pointe dans la zone visible aux deux extrémités.
    $positionVaisseau = 12 + 492 * $pourcentageScoreGlobal / 100;
    $debutTrainee = max(0, $positionVaisseau - 55);
    $longueurTrainee = $positionVaisseau - $debutTrainee - 9;
    $trajectoire = <<<SVG
        <svg xmlns="http://www.w3.org/2000/svg" width="519" height="26" viewBox="0 0 519 26">
            <rect x="0" y="12" width="519" height="3" fill="#29394F"/>
            <rect x="0" y="12" width="{$positionVaisseau}" height="3" fill="#74C4FF"/>
            <rect x="{$debutTrainee}" y="8" width="{$longueurTrainee}" height="1" fill="#74C4FF"/>
            <rect x="{$debutTrainee}" y="18" width="{$longueurTrainee}" height="1" fill="#74C4FF"/>
            <g transform="translate({$positionVaisseau},13)">
                <polygon points="-12,-11 2,-4 15,0 2,4 -12,11 -7,3 -11,0 -7,-3" fill="#FFCB60"/>
                <polygon points="-4,-2 7,0 -4,2" fill="#09121F"/>
            </g>
        </svg>
        SVG;
@endphp
<img class="trajectoire" alt="Progression du score" src="data:image/svg+xml;base64,{{ base64_encode($trajectoire) }}">
