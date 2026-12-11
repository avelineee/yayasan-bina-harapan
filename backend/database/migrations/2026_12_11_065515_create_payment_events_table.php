<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
{
    Schema::create('payment_events', function (Blueprint $table) {
        $table->id();
        $table->foreignId('payment_id')->constrained()->restrictOnDelete();
        $table->string('event_id')->unique();
        $table->string('event_type');
        $table->string('received_status');
        $table->json('payload');
        $table->boolean('processed')->default(false);
        $table->string('processing_note')->nullable();
        $table->timestamp('processed_at')->nullable();
        $table->timestamps();
    });
}

public function down(): void
{
    Schema::dropIfExists('payment_events');
}
};
