@php
    $formaterScore = static fn ($score) => number_format($score, 0, ',', ' ');
    $dossierPdf = str_replace(chr(92), '/', resource_path('pdf'));
    $dossierPdf = 'file:///' . ltrim($dossierPdf, '/');
    $pagesHistorique = $parties->chunk(13);
    $nombrePages = 1 + $pagesHistorique->count();
    $pointsRestants = max(0, $scoreMaximalGlobal - $scoreGlobal);
    $nombreNiveauxReussis = $progressions->whereNotNull('reussi_le')->count();
    $taillePseudo = match (true) {
        mb_strlen($utilisateur->pseudo) <= 8 => 44,
        mb_strlen($utilisateur->pseudo) <= 15 => 26,
        default => 16,
    };
@endphp
<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>Clavier d’or — Rapport de mission</title>
    <style>
        @font-face {
            font-family: SpaceGrotesk;
            font-weight: normal;
            src: url("{!! $dossierPdf !!}/SpaceGrotesk_400Regular.ttf") format("truetype");
        }

        @font-face {
            font-family: SpaceGrotesk;
            font-weight: bold;
            src: url("{!! $dossierPdf !!}/SpaceGrotesk_700Bold.ttf") format("truetype");
        }

        @page {
            margin: 30pt 38pt 60pt;
        }

        body {
            margin: 0;
            color: #F4F7FF;
            font: 11pt/1.2 SpaceGrotesk, "DejaVu Sans", sans-serif;
        }

        .fond {
            position: fixed;
            top: -30pt;
            left: -38pt;
            width: 596pt;
            height: 843pt;
            background-color: #09121F;
            z-index: -1000;
        }

        .navette {
            position: absolute;
            top: -30pt;
            right: -38pt;
            width: 361pt;
        }

        .logo {
            width: 120pt;
            height: auto;
        }

        .entete {
            position: relative;
            height: 193pt;
        }

        .marque {
            font-size: 13pt;
            font-weight: bold;
            color: #FFCB60;
            letter-spacing: 1pt;
        }

        .code {
            font: 8pt "DejaVu Sans Mono", monospace;
            color: #AABCD1;
        }

        .rapport {
            margin-top: 20pt;
            font-family: SpaceGrotesk, sans-serif;
            font-size: 20pt;
            font-weight: bold;
            letter-spacing: 1.5pt;
            color: #74C4FF;
        }

        .pseudo {
            font-weight: bold;
            margin: 5pt 0 10pt;
            width: 232pt;
            word-wrap: break-word;
        }

        .credit {
            position: absolute;
            right: 0;
            bottom: 10pt;
            font-size: 7pt;
        }

        .or {
            color: #FFCB60;
        }

        .bleu {
            color: #74C4FF;
        }

        .secondaire {
            color: #AABCD1;
        }

        table {
            width: 100%;
            border-collapse: collapse;
            table-layout: fixed;
        }

        td, th {
            text-align: left;
            padding: 0;
            vertical-align: middle;
        }

        .droite {
            text-align: right;
        }

        .score {
            font-size: 52pt;
            font-weight: bold;
        }

        .maximum {
            font-size: 20pt;
            font-weight: normal;
        }

        .pourcentage {
            width: 29%;
            font-size: 28pt;
            font-weight: bold;
        }

        .trajectoire {
            width: 519pt;
            height: 26pt;
            margin: 8pt 0;
        }

        .stats {
            margin: 16pt 0 18pt;
            border-top: 1pt solid #29394F;
        }

        .stats td {
            padding: 14pt 0;
            border-bottom: 1pt solid #29394F;
            font-size: 10pt;
        }

        .stats strong {
            display: block;
            font-size: 24pt;
        }

        .titre {
            font-size: 20pt;
            font-weight: bold;
        }

        .niveaux {
            margin-top: 10pt;
        }

        .niveaux td, .journal td, .journal th {
            border-bottom: .6pt solid #29394F;
        }

        .niveaux td {
            height: 32pt;
        }

        .nom {
            font-weight: bold;
            word-wrap: break-word;
        }

        .piste {
            background: #29394F;
            height: 6pt;
        }

        .avance {
            height: 6pt;
            background: #74C4FF;
        }

        .parfait {
            background: #FFCB60;
        }

        .note {
            color: #AABCD1;
            font-size: 9pt;
            margin-top: 8pt;
        }

        .pied {
            position: absolute;
            left: 0;
            top: 756pt;
            width: 100%;
            border-top: .6pt solid #29394F;
            padding-top: 10pt;
        }

        .pageJournal {
            page-break-before: always;
        }

        h1 {
            font-size: 34pt;
            margin: 23pt 0 7pt;
        }

        .journal {
            margin-top: 17pt;
        }

        .journal th {
            padding-bottom: 9pt;
            color: #FFCB60;
            font-weight: normal;
        }

        .journal td {
            height: 38pt;
            font-size: 10pt;
        }

        .journal .record td {
            background: #18273A;
        }

        .journal .piste, .journal .avance {
            height: 4pt;
        }

        .journal td:first-child,
        .journal th:first-child {
            padding-left: 10pt;
        }

        .journal td:last-child,
        .journal th:last-child {
            padding-right: 10pt;
        }
    </style>
