package router

import (
	"responsi2/internal/config"
	"responsi2/internal/handler"
	"responsi2/internal/middleware"

	"github.com/gofiber/fiber/v3"
	"gorm.io/gorm"
)

// Setup mendaftarkan seluruh route aplikasi.
func Setup(app *fiber.App, db *gorm.DB, cfg *config.Config) {
	// ── Health check ────────────────────────────────────────────
	app.Get("/api/status", func(c fiber.Ctx) error {
		return c.Status(fiber.StatusOK).JSON(fiber.Map{
			"success": true,
			"message": "SwitchLab API is running",
			"data": fiber.Map{
				"status": "ok",
			},
		})
	})

	// ── Handlers ────────────────────────────────────────────────
	authHandler := handler.NewAuthHandler(db, cfg)
	categoryHandler := handler.NewCategoryHandler(db)
	productHandler := handler.NewProductHandler(db)
	orderHandler := handler.NewOrderHandler(db)

	// ── Auth routes (publik) ────────────────────────────────────
	auth := app.Group("/api/auth")
	auth.Post("/register", authHandler.Register)
	auth.Post("/login", authHandler.Login)

	// ── Auth routes (dilindungi JWT) ────────────────────────────
	auth.Get("/me", middleware.Auth(cfg), authHandler.Me)
	auth.Post("/logout", middleware.Auth(cfg), authHandler.Logout)

	// ── Category routes ─────────────────────────────────────────
	categories := app.Group("/api/categories")
	// Read — publik
	categories.Get("/", categoryHandler.GetAll)
	categories.Get("/:id", categoryHandler.GetByID)
	// Write — hanya admin (Auth lalu HanyaPeran SEBELUM handler)
	categories.Post("/", middleware.Auth(cfg), middleware.HanyaPeran("admin"), categoryHandler.Create)
	categories.Patch("/:id", middleware.Auth(cfg), middleware.HanyaPeran("admin"), categoryHandler.Update)
	categories.Delete("/:id", middleware.Auth(cfg), middleware.HanyaPeran("admin"), categoryHandler.Delete)

	//Product routes yang lagi vingral
	products := app.Group("/api/products")
	// Read — publik
	products.Get("/", productHandler.GetAll)
	products.Get("/:id", productHandler.GetByID)
	// Write — hanya admin (Auth lalu HanyaPeran SEBELUM handler)
	products.Post("/", middleware.Auth(cfg), middleware.HanyaPeran("admin"), productHandler.Create)
	products.Patch("/:id", middleware.Auth(cfg), middleware.HanyaPeran("admin"), productHandler.Update)
	products.Delete("/:id", middleware.Auth(cfg), middleware.HanyaPeran("admin"), productHandler.Delete)

	// ── Order routes ────────────────────────────────────────────
	orders := app.Group("/api/orders")
	orders.Get("/", middleware.Auth(cfg), orderHandler.GetAll)
	orders.Get("/:id", middleware.Auth(cfg), orderHandler.GetByID)
	orders.Post("/", middleware.Auth(cfg), orderHandler.Create)
	orders.Patch("/:id", middleware.Auth(cfg), orderHandler.UpdateStatus)
	orders.Delete("/:id", middleware.Auth(cfg), middleware.HanyaPeran("admin"), orderHandler.Delete)
}
