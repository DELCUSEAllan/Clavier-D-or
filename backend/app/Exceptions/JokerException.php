<?php

namespace App\Exceptions;

class JokerException extends ExceptionMetier
{
    public const ACCES_INTERDIT = 403;
    public const QUESTION_OBSOLETE = 409;
    public const UTILISATION_IMPOSSIBLE = 422;

    public function __construct(
        string $message,
        int $code = self::UTILISATION_IMPOSSIBLE
    ) {
        parent::__construct($message, $code);
    }
}
