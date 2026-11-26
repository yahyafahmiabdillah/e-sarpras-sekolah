<?php

namespace Database\Seeders;

use App\Enums\ComplaintStatus;
use App\Enums\UrgencyLevel;
use App\Enums\UserRole;
use App\Models\Category;
use App\Models\Complaint;
use App\Models\Room;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        DB::transaction(function (): void {
            $admin = $this->createUser(
                'Waka Sarpras',
                'admin@sekolah.sch.id',
                UserRole::Admin,
                'Staff Sarpras',
            );
            $technicianIt = $this->createUser(
                'Budi Santoso',
                'teknisi1@sekolah.sch.id',
                UserRole::Teknisi,
                'Teknisi IT & Jaringan',
            );
            $technicianGeneral = $this->createUser(
                'Agus Setiawan',
                'teknisi2@sekolah.sch.id',
                UserRole::Teknisi,
                'Teknisi Umum & Kelistrikan',
            );
            $student = $this->createUser(
                'Rina Aulia',
                'siswa1@sekolah.sch.id',
                UserRole::Pelapor,
                'XII RPL 1',
            );
            $teacher = $this->createUser(
                'Dewi Lestari',
                'guru1@sekolah.sch.id',
                UserRole::Pelapor,
                'Guru Produktif',
            );

            $rooms = collect([
                ['name' => 'Ruang Kelas XII RPL 1', 'location_detail' => 'Gedung B Lantai 2'],
                ['name' => 'Ruang Guru', 'location_detail' => 'Gedung A Lantai 1'],
                ['name' => 'Laboratorium Komputer RPL', 'location_detail' => 'Gedung B Lantai 1'],
                ['name' => 'Ruang Kelas X TKJ', 'location_detail' => 'Gedung C Lantai 1'],
                ['name' => 'Perpustakaan', 'location_detail' => 'Gedung A Lantai 2'],
                ['name' => 'Toilet Lantai 1', 'location_detail' => 'Gedung A Lantai 1'],
            ])->mapWithKeys(fn (array $room): array => [
                $room['name'] => Room::updateOrCreate(['name' => $room['name']], $room),
            ]);

            $categories = collect([
                'Elektronik & Komputer',
                'Furniture',
                'Jaringan & Internet',
                'Kelistrikan',
                'Bangunan & Fasilitas',
            ])->mapWithKeys(fn (string $name): array => [
                $name => Category::updateOrCreate(['name' => $name]),
            ]);

            $ticketPrefix = 'SRP-'.now()->format('Ym').'-';

            $complaints = [
                [
                    'ticket_code' => $ticketPrefix.'001',
                    'user' => $student,
                    'technician' => null,
                    'room' => $rooms['Ruang Kelas XII RPL 1'],
                    'category' => $categories['Elektronik & Komputer'],
                    'item_name' => 'Proyektor Epson EB-X06',
                    'description' => 'Proyektor tidak menyala saat tombol power ditekan. Lampu indikator hanya berkedip merah.',
                    'urgency' => UrgencyLevel::High,
                    'photo_before' => 'complaints/before/proyektor-rpl1.jpg',
                    'photo_after' => null,
                    'status' => ComplaintStatus::Pending,
                    'admin_note' => null,
                    'resolved_at' => null,
                    'created_at' => now()->subDays(2),
                    'updated_at' => now()->subDays(2),
                    'logs' => [
                        [
                            'user' => $student,
                            'status' => ComplaintStatus::Pending,
                            'note' => 'Laporan kerusakan proyektor dikirim dan menunggu verifikasi admin.',
                            'at' => now()->subDays(2),
                        ],
                    ],
                ],
                [
                    'ticket_code' => $ticketPrefix.'002',
                    'user' => $teacher,
                    'technician' => $technicianGeneral,
                    'room' => $rooms['Ruang Guru'],
                    'category' => $categories['Elektronik & Komputer'],
                    'item_name' => 'AC Daikin 1.5 PK',
                    'description' => 'AC menyala tetapi tidak mengeluarkan udara dingin. Suhu ruang guru tetap panas.',
                    'urgency' => UrgencyLevel::Medium,
                    'photo_before' => 'complaints/before/ac-ruang-guru.jpg',
                    'photo_after' => null,
                    'status' => ComplaintStatus::InProgress,
                    'admin_note' => 'Diverifikasi dan dijadwalkan pengecekan oleh teknisi umum.',
                    'resolved_at' => null,
                    'created_at' => now()->subDays(4),
                    'updated_at' => now()->subDays(2),
                    'logs' => [
                        [
                            'user' => $teacher,
                            'status' => ComplaintStatus::Pending,
                            'note' => 'Laporan AC tidak dingin dikirim.',
                            'at' => now()->subDays(4),
                        ],
                        [
                            'user' => $admin,
                            'status' => ComplaintStatus::InProgress,
                            'note' => 'Diverifikasi dan ditugaskan kepada Agus Setiawan.',
                            'at' => now()->subDays(3),
                        ],
                        [
                            'user' => $technicianGeneral,
                            'status' => ComplaintStatus::InProgress,
                            'note' => 'Pengecekan awal selesai, menunggu ketersediaan sparepart.',
                            'at' => now()->subDays(2),
                        ],
                    ],
                ],
                [
                    'ticket_code' => $ticketPrefix.'003',
                    'user' => $student,
                    'technician' => $technicianIt,
                    'room' => $rooms['Laboratorium Komputer RPL'],
                    'category' => $categories['Jaringan & Internet'],
                    'item_name' => 'Komputer Lab PC-12',
                    'description' => 'Komputer tidak bisa terhubung ke jaringan laboratorium dan tidak mendapatkan alamat IP.',
                    'urgency' => UrgencyLevel::High,
                    'photo_before' => 'complaints/before/komputer-lab-pc12.jpg',
                    'photo_after' => 'complaints/after/komputer-lab-pc12.jpg',
                    'status' => ComplaintStatus::Resolved,
                    'admin_note' => 'Perangkat sudah diperbaiki dan diuji coba oleh teknisi.',
                    'resolved_at' => now()->subDay(),
                    'created_at' => now()->subDays(7),
                    'updated_at' => now()->subDay(),
                    'logs' => [
                        [
                            'user' => $student,
                            'status' => ComplaintStatus::Pending,
                            'note' => 'Laporan komputer tidak bisa terhubung ke jaringan dikirim.',
                            'at' => now()->subDays(7),
                        ],
                        [
                            'user' => $admin,
                            'status' => ComplaintStatus::InProgress,
                            'note' => 'Diverifikasi dan ditugaskan kepada Budi Santoso.',
                            'at' => now()->subDays(6),
                        ],
                        [
                            'user' => $technicianIt,
                            'status' => ComplaintStatus::InProgress,
                            'note' => 'Ditemukan kerusakan pada adaptor jaringan komputer.',
                            'at' => now()->subDays(5),
                        ],
                        [
                            'user' => $technicianIt,
                            'status' => ComplaintStatus::Resolved,
                            'note' => 'Adaptor jaringan diganti dan koneksi sudah diuji coba.',
                            'at' => now()->subDay(),
                        ],
                    ],
                ],
                [
                    'ticket_code' => $ticketPrefix.'004',
                    'user' => $teacher,
                    'technician' => null,
                    'room' => $rooms['Ruang Kelas X TKJ'],
                    'category' => $categories['Furniture'],
                    'item_name' => 'Kursi Siswa',
                    'description' => 'Kursi siswa nomor 7 patah pada bagian sandaran sehingga tidak layak digunakan.',
                    'urgency' => UrgencyLevel::Low,
                    'photo_before' => 'complaints/before/kursi-x-tkj.jpg',
                    'photo_after' => null,
                    'status' => ComplaintStatus::Rejected,
                    'admin_note' => 'Laporan ditolak karena kursi yang dimaksud sudah diganti melalui pengadaan sebelumnya.',
                    'resolved_at' => null,
                    'created_at' => now()->subDays(10),
                    'updated_at' => now()->subDays(9),
                    'logs' => [
                        [
                            'user' => $teacher,
                            'status' => ComplaintStatus::Pending,
                            'note' => 'Laporan kursi patah dikirim.',
                            'at' => now()->subDays(10),
                        ],
                        [
                            'user' => $admin,
                            'status' => ComplaintStatus::Rejected,
                            'note' => 'Laporan ditolak karena kursi sudah diganti melalui pengadaan sebelumnya.',
                            'at' => now()->subDays(9),
                        ],
                    ],
                ],
                [
                    'ticket_code' => $ticketPrefix.'005',
                    'user' => $student,
                    'technician' => null,
                    'room' => $rooms['Toilet Lantai 1'],
                    'category' => $categories['Kelistrikan'],
                    'item_name' => 'Lampu Toilet',
                    'description' => 'Lampu penerangan di toilet lantai 1 mati sejak dua hari terakhir.',
                    'urgency' => UrgencyLevel::Low,
                    'photo_before' => 'complaints/before/lampu-toilet-lt1.jpg',
                    'photo_after' => null,
                    'status' => ComplaintStatus::Pending,
                    'admin_note' => null,
                    'resolved_at' => null,
                    'created_at' => now()->subDay(),
                    'updated_at' => now()->subDay(),
                    'logs' => [
                        [
                            'user' => $student,
                            'status' => ComplaintStatus::Pending,
                            'note' => 'Laporan lampu toilet mati dikirim dan menunggu verifikasi admin.',
                            'at' => now()->subDay(),
                        ],
                    ],
                ],
            ];

            foreach ($complaints as $data) {
                $complaint = Complaint::updateOrCreate(
                    ['ticket_code' => $data['ticket_code']],
                    [
                        'user_id' => $data['user']->id,
                        'technician_id' => $data['technician']?->id,
                        'room_id' => $data['room']->id,
                        'category_id' => $data['category']->id,
                        'item_name' => $data['item_name'],
                        'description' => $data['description'],
                        'urgency' => $data['urgency'],
                        'photo_before' => $data['photo_before'],
                        'photo_after' => $data['photo_after'],
                        'status' => $data['status'],
                        'admin_note' => $data['admin_note'],
                        'resolved_at' => $data['resolved_at'],
                    ],
                );

                $complaint->forceFill([
                    'created_at' => $data['created_at'],
                    'updated_at' => $data['updated_at'],
                ])->save();

                $complaint->logs()->delete();

                foreach ($data['logs'] as $log) {
                    $entry = $complaint->logs()->create([
                        'user_id' => $log['user']->id,
                        'status' => $log['status'],
                        'note' => $log['note'],
                    ]);

                    $entry->forceFill([
                        'created_at' => $log['at'],
                        'updated_at' => $log['at'],
                    ])->save();
                }
            }
        });
    }

    /**
     * Create or update a demo user account.
     */
    private function createUser(string $name, string $email, UserRole $role, string $identityInfo): User
    {
        return User::updateOrCreate(
            ['email' => $email],
            [
                'name' => $name,
                'password' => Hash::make('password'),
                'role' => $role,
                'identity_info' => $identityInfo,
                'email_verified_at' => Carbon::now(),
            ],
        );
    }
}
