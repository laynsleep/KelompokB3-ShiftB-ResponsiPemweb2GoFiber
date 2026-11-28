package model

import (
	"time"

	"gorm.io/gorm"
)

// Product — switch custom yang dijual di marketplace.
// CategoryID merujuk ke model.Category; Category di-preload saat dibutuhkan.
type Product struct {
	ID          uint           `json:"id" gorm:"primaryKey"`
	Name        string         `json:"name" gorm:"type:varchar(255);not null;index"`
	Code        string         `json:"code" gorm:"type:varchar(50);uniqueIndex;not null"`
	Type        string         `json:"type" gorm:"type:varchar(50);not null;index"`
	Force       int            `json:"force" gorm:"type:int;not null"`              // gram-force (gf)
	Actuation   float64        `json:"actuation" gorm:"type:decimal(4,2);not null"` // mm
	Travel      float64        `json:"travel" gorm:"type:decimal(4,2);not null"`    // mm
	Sound       string         `json:"sound" gorm:"type:varchar(100)"`
	Price       float64        `json:"price" gorm:"type:decimal(10,2);not null"`
	Stock       int            `json:"stock" gorm:"type:int;not null;default:0"`
	Description string         `json:"description" gorm:"type:text"`
	ImageURL    string         `json:"image_url" gorm:"type:varchar(500)"`
	CategoryID  uint           `json:"category_id" gorm:"index;not null"`
	Category    *Category      `json:"category,omitempty" gorm:"foreignKey:CategoryID"`
	CreatedAt   time.Time      `json:"created_at"`
	UpdatedAt   time.Time      `json:"updated_at"`
	DeletedAt   gorm.DeletedAt `json:"-" gorm:"index"`
}
