package handler

import (
	"errors"
	"responsi2/internal/model"
	"strconv"

	"github.com/go-playground/validator/v10"
	"github.com/gofiber/fiber/v3"
	"gorm.io/gorm"
	"gorm.io/gorm/clause"
)

var (
	errProductNotFound   = errors.New("produk tidak ditemukan")
	errInsufficientStock = errors.New("stok tidak mencukupi")
	errOrderNotFound     = errors.New("order tidak ditemukan")
)

/*
*	DTO
 */
type CreateOrderInput struct {
	ProductID uint   `json:"product_id" validate:"required"`
	BuyerName string `json:"buyer_name" validate:"required,min=2,max=255"`
	Quantity  int    `json:"quantity" validate:"required"`
}

type UpdateOrderStatusInput struct {
	Status string `json:"status" validate:"required"`
}

/*
*	Handler
 */
type OrderHandler struct {
	DB       *gorm.DB
	Validate *validator.Validate
}

func NewOrderHandler(db *gorm.DB) *OrderHandler {
	return &OrderHandler{
		DB:       db,
		Validate: validator.New(),
	}
}

func currentUser(c fiber.Ctx) (uint, string, bool) {
	userId, okID := c.Locals("userID").(uint)
	role, okRole := c.Locals("userRole").(string)

	if !okID || !okRole || userId == 0 || role == "" {
		return 0, "", false
	}
	return userId, role, true
}

// GET - /api/orders
func (h *OrderHandler) GetAll(c fiber.Ctx) error {
	userID, role, ok := currentUser(c)
	if !ok {
		return fail(c, fiber.StatusUnauthorized, "Token tidak valid")
	}

	q := h.DB.Model(&model.Order{}).Preload("User").Preload("Product")

	if role != "admin" {
		q = q.Where("user_id = ?", userID)
	}

	var orders []model.Order
	if err := q.Order("created_at DESC").Find(&orders).Error; err != nil {
		return fail(c, fiber.StatusInternalServerError, "Gagal mengambil daftar order")
	}
	return success(c, fiber.StatusOK, "Daftar order berhasil diambil", orders)
}

// GET - /api/orders/:id
func (h *OrderHandler) GetByID(c fiber.Ctx) error {
	userID, role, ok := currentUser(c)
	if !ok {
		return fail(c, fiber.StatusUnauthorized, "Token tidak valid")
	}

	id, err := strconv.ParseUint(c.Params("id"), 10, 64)
	if err != nil {
		return fail(c, fiber.StatusBadRequest, "ID order tidak valid")
	}

	q := h.DB.Model(&model.Order{}).Preload("User").Preload("Product").Where("id = ?", id)

	if role != "admin" {
		q = q.Where("user_id = ?", userID)
	}

	var order model.Order
	if err := q.First(&order).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return fail(c, fiber.StatusNotFound, "Order tidak ditemukan")
		}
		return fail(c, fiber.StatusInternalServerError, "Gagal mengambil order")
	}
	return success(c, fiber.StatusOK, "Detail order berhasil diambil", order)
}

// POST - /api/orders
func (h *OrderHandler) Create(c fiber.Ctx) error {
	userID, _, ok := currentUser(c)
	if !ok {
		return fail(c, fiber.StatusUnauthorized, "Token tidak valid")
	}

	var input CreateOrderInput
	if err := c.Bind().Body(&input); err != nil {
		return fail(c, fiber.StatusBadRequest, "Format request tidak valid")
	}
	if err := h.Validate.Struct(input); err != nil {
		return formatValidationErrors(c, err)
	}
	if input.Quantity <= 0 {
		return validationFail(c, []fiber.Map{{
			"field":   "quantity",
			"tag":     "gt",
			"message": "Quantity harus lebih dari 0",
		}})
	}

	var result model.Order
	err := h.DB.Transaction(func(tx *gorm.DB) error {
		var product model.Product

		if err := tx.Clauses(clause.Locking{Strength: "UPDATE"}).
			First(&product, input.ProductID).Error; err != nil {
			if errors.Is(err, gorm.ErrRecordNotFound) {
				return errProductNotFound
			}
			return err
		}

		if product.Stock < input.Quantity {
			return errInsufficientStock
		}

		order := model.Order{
			UserID:     userID,
			ProductID:  input.ProductID,
			BuyerName:  input.BuyerName,
			Quantity:   input.Quantity,
			TotalPrice: product.Price * float64(input.Quantity),
			Status:     model.OrderStatusPending,
		}
		if err := tx.Create(&order).Error; err != nil {
			return err
		}

		if err := tx.Model(&model.Product{}).
			Where("id = ?", input.ProductID).
			UpdateColumn("stock", gorm.Expr("stock - ?", input.Quantity)).Error; err != nil {
			return err
		}

		if err := tx.Preload("User").Preload("Product").
			First(&result, order.ID).Error; err != nil {
			return err
		}
		return nil
	})

	if err != nil {
		switch {
		case errors.Is(err, errProductNotFound):
			return fail(c, fiber.StatusNotFound, "Produk tidak ditemukan")
		case errors.Is(err, errInsufficientStock):
			return validationFail(c, []fiber.Map{{
				"field":   "quantity",
				"tag":     "stock",
				"message": "Jumlah melebihi stok  yang tersedia",
			}})
		default:
			return fail(c, fiber.StatusInternalServerError, "Gagal membuat order")
		}
	}
	return success(c, fiber.StatusCreated, "Order berhasil dibuat", result)
}

