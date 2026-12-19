<?php

namespace App\Exceptions;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use RuntimeException;

class PartieException extends RuntimeException
{
    public function __construct(
        string               $message,
        private readonly int $statutHttp = 422,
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

    public function render(Request $request): JsonResponse
    {
        return response()->json([
            'message' => $this->getMessage(),
            ...$this->informationsSupplementaires,
        ], $this->statutHttp);
    }
}
