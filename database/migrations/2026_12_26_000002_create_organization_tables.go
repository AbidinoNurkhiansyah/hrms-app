package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createOrganizationTables(ctx context.Context) error {
	if err := schema.Create(ctx, "departments", func(table *schema.Blueprint) {
		table.ID()
		table.String("code").Length(20).Unique()
		table.String("name").Length(100)
		table.String("type").Length(30).Nullable()
		table.Text("description").Nullable()
		table.ForeignID("parent_id").Nullable().References("departments").NullOnDelete()
		table.Boolean("is_active").Default(true)
		table.Timestamps()
		table.SoftDeletes()

		table.Index("code", "is_active")
	}); err != nil {
		return err
	}

	if err := schema.Create(ctx, "positions", func(table *schema.Blueprint) {
		table.ID()
		table.String("code").Length(20).Unique()
		table.String("name").Length(100)
		table.Text("description").Nullable()
		table.Integer("level").Default(1)
		table.BigInteger("min_salary").Nullable()
		table.BigInteger("max_salary").Nullable()
		table.ForeignID("department_id").Nullable().References("departments").NullOnDelete()
		table.Boolean("is_active").Default(true)
		table.Timestamps()
		table.SoftDeletes()

		table.Index("code", "level", "is_active", "department_id")
	}); err != nil {
		return err
	}

	return schema.Create(ctx, "employment_types", func(table *schema.Blueprint) {
		table.ID()
		table.String("code").Length(20).Unique()
		table.String("name").Length(100)
		table.Text("description").Nullable()
		table.Boolean("is_permanent").Default(false)
		table.Boolean("include_in_payroll").Default(true)
		table.Integer("contract_duration_months").Nullable()
		table.Boolean("is_active").Default(true)
		table.Timestamps()
		table.SoftDeletes()
	})
}
