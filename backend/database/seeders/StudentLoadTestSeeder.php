<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class StudentLoadTestSeeder extends Seeder
{
    public function run(): void
    {
        $existing = DB::table('students')->count();
        $target = 800;
        $needed = max(0, $target - $existing);

        if ($needed === 0) {
            $this->command->info('Jumlah siswa sudah 800 atau lebih.');
            return;
        }

        $batch = [];
        $created = 0;
        $number = 1;

        while ($created < $needed) {
            $nis = 'TEST' . str_pad($number, 6, '0', STR_PAD_LEFT);
            $number++;

            if (DB::table('students')->where('nis', $nis)->exists()) {
                continue;
            }

            $batch[] = [
                'nis' => $nis,
                'name' => 'Siswa Testing ' . $number,
                'class' => ['X', 'XI', 'XII'][($number - 1) % 3],
                'major' => 'Umum',
                'parent_name' => 'Orang Tua Testing ' . $number,
                'parent_phone' => '08' . str_pad(
                    (string) $number,
                    10,
                    '0',
                    STR_PAD_LEFT
                ),
                'is_active' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ];

            $created++;

            if (count($batch) === 100) {
                DB::table('students')->insert($batch);
                $batch = [];
            }
        }

        if (!empty($batch)) {
            DB::table('students')->insert($batch);
        }

        $this->command->info("Berhasil menambahkan {$created} siswa dummy.");
    }
}
