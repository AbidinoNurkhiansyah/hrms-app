package auditlogs

import (
	"strings"
	"time"

	"go.laravel.com/auth"
	"go.laravel.com/db"
	"go.laravel.com/inertia"
	"go.laravel.com/model"
	"go.laravel.com/web"

	"app/models"
)

type IndexFilters struct {
	Event       string `json:"event"`
	SubjectType string `json:"subject_type"`
	ActorID     string `json:"actor_id"`
	From        string `json:"from"`
	To          string `json:"to"`
	PerPage     int    `json:"per_page"`
}

func resolvePerPage(n int) int {
	switch n {
	case 5, 10, 20, 50:
		return n
	default:
		return 20
	}
}

func Index(r *web.Request) *web.Response {
	if err := auth.Authorize(r, models.RequirePermission(models.PermAuditView)); err != nil {
		return web.Fail(err)
	}

	filters, err := r.Query[IndexFilters]()
	if err != nil {
		return web.Fail(err)
	}

	q := model.Query[models.ActivityLog]().With("actor")

	if event := strings.TrimSpace(filters.Event); event != "" {
		q = q.WhereEq("event", event)
	}
	if subject := strings.TrimSpace(filters.SubjectType); subject != "" {
		q = q.WhereEq("subject_type", subject)
	}
	if actorID := strings.TrimSpace(filters.ActorID); actorID != "" {
		q = q.WhereEq("actor_id", actorID)
	}
	from := strings.TrimSpace(filters.From)
	to := strings.TrimSpace(filters.To)
	if from != "" && to == "" {
		to = from
	}
	if from != "" {
		if t, err := time.ParseInLocation("2006-01-02", from, time.Local); err == nil {
			q = q.Where("created_at", ">=", t.UTC())
		}
	}
	if to != "" {
		if t, err := time.ParseInLocation("2006-01-02", to, time.Local); err == nil {
			q = q.Where("created_at", "<", t.AddDate(0, 0, 1).UTC())
		}
	}

	perPage := resolvePerPage(filters.PerPage)
	filters.PerPage = perPage

	logs, err := q.OrderByDesc("created_at").OrderByDesc("id").Paginate(r, r.Page(perPage))
	if err != nil {
		return web.Fail(err)
	}

	events, err := db.Table("activity_logs").Distinct().OrderBy("event").Pluck[string](r, "event")
	if err != nil {
		return web.Fail(err)
	}
	subjectTypes, err := db.Table("activity_logs").Distinct().OrderBy("subject_type").Pluck[string](r, "subject_type")
	if err != nil {
		return web.Fail(err)
	}

	return inertia.Render("AuditLogs/Index", inertia.Props{
		"logs":         logs.WithQueryString(),
		"filters":      filters,
		"events":       events,
		"subjectTypes": subjectTypes,
	})
}
