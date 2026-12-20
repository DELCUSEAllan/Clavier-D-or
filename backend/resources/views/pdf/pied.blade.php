<div class="pied">
    <table class="code">
        <tr>
            <td style="width: 85%">{{ $utilisateur->pseudo }} / {{ $dateGeneration->format('d.m.Y H:i') }}</td>
            <td class="droite">{{ sprintf('%02d / %02d', $page, $nombrePages) }}</td>
        </tr>
    </table>
</div>
