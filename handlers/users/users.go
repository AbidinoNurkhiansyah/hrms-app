package users

import (
	"go.laravel.com/auth"
	"go.laravel.com/date"
	"go.laravel.com/hash"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/actions"
	"app/models"
)

type StoreUser struct {
	Name               string  `json:"name"`
	Email              string  `json:"email" transform:"lowercase"`
	Password           string  `json:"password"`
	RoleIDs            []int64 `json:"role_ids"`
	IsActive           bool    `json:"is_active"`
	MustChangePassword bool    `json:"must_change_password"`
}

func (f *StoreUser) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Name, rule.Required, rule.Max(255)),
		rule.Field(&f.Email, rule.Required, rule.Email, rule.Max(255), model.Unique[models.User]()),
		rule.Field(&f.Password, rule.Required, rule.Min(8), hash.Password),
		rule.Field(&f.RoleIDs, rule.Required, rule.Min(1), rule.Each(model.Exists[models.Role]())),
	)
}

type UpdateUser struct {
	Name               string  `json:"name"`
	Email              string  `json:"email" transform:"lowercase"`
	Password           *string `json:"password"`
	RoleIDs            []int64 `json:"role_ids"`
	IsActive           bool    `json:"is_active"`
	MustChangePassword bool    `json:"must_change_password"`
}

func Index(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.RequirePermission(models.PermUsersView)); err != nil {
		return web.Fail(err)
	}

	filters, err := r.Query[IndexFilters]()
	if err != nil {
		return web.Fail(err)
	}

	now := date.Now(r)
	query := filters.apply(models.Active[models.User]().With("roles"), now)

	paged, err := query.OrderBy("name").OrderBy("id").Paginate(r, r.Page(15))
	if err != nil {
		return web.Fail(err)
	}

	roles, err := model.Query[models.Role]().OrderBy("name").OrderBy("id").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	rows := paged.WithQueryString().Map(func(u models.User) userRow {
		return newUserRow(u, now)
	})

	return inertia.Render("Users/Index", inertia.Props{
		"users":   rows,
		"roles":   roles,
		"filters": filters,
	})
}

func Store(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.RequirePermission(models.PermUsersManage)); err != nil {
		return web.Fail(err)
	}

	form, err := r.Validate[StoreUser]()
	if err != nil {
		return web.Fail(err)
	}

	hashed, err := hash.Make(r, form.Password)
	if err != nil {
		return web.Fail(err)
	}

	user := models.User{
		Name:               form.Name,
		Email:              form.Email,
		Password:           hashed,
		IsActive:           form.IsActive,
		MustChangePassword: form.MustChangePassword,
	}
	if err := model.Create(r, &user); err != nil {
		return web.Fail(err)
	}

	if _, err := model.Sync(r, &user, "roles", form.RoleIDs); err != nil {
		return web.Fail(err)
	}

	if err := actions.RecordAudit(r, "created", "user", &user.ID, nil, map[string]any{
		"name": user.Name, "email": user.Email, "role_ids": form.RoleIDs, "is_active": user.IsActive,
	}); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "User berhasil ditambahkan.")

	return web.RedirectRoute("users.index")
}

func Update(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.RequirePermission(models.PermUsersManage)); err != nil {
		return web.Fail(err)
	}

	user, err := models.ActiveFromRoute[models.User](r)
	if err != nil {
		return web.Fail(err)
	}

	var form UpdateUser
	if err := r.ValidateInto(&form,
		rule.Field(&form.Name, rule.Required, rule.Max(255)),
		rule.Field(&form.Email, rule.Required, rule.Email, rule.Max(255), model.Unique[models.User]().Ignore(user)),
		rule.Field(&form.Password, rule.When(form.Password != nil && *form.Password != "", rule.Min(8), hash.Password)),
		rule.Field(&form.RoleIDs, rule.Required, rule.Min(1), rule.Each(model.Exists[models.Role]())),
	); err != nil {
		return web.Fail(err)
	}

	if current := models.CurrentUser(r); current != nil && current.ID == user.ID {
		if !form.IsActive {
			return web.Invalid("is_active", "Tidak dapat menonaktifkan akun sendiri.")
		}
		if resp := guardSelfAdminRole(r, &user, form.RoleIDs); resp != nil {
			return resp
		}
	}

	if resp := guardLastActiveAdminUpdate(r, &user, form.IsActive, form.RoleIDs); resp != nil {
		return resp
	}

	oldValues := map[string]any{
		"name": user.Name, "email": user.Email, "is_active": user.IsActive, "must_change_password": user.MustChangePassword,
	}

	user.Name = form.Name
	user.Email = form.Email
	user.IsActive = form.IsActive
	user.MustChangePassword = form.MustChangePassword

	if form.Password != nil && *form.Password != "" {
		hashed, err := hash.Make(r, *form.Password)
		if err != nil {
			return web.Fail(err)
		}
		user.Password = hashed
	}

	if err := model.Save(r, &user); err != nil {
		return web.Fail(err)
	}

	if _, err := model.Sync(r, &user, "roles", form.RoleIDs); err != nil {
		return web.Fail(err)
	}

	if err := actions.RecordAudit(r, "updated", "user", &user.ID, oldValues, map[string]any{
		"name": user.Name, "email": user.Email, "role_ids": form.RoleIDs, "is_active": user.IsActive, "must_change_password": user.MustChangePassword,
	}); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "User berhasil diperbarui.")

	return web.RedirectRoute("users.index")
}

func Destroy(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.RequirePermission(models.PermUsersManage)); err != nil {
		return web.Fail(err)
	}

	user, err := models.ActiveFromRoute[models.User](r)
	if err != nil {
		return web.Fail(err)
	}

	if current := models.CurrentUser(r); current != nil && current.ID == user.ID {
		return web.Invalid("user", "Tidak dapat menghapus akun sendiri.")
	}

	lastAdmin, err := isLastActiveAdmin(r, &user)
	if err != nil {
		return web.Fail(err)
	}
	if lastAdmin {
		return web.Invalid("user", "Tidak dapat menghapus akun admin aktif terakhir.")
	}

	now := date.Now(r)
	user.DeletedAt = &now
	user.IsActive = false
	if err := model.Save(r, &user); err != nil {
		return web.Fail(err)
	}

	if err := actions.RecordAudit(r, "deleted", "user", &user.ID, map[string]any{
		"name": user.Name, "email": user.Email,
	}, nil); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "User berhasil dihapus.")

	return web.RedirectRoute("users.index")
}
