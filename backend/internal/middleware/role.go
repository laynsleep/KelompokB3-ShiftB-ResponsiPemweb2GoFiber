package middleware

import "github.com/gofiber/fiber/v3"

// HanyaPeran mengembalikan middleware yang hanya mengizinkan role tertentu.
// PENTING: pasang SEBELUM handler karena Fiber v3 menjalankan handler berurutan.
//
//	categories.Delete("/:id", middleware.Auth(cfg), middleware.HanyaPeran("admin"), handler.Delete)
func HanyaPeran(roles ...string) fiber.Handler {
	return func(c fiber.Ctx) error {
		userRole, ok := c.Locals("userRole").(string)
		if !ok || userRole == "" {
			return c.Status(fiber.StatusUnauthorized).JSON(fiber.Map{
				"success": false,
				"message": "Tidak terautentikasi",
			})
		}

		for _, role := range roles {
			if userRole == role {
				return c.Next()
			}
		}

		return c.Status(fiber.StatusForbidden).JSON(fiber.Map{
			"success": false,
			"message": "Anda tidak memiliki akses untuk resource ini",
		})
	}
}