</head>
<body>
<div class="fond"></div>
<img
    class="navette"
    src="data:image/png;base64,{{ base64_encode(
        file_get_contents(resource_path('pdf/endeavour.png'))
    ) }}"
    alt=""
>
<div class="entete">
    <img
        class="logo"
        src="data:image/png;base64,{{ base64_encode(
        file_get_contents(resource_path('pdf/logo.png'))
    ) }}"
        alt="Clavier d'Or"
    >
    <div class="rapport">RAPPORT DE MISSION</div>
    <div class="pseudo" style="font-size: {{ $taillePseudo }}pt">
        {{ $utilisateur->pseudo }}
    </div>
    <div class="code">{{ $dateGeneration->format('d.m.Y  /  H:i') }}</div>
    <div class="credit code">ENDEAVOUR / NASA</div>
</div>
<div class="code or">SCORE GLOBAL</div>
<table>
    <tr>
        <td class="score">
            {{ $formaterScore($scoreGlobal) }}
            <span class="maximum secondaire">/ {{ $formaterScore($scoreMaximalGlobal) }} pts</span>
        </td>
        <td class="droite or pourcentage">{{ number_format($pourcentageScoreGlobal, 1, ',', ' ') }} %</td>
    </tr>
</table>
@include('pdf.trajectoire')
<div class="secondaire">
    @if ($tropheePlatine)
        <strong class="or">Trophée platine obtenu.</strong> Tu es aux commandes du vaisseau.
    @else
        Encore {{ $formaterScore($pointsRestants) }} points pour décrocher le trophée platine.
    @endif
</div>
<table class="stats">
    <tr>
        <td><strong>{{ $statistiques['nombre_parties'] }}</strong>Parties terminées</td>
        <td><strong
                class="bleu">{{ $statistiques['victoires'] }}</strong>Victoire{{ $statistiques['victoires'] > 1 ? 's' : '' }}
        </td>
        <td><strong>{{ $statistiques['defaites'] }}</strong>Défaite{{ $statistiques['defaites'] > 1 ? 's' : '' }}</td>
        <td><strong>{{ $formaterScore($statistiques['meilleur_score_partie']) }}</strong>Record en partie</td>
    </tr>
</table>
<table>
    <tr>
        <td class="titre" style="width: 75%">Progression par niveau</td>
        <td class="droite code bleu">{{ $nombreNiveauxReussis }} / {{ $progressions->count() }} RÉUSSIS</td>
    </tr>
