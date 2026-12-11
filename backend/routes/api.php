
<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\StudentController;
use App\Http\Controllers\Api\BillController;
use App\Http\Controllers\Api\PaymentController;
use App\Http\Controllers\Api\PaymentCallbackController;
use App\Http\Controllers\Api\DashboardController;

Route::post('/login', [AuthController::class, 'login']);

// Public callback dari payment gateway
Route::post('/payment/callback', [
    PaymentCallbackController::class,
    'handle',
]);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);

    Route::middleware('role:TREASURER')->group(function () {
        Route::apiResource('students', StudentController::class);

        Route::get('/bills', [BillController::class, 'index']);
        Route::post('/bills/generate', [BillController::class, 'store']);
        Route::get('/bills/{bill}', [BillController::class, 'show']);

        Route::get('/payments', [PaymentController::class, 'index']);
        Route::post('/payments', [PaymentController::class, 'store']);

        Route::get('/dashboard', [DashboardController::class, 'index']);
    });
});
