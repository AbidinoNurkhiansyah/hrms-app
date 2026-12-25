package passwordchecks

import (
	"go.laravel.com/hash"
	"go.laravel.com/web"

	"app/models"
)

type VerifyPassword struct {
	CurrentPassword string `json:"current_password"`
}

func Store(r *web.Request) *web.Response {
	form, err := r.Bind[VerifyPassword]()
	if err != nil {
		return web.Fail(err)
	}

	user := models.CurrentUser(r)
	valid := form.CurrentPassword != "" && hash.Check(form.CurrentPassword, user.Password)

	return web.JSON(map[string]bool{
		"valid": valid,
	})
}
