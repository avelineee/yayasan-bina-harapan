<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('payments', function (Blueprint $table) {
            $table->foreignId('bill_id')->constrained()->restrictOnDelete();
            $table->string('transaction_id')->unique();
            $table->string('gateway_reference')->nullable()->index();
            $table->decimal('amount', 12, 2);
            $table->enum('status', ['PENDING', 'PAID', 'FAILED', 'EXPIRED'])
                ->default('PENDING');
            $table->timestamp('paid_at')->nullable();
            $table->json('gateway_response')->nullable();
        });
    }

    public function down(): void
    {
        Schema::table('payments', function (Blueprint $table) {
            $table->dropForeign(['bill_id']);
            $table->dropColumn([
                'bill_id',
                'transaction_id',
                'gateway_reference',
                'amount',
                'status',
                'paid_at',
                'gateway_response',
            ]);
        });
    }
};