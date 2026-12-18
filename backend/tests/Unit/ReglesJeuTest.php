<?php

namespace Tests\Unit;

use App\Regles\ReglesJeu;
use PHPUnit\Framework\Attributes\Test;
use PHPUnit\Framework\TestCase;

class ReglesJeuTest extends TestCase
{
    #[Test]
    public function unNiveauClassiqueNestPasUnBoss(): void
    {
        $this->assertFalse(ReglesJeu::estNiveauBoss(1));
        $this->assertFalse(ReglesJeu::estNiveauBoss(5));
    }

    #[Test]
    public function leSixiemeNiveauCorrespondAuBoss(): void
    {
        $this->assertTrue(ReglesJeu::estNiveauBoss(6));
    }

    #[Test]
    public function unNiveauClassiqueContientSeptQuestions(): void
    {
        $this->assertSame(
            7,
            ReglesJeu::determinerNombreQuestionsDuNiveau(3)
        );
    }

    #[Test]
    public function leBossContientVingtQuestions(): void
    {
        $this->assertSame(
            20,
            ReglesJeu::determinerNombreQuestionsDuNiveau(6)
        );
    }

    #[Test]
    public function unNiveauClassiqueAccordeTroisVies(): void
    {
        $this->assertSame(
            3,
            ReglesJeu::determinerNombreViesDuNiveau(1)
        );
    }

    #[Test]
    public function leBossAccordeSixVies(): void
    {
        $this->assertSame(
            6,
            ReglesJeu::determinerNombreViesDuNiveau(6)
        );
    }

    #[Test]
    public function unNiveauClassiqueAccordeUnJoker(): void
    {
        $this->assertSame(
            1,
            ReglesJeu::determinerNombreJokersDuNiveau(2)
        );
    }

    #[Test]
    public function leBossAccordeTroisJokers(): void
    {
        $this->assertSame(
            3,
            ReglesJeu::determinerNombreJokersDuNiveau(6)
        );
    }

    #[Test]
    public function cinqBonnesReponsesSontRequisesPourReussirUnNiveauClassique(): void
    {
        $this->assertSame(
            5,
            ReglesJeu::calculerNombreBonnesReponsesRequises(1)
        );
    }

    #[Test]
    public function quinzeBonnesReponsesSontRequisesPourVaincreLeBoss(): void
    {
        $this->assertSame(
            15,
            ReglesJeu::calculerNombreBonnesReponsesRequises(6)
        );
    }

    #[Test]
    public function chaqueErreurRetireUneVieSurUnNiveauClassique(): void
    {
        $this->assertSame(
            3,
            ReglesJeu::calculerNombreViesRestantes(1, 0)
        );

        $this->assertSame(
            1,
            ReglesJeu::calculerNombreViesRestantes(1, 2)
        );

        $this->assertSame(
            0,
            ReglesJeu::calculerNombreViesRestantes(1, 3)
        );
    }

    #[Test]
    public function chaqueErreurRetireUneVieContreLeBoss(): void
    {
        $this->assertSame(
            6,
            ReglesJeu::calculerNombreViesRestantes(6, 0)
        );

        $this->assertSame(
            1,
            ReglesJeu::calculerNombreViesRestantes(6, 5)
        );

        $this->assertSame(
            0,
            ReglesJeu::calculerNombreViesRestantes(6, 6)
        );
    }

    #[Test]
    public function leNombreDeViesRestantesNePeutPasEtreNegatif(): void
    {
        $this->assertSame(
            0,
            ReglesJeu::calculerNombreViesRestantes(1, 10)
        );

        $this->assertSame(
            0,
            ReglesJeu::calculerNombreViesRestantes(6, 10)
        );
    }

    #[Test]
    public function aucuneBonneReponseNeRapporteAucunPoint(): void
    {
        $this->assertSame(
            0,
            ReglesJeu::calculerScoreDuNiveau(0)
        );
    }

    #[Test]
    public function chaqueBonneReponseRapporteMillePoints(): void
    {
        $this->assertSame(
            1000,
            ReglesJeu::calculerScoreDuNiveau(1)
        );

        $this->assertSame(
            5000,
            ReglesJeu::calculerScoreDuNiveau(5)
        );
    }

    #[Test]
    public function leScoreMaximalDunNiveauClassiqueEstDeSeptMillePoints(): void
    {
        $this->assertSame(
            7000,
            ReglesJeu::calculerScoreMaximalDuNiveau(4)
        );
    }

    #[Test]
    public function leScoreMaximalDuBossEstDeVingtMillePoints(): void
    {
        $this->assertSame(
            20000,
            ReglesJeu::calculerScoreMaximalDuNiveau(6)
        );
    }

    #[Test]
    public function leScoreMaximalGlobalEstDeCinquanteCinqMillePoints(): void
    {
        $this->assertSame(
            55000,
            ReglesJeu::calculerScoreMaximalGlobal()
        );
    }
}
