package routes

import (
	"net/http"

	"go.laravel.com/auth"
	"go.laravel.com/config"
	"go.laravel.com/middleware"
	"go.laravel.com/routing"
	"go.laravel.com/web"

	"app/handlers/apiclients"
	"app/handlers/apiclientsecrets"
	authhandler "app/handlers/auth"
	"app/handlers/dashboard"
	"app/handlers/passwordchecks"
	"app/handlers/passwordresets"
	"app/handlers/passwords"
	"app/handlers/rolepermissions"
	"app/handlers/roles"
	"app/handlers/users"
	"app/handlers/userunlocks"
)

func Web(route *routing.Router, cfg *config.Config) {
	route.Get("/", func(r *web.Request) *web.Response {
		if auth.Check(r) {
			return web.RedirectRoute("dashboard")
		}

		return web.RedirectRoute("login")
	})

	route.Middleware(auth.RedirectIfAuthenticated{}).Group(func(route *routing.Router) {
		route.Get("/login", authhandler.Create).Name("login")
		route.Post("/login", authhandler.Store)

		route.Get("/password/forgot", passwordresets.Create).Name("password.forgot")
		route.Post("/password/forgot", passwordresets.Store).
			Middleware(middleware.ThrottlePerMinute(5).WithBucket("password-forgot"))
		route.Get("/password/reset/{token}", passwordresets.Edit).Name("password.reset")
		route.Post("/password/reset", passwordresets.Update).Name("password.update")
	})

	route.Middleware(auth.Authenticate{}).Group(func(route *routing.Router) {
		route.Post("/logout", authhandler.Destroy).Name("logout")
		route.Get("/password/change", passwords.Edit).Name("password.change")
		route.Post("/password/change", passwords.Update)
		route.Post("/password/verify", passwordchecks.Store).
			Middleware(middleware.ThrottlePerMinute(15).WithBucket("password-verify"))

		route.Middleware(authhandler.EnsurePasswordChanged{}).Group(func(route *routing.Router) {
			route.Get("/dashboard", dashboard.Index).Name("dashboard")

			route.Get("/users", users.Index).Name("users.index")
			route.Post("/users", users.Store)
			route.Put("/users/{user}", users.Update)
			route.Delete("/users/{user}", users.Destroy)
			route.Post("/users/{user}/unlock", userunlocks.Store)

			route.Get("/roles", roles.Index).Name("roles.index")
			route.Post("/roles", roles.Store)
			route.Get("/roles/{role}/edit", roles.Edit).Name("roles.edit")
			route.Put("/roles/{role}", roles.Update)
			route.Delete("/roles/{role}", roles.Destroy)
			route.Put("/roles/{role}/permissions", rolepermissions.Update)

			route.Get("/api-clients", apiclients.Index).Name("api-clients.index")
			route.Post("/api-clients", apiclients.Store)
			route.Put("/api-clients/{api_client}", apiclients.Update)
			route.Delete("/api-clients/{api_client}", apiclients.Destroy)
			route.Post("/api-clients/{api_client}/rotate", apiclientsecrets.Store)
		})
	})

	route.Fallback(func(*web.Request) *web.Response {
		return web.Abort(http.StatusNotFound)
	})
}
