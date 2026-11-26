<?php

namespace Database\Factories;

use App\Enums\ComplaintStatus;
use App\Enums\UrgencyLevel;
use App\Models\Category;
use App\Models\Complaint;
use App\Models\Room;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Complaint>
 */
class ComplaintFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'technician_id' => null,
            'room_id' => Room::factory(),
            'category_id' => Category::factory(),
            'item_name' => fake()->randomElement([
                'Proyektor',
                'Komputer',
                'AC',
                'Kursi',
                'Lampu',
                'Printer',
            ]),
            'description' => fake()->paragraph(),
            'urgency' => fake()->randomElement(UrgencyLevel::cases()),
            'photo_before' => 'complaints/before/'.fake()->uuid().'.jpg',
            'photo_after' => null,
            'status' => ComplaintStatus::Pending,
            'admin_note' => null,
            'resolved_at' => null,
        ];
    }
}