// PATCH - /api/orders/:id
func (h *OrderHandler) UpdateStatus(c fiber.Ctx) error {
	userID, role, ok := currentUser(c)
	if !ok {
		return fail(c, fiber.StatusUnauthorized, "Token tidak valid")
	}

	id, err := strconv.ParseUint(c.Params("id"), 10, 64)
	if err != nil || id == 0 {
		return fail(c, fiber.StatusBadRequest, "ID order tidak valid")
	}

	var input UpdateOrderStatusInput
	if err := c.Bind().Body(&input); err != nil {
		return fail(c, fiber.StatusBadRequest, "Format request tidak valid")
	}
	if err := h.Validate.Struct(input); err != nil {
		return formatValidationErrors(c, err)
	}
	if !model.IsValidOrderStatus(input.Status) {
		return validationFail(c, []fiber.Map{{
			"field":   "status",
			"tag":     "oneof",
			"message": "Status harus pending, paid, atau cancelled",
		}})
	}

	q := h.DB.Model(&model.Order{}).Where("id = ?", id)
	if role != "admin" {
		q = q.Where("user_id = ?", userID)
	}

	var order model.Order
	if err := q.First(&order).Error; err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return fail(c, fiber.StatusNotFound, "Order tidak ditemukan")
		}
		return fail(c, fiber.StatusInternalServerError, "Gagal mengambil order")
	}

	if role != "admin" {
		if input.Status != model.OrderStatusCancelled {
			return fail(c, fiber.StatusForbidden, "Customer hanya bisa membatalkan order sendiri")
		}
		if order.Status != model.OrderStatusPending {
			return fail(c, fiber.StatusConflict, "Order tidak bisa dibatalkan")
		}
	}

	if err := h.DB.Model(&order).Update("status", input.Status).Error; err != nil {
		return fail(c, fiber.StatusInternalServerError, "Gagal memperbarui status order")
	}

	var updated model.Order
	if err := h.DB.Preload("User").Preload("Product").First(&updated, id).Error; err != nil {
		return fail(c, fiber.StatusInternalServerError, "Gagal mengambil order")
	}
	return success(c, fiber.StatusOK, "Status order berhasil diperbarui", updated)
}

// DELETE - /api/orders/:id
func (h *OrderHandler) Delete(c fiber.Ctx) error {
	id, err := strconv.ParseUint(c.Params("id"), 10, 64)
	if err != nil {
		return fail(c, fiber.StatusBadRequest, "ID order tidak valid")
	}

	err = h.DB.Transaction(func(tx *gorm.DB) error {
		var order model.Order
		if err := tx.First(&order, id).Error; err != nil {
			if errors.Is(err, gorm.ErrRecordNotFound) {
				return errOrderNotFound
			}
			return err
		}

		if err := tx.Delete(&order).Error; err != nil {
			return err
		}

		if err := tx.Model(&model.Product{}).
			Where("id = ?", order.ProductID).
			UpdateColumn("stock", gorm.Expr("stock + ?", order.Quantity)).Error; err != nil {
			return err
		}
		return nil
	})

	if err != nil {
		if errors.Is(err, errOrderNotFound) {
			return fail(c, fiber.StatusNotFound, "Order tidak ditemukan")
		}
		return fail(c, fiber.StatusInternalServerError, "Gagal menghapus order")
	}
	return success(c, fiber.StatusOK, "Order berhasil dihapus", nil)
}
