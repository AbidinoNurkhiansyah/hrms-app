package migrations

import (
	"context"

	"go.laravel.com/schema"
)

func createSystemTables(ctx context.Context) error {
	if err := schema.Create(ctx, "activity_logs", func(table *schema.Blueprint) {
		table.ID()
		table.ForeignID("actor_id").Nullable().References("users").NullOnDelete()
		table.String("event").Length(50)
		table.String("subject_type").Length(100)
		table.BigInteger("subject_id").Nullable()
		table.JSONB("old_values").Nullable()
		table.JSONB("new_values").Nullable()
		table.String("ip_address").Length(45).Nullable()
		table.String("user_agent").Nullable()
		table.Timestamp("created_at")

		table.Index("subject_type", "subject_id")
		table.Index("actor_id", "created_at")
		table.Index("event")
	}); err != nil {
		return err
	}

	if err := schema.Create(ctx, "holidays", func(table *schema.Blueprint) {
		table.ID()
		table.Date("date").Unique()
		table.String("name").Length(150)
		table.String("type").Length(30)
		table.Boolean("is_recurring").Default(false)
		table.Text("description").Nullable()
		table.Timestamps()
	}); err != nil {
		return err
	}

	return schema.Create(ctx, "settings", func(table *schema.Blueprint) {
		table.ID()
		table.String("group").Length(50).Index()
		table.String("key").Length(100).Unique()
		table.JSONB("value")
		table.String("description").Nullable()
		table.ForeignID("updated_by_id").Nullable().References("users").NullOnDelete()
		table.Timestamps()
	})
}