</table>
<table class="niveaux">
    @forelse ($progressions as $progression)
        @php
            $numero = (int) $progression->theme->numero_niveau;
            $maximum = $scoresMaximauxParNiveau[$numero];
            $score = (int) $progression->meilleur_score;
            $remplissage = min(100, max(0, 100 * $score / max(1, $maximum)));
            [$statut, $couleur] = match (true) {
                $score >= $maximum => ['PARFAIT', 'or'],
                $progression->reussi_le !== null => ['RÉUSSI', 'bleu'],
                (bool) $progression->est_deverrouille => ['DISPONIBLE', ''],
                default => ['VERROUILLÉ', 'secondaire'],
            };
        @endphp
        <tr>
            <td class="code" style="width: 6%">{{ sprintf('%02d', $numero) }}</td>
            <td class="nom" style="width: 34%">{{ $progression->theme->nom }}</td>
            <td style="width: 18%">
                <div class="piste">
                    <div class="avance {{ $score >= $maximum ? 'parfait' : '' }}"
                         style="width: {{ $remplissage }}%"></div>
                </div>
            </td>
            <td class="droite" style="width: 25%">{{ $formaterScore($score) }} / {{ $formaterScore($maximum) }}</td>
            <td class="droite code {{ $couleur }}" style="width: 17%">{{ $statut }}</td>
        </tr>
    @empty
        <tr>
            <td>Aucune progression enregistrée.</td>
        </tr>
    @endforelse
</table>
<div class="note">Les statistiques de partie excluent les abandons et les rejeux.</div>
@include('pdf.pied', ['page' => 1])
@foreach ($pagesHistorique as $partiesDeLaPage)
    <div class="pageJournal">
        <img
            class="logo"
            src="data:image/png;base64,{{ base64_encode(
        file_get_contents(resource_path('pdf/logo.png'))
    ) }}"
            alt="Clavier d'Or"
        >
        <h1>Journal de bord</h1>
        <div class="secondaire">
            {{ $historiqueTronque ? "Les $limiteHistorique dernières parties classiques" : 'Parties classiques terminées' }}
            - De la plus récente à la plus ancienne
        </div>
        <table class="journal">
            <thead>
            <tr class="code">
                <th style="width: 22%">DATE ET HEURE</th>
                <th style="width: 13%">RÔLE</th>
                <th style="width: 29%">NIVEAU ATTEINT</th>
                <th class="droite" style="width: 11%">SCORE</th>
                <th style="width: 11%"></th>
                <th class="droite" style="width: 14%">RÉSULTAT</th>
            </tr>
            </thead>
            <tbody>
            @foreach ($partiesDeLaPage as $partie)
                @php
                    $record = (int) $statistiques['meilleur_score_partie'];
                    $points = (int) $partie->score_total;
                    $estRecord = $record > 0 && $points === $record;
                    $victoire = $partie->statut === 'gagnee';
                    $largeur = min(100, 100 * $points / max(1, $record));
                @endphp
                <tr class="{{ $estRecord ? 'record' : '' }}">
                    <td>{{ $partie->date_fin?->format('d/m/Y H:i') ?? '—' }}</td>
                    <td class="secondaire">{{ match ($partie->role) {
                        'front' => 'Front-end', 'back' => 'Back-end',
                        'mobile' => 'Mobile', default => $partie->role,
                    } }}</td>
                    <td style="word-wrap: break-word">
                        <span class="bleu">{{ sprintf('%02d', $partie->niveau_actuel) }}</span>
                        <span class="secondaire">&nbsp;—&nbsp;</span>
                        {{ $themes->get($partie->niveau_actuel) ?? 'Inconnue' }}
                    </td>
                    <td class="droite {{ $estRecord ? 'or' : '' }}">{{ $formaterScore($points) }}</td>
                    <td>
                        <div class="piste" style="margin-left: 8pt">
                            <div class="avance {{ $estRecord ? 'parfait' : '' }}" style="width: {{ $largeur }}%"></div>
                        </div>
                    </td>
                    <td class="droite {{ $victoire ? 'or' : 'secondaire' }}">{{ $victoire ? 'Victoire' : 'Défaite' }}</td>
                </tr>
            @endforeach
            </tbody>
        </table>
        @if ($statistiques['meilleur_score_partie'] > 0)
            <div class="note">Les barres comparent chaque score au record
                de {{ $formaterScore($statistiques['meilleur_score_partie']) }} points.
            </div>
        @endif
        @include('pdf.pied', ['page' => $loop->iteration + 1])
    </div>
@endforeach
</body>
</html>
