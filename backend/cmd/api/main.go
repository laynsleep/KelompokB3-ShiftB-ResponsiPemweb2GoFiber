package main

import (
	"errors"
	"fmt"
	"log"
	"os"

	"responsi2/internal/config"
	"responsi2/internal/router"

	"github.com/go-playground/validator/v10"
	"github.com/gofiber/fiber/v3"
	"github.com/gofiber/fiber/v3/middleware/cors"
	"github.com/gofiber/fiber/v3/middleware/logger"
	"github.com/gofiber/fiber/v3/middleware/recover"
)

func main() {
	// ── Load konfigurasi dari .env / environment ────────────────
	cfg := config.Load()

	if len(cfg.JWTSecret) < 32 {
		log.Fatal("JWT_SECRET wajib diisi minimal 32 karakter")
	}

	// ── Koneksi database + migrasi ──────────────────────────────
	db := config.ConnectDB(cfg)
	config.SeedUsers(db)
	config.SeedCatalog(db)

	// ── Fiber app dengan error handler global ───────────────────
	app := fiber.New(fiber.Config{
		ErrorHandler: func(c fiber.Ctx, err error) error {
			code := fiber.StatusInternalServerError
			message := "Internal Server Error"

			// Fiber error (mis. 404 dari route tidak ditemukan)
			var e *fiber.Error
			if errors.As(err, &e) {
				code = e.Code
				message = e.Message
			}

			// Validation error (safety net)
			var ve validator.ValidationErrors
			if errors.As(err, &ve) {
				code = fiber.StatusUnprocessableEntity
				fields := make([]map[string]string, 0, len(ve))
				for _, fe := range ve {
					fields = append(fields, map[string]string{
						"field":   fe.Field(),
						"tag":     fe.Tag(),
						"message": fmt.Sprintf("validasi '%s' gagal untuk field '%s'", fe.Tag(), fe.Field()),
					})
				}
				return c.Status(code).JSON(fiber.Map{
					"success": false,
					"message": "Validasi gagal",
					"errors":  fields,
				})
			}

			log.Printf("error internal: %v", err)
			return c.Status(code).JSON(fiber.Map{
				"success": false,
				"message": message,
			})
		},
	})

	// ── Global middleware ────────────────────────────────────────
	app.Use(recover.New())
	app.Use(logger.New())
	app.Use(cors.New(cors.Config{
		AllowOrigins: []string{cfg.CORSOrigin},
		AllowHeaders: []string{"Origin", "Content-Type", "Accept", "Authorization"},
		AllowMethods: []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"},
	}))

	// ── Setup routes ────────────────────────────────────────────
	router.Setup(app, db, cfg)

	// ── Listen — PORT dari hosting, fallback ke APP_PORT ────────
	port := cfg.AppPort
	if envPort := os.Getenv("PORT"); envPort != "" {
		port = envPort
	}

	log.Printf("🚀 SwitchLab API berjalan di port %s", port)
	log.Fatal(app.Listen(":" + port))
}
