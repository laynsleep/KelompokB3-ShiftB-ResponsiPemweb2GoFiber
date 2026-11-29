package handler

import (
	"errors"
	"strings"

	"responsi2/internal/model"

	"github.com/go-playground/validator/v10"
	"github.com/gofiber/fiber/v3"
	"gorm.io/gorm"
)

// ProductHandler menangani katalog produk switch (public read, admin write).
type ProductHandler struct {
	DB       *gorm.DB
	Validate *validator.Validate
}

// NewProductHandler membuat instance ProductHandler.
func NewProductHandler(db *gorm.DB) *ProductHandler {
	return &ProductHandler{
		DB:       db,
		Validate: validator.New(),
	}
}

// ---------- input struct ----------

type ProductInput struct {
	Name        string  `json:"name" validate:"required,min=2,max=255"`
	Code        string  `json:"code" validate:"required,max=50"`
	Force       int     `json:"force" validate:"required,gt=0"`
	Actuation   float64 `json:"actuation" validate:"required,gt=0"`
	Travel      float64 `json:"travel" validate:"required,gt=0"`
	Sound       string  `json:"sound" validate:"max=100"`
	Price       float64 `json:"price" validate:"required,gt=0"`
	Stock       int     `json:"stock" validate:"gte=0"`
	Description string  `json:"description" validate:"max=5000"`
	ImageURL    string  `json:"image_url" validate:"max=500"`
	CategoryID  uint    `json:"category_id" validate:"required,gt=0"`
}

// ---------- helpers ----------

// categoryType mengambil nama kategori yang dipakai sebagai nilai type produk.
// Sekaligus memastikan kategori ada: false berarti kategori tidak ditemukan.
func (h *ProductHandler) categoryType(id uint) (string, bool) {
	var category model.Category
	if err := h.DB.First(&category, id).Error; err != nil {
		return "", false
	}
	return category.Name, true
}

// codeTaken mengecek duplikasi kode produk; excludeID dipakai saat update.
func (h *ProductHandler) codeTaken(code string, excludeID uint) bool {
	query := h.DB.Model(&model.Product{}).Where("code = ?", code)
	if excludeID != 0 {
		query = query.Where("id <> ?", excludeID)
	}

	var count int64
	query.Count(&count)
	return count > 0
}

// ---------- handlers ----------

// GetAll — GET /api/products
// Filter opsional: ?category=<id>&search=<nama/kode>
func (h *ProductHandler) GetAll(c fiber.Ctx) error {
	query := h.DB.Model(&model.Product{})

	if v := strings.TrimSpace(c.Query("category")); v != "" {
		query = query.Where("category_id = ?", v)
	}
	if v := strings.TrimSpace(c.Query("search")); v != "" {
		like := "%" + v + "%"
		query = query.Where("name LIKE ? OR code LIKE ?", like, like)
	}

	var products []model.Product
	if err := query.Preload("Category").Order("id DESC").Find(&products).Error; err != nil {
		return fail(c, fiber.StatusInternalServerError, "Gagal mengambil data produk")
	}

	return success(c, fiber.StatusOK, "Daftar produk", products)
}

// GetByID — GET /api/products/:id (publik)
func (h *ProductHandler) GetByID(c fiber.Ctx) error {
	var product model.Product
	err := h.DB.Preload("Category").First(&product, c.Params("id")).Error
	if errors.Is(err, gorm.ErrRecordNotFound) {
		return fail(c, fiber.StatusNotFound, "Produk tidak ditemukan")
	}
	if err != nil {
		return fail(c, fiber.StatusInternalServerError, "Gagal mengambil detail produk")
	}

	return success(c, fiber.StatusOK, "Detail produk", product)
}

// Create — POST /api/products (user login)
func (h *ProductHandler) Create(c fiber.Ctx) error {
	var input ProductInput
	if err := c.Bind().Body(&input); err != nil {
		return fail(c, fiber.StatusBadRequest, "Format request tidak valid")
	}
	if err := h.Validate.Struct(input); err != nil {
		return formatValidationErrors(c, err)
	}

	categoryType, ok := h.categoryType(input.CategoryID)
	if !ok {
		return fail(c, fiber.StatusBadRequest, "Kategori tidak ditemukan")
	}
	if h.codeTaken(input.Code, 0) {
		return fail(c, fiber.StatusBadRequest, "Kode produk sudah terdaftar")
	}

	product := model.Product{
		Name:        input.Name,
		Code:        input.Code,
		Type:        categoryType,
		Force:       input.Force,
		Actuation:   input.Actuation,
		Travel:      input.Travel,
		Sound:       input.Sound,
		Price:       input.Price,
		Stock:       input.Stock,
		Description: input.Description,
		ImageURL:    input.ImageURL,
		CategoryID:  input.CategoryID,
	}

	if err := h.DB.Create(&product).Error; err != nil {
		return fail(c, fiber.StatusInternalServerError, "Gagal membuat produk")
	}
	_ = h.DB.Preload("Category").First(&product, product.ID).Error

	return success(c, fiber.StatusCreated, "Produk berhasil dibuat", product)
}

// Update — PATCH /api/products/:id (admin only)
func (h *ProductHandler) Update(c fiber.Ctx) error {
	var product model.Product
	err := h.DB.First(&product, c.Params("id")).Error
	if errors.Is(err, gorm.ErrRecordNotFound) {
		return fail(c, fiber.StatusNotFound, "Produk tidak ditemukan")
	}
	if err != nil {
		return fail(c, fiber.StatusInternalServerError, "Gagal mengambil produk")
	}

	var input ProductInput
	if err := c.Bind().Body(&input); err != nil {
		return fail(c, fiber.StatusBadRequest, "Format request tidak valid")
	}
	if err := h.Validate.Struct(input); err != nil {
		return formatValidationErrors(c, err)
	}

	categoryType, ok := h.categoryType(input.CategoryID)
	if !ok {
		return fail(c, fiber.StatusBadRequest, "Kategori tidak ditemukan")
	}
	if h.codeTaken(input.Code, product.ID) {
		return fail(c, fiber.StatusBadRequest, "Kode produk sudah terdaftar")
	}

	product.Name = input.Name
	product.Code = input.Code
	product.Type = categoryType
	product.Force = input.Force
	product.Actuation = input.Actuation
	product.Travel = input.Travel
	product.Sound = input.Sound
	product.Price = input.Price
	product.Stock = input.Stock
	product.Description = input.Description
	product.ImageURL = input.ImageURL
	product.CategoryID = input.CategoryID

	if err := h.DB.Save(&product).Error; err != nil {
		return fail(c, fiber.StatusInternalServerError, "Gagal memperbarui produk")
	}
	_ = h.DB.Preload("Category").First(&product, product.ID).Error

	return success(c, fiber.StatusOK, "Produk berhasil diperbarui", product)
}

// Delete — DELETE /api/products/:id (admin only)
func (h *ProductHandler) Delete(c fiber.Ctx) error {
	var product model.Product
	err := h.DB.First(&product, c.Params("id")).Error
	if errors.Is(err, gorm.ErrRecordNotFound) {
		return fail(c, fiber.StatusNotFound, "Produk tidak ditemukan")
	}
	if err != nil {
		return fail(c, fiber.StatusInternalServerError, "Gagal mengambil produk")
	}

	if err := h.DB.Delete(&product).Error; err != nil {
		return fail(c, fiber.StatusInternalServerError, "Gagal menghapus produk")
	}

	return success(c, fiber.StatusOK, "Produk berhasil dihapus", nil)
}
