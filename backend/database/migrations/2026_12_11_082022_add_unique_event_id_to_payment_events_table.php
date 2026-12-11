<?php

use Illuminate\Database\Migrations\Migration;

return new class extends Migration
{
    public function up(): void
    {
        // Unique index event_id sudah tersedia.
    }

    public function down(): void
    {
        // Tidak menghapus index yang sudah ada.
    }
};