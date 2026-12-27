package rolepermissions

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

type SyncPermissions struct {
	PermissionIDs []int64 `json:"permission_ids"`
}

func (f *SyncPermissions) Rules() validation.Rules {
	return validation.For(f,
		rule.Field(&f.PermissionIDs, rule.Each(model.Exists[models.Permission]())),
	)
}

func Update(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.RequirePermission(models.PermRolesManage)); err != nil {
		return web.Fail(err)
	}

	role, err := model.FromRoute[models.Role](r)
	if err != nil {
		return web.Fail(err)
	}

	form, err := r.Validate[SyncPermissions]()
	if err != nil {
		return web.Fail(err)
	}

	if _, err := model.Sync(r, &role, "permissions", form.PermissionIDs); err != nil {
		return web.Fail(err)
	}
	if err := actions.RecordAudit(r, "permissions_synced", "role", &role.ID, nil, map[string]any{
		"name": role.Name, "permission_ids": form.PermissionIDs,
	}); err != nil {
		return web.Fail(err)
	}

	inertia.Flash(r, "toast", "Permissions role berhasil diperbarui.")

	return web.RedirectRoute("roles.edit", &role)
}
