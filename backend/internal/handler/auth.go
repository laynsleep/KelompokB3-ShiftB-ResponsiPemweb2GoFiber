package handler

import (
	"strings"
	"time"

	"responsi2/internal/config"
	"responsi2/internal/model"

	"github.com/go-playground/validator/v10"
	"github.com/gofiber/fiber/v3"
	"github.com/golang-jwt/jwt/v5"
	"golang.org/x/crypto/bcrypt"
	"gorm.io/gorm"
)

// AuthHandler menangani registrasi, login, profil, dan logout.
type AuthHandler struct {
	DB       *gorm.DB
	Config   *config.Config
	Validate *validator.Validate
}

// NewAuthHandler membuat instance AuthHandler.
func NewAuthHandler(db *gorm.DB, cfg *config.Config) *AuthHandler {
	return &AuthHandler{
		DB:       db,
		Config:   cfg,
		Validate: validator.New(),
	}
}

// ---------- input structs ----------

type RegisterInput struct {
	Name     string `json:"name" validate:"required,min=2,max=255"`
	Email    string `json:"email" validate:"required,email"`
	Password string `json:"password" validate:"required,min=6"`
}

type LoginInput struct {
	Email    string `json:"email" validate:"required,email"`
	Password string `json:"password" validate:"required"`
}

// ---------- handlers ----------

// Register — POST /api/auth/register
// Registrasi publik selalu role "customer"; tidak boleh memilih admin.
func (h *AuthHandler) Register(c fiber.Ctx) error {
	var input RegisterInput
	if err := c.Bind().Body(&input); err != nil {
		return fail(c, fiber.StatusBadRequest, "Format request tidak valid")
	}

	if err := h.Validate.Struct(input); err != nil {
		return formatValidationErrors(c, err)
	}

	// Cek duplikasi email
	var existing model.User
	if err := h.DB.Where("email = ?", input.Email).First(&existing).Error; err == nil {
		return fail(c, fiber.StatusBadRequest, "Email sudah terdaftar")
	}

	// Hash password dengan bcrypt
	hashed, err := bcrypt.GenerateFromPassword([]byte(input.Password), bcrypt.DefaultCost)
	if err != nil {
		return fail(c, fiber.StatusInternalServerError, "Gagal memproses password")
	}

	user := model.User{
		Name:     input.Name,
		Email:    input.Email,
		Password: string(hashed),
		Role:     "customer", // selalu customer
	}

	if err := h.DB.Create(&user).Error; err != nil {
		return fail(c, fiber.StatusInternalServerError, "Gagal membuat akun")
	}

	return success(c, fiber.StatusCreated, "Registrasi berhasil", fiber.Map{
		"id":    user.ID,
		"name":  user.Name,
		"email": user.Email,
		"role":  user.Role,
	})
}

// Login — POST /api/auth/login
// Mengembalikan JWT berisi user_id, email, role, dan exp.
func (h *AuthHandler) Login(c fiber.Ctx) error {
	var input LoginInput
	if err := c.Bind().Body(&input); err != nil {
		return fail(c, fiber.StatusBadRequest, "Format request tidak valid")
	}

	if err := h.Validate.Struct(input); err != nil {
		return formatValidationErrors(c, err)
	}

	// Cari user berdasarkan email
	var user model.User
	if err := h.DB.Where("email = ?", input.Email).First(&user).Error; err != nil {
		return fail(c, fiber.StatusUnauthorized, "Email atau password salah")
	}

	// Bandingkan password
	if err := bcrypt.CompareHashAndPassword([]byte(user.Password), []byte(input.Password)); err != nil {
		return fail(c, fiber.StatusUnauthorized, "Email atau password salah")
	}

	// Buat JWT dengan masa kedaluwarsa
	claims := jwt.MapClaims{
		"user_id": user.ID,
		"email":   user.Email,
		"role":    user.Role,
		"exp":     time.Now().Add(time.Duration(h.Config.JWTExpiry) * time.Hour).Unix(),
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	tokenString, err := token.SignedString([]byte(h.Config.JWTSecret))
	if err != nil {
		return fail(c, fiber.StatusInternalServerError, "Gagal membuat token")
	}

	return success(c, fiber.StatusOK, "Login berhasil", fiber.Map{
		"token": tokenString,
		"user": fiber.Map{
			"id":    user.ID,
			"name":  user.Name,
			"email": user.Email,
			"role":  user.Role,
		},
	})
}

// Me — GET /api/auth/me (dilindungi middleware Auth)
// Mengembalikan profil user yang sedang login.
func (h *AuthHandler) Me(c fiber.Ctx) error {
	userID := c.Locals("userID").(uint)

	var user model.User
	if err := h.DB.First(&user, userID).Error; err != nil {
		return fail(c, fiber.StatusNotFound, "User tidak ditemukan")
	}

	return success(c, fiber.StatusOK, "Profil berhasil dimuat", fiber.Map{
		"id":         user.ID,
		"name":       user.Name,
		"email":      user.Email,
		"role":       user.Role,
		"created_at": user.CreatedAt,
	})
}

// Logout — POST /api/auth/logout (dilindungi middleware Auth)
// JWT bersifat stateless; penghapusan token dilakukan di sisi frontend.
func (h *AuthHandler) Logout(c fiber.Ctx) error {
	return success(c, fiber.StatusOK, "Logout berhasil", nil)
}

// ---------- validation helper ----------

func formatValidationErrors(c fiber.Ctx, err error) error {
	ve, ok := err.(validator.ValidationErrors)
	if !ok {
		return fail(c, fiber.StatusBadRequest, "Data tidak valid")
	}

	errs := make([]fiber.Map, 0, len(ve))
	for _, fe := range ve {
		errs = append(errs, fiber.Map{
			"field":   fe.Field(),
			"tag":     fe.Tag(),
			"message": validationMessage(fe),
		})
	}
	return validationFail(c, errs)
}

func validationMessage(fe validator.FieldError) string {
	switch fe.Tag() {
	case "required":
		return fe.Field() + " wajib diisi"
	case "email":
		return fe.Field() + " harus berupa email yang valid"
	case "min":
		return fe.Field() + " minimal " + fe.Param() + " karakter"
	case "max":
		return fe.Field() + " maksimal " + fe.Param() + " karakter"
	case "oneof":
		return fe.Field() + " harus salah satu dari: " + strings.Join(strings.Fields(fe.Param()), ", ")
	case "gt":
		return fe.Field() + " harus lebih besar dari " + fe.Param()
	case "gte":
		return fe.Field() + " harus lebih besar atau sama dengan " + fe.Param()
	default:
		return fe.Field() + " tidak valid"
	}
}
