<?php

namespace App\Regles;

final class ReglesJeu
{
    public const NOMBRE_NIVEAUX = 6;
    public const NUMERO_NIVEAU_BOSS = self::NOMBRE_NIVEAUX;

    public const POINTS_PAR_BONNE_REPONSE = 1000;

    public const NOMBRE_QUESTIONS_NIVEAU = 7;
    public const NOMBRE_QUESTIONS_BOSS = 20;

    public const NOMBRE_VIES_NIVEAU = 3;
    public const NOMBRE_VIES_BOSS = 6;

    public const NOMBRE_JOKERS_NIVEAU = 1;
    public const NOMBRE_JOKERS_BOSS = 3;

    public static function estNiveauBoss(
        int $numeroNiveau
    ): bool
    {
        return $numeroNiveau === self::NUMERO_NIVEAU_BOSS;
    }

    public static function determinerNombreQuestionsDuNiveau(
        int $numeroNiveau
    ): int
    {
        return self::estNiveauBoss($numeroNiveau)
            ? self::NOMBRE_QUESTIONS_BOSS
            : self::NOMBRE_QUESTIONS_NIVEAU;
    }

    public static function determinerNombreViesDuNiveau(
        int $numeroNiveau
    ): int
    {
        return self::estNiveauBoss($numeroNiveau)
            ? self::NOMBRE_VIES_BOSS
            : self::NOMBRE_VIES_NIVEAU;
    }

    public static function determinerNombreJokersDuNiveau(
        int $numeroNiveau
    ): int
    {
        return self::estNiveauBoss($numeroNiveau)
            ? self::NOMBRE_JOKERS_BOSS
            : self::NOMBRE_JOKERS_NIVEAU;
    }

    public static function calculerNombreBonnesReponsesRequises(
        int $numeroNiveau
    ): int
    {
        $nombreQuestions = self::determinerNombreQuestionsDuNiveau(
            $numeroNiveau
        );

        $nombreVies = self::determinerNombreViesDuNiveau(
            $numeroNiveau
        );

        return $nombreQuestions - $nombreVies + 1;
    }

    public static function calculerNombreViesRestantes(
        int $numeroNiveau,
        int $nombreErreurs
    ): int
    {
        $nombreVies = self::determinerNombreViesDuNiveau(
            $numeroNiveau
        );

        return max(0, $nombreVies - $nombreErreurs);
    }

    public static function calculerScoreDuNiveau(
        int $nombreBonnesReponses
    ): int
    {
        return $nombreBonnesReponses
            * self::POINTS_PAR_BONNE_REPONSE;
    }

    public static function calculerScoreMaximalDuNiveau(
        int $numeroNiveau
    ): int
    {
        $nombreQuestions = self::determinerNombreQuestionsDuNiveau(
            $numeroNiveau
        );

        return self::calculerScoreDuNiveau($nombreQuestions);
    }

    public static function calculerScoreMaximalGlobal(): int
    {
        $scoreMaximalGlobal = 0;

        for (
            $numeroNiveau = 1;
            $numeroNiveau <= self::NOMBRE_NIVEAUX;
            $numeroNiveau++
        ) {
            $scoreMaximalGlobal += self::calculerScoreMaximalDuNiveau(
                $numeroNiveau
            );
        }

        return $scoreMaximalGlobal;
    }
}
