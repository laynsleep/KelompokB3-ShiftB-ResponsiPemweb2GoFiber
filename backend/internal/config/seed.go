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
