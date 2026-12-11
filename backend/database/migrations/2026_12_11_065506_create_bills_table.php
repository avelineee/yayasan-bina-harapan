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
    Schema::create('bills', function (Blueprint $table) {
        $table->id();
        $table->foreignId('student_id')->constrained()->cascadeOnDelete();
        $table->string('bill_number')->unique();
        $table->unsignedSmallInteger('month');
        $table->unsignedSmallInteger('year');
        $table->decimal('amount', 12, 2);
        $table->enum('status', ['UNPAID', 'PENDING', 'PAID', 'FAILED'])->default('UNPAID');
        $table->timestamp('paid_at')->nullable();
        $table->timestamps();

        $table->unique(['student_id', 'month', 'year']);
    });
}

public function down(): void
{
    Schema::dropIfExists('bills');
}
};
