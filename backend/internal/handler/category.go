package handler

import (
	"responsi2/internal/model"

	"github.com/go-playground/validator/v10"
	"github.com/gofiber/fiber/v3"
	"gorm.io/gorm"
)

// CategoryHandler menangani CRUD kategori.
type CategoryHandler struct {
	DB       *gorm.DB
	Validate *validator.Validate
}

// NewCategoryHandler membuat instance CategoryHandler.
func NewCategoryHandler(db *gorm.DB) *CategoryHandler {
	return &CategoryHandler{
		DB:       db,
		Validate: validator.New(),
	}
}

// ---------- input struct ----------

type CategoryInput struct {
	Name        string `json:"name" validate:"required,oneof=Linear Tactile Clicky"`
	Description string `json:"description" validate:"max=1000"`
}

// ---------- handlers ----------

// GetAll — GET /api/categories
// Mengembalikan seluruh daftar kategori (publik, tanpa auth).
func (h *CategoryHandler) GetAll(c fiber.Ctx) error {
	var categories []model.Category
	if err := h.DB.Find(&categories).Error; err != nil {
		return fail(c, fiber.StatusInternalServerError, "Gagal mengambil data kategori")
	}

	return success(c, fiber.StatusOK, "Daftar kategori", categories)
}

// GetByID — GET /api/categories/:id
// Mengembalikan detail satu kategori (publik).
func (h *CategoryHandler) GetByID(c fiber.Ctx) error {
	id := c.Params("id")

	var category model.Category
	if err := h.DB.First(&category, id).Error; err != nil {
		return fail(c, fiber.StatusNotFound, "Kategori tidak ditemukan")
	}

	return success(c, fiber.StatusOK, "Detail kategori", category)
}

// Create — POST /api/categories (admin only)
func (h *CategoryHandler) Create(c fiber.Ctx) error {
	var input CategoryInput
	if err := c.Bind().Body(&input); err != nil {
		return fail(c, fiber.StatusBadRequest, "Format request tidak valid")
	}

	if err := h.Validate.Struct(input); err != nil {
		return formatValidationErrors(c, err)
	}

	category := model.Category{
		Name:        input.Name,
		Description: input.Description,
	}

	if err := h.DB.Create(&category).Error; err != nil {
		return fail(c, fiber.StatusInternalServerError, "Gagal membuat kategori")
	}

	return success(c, fiber.StatusCreated, "Kategori berhasil dibuat", category)
}

// Update — PATCH /api/categories/:id (admin only)
func (h *CategoryHandler) Update(c fiber.Ctx) error {
	id := c.Params("id")

	var category model.Category
	if err := h.DB.First(&category, id).Error; err != nil {
		return fail(c, fiber.StatusNotFound, "Kategori tidak ditemukan")
	}

	var input CategoryInput
	if err := c.Bind().Body(&input); err != nil {
		return fail(c, fiber.StatusBadRequest, "Format request tidak valid")
	}

	if err := h.Validate.Struct(input); err != nil {
		return formatValidationErrors(c, err)
	}

	category.Name = input.Name
	category.Description = input.Description

	if err := h.DB.Save(&category).Error; err != nil {
		return fail(c, fiber.StatusInternalServerError, "Gagal memperbarui kategori")
	}

	return success(c, fiber.StatusOK, "Kategori berhasil diperbarui", category)
}

// Delete — DELETE /api/categories/:id (admin only)
func (h *CategoryHandler) Delete(c fiber.Ctx) error {
	id := c.Params("id")

	var category model.Category
	if err := h.DB.First(&category, id).Error; err != nil {
		return fail(c, fiber.StatusNotFound, "Kategori tidak ditemukan")
	}

	if err := h.DB.Delete(&category).Error; err != nil {
		return fail(c, fiber.StatusInternalServerError, "Gagal menghapus kategori")
	}

	return success(c, fiber.StatusOK, "Kategori berhasil dihapus", nil)
}
