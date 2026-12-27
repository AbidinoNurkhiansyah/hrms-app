package roles

import (
	"go.laravel.com/auth"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/validation"
	"go.laravel.com/validation/rule"
	"go.laravel.com/web"

	"app/actions"
	"app/models"
)

type StoreRole struct {
	Name        string  `json:"name"`
	Description *string `json:"description"`
}

func (f *StoreRole) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.Name, rule.Required, rule.Max(50), model.Unique[models.Role]()),
		rule.Field(&f.Description, rule.Max(255)),
	)
}

type UpdateRole struct {
	Name        string  `json:"name"`
	Description *string `json:"description"`
}

func Index(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.RequirePermission(models.PermRolesManage)); err != nil {
		return web.Fail(err)
	}

	roles, err := model.Query[models.Role]().With("permissions").OrderBy("name").OrderBy("id").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Roles/Index", inertia.Props{
		"roles": roles,
	})
}

func Edit(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.RequirePermission(models.PermRolesManage)); err != nil {
		return web.Fail(err)
	}

	role, err := model.Query[models.Role]().With("permissions").FromRoute(r)
	if err != nil {
		return web.Fail(err)
	}

	permissions, err := model.Query[models.Permission]().OrderBy("group").OrderBy("name").Get(r)
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("Roles/Edit", inertia.Props{
		"role":        role,
		"permissions": permissions,
	})
}

func Store(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.RequirePermission(models.PermRolesManage)); err != nil {
		return web.Fail(err)
	}

	form, err := r.Validate[StoreRole]()
	if err != nil {
		return web.Fail(err)
	}

	role := models.Role{
		Name:        form.Name,
		Description: form.Description,
	}
	if err := model.Create(r, &role); err != nil {
		return web.Fail(err)
	}
	if err := actions.RecordAudit(r, "created", "role", &role.ID, nil, map[string]any{
		"name": role.Name, "description": role.Description,
	}); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Role berhasil ditambahkan.")

	return web.RedirectRoute("roles.index")
}

func Update(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.RequirePermission(models.PermRolesManage)); err != nil {
		return web.Fail(err)
	}

	role, err := model.FromRoute[models.Role](r)
	if err != nil {
		return web.Fail(err)
	}

	var form UpdateRole
	if err := r.ValidateInto(&form,
		rule.Field(&form.Name, rule.Required, rule.Max(50), model.Unique[models.Role]().Ignore(role)),
		rule.Field(&form.Description, rule.Max(255)),
	); err != nil {
		return web.Fail(err)
	}

	if role.Name == models.RoleAdmin && form.Name != models.RoleAdmin {
		return web.Invalid("name", "Nama role admin tidak dapat diubah.")
	}

	oldValues := map[string]any{"name": role.Name, "description": role.Description}
	role.Name = form.Name
	role.Description = form.Description
	if err := model.Save(r, &role); err != nil {
		return web.Fail(err)
	}
	if err := actions.RecordAudit(r, "updated", "role", &role.ID, oldValues, map[string]any{
		"name": role.Name, "description": role.Description,
	}); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Role berhasil diperbarui.")

	return web.RedirectRoute("roles.edit", &role)
}

func Destroy(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.RequirePermission(models.PermRolesManage)); err != nil {
		return web.Fail(err)
	}

	role, err := model.FromRoute[models.Role](r)
	if err != nil {
		return web.Fail(err)
	}

	if role.Name == models.RoleAdmin {
		return web.Invalid("role", "Role admin tidak dapat dihapus.")
	}

	if err := model.Delete(r, &role); err != nil {
		return web.Fail(err)
	}
	if err := actions.RecordAudit(r, "deleted", "role", &role.ID, map[string]any{
		"name": role.Name,
	}, nil); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Role berhasil dihapus.")

	return web.RedirectRoute("roles.index")
}
