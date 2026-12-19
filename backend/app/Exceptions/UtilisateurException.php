<?php

namespace App\Exceptions;

class UtilisateurException extends ExceptionMetier
{
    public function __construct(
        string $message,
        int    $statutHttp = 409
    )
    {
        parent::__construct($message, $statutHttp);
    }
}
