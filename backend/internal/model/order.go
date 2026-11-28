package model

import (
	"time"

	"gorm.io/gorm"
)

const (
	OrderStatusPending   = "pending"
	OrderStatusPaid      = "paid"
	OrderStatusCancelled = "cancelled"
)

type Order struct {
	ID         uint           `json:"id" gorm:"primaryKey"`
	UserID     uint           `json:"user_id" gorm:"not null;index"`
	ProductID  uint           `json:"product_id" gorm:"not null;index"`
	BuyerName  string         `json:"buyer_name" gorm:"type:varchar(255);not null"`
	Quantity   int            `json:"quantity" gorm:"not null"`
	TotalPrice int64          `json:"total_price" gorm:"not null"`
	Status     string         `json:"status" gorm:"type:varchar(50);default:'pending';not null;index"`
	CreatedAt  time.Time      `json:"created_at"`
	UpdatedAt  time.Time      `json:"updated_at"`
	DeletedAt  gorm.DeletedAt `json:"-" gorm:"index"`

	User    User    `json:"user,omitempty" gorm:"foreignKey:UserID;references:ID"`
	Product Product `json:"product,omitempty" gorm:"foreignKey:ProductID;references:ID"`
}

func IsValidOrderStatus(status string) bool {
	switch status {
	case OrderStatusPending, OrderStatusPaid, OrderStatusCancelled:
		return true
	default:
		return false
	}
}
