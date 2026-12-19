<?php

namespace App\Exceptions;

class ThemeException extends ExceptionMetier
{
    public function __construct(string $message)
    {
        parent::__construct($message, 409);
    }
}
