package bootstrap

import (
	laravel "go.laravel.com"
	"go.laravel.com/auth"
	"go.laravel.com/config"
	"go.laravel.com/db"
	"go.laravel.com/db/postgres"
	"go.laravel.com/inertia"
	"go.laravel.com/web"

	"app/commands"
	"app/database/migrations"
	"app/database/schema"
	"app/database/seeders"
	"app/jobs"
	"app/listeners"
	"app/mails"
	"app/models"
	"app/resources"
	"app/routes"
	"app/services"
)

func Options() laravel.Options {
	return laravel.Options{
		Register: func(app *laravel.Registrar) error {
			app.Mailer("smtp", mails.SMTP{
				Host: app.Env().String("SMTP_HOST"),
				Port: app.Env().String("SMTP_PORT"),
				User: app.Env().String("SMTP_USER"),
				Pass: app.Env().String("SMTP_PASS"),
			})

			return nil
		},
		Routes: laravel.Routes{
			Web:      routes.Web,
			API:      routes.API,
			Channels: routes.Channels,
			Health:   "/up",
		},
		Middleware: func(m *laravel.Middleware, cfg *config.Config) {
			m.Global.Append(web.MiddlewareFunc(func(r *web.Request, next web.Next) *web.Response {
				res := next(r)
				if res.Header.Get("Referrer-Policy") == "" {
					res.Header.Set("Referrer-Policy", "strict-origin-when-cross-origin")
				}
				if cfg.App.Env == "production" && res.Header.Get("Strict-Transport-Security") == "" {
					res.Header.Set("Strict-Transport-Security", "max-age=31536000; includeSubDomains")
				}
				if cfg.App.Env == "production" && res.Header.Get("Content-Security-Policy") == "" {
					res.Header.Set("Content-Security-Policy", "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; connect-src 'self'; frame-ancestors 'self'; base-uri 'self'; form-action 'self'")
				}

				return res
			}))

			m.Web.Append(auth.Session[models.User]{})

			m.Web.Append(inertia.Middleware{
				Share:          share,
				ErrorPage:      "Error",
				EncryptHistory: true,
			})
		},
		Views: resources.Views,

		Drivers:    []db.Driver{postgres.Driver},
		Migrations: migrations.All,
		Schema:     schema.Dumps,
		Seeders:    seeders.All,

		Commands:  commands.All,
		Schedule:  commands.Schedule,
		Listeners: listeners.All,
		Jobs:      jobs.All,

		Services: laravel.BuildServices(services.New),
	}
}

func share(r *web.Request) (inertia.Props, error) {
	props := inertia.Props{
		"name":   config.From(r).App.Name,
		"status": r.Session().Get("status"),
		"auth": inertia.Props{
			"user": nil,
		},
	}

	if user := models.CurrentUser(r); user != nil {
		roles, err := user.RoleNames(r)
		if err != nil {
			return nil, err
		}

		permissions, err := user.PermissionNames(r)
		if err != nil {
			return nil, err
		}

		props["auth"] = inertia.Props{
			"user": inertia.Props{
				"id":                   user.ID,
				"name":                 user.Name,
				"email":                user.Email,
				"roles":                roles,
				"permissions":          permissions,
				"must_change_password": user.MustChangePassword,
			},
		}
		props["unread_notifications_count"] = 0
	}

	return props, nil
}
