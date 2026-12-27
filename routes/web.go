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
	"app/handlers/auditlogs"
	authhandler "app/handlers/auth"
	"app/handlers/dashboard"
	"app/handlers/departments"
	"app/handlers/employeedocuments"
	"app/handlers/employeefamilies"
	"app/handlers/employeelifecycles"
	"app/handlers/employees"
	"app/handlers/employmenttypes"
	"app/handlers/holidays"
	"app/handlers/passwordchecks"
	"app/handlers/passwordresets"
	"app/handlers/passwords"
	"app/handlers/positions"
	"app/handlers/profiles"
	"app/handlers/rolepermissions"
	"app/handlers/roles"
	"app/handlers/settings"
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

	route.Middleware(auth.Authenticate{}, authhandler.NoStore{}).Group(func(route *routing.Router) {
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

			route.Get("/audit-logs", auditlogs.Index).Name("audit-logs.index")

			route.Get("/holidays", holidays.Index).Name("holidays.index")
			route.Post("/holidays", holidays.Store)
			route.Put("/holidays/{holiday}", holidays.Update)
			route.Delete("/holidays/{holiday}", holidays.Destroy)

			route.Get("/settings", settings.Index).Name("settings.index")
			route.Put("/settings", settings.Update)

			route.Get("/departments", departments.Index).Name("departments.index")
			route.Post("/departments", departments.Store)
			route.Put("/departments/{department}", departments.Update)
			route.Delete("/departments/{department}", departments.Destroy)

			route.Get("/positions", positions.Index).Name("positions.index")
			route.Post("/positions", positions.Store)
			route.Put("/positions/{position}", positions.Update)
			route.Delete("/positions/{position}", positions.Destroy)

			route.Get("/employment-types", employmenttypes.Index).Name("employment-types.index")
			route.Post("/employment-types", employmenttypes.Store)
			route.Put("/employment-types/{employment_type}", employmenttypes.Update)
			route.Delete("/employment-types/{employment_type}", employmenttypes.Destroy)

			route.Get("/employees", employees.Index).Name("employees.index")
			route.Get("/employees/statistics", employees.Statistics).Name("employees.statistics")
			route.Get("/employees/create", employees.Create).Name("employees.create")
			route.Post("/employees", employees.Store)
			route.Get("/employees/{employee}", employees.Show).Name("employees.show")
			route.Get("/employees/{employee}/edit", employees.Edit).Name("employees.edit")
			route.Put("/employees/{employee}", employees.Update)
			route.Delete("/employees/{employee}", employees.Destroy)
			route.Post("/employees/{employee}/promote", employeelifecycles.Promote)
			route.Post("/employees/{employee}/resign", employeelifecycles.Resign)
			route.Post("/employees/{employee}/terminate", employeelifecycles.Terminate)

			route.Post("/employees/{employee}/families", employeefamilies.Store)
			route.Put("/employees/{employee}/families/{family}", employeefamilies.Update)
			route.Delete("/employees/{employee}/families/{family}", employeefamilies.Destroy)

			route.Post("/employees/{employee}/documents", employeedocuments.Store)
			route.Get("/employees/{employee}/documents/{document}", employeedocuments.Show)
			route.Get("/employees/{employee}/documents/{document}/download", employeedocuments.Download)
			route.Delete("/employees/{employee}/documents/{document}", employeedocuments.Destroy)

			route.Get("/profile", profiles.Show).Name("profile.show")
			route.Post("/profile/change-requests", profiles.StoreChangeRequest)
		})
	})

	route.Fallback(func(*web.Request) *web.Response {
		return web.Abort(http.StatusNotFound)
	})
}
