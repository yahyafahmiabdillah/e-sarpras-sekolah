<?php

namespace Database\Factories;

use App\Models\Room;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Room>
 */
class RoomFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->randomElement([
                'Ruang Kelas',
                'Laboratorium',
                'Ruang Guru',
                'Perpustakaan',
                'Ruang Tata Usaha',
            ]).' '.fake()->unique()->numerify('##'),
            'location_detail' => 'Gedung '.fake()->randomElement(['A', 'B', 'C']).' Lantai '.fake()->numberBetween(1, 3),
        ];
    }
}
