package config

import (
	"fmt"
	"log"

	"responsi2/internal/model"

	"gorm.io/driver/mysql"
	"gorm.io/gorm"
)

// ConnectDB membuka koneksi MySQL/MariaDB lalu menjalankan AutoMigrate.
func ConnectDB(cfg *Config) *gorm.DB {
	dsn := fmt.Sprintf("%s:%s@tcp(%s:%s)/%s?charset=utf8mb4&parseTime=True&loc=Local",
		cfg.DBUser, cfg.DBPassword, cfg.DBHost, cfg.DBPort, cfg.DBName)

	db, err := gorm.Open(mysql.Open(dsn), &gorm.Config{})
	if err != nil {
		log.Fatalf("Gagal koneksi database: %v", err)
	}
	log.Println("Database terhubung")

	// Auto-migrate semua model
	if err := db.AutoMigrate(
		&model.User{},
		&model.Category{},
		// &model.Product{}  — ditambahkan oleh agen 42
		// &model.Order{}    — ditambahkan oleh agen 44
	); err != nil {
		log.Fatalf("Gagal migrasi database: %v", err)
	}
	log.Println("Migrasi database selesai")

	return db
}
