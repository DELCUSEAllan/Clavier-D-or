<?php

namespace App\Exceptions;

use RuntimeException;

class UtilisateurException extends RuntimeException
{
    public function __construct(
        string               $message,
        private readonly int $statutHttp = 409
    )
    {
        parent::__construct($message);
    }

    public function recupererStatutHttp(): int
    {
        return $this->statutHttp;
    }
}
