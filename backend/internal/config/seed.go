package config

import (
	"errors"
	"log"
	"responsi2/internal/model"

	"golang.org/x/crypto/bcrypt"
	"gorm.io/gorm"
)

func SeedUsers(db *gorm.DB) {
	accounts := []struct {
		Name     string
		Email    string
		Password string
		Role     string
	}{
		{Name: "Administrator", Email: "admin@switchlab.test", Password: "admin123", Role: "admin"},
		{Name: "Budi Customer", Email: "customer@switchlab.test", Password: "customer123", Role: "customer"},
	}

	for _, acc := range accounts {
		var existing model.User

		err := db.Unscoped().Where("email = ?", acc.Email).First(&existing).Error
		if err == nil {
			log.Printf("Seed: %s sudah ada, dilewati", acc.Email)
			continue
		}
		if !errors.Is(err, gorm.ErrRecordNotFound) {
			log.Printf("Seed: gagal memeriksa %s: %v", acc.Email, err)
			continue
		}

		hash, err := bcrypt.GenerateFromPassword([]byte(acc.Password), bcrypt.DefaultCost)
		if err != nil {
			log.Printf("Seed: gagal hash password %s: %v", acc.Email, err)
			continue
		}

		user := model.User{
			Name:     acc.Name,
			Email:    acc.Email,
			Password: string(hash),
			Role:     acc.Role,
		}
		if err := db.Create(&user).Error; err != nil {
			log.Printf("Seed: gagal membuat %s: %v", acc.Email, err)
			continue
		}
		log.Printf("Seed: akun %s (%s) dibuat", acc.Email, acc.Role)
	}
}

// SeedCatalog mengisi 3 kategori dan 3 produk contoh jika belum ada.
// Aman dijalankan berulang kali: kategori dicek berdasarkan nama, produk berdasarkan code.
func SeedCatalog(db *gorm.DB) {
	categories := []model.Category{
		{Name: "Linear", Description: "Switch mulus tanpa bump taktil maupun bunyi klik."},
		{Name: "Tactile", Description: "Switch dengan umpan balik bump taktil di titik aktuasi."},
		{Name: "Clicky", Description: "Switch dengan bunyi klik mekanis tegas."},
	}

	categoryIDs := make(map[string]uint, len(categories))
	for _, cat := range categories {
		var existing model.Category
		err := db.Unscoped().Where("name = ?", cat.Name).First(&existing).Error
		if err == nil {
			categoryIDs[cat.Name] = existing.ID
			log.Printf("Seed: kategori %s sudah ada, dilewati", cat.Name)
			continue
		}
		if !errors.Is(err, gorm.ErrRecordNotFound) {
			log.Printf("Seed: gagal memeriksa kategori %s: %v", cat.Name, err)
			continue
		}

		if err := db.Create(&cat).Error; err != nil {
			log.Printf("Seed: gagal membuat kategori %s: %v", cat.Name, err)
			continue
		}
		categoryIDs[cat.Name] = cat.ID
		log.Printf("Seed: kategori %s dibuat", cat.Name)
	}

	products := []struct {
		Name        string
		Code        string
		Type        string
		Force       int
		Actuation   float64
		Travel      float64
		Sound       string
		Price       float64
		Stock       int
		Description string
		ImageURL    string
		Category    string
	}{
		{
			Name: "Crimson Linear", Code: "SW-L45", Type: "Linear",
			Force: 45, Actuation: 2.0, Travel: 4.0, Sound: "Sunyi",
			Price: 85000, Stock: 12,
			Description: "Switch linear halus dengan toleransi stem presisi untuk mengetik cepat.",
			ImageURL:    "/images/switch_linear_teal.svg", Category: "Linear",
		},
		{
			Name: "Senja Amber Tactile", Code: "SW-T67", Type: "Tactile",
			Force: 67, Actuation: 1.8, Travel: 3.8, Sound: "Thocky",
			Price: 72000, Stock: 45,
			Description: "Bump taktil bulat dan responsif dengan karakter suara dalam.",
			ImageURL:    "/images/switch_tactile_amber.svg", Category: "Tactile",
		},
		{
			Name: "Slate Clickbar V2", Code: "SW-C58", Type: "Clicky",
			Force: 58, Actuation: 1.7, Travel: 3.6, Sound: "Crisp Click",
			Price: 68000, Stock: 8,
			Description: "Mekanisme clickbar ganda untuk klik tajam saat tekan dan lepas.",
			ImageURL:    "/images/switch_clicky_slate.svg", Category: "Clicky",
		},
	}

	for _, item := range products {
		categoryID, ok := categoryIDs[item.Category]
		if !ok {
			log.Printf("Seed: kategori %s tidak tersedia untuk produk %s", item.Category, item.Code)
			continue
		}

		var existing model.Product
		err := db.Unscoped().Where("code = ?", item.Code).First(&existing).Error
		if err == nil {
			log.Printf("Seed: produk %s sudah ada, dilewati", item.Code)
			continue
		}
		if !errors.Is(err, gorm.ErrRecordNotFound) {
			log.Printf("Seed: gagal memeriksa produk %s: %v", item.Code, err)
			continue
		}

		product := model.Product{
			Name:        item.Name,
			Code:        item.Code,
			Type:        item.Type,
			Force:       item.Force,
			Actuation:   item.Actuation,
			Travel:      item.Travel,
			Sound:       item.Sound,
			Price:       item.Price,
			Stock:       item.Stock,
			Description: item.Description,
			ImageURL:    item.ImageURL,
			CategoryID:  categoryID,
		}
		if err := db.Omit("Category").Create(&product).Error; err != nil {
			log.Printf("Seed: gagal membuat produk %s: %v", item.Code, err)
			continue
		}
		log.Printf("Seed: produk %s dibuat", item.Code)
	}
}
