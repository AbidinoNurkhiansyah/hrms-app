package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createEmployeeTables(ctx context.Context) error {
	if err := schema.Create(ctx, "employees", func(table *schema.Blueprint) {
		table.ID()
		table.String("employee_number").Length(20).Unique()
		table.ForeignID("user_id").Nullable().References("users").NullOnDelete()

		table.String("first_name").Length(100)
		table.String("last_name").Length(100).Nullable()
		table.String("email").Length(150).Unique()
		table.String("phone").Length(30).Nullable()
		table.String("mobile").Length(30).Nullable()
		table.String("place_of_birth").Length(100).Nullable()
		table.Date("date_of_birth").Nullable()
		table.String("gender").Length(10).Nullable()
		table.String("religion").Length(30).Nullable()
		table.String("blood_type").Length(5).Nullable()
		table.String("marital_status").Length(20).Nullable()
		table.String("ptkp_status").Length(10).Nullable()
		table.String("national_id").Length(30).Unique().Nullable()
		table.String("tax_id").Length(30).Unique().Nullable()
		table.Text("address").Nullable()
		table.String("city").Length(100).Nullable()
		table.String("state").Length(100).Nullable()
		table.String("postal_code").Length(20).Nullable()
		table.String("country").Length(100).Default("Indonesia")

		table.ForeignID("department_id").Nullable().References("departments").NullOnDelete()
		table.ForeignID("position_id").Nullable().References("positions").NullOnDelete()
		table.ForeignID("employment_type_id").Nullable().References("employment_types").NullOnDelete()
		table.ForeignID("manager_id").Nullable().References("employees").NullOnDelete()
		table.Date("join_date").Nullable()
		table.Date("contract_start_date").Nullable()
		table.Date("contract_end_date").Nullable()
		table.Date("permanent_date").Nullable()
		table.Date("resignation_date").Nullable()
		table.String("employment_status").Length(20).Default("probation")

		table.BigInteger("basic_salary").Default(0)
		table.String("bank_name").Length(100).Nullable()
		table.String("bank_account_number").Length(50).Nullable()
		table.String("bank_account_name").Length(100).Nullable()

		table.String("emergency_contact_name").Length(100).Nullable()
		table.String("emergency_contact_relationship").Length(50).Nullable()
		table.String("emergency_contact_phone").Length(30).Nullable()

		table.String("photo_url").Nullable()
		table.Boolean("is_active").Default(true)
		table.Timestamps()
		table.SoftDeletes()

		table.Index("employee_number", "email")
		table.Index("department_id", "employment_status")
		table.Index("manager_id", "is_active")
	}); err != nil {
		return err
	}

	if err := schema.Alter(ctx, "departments", func(table *schema.Blueprint) {
		table.ForeignID("manager_id").Nullable().References("employees").NullOnDelete()
	}); err != nil {
		return err
	}

	if err := schema.Create(ctx, "employee_families", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("employee_id").Constrained().CascadeOnDelete()
		table.String("name").Length(100)
		table.String("relationship").Length(50)
		table.String("gender").Length(10).Nullable()
		table.Date("date_of_birth").Nullable()
		table.String("national_id").Length(30).Nullable()
		table.Boolean("is_dependent").Default(false)
		table.Timestamps()
	}); err != nil {
		return err
	}

	if err := schema.Create(ctx, "employee_documents", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("employee_id").Constrained().CascadeOnDelete()
		table.String("document_type").Length(50)
		table.String("document_number").Length(100).Nullable()
		table.String("file_url")
		table.Date("expires_at").Nullable()
		table.Timestamps()
	}); err != nil {
		return err
	}

	return schema.Create(ctx, "profile_change_requests", func(table *schema.Blueprint) {
		table.ID()
		table.String("request_number").Length(50).Unique()
		table.ForeignID("employee_id").Constrained().CascadeOnDelete()
		table.ForeignID("requested_by_id").References("users").CascadeOnDelete()
		table.JSONB("field_changes")
		table.Text("reason").Nullable()
		table.String("attachment_url").Nullable()
		table.String("status").Length(30).Default("pending_approval")
		table.Text("rejection_reason").Nullable()
		table.Timestamps()
	})
}
