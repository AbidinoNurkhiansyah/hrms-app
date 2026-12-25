package users

import (
	"context"
	"slices"
	"strings"
	"time"

	"go.laravel.com/auth"
	"go.laravel.com/date"
	"go.laravel.com/hash"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/models"
)

type IndexFilters struct {
	Search string `json:"search"`
	Role   string `json:"role"`
	Status string `json:"status"`
}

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

type userRow struct {
	ID                  int64      `json:"id"`
	Name                string     `json:"name"`
	Email               string     `json:"email"`
	IsActive            bool       `json:"is_active"`
	MustChangePassword  bool       `json:"must_change_password"`
	IsLocked            bool       `json:"is_locked"`
	FailedLoginAttempts int64      `json:"failed_login_attempts"`
	LockedUntil         *time.Time `json:"locked_until"`
	LastLoginAt         *time.Time `json:"last_login_at"`
	Roles               []roleRef  `json:"roles"`
}

type roleRef struct {
	ID   int64  `json:"id"`
	Name string `json:"name"`
}

func Index(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.RequirePermission("users.view")); err != nil {
		return web.Fail(err)
	}

	filters, err := r.Query[IndexFilters]()
	if err != nil {
		return web.Fail(err)
	}

	now := date.Now(r)
	search := strings.TrimSpace(filters.Search)
	roleFilter := strings.TrimSpace(filters.Role)
	statusFilter := strings.TrimSpace(filters.Status)

	q := model.Query[models.User]().With("roles")

	if search != "" {
		pattern := "%" + strings.NewReplacer("\\", "\\\\", "%", "\\%", "_", "\\_").Replace(search) + "%"
		q = q.WhereGroup(func(g *model.Builder[models.User]) *model.Builder[models.User] {
			return g.WhereLike("name", pattern, false).OrWhereLike("email", pattern, false)
		})
	}

	if roleFilter != "" {
		q = q.WhereRelation("roles", "name", "=", roleFilter)
	}

	switch statusFilter {
	case "active":
		q = q.WhereEq("is_active", true).WhereGroup(func(g *model.Builder[models.User]) *model.Builder[models.User] {
			return g.WhereNull("locked_until").OrWhere("locked_until", "<=", now)
		})
	case "inactive":
		q = q.WhereEq("is_active", false)
	case "locked":
		q = q.Where("locked_until", ">", now)
	case "must_change_password":
		q = q.WhereEq("must_change_password", true)
	}

	paged, err := q.OrderBy("name").OrderBy("id").Paginate(r, r.Page(15))
	if err != nil {
		return web.Fail(err)
	}

	roles, err := model.Query[models.Role]().OrderBy("name").OrderBy("id").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	rows := paged.WithQueryString().Map(func(u models.User) userRow {
		userRoles := make([]roleRef, len(u.Roles))
		for i, role := range u.Roles {
			userRoles[i] = roleRef{ID: role.ID, Name: role.Name}
		}

		return userRow{
			ID:                  u.ID,
			Name:                u.Name,
			Email:               u.Email,
			IsActive:            u.IsActive,
			MustChangePassword:  u.MustChangePassword,
			IsLocked:            u.IsLocked(now),
			FailedLoginAttempts: u.FailedLoginAttempts,
			LockedUntil:         u.LockedUntil,
			LastLoginAt:         u.LastLoginAt,
			Roles:               userRoles,
		}
	})

	return inertia.Render("Users/Index", inertia.Props{
		"users":   rows,
		"roles":   roles,
		"filters": filters,
	})
}

func Store(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.RequirePermission("users.manage")); err != nil {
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

	inertia.Flash(r, "toast", "User berhasil ditambahkan.")

	return web.RedirectRoute("users.index")
}

func Update(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.RequirePermission("users.manage")); err != nil {
		return web.Fail(err)
	}

	user, err := model.FromRoute[models.User](r)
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

	inertia.Flash(r, "toast", "User berhasil diperbarui.")

	return web.RedirectRoute("users.index")
}

func Destroy(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.RequirePermission("users.manage")); err != nil {
		return web.Fail(err)
	}

	user, err := model.FromRoute[models.User](r)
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

	if err := model.Delete(r, &user); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "User berhasil dihapus.")

	return web.RedirectRoute("users.index")
}

func guardSelfAdminRole(ctx context.Context, user *models.User, nextRoleIDs []int64) *web.Response {
	isAdmin, err := user.HasRole(ctx, models.RoleAdmin)
	if err != nil {
		return web.Fail(err)
	}
	if !isAdmin {
		return nil
	}

	adminRole, err := model.Query[models.Role]().WhereEq("name", models.RoleAdmin).First(ctx)
	if err != nil {
		return web.Fail(err)
	}

	if !slices.Contains(nextRoleIDs, adminRole.ID) {
		return web.Invalid("role_ids", "Tidak dapat mencabut role admin dari akun sendiri.")
	}

	return nil
}

func guardLastActiveAdminUpdate(ctx context.Context, user *models.User, nextActive bool, nextRoleIDs []int64) *web.Response {
	lastAdmin, err := isLastActiveAdmin(ctx, user)
	if err != nil {
		return web.Fail(err)
	}
	if !lastAdmin {
		return nil
	}

	if !nextActive {
		return web.Invalid("is_active", "Tidak dapat menonaktifkan akun admin aktif terakhir.")
	}

	adminRole, err := model.Query[models.Role]().WhereEq("name", models.RoleAdmin).First(ctx)
	if err != nil {
		return web.Fail(err)
	}

	if !slices.Contains(nextRoleIDs, adminRole.ID) {
		return web.Invalid("role_ids", "Tidak dapat mencabut role admin dari akun admin aktif terakhir.")
	}

	return nil
}

func isLastActiveAdmin(ctx context.Context, user *models.User) (bool, error) {
	if !user.IsActive {
		return false, nil
	}

	isAdmin, err := user.HasRole(ctx, models.RoleAdmin)
	if err != nil || !isAdmin {
		return false, err
	}

	count, err := model.Query[models.User]().
		Join("user_roles", "users.id", "=", "user_roles.user_id").
		Join("roles", "user_roles.role_id", "=", "roles.id").
		WhereEq("roles.name", models.RoleAdmin).
		WhereEq("users.is_active", true).
		Count(ctx)
	if err != nil {
		return false, err
	}

	return count <= 1, nil
}
