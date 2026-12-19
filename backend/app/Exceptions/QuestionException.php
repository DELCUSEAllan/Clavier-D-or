<?php

namespace App\Exceptions;

use RuntimeException;

class QuestionException extends RuntimeException
{
    public function __construct(
        string $message,
        private readonly int $statutHttp = 422
    ) {
        parent::__construct($message);
    }

    public function recupererStatutHttp(): int
    {
        return $this->statutHttp;
    }
}
