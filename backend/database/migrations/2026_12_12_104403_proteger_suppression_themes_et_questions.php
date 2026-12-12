<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('questions', function (Blueprint $table) {
            $table->dropForeign(['theme_id']);

            $table->foreign('theme_id')
                ->references('id')
                ->on('themes')
                ->restrictOnDelete();
        });

        Schema::table('questions_posees', function (Blueprint $table) {
            $table->dropForeign(['question_id']);

            $table->foreign('question_id')
                ->references('id')
                ->on('questions')
                ->restrictOnDelete();
        });

        Schema::table('progression_niveaux', function (Blueprint $table) {
            $table->dropForeign(['theme_id']);

            $table->foreign('theme_id')
                ->references('id')
                ->on('themes')
                ->restrictOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('questions', function (Blueprint $table) {
            $table->dropForeign(['theme_id']);

            $table->foreign('theme_id')
                ->references('id')
                ->on('themes')
                ->cascadeOnDelete();
        });

        Schema::table('questions_posees', function (Blueprint $table) {
            $table->dropForeign(['question_id']);

            $table->foreign('question_id')
                ->references('id')
                ->on('questions')
                ->cascadeOnDelete();
        });

        Schema::table('progression_niveaux', function (Blueprint $table) {
            $table->dropForeign(['theme_id']);

            $table->foreign('theme_id')
                ->references('id')
                ->on('themes')
                ->cascadeOnDelete();
        });
    }
};
