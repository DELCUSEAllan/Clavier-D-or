<?php

namespace App\Exceptions;

use RuntimeException;

class PartieException extends RuntimeException
{
    public function __construct(
        string                 $message,
        private readonly int   $statutHttp = 422,
        private readonly array $informationsSupplementaires = []
    )
    {
        parent::__construct($message);
    }

    public function recupererStatutHttp(): int
    {
        return $this->statutHttp;
    }

    public function recupererInformationsSupplementaires(): array
    {
        return $this->informationsSupplementaires;
    }
}
