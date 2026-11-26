<?php

namespace App\Enums;

enum UserRole: string
{
    case Admin = 'admin';
    case Teknisi = 'teknisi';
    case Pelapor = 'pelapor';

    /**
     * Get the human-readable label for the role.
     */
    public function label(): string
    {
        return match ($this) {
            self::Admin => 'Admin',
            self::Teknisi => 'Teknisi',
            self::Pelapor => 'Pelapor',
        };
    }
}
