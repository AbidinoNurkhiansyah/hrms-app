package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createRBACTables(ctx context.Context) error {
	if err := schema.Alter(ctx, "users", func(table *schema.Blueprint) {
		table.Boolean("must_change_password").Default(false)
		table.Timestamp("password_changed_at").Nullable()
		table.Integer("failed_login_attempts").Default(0)
		table.Timestamp("locked_until").Nullable()
		table.Timestamp("last_login_at").Nullable()
		table.String("last_login_ip").Nullable()
		table.Boolean("is_active").Default(true)
		table.SoftDeletes()
	}); err != nil {
		return err
	}

	if err := schema.Create(ctx, "roles", func(table *schema.Blueprint) {
		table.ID()
		table.String("name").Unique()
		table.String("description").Nullable()
		table.Timestamps()
	}); err != nil {
		return err
	}

	if err := schema.Create(ctx, "permissions", func(table *schema.Blueprint) {
		table.ID()
		table.String("name").Unique()
		table.String("group")
		table.String("description").Nullable()
		table.Timestamps()
	}); err != nil {
		return err
	}

	if err := schema.Create(ctx, "role_permissions", func(table *schema.Blueprint) {
		table.ForeignID("role_id").Constrained().CascadeOnDelete()
		table.ForeignID("permission_id").Constrained().CascadeOnDelete()
		table.Primary("role_id", "permission_id")
	}); err != nil {
		return err
	}

	if err := schema.Create(ctx, "user_roles", func(table *schema.Blueprint) {
		table.ForeignID("user_id").Constrained().CascadeOnDelete()
		table.ForeignID("role_id").Constrained().CascadeOnDelete()
		table.Primary("user_id", "role_id")
	}); err != nil {
		return err
	}

	return schema.Create(ctx, "api_clients", func(table *schema.Blueprint) {
		table.ID()
		table.String("name")
		table.String("client_id").Unique()
		table.String("secret_hash")
		table.JSON("scopes").Default("[]")
		table.ForeignID("created_by_id").Nullable().References("users").NullOnDelete()
		table.Timestamp("last_used_at").Nullable()
		table.Boolean("is_active").Default(true)
		table.Timestamps()
		table.SoftDeletes()
	})
}
